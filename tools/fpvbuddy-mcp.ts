import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { z } from 'zod';
import {
  analyzeBlackboxVibration,
  answerWiring,
  assessPreflight,
  BatteryRegistry,
  BuildStore,
  FleetStore,
  ManufacturerDocStore,
  initialStorageReminderFallback,
  recordStorageAlertsRead,
  storageAlertsEnvelope,
  storageReminderFallbackTick,
} from '../src/fpv-core/index.js';
import { normalizeSparePlace } from '../src/fpv-core/fleet.js';
import type { DroneRecord, SpareRecord } from '../src/fpv-core/fleet-storage.js';
import { PINOUT_SIGNALS } from '../src/fpv-core/build-docs.js';
import {
  batteryDetailSurface,
  batteryListSurface,
  crashListSurface,
  droneDetailSurface,
  droneListSurface,
  spareListSurface,
} from './fpvbuddy-surfaces.js';
import { createSnapshotSchedule, resolveBackupDirs } from './fpvbuddy-backup.js';
import { BUILD_STAMP, createBuildCheck, readBuildStamp } from './fpvbuddy-build-check.js';
import { openFpvBuddyStore, resolveDataDir, type FallbackLog, type RequestLog } from './fpvbuddy-store.js';

/** F-014-T02: the largest decoded Blackbox CSV `blackbox_report` reads inline (UTF-8 bytes). */
export const BLACKBOX_REPORT_MAX_BYTES = 2 * 1024 * 1024;

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
// F-012-T01: a write NERV gates as an action needing the owner's approval; a caller-supplied requestId applies it once.
const write = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false };
type ToolResult = { content: { type: 'text'; text: string }[]; structuredContent?: Record<string, unknown>; isError?: true };

function failure(error: unknown): ToolResult {
  return { content: [{ type: 'text', text: error instanceof Error ? error.message : String(error) }], isError: true };
}

function publicDrone({ notes: _notes, ...drone }: DroneRecord): Omit<DroneRecord, 'notes'> {
  return drone;
}

function result<T extends Record<string, unknown>>(value: T) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(value) }], structuredContent: value };
}

export interface FpvBuddyMcpOptions {
  registry: BatteryRegistry;
  fleet?: FleetStore;
  /** F-015-T05: builds and manufacturer docs (durable in the service). */
  builds?: BuildStore;
  docs?: ManufacturerDocStore;
  /** Results of applied writes by requestId (F-026: durable in the service). */
  requests?: RequestLog<ToolResult>;
  allowedHost: string;
  now?: () => Date;
  timeZone?: string;
  language?: 'it' | 'en';
  /** F-013-T05: the storage reminder fallback's durable state and where its lines go. */
  fallback?: FallbackLog;
  showLine?: (line: string) => void;
}

/**
 * F-013-T05: one clock tick of the storage reminder fallback. When NERV has not read the storage
 * alerts for 30 minutes, the open reminders it has not delivered are shown during the 21:00 hour.
 */
export function tickStorageReminderFallback(options: FpvBuddyMcpOptions): void {
  if (!options.fallback || !options.showLine) return;
  const now = options.now ? options.now() : new Date();
  const state = options.fallback.get() ?? initialStorageReminderFallback(now);
  const alerts = options.registry.openStorageAlerts({ now, timeZone: options.timeZone, language: options.language ?? 'it' });
  const { state: next, lines } = storageReminderFallbackTick(state, alerts, now, options.timeZone);
  if (next !== state || !options.fallback.get()) options.fallback.set(next);
  lines.forEach(options.showLine);
}

function normalizedHost(value: string | string[] | undefined): string | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const parsed = new URL(`http://${value}`);
    if (parsed.username || parsed.password) return undefined;
    return parsed.hostname.toLowerCase();
  } catch {
    return undefined;
  }
}

function reject(response: ServerResponse, status: number, message: string): void {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify({ error: message }));
}

export function isAllowedMcpRequest(hostHeader: string | string[] | undefined, origin: string | string[] | undefined, allowedHost: string): boolean {
  const host = normalizedHost(hostHeader);
  if (!host || host !== allowedHost.toLowerCase()) return false;

  if (origin === undefined) return true;
  if (typeof origin !== 'string') return false;
  try {
    const parsed = new URL(origin);
    return (
      !parsed.username &&
      !parsed.password &&
      parsed.protocol === 'https:' &&
      parsed.hostname.toLowerCase() === allowedHost.toLowerCase() &&
      parsed.port === ''
    );
  } catch {
    return false;
  }
}

