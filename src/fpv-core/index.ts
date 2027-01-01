/**
 * Public entry point of the FPV core package.
 *
 * The package stays plain TypeScript: no Angular, no app code, no browser or Node globals,
 * so the FPVBuddy app and any other consumer can use it the same way.
 */

/** Name under which consumers import the core. */
export const FPV_CORE_PACKAGE = '@fpvbuddy/fpv-core';

export {
  createInMemoryBatteryStorage,
  type BatteryChargeState,
  type BatteryNoteEntry,
  type BatteryRecord,
  type BatteryResistanceEntry,
  type BatteryStorage,
  type BatteryUsageEntry,
  type StoredBattery,
} from './storage.js';

export {
  BatteryRegistry,
  RESISTANCE_CHECK_INTERVAL_CYCLES,
  RESISTANCE_CHECK_INTERVAL_DAYS,
  formatBatteryStateLines,
  formatDueResistancePrompt,
  parseBatteryChatCommand,
  parseBatteryStatusPhrase,
  parseResistanceValues,
  type BatteryChatResult,
  type BatteryImportResult,
  type BatteryRegistryOptions,
  type BatteryStateSummaryRow,
  type DueResistanceCheck,
  type DueResistancePrompt,
  type OneMoreBatteryExport,
  type ParsedBatteryChatCommand,
  type RegisterBatteryInput,
} from './batteries.js';

export {
  GROWTH_STRONG_WARNING_PCT,
  GROWTH_WARNING_PCT,
  PACK_SPREAD_STRONG_WARNING_PCT,
  PACK_SPREAD_WARNING_PCT,
  TATTU_RLINE_V6_1480_6S_PROFILE,
  buildBatteryDashboardCards,
  buildCellResistanceSeries,
  defaultRetirementMohm,
  evaluateBatteryHealth,
  matchBatteryModelProfile,
  type BatteryCellFinding,
  type BatteryDashboardCard,
  type BatteryHealthReport,
  type BatteryHealthSeverity,
  type BatteryModelProfile,
  type BatteryResistanceSeries,
  type CellResistanceSeries,
} from './battery-health.js';

export { countCyclesPerWeek, type WeeklyCycles } from './battery-cycles-per-week.js';

export {
  DISCHARGED_RED_DAYS,
  buildStateStretches,
  stateFigures,
  type StateColour,
  type StateFigures,
  type StateStretch,
  type StateStretches,
  type StateStretchOptions,
  type StretchPart,
} from './battery-states-over-time.js';

export {
  DEFAULT_STORAGE_ALERT_TIME_ZONE,
  STORAGE_ALERT_FOLLOWUP_DAYS,
  STORAGE_ALERT_TIME,
  computeBatteryStorageAlert,
  computeOpenStorageAlerts,
  formatStorageAlertMessage,
  storageAlertsEnvelope,
  type BatteryStorageAlert,
  type StorageAlertOptions,
  type StorageAlertsEnvelope,
} from './battery-storage-alerts.js';

export {
  DRONE_LOG_KINDS,
  createInMemoryFleetStorage,
  type ConsumableLevel,
  type CrashFilter,
  type CrashRecord,
  type DroneLogEntry,
  type DroneLogFilter,
  type DroneLogKind,
  type DroneModelRecord,
  type DronePartRecord,
  type DroneRecord,
  type FleetStorage,
  type BlueprintRef,
  type PartStatus,
  type PrintedPartSide,
  type PrintedSpareDetails,
  type SpareMinimums,
  type SpareOrder,
  type SparePlace,
  type SparePlaces,
  type SpareRecord,
} from './fleet-storage.js';

