import type { BatteryRegistry } from './batteries.js';
import { evaluateBatteryHealth } from './battery-health.js';
import { DEFAULT_STORAGE_ALERT_TIME_ZONE } from './battery-storage-alerts.js';
import {
  buildRefillFromStockList,
  buildShoppingList,
  buildToPrintList,
  normalizeSpareCategory,
  type FleetStore,
} from './fleet.js';
import type { BatteryChargeState } from './storage.js';

export type PreflightVerdict = 'ok' | 'attenzione' | 'bloccante';

export interface PreflightBilingualLabel {
  en: string;
  it: string;
  descriptionEn: string;
  descriptionIt: string;
}

export type PreflightBatteryFlag =
  | 'health_retire'
  | 'health_warning'
  | 'damage_note'
  | 'resistance_check_due'
  | 'not_charged'
  | 'storage_alert_open';

export type PreflightDroneFlag = 'damaged_part' | 'unresolved_crash';

export type PreflightSpareFlag =
  | 'below_minimum'
  | 'consumable_reorder'
  | 'refill_field_bag'
  | 'to_print'
  | 'zero_stock'
  | 'ordered';

export interface PreflightBatteryItem {
  id: string;
  label: string;
  verdict: PreflightVerdict;
  currentState: BatteryChargeState;
  flags: PreflightBatteryFlag[];
  reasonIt: string;
  reasonEn: string;
}

export interface PreflightDroneItem {
  id: string;
  name: string;
  verdict: PreflightVerdict;
  flags: PreflightDroneFlag[];
  reasonIt: string;
  reasonEn: string;
}

export interface PreflightSpareItem {
  id: string;
  componentModel: string;
  category: string;
  verdict: PreflightVerdict;
  flags: PreflightSpareFlag[];
  reasonIt: string;
  reasonEn: string;
}

export interface PreflightAssessment {
  assessedAt: string;
  overallVerdict: PreflightVerdict;
  labels: {
    overallVerdict: PreflightBilingualLabel;
    batteries: PreflightBilingualLabel;
    drones: PreflightBilingualLabel;
    spares: PreflightBilingualLabel;
  };
  batteries: PreflightBatteryItem[];
  drones: PreflightDroneItem[];
  spares: PreflightSpareItem[];
}

export interface PreflightInput {
  batteries: BatteryRegistry;
  fleet: FleetStore;
}

export interface PreflightOptions {
  now?: Date;
  timeZone?: string;
}

const PREFLIGHT_LABELS: PreflightAssessment['labels'] = {
  overallVerdict: {
    en: 'Overall verdict',
    it: 'Esito complessivo',
    descriptionEn:
      'Highest severity across batteries, drones, and spares (ok, attenzione, bloccante).',
    descriptionIt: 'Gravità massima tra batterie, droni e ricambi (ok, attenzione, bloccante).',
  },
  batteries: {
    en: 'Batteries',
    it: 'Batterie',
    descriptionEn:
      'Readiness, health, resistance check status, and storage status per active battery.',
    descriptionIt:
      'Prontezza, salute, controllo resistenza interna e stato storage per ogni batteria attiva.',
  },
  drones: {
    en: 'Drones',
    it: 'Droni',
    descriptionEn: 'Flight readiness per drone based on damaged parts and unresolved crashes.',
    descriptionIt:
      'Prontezza al volo per ogni drone in base a parti danneggiate e crash non risolti.',
  },
  spares: {
    en: 'Spares',
    it: 'Ricambi',
    descriptionEn:
      'Stock level, field-bag refill needs, shopping needs, and printed spares to print.',
    descriptionIt:
      'Scorte a casa, rifornimento borsa campo, ricambi da ordinare e parti stampate da stampare.',
  },
};

const DAMAGE_NOTE_RE =
  /\b(?:damag\w*|dannegg\w*|dent\w*|ammacc\w*|punctur\w*|forat\w*|puff\w*|gonfi\w*|crash\w*|scontr\w*|urto|crep\w*|crack\w*|rotta|rotto)\b/i;

function severityRank(verdict: PreflightVerdict): number {
  return verdict === 'bloccante' ? 2 : verdict === 'attenzione' ? 1 : 0;
}

function maxVerdict(a: PreflightVerdict, b: PreflightVerdict): PreflightVerdict {
  return severityRank(a) >= severityRank(b) ? a : b;
}

/**
 * Deterministic, read-only pre-flight assessment across active batteries, drones, and spares
 * (`F-024-T02`). Uses only the existing `F-005`, `F-010`, and `F-013` rules and thresholds.
 */