function validRequest(request: IncomingMessage, allowedHost: string): boolean {
  return isAllowedMcpRequest(request.headers.host, request.headers.origin, allowedHost);
}

export function createFpvBuddyMcpHandler(options: FpvBuddyMcpOptions) {
  const allowedHost = options.allowedHost.trim().toLowerCase();
  if (!/^[a-z0-9.-]+$/.test(allowedHost) || allowedHost.startsWith('.') || allowedHost.endsWith('.')) {
    throw new Error('FPVBUDDY_MCP_HOST must be a DNS hostname without scheme, path, or port.');
  }

  const fleet = options.fleet ?? new FleetStore();
  const builds = options.builds ?? new BuildStore();
  const docs = options.docs ?? new ManufacturerDocStore();
  // Results of applied writes by tool and requestId, shared by every request this handler serves (same lifetime as the registry).
  // B-011: keyed by tool too, so the same requestId on another write tool still applies.
  const applied: RequestLog<ToolResult> = options.requests ?? new Map<string, ToolResult>();
  const once = (tool: string, requestId: string, apply: () => ToolResult): ToolResult => {
    const key = `${tool}:${requestId}`;
    // A write journaled before B-011 kept the bare requestId: a retry of it after the update still applies once.
    const previous = applied.get(key) ?? applied.get(requestId);
    if (previous) return previous;
    // F-117-T07: the change and its request id are one journal write, so a stop never leaves one without the other.
    const together = applied.together ? applied.together.bind(applied) : <R>(fn: () => R): R => fn();
    return together(() => {
      const outcome = apply();
      if (!outcome.isError) applied.set(key, outcome);
      return outcome;
    });
  };

  const createServerInstance = () => {
    const server = new McpServer({ name: 'fpvbuddy', version: '1.0.0' });
    server.registerTool(
      'list_batteries',
      {
        title: 'List batteries',
        description: 'List FPVBuddy batteries with their identifying and current-status fields. Italiano: elenca le batterie FPVBuddy e il loro stato attuale.',
        inputSchema: z.object({}),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async () => {
        const batteries = options.registry.list();
        return result({ batteries, surface: batteryListSurface(batteries) });
      },
    );
    server.registerTool(
      'get_battery',
      {
        title: 'Get battery',
        description: 'Read one FPVBuddy battery, its usage and resistance history, and health advice. Italiano: leggi una batteria FPVBuddy, lo storico di utilizzo e resistenza e i consigli sullo stato.',
        inputSchema: { batteryId: z.string().min(1) },
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async ({ batteryId }) => {
        const battery = options.registry.get(batteryId);
        if (!battery) {
          return { content: [{ type: 'text', text: `Battery not found: ${batteryId}` }], isError: true };
        }
        const healthAdvice = options.registry.healthAdvice(batteryId);
        return result({
          battery,
          usageHistory: options.registry.usageHistory(batteryId),
          resistanceHistory: options.registry.resistanceHistory(batteryId),
          healthAdvice,
          surface: batteryDetailSurface(battery, healthAdvice),
        });
      },
    );
    server.registerTool(
      'list_storage_alerts',
      {
        title: 'List storage alerts',
        description:
          'List open FPVBuddy battery storage reminder alerts (newest first) in the alerts/1 envelope (producer fpvbuddy). Italiano: elenca gli allarmi aperti per mettere le batterie FPVBuddy in storage.',
        inputSchema: {
          language: z.enum(['it', 'en']).optional(),
          timeZone: z.string().min(1).optional(),
        },
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async ({ language, timeZone }) => {
        const alerts = options.registry.openStorageAlerts({
          now: options.now ? options.now() : new Date(),
          timeZone: timeZone ?? options.timeZone,
          language: language ?? options.language ?? 'it',
        });
        if (options.fallback) {
          const now = options.now ? options.now() : new Date();
          const state = options.fallback.get() ?? initialStorageReminderFallback(now);
          const read = recordStorageAlertsRead(state, alerts, now, language ?? options.language ?? 'it');
          options.fallback.set(read.state);
          read.lines.forEach((line) => options.showLine?.(line));
        }
        const result = storageAlertsEnvelope(alerts);
        return { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: { ...result } };
      },
    );
    server.registerTool(
      'fpv_preflight',
      {
        title: 'Pre-flight assessment / Controllo pre-volo',
        description:
          'Read-only deterministic pre-flight readiness assessment across batteries, drones, and spares (verdicts: ok, attenzione, bloccante) with English keys and Italian/English labels. Italiano: valutazione pre-volo in sola lettura per batterie, droni e ricambi (esiti: ok, attenzione, bloccante).',
        inputSchema: z
          .object({
            date: z.string().min(1).optional(),
            timeZone: z.string().min(1).optional(),
          })
          .strict(),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async ({ date, timeZone }) => {
        let now: Date;
        if (date !== undefined) {
          const parsed = Date.parse(date);
          if (!Number.isFinite(parsed)) {
            return {
              content: [{ type: 'text', text: `Invalid date: ${date}` }],
              isError: true,
            };
          }
          now = new Date(parsed);
        } else {
          now = options.now ? options.now() : new Date();
        }
        const assessment = assessPreflight(
          { batteries: options.registry, fleet },
          { now, timeZone: timeZone ?? options.timeZone },
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(assessment) }],
          structuredContent: assessment as unknown as Record<string, unknown>,
        };
      },
    );
    server.registerTool(
      'blackbox_report',
      {
        title: 'Blackbox vibration report / Report vibrazioni Blackbox',
        description:
          'Analyze a decoded Betaflight Blackbox CSV (inline text, at most 2 MiB) and return per-axis spectrum, per-motor stats, ranked causes and limits; nothing is written or kept. Italiano: analizza un log Blackbox Betaflight decodificato in CSV (testo, massimo 2 MiB) e restituisce spettro per asse, statistiche dei motori, cause probabili e limiti; non salva nulla.',
        inputSchema: { csv: z.string().min(1) },
        annotations: readOnly,
      },
      async ({ csv }) => {
        if (Buffer.byteLength(csv, 'utf8') > BLACKBOX_REPORT_MAX_BYTES) {
          return failure(new Error('The Blackbox log is larger than 2 MiB; nothing was read.'));
        }
        try {
          return result({ ...analyzeBlackboxVibration(csv) });
        } catch (error) {
          return failure(error);
        }
      },
    );
    server.registerTool(
      'list_drones',
      {
        title: 'List drones',
        description: 'List FPVBuddy drones with id, name and frame. Italiano: elenca i droni FPVBuddy con id, nome e telaio.',
        inputSchema: z.object({}),
        annotations: readOnly,
      },
      async () => {
        const drones = fleet.listDrones().map(publicDrone);
        return result({ drones, surface: droneListSurface(drones) });
      },
    );
    server.registerTool(
      'get_drone',
      {
        title: 'Get drone',
        description:
          'Read one FPVBuddy drone (by id or name) with its part slots: category, position, component model and status. Italiano: leggi un drone FPVBuddy (per id o nome) con i suoi componenti: categoria, posizione, modello e stato.',
        inputSchema: { drone: z.string().min(1) },
        annotations: readOnly,
      },
      async ({ drone: key }) => {
        const drone = fleet.getDrone(key) ?? fleet.getDroneByName(key);
        if (!drone) return { content: [{ type: 'text', text: `Drone not found: ${key}` }], isError: true };
        const parts = fleet.listParts(drone.id);
        return result({ drone: publicDrone(drone), parts, surface: droneDetailSurface(drone, parts) });
      },
    );
    server.registerTool(
      'list_spares',
      {
        title: 'List spares',
        description:
          'List FPVBuddy spares for one category (for example motor) or all, with new and used counts per component model and per-category totals. Italiano: elenca i ricambi FPVBuddy di una categoria (per esempio motor) o tutti, con i pezzi nuovi e usati per modello e i totali per categoria.',
        inputSchema: { category: z.string().min(1).optional() },
        annotations: readOnly,
      },
      async ({ category }) => {
        const spares = fleet
          .listSpares(category)
          .map(({ componentModel, category, newCount, usedCount, compatibleWith, printed }) => ({
            componentModel,
            category,
            newCount,
            usedCount,
            ...(compatibleWith ? { compatibleWith } : {}),
            // A printed spare's model, part, side, colour and 🏗️ Blueprints part (F-027-T03).
            ...(printed ? { printed } : {}),
          }));
        const totals: { category: string; newCount: number; usedCount: number }[] = [];
        for (const spare of spares) {
          let total = totals.find((t) => t.category === spare.category);
          if (!total) totals.push((total = { category: spare.category, newCount: 0, usedCount: 0 }));
          total.newCount += spare.newCount;
          total.usedCount += spare.usedCount;
        }
        return result({ spares, totals, surface: spareListSurface(category, totals) });
      },
    );
    server.registerTool(
      'list_crashes',
      {
        title: 'List crashes',
        description:
          'List recent FPVBuddy crashes, newest first (default 10, at most 50), optionally for one drone by name, with drone, part, damage and spare used. Italiano: elenca gli ultimi crash FPVBuddy, dal più recente (10 di default, massimo 50), anche per un solo drone, con drone, componente, danno e ricambio usato.',
        inputSchema: { drone: z.string().min(1).optional(), limit: z.number().int().min(1).max(50).optional() },
        annotations: readOnly,
      },
      async ({ drone, limit }) => {
        const names = new Map(fleet.listDrones().map((d) => [d.id, d.name]));
        const crashes = fleet
          .listCrashes(drone ? { droneName: drone } : {})
          .slice(0, limit ?? 10)
          .map((crash) => ({ ...crash, droneName: names.get(crash.droneId) ?? crash.droneId }));
        return result({ crashes, surface: crashListSurface(crashes) });
      },
    );
    server.registerTool(
      'set_battery_charge_state',
      {
        title: 'Set battery charge state',
        description:
          'Record a battery as charged, stored or discharged. A write: retry with the same requestId and it applies once. Italiano: registra una batteria come carica, in storage o scarica.',
        inputSchema: {
          batteryId: z.string().min(1),
          state: z.enum(['charged', 'stored', 'discharged']),
          requestId: z.string().min(1).max(200),
          recordedAt: z.iso.datetime().optional(),
        },
        annotations: write,
      },
      async ({ batteryId, state, requestId, recordedAt }) =>
        once('set_battery_charge_state', requestId, () => {
          try {
            return result({ battery: options.registry.recordState(batteryId, state, recordedAt) });
          } catch (error) {
            return failure(error);
          }
        }),
    );
    server.registerTool(
      'record_battery_resistance',
      {
        title: 'Record battery internal resistance',
        description:
          'Record ordered per-cell internal resistance values in mΩ for a battery (as a list of numbers or a separated text string). A write: retry with the same requestId and it applies once. Italiano: registra i valori di resistenza interna per cella in mΩ di una batteria, in ordine.',
        inputSchema: {
          batteryId: z.string().min(1),
          valuesMohm: z.union([z.array(z.number()), z.string().min(1).max(200)]),
          requestId: z.string().min(1).max(200),
          recordedAt: z.iso.datetime().optional(),
        },
        annotations: write,
      },
      async ({ batteryId, valuesMohm, requestId, recordedAt }) =>
        once('record_battery_resistance', requestId, () => {
          try {
            const entry = options.registry.recordResistance(batteryId, valuesMohm, recordedAt);
            return result({
              entry,
              battery: options.registry.get(batteryId)!,
              healthAdvice: options.registry.healthAdvice(batteryId),
            });
          } catch (error) {
            return failure(error);
          }
        }),
    );
    server.registerTool(
      'record_battery_cycle',
      {
        title: 'Record battery charge cycle',
        description:
          'Record one or more charge cycles on a battery without changing its current charge state (default 1 cycle). Only for cycles not logged as a flight: set_battery_charge_state already adds a cycle when a charged battery is set to discharged, so do not also call this for that flight. A write: retry with the same requestId and it applies once. Italiano: registra uno o più cicli di carica su una batteria senza cambiarne lo stato attuale; non usarlo per un volo già registrato con set_battery_charge_state (da carica a scarica aggiunge già un ciclo).',
        inputSchema: {
          batteryId: z.string().min(1),
          count: z.number().int().optional(),
          requestId: z.string().min(1).max(200),
        },
        annotations: write,
      },
      async ({ batteryId, count, requestId }) =>
        once('record_battery_cycle', requestId, () => {
          try {
            return result({ battery: options.registry.recordCycle(batteryId, count) });
          } catch (error) {
            return failure(error);
          }
        }),
    );
    const spareLine = <T extends { spare: SpareRecord }>({ spare, ...line }: T) => ({
      ...line,
      newCount: spare.newCount,
      usedCount: spare.usedCount,
      places: spare.places,
      ...(spare.compatibleWith ? { compatibleWith: spare.compatibleWith } : {}),
    });
    server.registerTool(
      'add_spares',
      {
        title: 'Add spares',
        description:
          'Add spares, one or more lines: a count, a model, a category (Italian or English word, for example motors, motori, buzzer, cicalino, accessory), a place (home or warehouse, or the field bag: "the bag" is the field bag) and optionally the known models it is compatible with (it can stand in for them). The reply lists what was added where. A write: retry with the same requestId and it applies once; a refused line refuses the whole request. Italiano: aggiungi ricambi, una o più righe: quantità, modello, categoria (per esempio cicalino), posto (casa/magazzino o borsa da campo) e i modelli compatibili; la risposta elenca cosa è stato aggiunto e dove.',
        inputSchema: {
          lines: z
            .array(
              z.object({
                count: z.number().int().min(1),
                model: z.string().min(1).max(200),
                category: z.string().min(1).max(50),
                place: z.string().min(1).max(50),
                compatibleWith: z.array(z.string().min(1).max(200)).max(10).optional(),
              }),
            )
            .min(1)
            .max(50),
          requestId: z.string().min(1).max(200),
        },
        annotations: write,
      },
      async ({ lines, requestId }) =>
        once('add_spares', requestId, () => {
          try {
            return result({ added: fleet.addSpares(lines).map(spareLine) });
          } catch (error) {
            return failure(error);
          }
        }),
    );
    server.registerTool(
      'take_spare',
      {
        title: 'Take a spare out',
        description:
          'Take one new or used spare out of home (warehouse) or the field bag; refused when none is left there. A crash with a spare used goes through the crash tool instead. A write: retry with the same requestId and it applies once. Italiano: togli un ricambio nuovo o usato da casa o dalla borsa da campo; rifiutato se non ne resta nessuno.',
        inputSchema: {
          model: z.string().min(1).max(200),
          place: z.string().min(1).max(50),
          condition: z.enum(['new', 'used']),
          requestId: z.string().min(1).max(200),
        },
        annotations: write,
      },
      async ({ model, place, condition, requestId }) =>
        once('take_spare', requestId, () => {
          try {
            const spare = fleet.takeSpare(model, place, condition);
            return result({
              taken: spareLine({ componentModel: spare.componentModel, category: spare.category, place: normalizeSparePlace(place), condition, spare }),
            });
          } catch (error) {
            return failure(error);
          }
        }),
    );
    server.registerTool(
      'log_crash',
      {
        title: 'Log a crash',
        description:
          'Log a crash of a drone (by name): the part category, its position, the damage, and optionally the spare used (new or used) and when it happened. The part is marked damaged, also when a spare is named, until record_part_repair; a spare used is counted out of the spares. A write: retry with the same requestId and it applies once. Italiano: registra un crash di un drone (per nome): categoria e posizione del componente, danno ed eventualmente il ricambio usato (nuovo o usato) e quando è successo.',
        inputSchema: {
          drone: z.string().min(1).max(100),
          category: z.string().min(1).max(50),
          position: z.string().min(1).max(50),
          damage: z.string().min(1).max(500),
          spareUsed: z.enum(['new', 'used']).optional(),
          crashedAt: z.iso.datetime().optional(),
          requestId: z.string().min(1).max(200),
        },
        annotations: write,
      },
      async ({ drone, category, position, damage, spareUsed, crashedAt, requestId }) =>
        once('log_crash', requestId, () => {
          try {
            const crash = fleet.recordCrash({ droneName: drone, category, position, damage, spareUsed, crashedAt });
            const owner = fleet.getDrone(crash.droneId);
            return result({ crash: { ...crash, droneName: owner?.name ?? crash.droneId } });
          } catch (error) {
            return failure(error);
          }
        }),
    );
    server.registerTool(
      'record_part_repair',
      {
        title: 'Record a repaired or replaced part',
        description:
          'Record that a drone\'s part (drone by id or name, part category, position) was repaired or replaced after a crash: it is installed again and no longer blocks the pre-flight check. Give model when a new part was fitted, also one of the same model; leave it out when the same part was repaired. repairedAt (default now) must be after the crash. No spare is counted: log_crash with spareUsed, or take_spare, already does. A crash that named a spare still needs this once the part is fitted. A write: retry with the same requestId and it applies once. Italiano: registra che un componente di un drone è stato riparato o sostituito dopo un crash: torna installato e non blocca più il controllo pre-volo. Indica il modello se è stato montato un pezzo nuovo; nessun ricambio viene scalato.',
        inputSchema: {
          drone: z.string().min(1).max(100),
          category: z.string().min(1).max(50),
          position: z.string().min(1).max(50),
          model: z.string().min(1).max(200).optional(),
          repairedAt: z.iso.datetime().optional(),
          requestId: z.string().min(1).max(200),
        },
        annotations: write,
      },
      async ({ requestId, ...input }) =>
        once('record_part_repair', requestId, () => {
          try {
            const part = fleet.repairPart(input);
            return result({ part: { ...part, droneName: fleet.getDrone(part.droneId)?.name ?? part.droneId } });
          } catch (error) {
            return failure(error);
          }
        }),
    );
    const text = (max: number) => z.string().trim().min(1).max(max);
    server.registerTool(
      'import_build',
      {
        title: 'Import a build',
        description:
          'Save an FPV drone build note: its name, the citation it comes from, its components (role and model) and optionally its cited wiring (from component and pad to component and pad, UART, verified). Importing a build with the same name again replaces its components and wiring. A write: retry with the same requestId and it applies once. Italiano: salva una build FPV con nome, fonte citata, componenti (ruolo e modello) ed eventualmente i collegamenti citati; reimportarla con lo stesso nome la sostituisce.',
        inputSchema: {
          name: text(200),
          sourceRef: text(500),
          notes: z.string().max(2000).optional(),
          components: z.array(z.object({ role: text(50), model: text(200), sourceRef: text(500).optional(), notes: z.string().max(500).optional() })).min(1).max(50),
          wiring: z
            .array(
              z.object({
                fromComponent: text(200),
                fromPad: text(50),
                toComponent: text(200),
                toPad: text(50),
                uart: z.string().max(20).optional(),
                sourceRef: text(500).optional(),
                verified: z.boolean().optional(),
                notes: z.string().max(500).optional(),
              }),
            )
            .max(100)
            .optional(),
          requestId: text(200),
        },
        annotations: write,
      },
      async ({ requestId, ...input }) =>
        once('import_build', requestId, () => {
          try {
            return result({ ...builds.importBuild(input) });
          } catch (error) {
            return failure(error);
          }
        }),
    );
    server.registerTool(
      'add_doc',
      {
        title: 'Add a manufacturer doc',
        description:
          'Register a cited manufacturer pinout document for an FPV component model: title, citation and pads with their signal (tx, rx, power_5v, power_vbat, gnd, boot, sbus, video, other) and optional UART. Adding a doc for the same model again replaces it. A write: retry with the same requestId and it applies once. Italiano: registra il documento del produttore con la piedinatura di un componente FPV (pad, segnale, UART), con la fonte citata.',
        inputSchema: {
          model: text(200),
          title: text(200),
          sourceRef: text(500),
          pinouts: z.array(z.object({ pad: text(50), signal: z.enum(PINOUT_SIGNALS), uart: z.string().max(20).optional(), notes: z.string().max(500).optional() })).max(200),
          requestId: text(200),
        },
        annotations: write,
      },
      async ({ requestId, ...input }) =>
        once('add_doc', requestId, () => {
          try {
            return result({ ...docs.registerManufacturerDoc(input) });
          } catch (error) {
            return failure(error);
          }
        }),
    );
    server.registerTool(
      'wiring_answer',
      {
        title: 'Wiring answer',
        description:
          'Answer how to wire two FPV components (by model), from a saved build\'s cited wiring when buildName is given, else from two cited manufacturer docs; when neither says, known is false and nothing is guessed. Italiano: rispondi come collegare due componenti FPV dai collegamenti citati di una build salvata o da due documenti del produttore; se le fonti non lo dicono, known è false e non si indovina.',
        inputSchema: { buildName: text(200).optional(), fromModel: text(200), toModel: text(200) },
        annotations: readOnly,
      },
      async (query) => result({ ...answerWiring(builds, docs, query) }),
    );
    server.registerTool(
      'add_drone_like',
      {
        title: 'Add a drone built like another',
        description:
          'Add a new drone with a name, built like a named drone of the same model: its frame, model and current parts are copied and counted, with an optional preferred colour (used for its printed parts). No spare is taken from home or the field bag. When model is given it must be the source drone\'s. A write: retry with the same requestId and it applies once. Italiano: aggiungi un drone nuovo costruito come un altro dello stesso modello, con il suo colore; nessun ricambio viene preso.',
        inputSchema: {
          name: z.string().min(1).max(100),
          like: z.string().min(1).max(100),
          model: z.string().min(1).max(100).optional(),
          colour: z.string().min(1).max(50).optional(),
          requestId: z.string().min(1).max(200),
        },
        annotations: write,
      },
      async ({ name, like, model, colour, requestId }) =>
        once('add_drone_like', requestId, () => {
          try {
            const built = fleet.addDroneLike({ name, like, model, colour });
            return result({
              drone: publicDrone(built.drone),
              model: built.model?.name,
              parts: built.parts.map(({ category, position, componentModel }) => ({ category, position, componentModel })),
              partCount: built.parts.length,
            });
          } catch (error) {
            return failure(error);
          }
        }),
    );
    server.registerTool(
      'set_drone_colour',
      {
        title: 'Set a drone colour',
        description:
          'Set a drone\'s preferred colour (by id or name), used for its printed parts. A write: retry with the same requestId and it applies once. Italiano: imposta il colore preferito di un drone, usato per le sue parti stampate.',
        inputSchema: {
          drone: z.string().min(1).max(100),
          colour: z.string().min(1).max(50),
          requestId: z.string().min(1).max(200),
        },
        annotations: write,
      },
      async ({ drone, colour, requestId }) =>
        once('set_drone_colour', requestId, () => {
          try {
            return result({ drone: publicDrone(fleet.setDroneColour(drone, colour)) });
          } catch (error) {
            return failure(error);
          }
        }),
    );
    // B-012-T02: the link F-027-T01 stores, until now set only by a script with the service stopped.
    server.registerTool(
      'set_drone_blueprint',
      {
        title: 'Link a drone to its blueprint',
        description:
          'Name the 🏗️ Blueprints blueprint and version a drone (by id or name) is built from: the blueprint id (a slug such as example-frame) and a version number such as 5.1. Setting it again replaces the link. A write: retry with the same requestId and it applies once. Italiano: indica il blueprint e la versione da cui è costruito un drone (per esempio example-frame, versione 5.1); impostarlo di nuovo sostituisce il collegamento.',
        inputSchema: {
          drone: z.string().min(1).max(100),
          blueprint: z.string().min(1).max(100),
          version: z.string().min(1).max(20),
          requestId: z.string().min(1).max(200),
        },
        annotations: write,
      },
      async ({ drone, blueprint, version, requestId }) =>
        once('set_drone_blueprint', requestId, () => {
          try {
            return result({ drone: publicDrone(fleet.setDroneBlueprint(drone, { id: blueprint, version })) });
          } catch (error) {
            return failure(error);
          }
        }),
    );
    server.registerTool(
      'list_drone_log',
      {
        title: 'List drone log entries',
        description:
          'List per-drone maintenance and check log entries, newest first (default 20, at most 100), optionally filtered by drone (name or id) and kind (check, repair, note). Italiano: elenca le voci del log di manutenzione e controllo dei droni, dalla più recente (20 di default, massimo 100), filtrabili per drone e tipo (check, repair, note).',
        inputSchema: {
          drone: z.string().min(1).max(100).optional(),
          kind: z.enum(['check', 'repair', 'note']).optional(),
          limit: z.number().int().min(1).max(100).optional(),
        },
        annotations: readOnly,
      },
      async ({ drone, kind, limit }) => {
        const names = new Map(fleet.listDrones().map((d) => [d.id, d.name]));
        const entries = fleet
          .listDroneLog({
            ...(drone ? { drone } : {}),
            ...(kind ? { kind } : {}),
          })
          .slice(0, limit ?? 20)
          .map((entry) => ({ ...entry, droneName: names.get(entry.droneId) ?? entry.droneId }));
        return result({ entries });
      },
    );
    server.registerTool(
      'add_drone_log',
      {
        title: 'Add a drone log entry',
        description:
          'Record a per-drone log entry (kind: check, repair or note) with text, optional part and optional date. A write: retry with the same requestId and it applies once. Italiano: aggiungi una voce al log di un drone (tipo: check per controllo, repair per riparazione, note per nota) con testo, componente opzionale e data opzionale.',
        inputSchema: {
          drone: z.string().min(1).max(100),
          text: z.string().min(1).max(1000),
          kind: z.enum(['check', 'repair', 'note']).optional(),
          part: z.string().min(1).max(200).optional(),
          date: z.string().min(1).max(40).optional(),
          requestId: z.string().min(1).max(200),
        },
        annotations: write,
      },
      async ({ drone, text, kind, part, date, requestId }) =>
        once('add_drone_log', requestId, () => {
          try {
            const entry = fleet.addDroneLog({ drone, text, kind, part, date });
            const owner = fleet.getDrone(entry.droneId);
            return result({
              entry: { ...entry, droneName: owner?.name ?? entry.droneId },
            });
          } catch (error) {
            return failure(error);
          }
        }),
    );
    return server;
  };

  const handler = toNodeHandler(createMcpHandler(() => createServerInstance(), { legacy: 'stateless' }));

  return (request: IncomingMessage, response: ServerResponse): Promise<void> => {
    if (request.url !== '/fpvbuddy/mcp' && request.url !== '/mcp') {
      reject(response, 404, 'Not found');
      return Promise.resolve();
    }
    if (!validRequest(request, allowedHost)) {
      reject(response, 403, 'Host or Origin is not allowed');
      return Promise.resolve();
    }
    return handler(request, response);
  };
}

export function startFpvBuddyMcpServer(): void {
  const allowedHost = process.env['FPVBUDDY_MCP_HOST'];
  if (!allowedHost) throw new Error('Set FPVBUDDY_MCP_HOST to this Mac’s tailnet DNS name before starting.');
  const portValue = process.env['FPVBUDDY_MCP_PORT'] ?? '8787';
  const port = Number(portValue);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('FPVBUDDY_MCP_PORT must be a valid TCP port.');

  const dataDir = resolveDataDir(process.env);
  const store = openFpvBuddyStore<ToolResult>(dataDir);
  // F-013-T05: the fallback's lines go to the service log (assumption recorded in F-013).
  const options: FpvBuddyMcpOptions = { ...store, allowedHost, showLine: (line) => process.stdout.write(`storage reminder: ${line}\n`) };
  const handler = createFpvBuddyMcpHandler(options);
  // F-016-T03: the nightly checked snapshot and its off-host copies.
  const snapshot = createSnapshotSchedule({ dataDir, backupDirs: resolveBackupDirs(process.env), log: (line) => process.stderr.write(`${line}\n`) });
  // B-012-T01: the checkout this build came from (dist/mcp/tools/ -> the repository root); its stamp is read once, at start.
  const repository = fileURLToPath(new URL('../../..', import.meta.url));
  const stamp = readBuildStamp(join(repository, BUILD_STAMP));
  const buildCheck = createBuildCheck({ repository, stamp, log: (line) => process.stderr.write(`${line}\n`) });
  setInterval(() => {
    tickStorageReminderFallback(options);
    snapshot(new Date());
    buildCheck(new Date());
  }, 60_000).unref();
  const server = createServer((request, response) => void handler(request, response));
  server.listen(port, '127.0.0.1', () => {
    process.stdout.write(`FPVBuddy MCP listening on 127.0.0.1:${port}/fpvbuddy/mcp for ${allowedHost}, data in ${dataDir}, build ${stamp ? `${stamp.commit.slice(0, 7)} of ${stamp.builtAt}` : 'not stamped'}\n`);
  });
}

if (process.argv[1]?.endsWith('/fpvbuddy-mcp.js')) startFpvBuddyMcpServer();