export {
  EXTENDED_SPARE_CATEGORIES,
  FleetStore,
  PART_CATEGORIES,
  QUAD_POSITIONS,
  SPARE_CATEGORIES,
  buildRefillFromStockList,
  buildShoppingList,
  buildToPrintList,
  defaultPartPositions,
  formatPrintedSpareKey,
  normalizePartCategory,
  normalizePosition,
  normalizeSpareCategory,
  parseFleetImport,
  recordBatteryDamageNote,
  resolvePartName,
  separateFleetImportPrintedFields,
  type BatteryDamageLinkInput,
  type BatteryDamageLinkResult,
  type FleetImportDrone,
  type FleetImportFile,
  type FleetImportModel,
  type FleetImportPart,
  type FleetImportReport,
  type FleetImportSpare,
  type FleetStoreOptions,
  type ImportedPrintedPart,
  type RefillFromStockItem,
  type SeparatedFleetImport,
  type ShoppingListItem,
  type ShoppingListReason,
  type ToPrintItem,
  type UpsertSpareInput,
  type AddDroneLogInput,
  type AddSpareLine,
  type AddedSpareLine,
} from './fleet.js';

export {
  NERV_EXPORT_FORMAT,
  NERV_EXPORT_VERSION,
  NERV_PHOTO_SUBJECTS,
  NERV_TABLES,
  parseNervExport,
  type NervExport,
  type NervPinout,
  type NervRow,
  type NervTable,
} from './nerv-export.js';

export {
  assessPreflight,
  preflightAnswer,
  type PreflightAnswer,
  type PreflightAnswerItem,
  type PreflightAssessment,
  type PreflightBatteryFlag,
  type PreflightBatteryItem,
  type PreflightBilingualLabel,
  type PreflightDroneFlag,
  type PreflightDroneItem,
  type PreflightInput,
  type PreflightOptions,
  type PreflightSpareFlag,
  type PreflightSpareItem,
  type PreflightVerdict,
} from './preflight.js';

export {
  BuildStore,
  createInMemoryBuildStorage,
  normalizeBuildText,
  type BuildComponentInput,
  type BuildComponentRecord,
  type BuildRecord,
  type BuildStorage,
  type BuildStoreOptions,
  type BuildWiringInput,
  type BuildWiringRecord,
  type SavedBuild,
} from './builds.js';

export {
  DIYFPV_BUILDER_ORIGIN,
  parseDiyfpvBuild,
  type DiyfpvBuildRead,
  type PageTables,
} from './diyfpv-build.js';

export {
  ManufacturerDocStore,
  answerWiring,
  createInMemoryManufacturerDocStorage,
  type ManufacturerDocRecord,
  type ManufacturerDocStorage,
  type PinoutEntry,
  type WiringAnswer,
} from './build-docs.js';

export {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_STORAGE_KEY,
  loadLocale,
  fleetName,
  messages,
  parseLocale,
  saveLocale,
  translate,
  type Locale,
  type LocaleStore,
  type MessageKey,
} from './messages.js';

export {
  STORAGE_READ_STALE_MS,
  initialStorageReminderFallback,
  recordStorageAlertsRead,
  storageReminderFallbackTick,
  type StorageReminderFallbackResult,
  type StorageReminderFallbackState,
} from './storage-reminder-fallback.js';

export {
  analyzeBlackboxVibration,
  parseBlackboxCsv,
  type AxisSpectrumSummary,
  type BlackboxSample,
  type MotorSummary,
  type VibrationCandidate,
  type VibrationReport,
} from './blackbox.js';

export {
  NERV_TABLES_NOT_IMPORTED,
  planNervImport,
  type NervImportExisting,
  type NervImportPlan,
  type NervImportWrites,
} from './nerv-import.js';

export {
  buildStoreSnapshot,
  hydrateStoreSnapshot,
  parseStoreSnapshot,
  type FpvBuddyStoreSnapshot,
} from './store-snapshot.js';

export {
  dronePartStates,
  drawnPartSlots,
  drawnPartState,
  parseBlueprintDrawing,
  type BlueprintDrawing,
  type DrawnPart,
  type DronePartState,
} from './drone-drawing.js';