export function assessPreflight(
  input: PreflightInput,
  options: PreflightOptions = {},
): PreflightAssessment {
  const now = options.now ?? new Date();
  const timeZone = options.timeZone?.trim() || DEFAULT_STORAGE_ALERT_TIME_ZONE;

  const dueChecksById = new Map(
    input.batteries.dueResistanceChecks(now).map((check) => [check.battery.id, check]),
  );
  const storageAlertsById = new Map(
    input.batteries
      .openStorageAlerts({ now, timeZone, language: 'it' })
      .map((a) => [a.subject.id, a]),
  );

  const batteryItems: PreflightBatteryItem[] = [];
  for (const battery of input.batteries.list()) {
    if (battery.retiredAt) continue;
    const flags: PreflightBatteryFlag[] = [];
    const reasonsIt: string[] = [];
    const reasonsEn: string[] = [];
    let verdict: PreflightVerdict = 'ok';

    const health = evaluateBatteryHealth(battery, input.batteries.resistanceHistory(battery.id), {
      language: 'it',
    });
    if (health.status === 'retire') {
      flags.push('health_retire');
      verdict = maxVerdict(verdict, 'bloccante');
      reasonsIt.push('Resistenza interna oltre soglia di ritiro.');
      reasonsEn.push('Internal resistance past retirement threshold.');
    } else if (health.status === 'warning' || health.status === 'strong_warning') {
      flags.push('health_warning');
      verdict = maxVerdict(verdict, 'attenzione');
      reasonsIt.push('Resistenza interna degradata o squilibrata.');
      reasonsEn.push('Degraded or imbalanced internal resistance.');
    }

    const damageNote = input.batteries.notes(battery.id).find((n) => DAMAGE_NOTE_RE.test(n.note));
    if (damageNote) {
      flags.push('damage_note');
      verdict = maxVerdict(verdict, 'bloccante');
      reasonsIt.push(`Nota danno: ${damageNote.note}.`);
      reasonsEn.push(`Damage note: ${damageNote.note}.`);
    }

    const dueCheck = dueChecksById.get(battery.id);
    if (dueCheck) {
      flags.push('resistance_check_due');
      verdict = maxVerdict(verdict, 'attenzione');
      reasonsIt.push('Controllo resistenza interna scaduto.');
      reasonsEn.push('Internal resistance check is overdue.');
    }

    if (battery.currentState !== 'charged') {
      flags.push('not_charged');
      verdict = maxVerdict(verdict, 'attenzione');
      if (battery.currentState === 'stored') {
        reasonsIt.push('In storage: da caricare prima del volo.');
        reasonsEn.push('In storage: needs charging before flight.');
      } else {
        reasonsIt.push('Scarica: da caricare (o mettere in storage).');
        reasonsEn.push('Discharged: needs charging (or storage charge).');
      }
    }

    if (storageAlertsById.has(battery.id)) {
      flags.push('storage_alert_open');
      verdict = maxVerdict(verdict, 'attenzione');
      reasonsIt.push('Allarme storage aperto.');
      reasonsEn.push('Open storage reminder alert.');
    }

    batteryItems.push({
      id: battery.id,
      label: battery.label,
      verdict,
      currentState: battery.currentState,
      flags,
      reasonIt: reasonsIt.length ? reasonsIt.join(' ') : 'Carica e pronta al volo.',
      reasonEn: reasonsEn.length ? reasonsEn.join(' ') : 'Charged and ready to fly.',
    });
  }

  const droneItems: PreflightDroneItem[] = [];
  for (const drone of input.fleet.listDrones()) {
    const liveParts = input.fleet.listParts(drone.id).filter((p) => p.status !== 'removed');
    const damagedParts = liveParts.filter((p) => p.status === 'damaged');
    const crashes = input.fleet.listCrashes({ droneName: drone.name });

    const unresolvedCrashes = crashes.filter((crash) => {
      const crashMs = Date.parse(crash.crashedAt);
      const matchingLive = liveParts.find(
        (p) => p.category === crash.category && p.position === crash.position,
      );
      if (!matchingLive) return true;
      if (matchingLive.status === 'damaged') return false; // already reported under damaged_part
      const installedMs = Date.parse(matchingLive.installedAt);
      return !Number.isFinite(installedMs) || !Number.isFinite(crashMs) || installedMs <= crashMs;
    });

    const flags: PreflightDroneFlag[] = [];
    const reasonsIt: string[] = [];
    const reasonsEn: string[] = [];
    let verdict: PreflightVerdict = 'ok';

    if (damagedParts.length > 0) {
      flags.push('damaged_part');
      verdict = maxVerdict(verdict, 'bloccante');
      const desc = damagedParts.map((p) => `${p.category} (${p.position})`).join(', ');
      reasonsIt.push(`Parti danneggiate: ${desc}.`);
      reasonsEn.push(`Damaged parts: ${desc}.`);
    }

    if (unresolvedCrashes.length > 0) {
      flags.push('unresolved_crash');
      verdict = maxVerdict(verdict, 'attenzione');
      const desc = unresolvedCrashes.map((c) => `${c.category} (${c.position})`).join(', ');
      reasonsIt.push(`Crash non risolto: ${desc}.`);
      reasonsEn.push(`Unresolved crash: ${desc}.`);
    }

    droneItems.push({
      id: drone.id,
      name: drone.name,
      verdict,
      flags,
      reasonIt: reasonsIt.length ? reasonsIt.join(' ') : 'Nessun danno o crash aperto.',
      reasonEn: reasonsEn.length ? reasonsEn.join(' ') : 'No damaged parts or open crashes.',
    });
  }

  const allSpares = input.fleet.listSpares();
  const refillById = new Map(
    buildRefillFromStockList(allSpares).map((item) => [item.spare.id, item]),
  );
  const shoppingById = new Map(buildShoppingList(allSpares).map((item) => [item.spare.id, item]));
  const toPrintById = new Map(buildToPrintList(allSpares).map((item) => [item.spare.id, item]));

  const spareItems: PreflightSpareItem[] = [];
  for (const spare of allSpares) {
    const flags: PreflightSpareFlag[] = [];
    const reasonsIt: string[] = [];
    const reasonsEn: string[] = [];
    let verdict: PreflightVerdict = 'ok';

    const refill = refillById.get(spare.id);
    const shopping = shoppingById.get(spare.id);
    const toPrint = toPrintById.get(spare.id);

    if (refill) {
      flags.push('refill_field_bag');
      verdict = maxVerdict(verdict, 'attenzione');
      reasonsIt.push(
        `Borsa campo sotto minimo (${refill.currentFieldBag}/${refill.minimumFieldBag}); sposta ${refill.canRefill} da casa.`,
      );
      reasonsEn.push(
        `Field bag below minimum (${refill.currentFieldBag}/${refill.minimumFieldBag}); move ${refill.canRefill} from home stock.`,
      );
    }

    if (shopping) {
      if (shopping.reason === 'consumable_reorder') {
        flags.push('consumable_reorder');
        verdict = maxVerdict(verdict, 'attenzione');
        reasonsIt.push('Consumabile da riordinare.');
        reasonsEn.push('Consumable needs reorder.');
      } else {
        flags.push('below_minimum');
        verdict = maxVerdict(verdict, 'attenzione');
        reasonsIt.push(`Scorta sotto minimo (mancano ${shopping.needed ?? 1}).`);
        reasonsEn.push(`Stock below minimum (${shopping.needed ?? 1} needed).`);
      }
    }

    if (toPrint) {
      flags.push('to_print');
      verdict = maxVerdict(verdict, 'attenzione');
      reasonsIt.push('Parte stampata a zero: da stampare.');
      reasonsEn.push('Printed spare at zero: needs printing.');
    }

    if (spare.ordered) {
      flags.push('ordered');
      reasonsIt.push('Già ordinato.');
      reasonsEn.push('Already ordered.');
    } else if (
      verdict === 'ok' &&
      normalizeSpareCategory(spare.category) !== 'printed' &&
      spare.consumableLevel === undefined &&
      spare.minimums === undefined &&
      spare.newCount + spare.usedCount === 0
    ) {
      flags.push('zero_stock');
      verdict = maxVerdict(verdict, 'attenzione');
      reasonsIt.push('Nessun ricambio disponibile (0).');
      reasonsEn.push('No spare in stock (0).');
    }

    spareItems.push({
      id: spare.id,
      componentModel: spare.componentModel,
      category: spare.category,
      verdict,
      flags,
      reasonIt: reasonsIt.length ? reasonsIt.join(' ') : 'Scorta disponibile.',
      reasonEn: reasonsEn.length ? reasonsEn.join(' ') : 'In stock.',
    });
  }

  let overallVerdict: PreflightVerdict = 'ok';
  for (const item of [...batteryItems, ...droneItems, ...spareItems]) {
    overallVerdict = maxVerdict(overallVerdict, item.verdict);
  }

  return {
    assessedAt: now.toISOString(),
    overallVerdict,
    labels: PREFLIGHT_LABELS,
    batteries: batteryItems,
    drones: droneItems,
    spares: spareItems,
  };
}

/** One battery, drone or spare in the short answer: what is wrong with it as flags, never as text. */
export interface PreflightAnswerItem<Flag extends string> {
  id: string;
  verdict: PreflightVerdict;
  flags: Flag[];
}

/** The pre-flight answer for the pages (F-117-T12): no name, reason or note, only ids and flags. */
export interface PreflightAnswer {
  verdict: PreflightVerdict;
  batteries: PreflightAnswerItem<PreflightBatteryFlag>[];
  drones: PreflightAnswerItem<PreflightDroneFlag>[];
  /** Only the spares that need something. */
  spares: PreflightAnswerItem<PreflightSpareFlag>[];
}

function short<Flag extends string>(item: PreflightAnswerItem<Flag>): PreflightAnswerItem<Flag> {
  return { id: item.id, verdict: item.verdict, flags: item.flags };
}

/** An assessment as the short answer. */
export function preflightAnswer(assessment: PreflightAssessment): PreflightAnswer {
  return {
    verdict: assessment.overallVerdict,
    batteries: assessment.batteries.map(short),
    drones: assessment.drones.map(short),
    spares: assessment.spares.filter((spare) => spare.verdict !== 'ok').map(short),
  };
}
