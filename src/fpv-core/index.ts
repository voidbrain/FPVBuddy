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
  defaultRetirementMohm,
  evaluateBatteryHealth,
  matchBatteryModelProfile,
  type BatteryCellFinding,
  type BatteryDashboardCard,
  type BatteryHealthReport,
  type BatteryHealthSeverity,
  type BatteryModelProfile,
} from './battery-health.js';

export {
  DEFAULT_STORAGE_ALERT_TIME_ZONE,
  STORAGE_ALERT_FOLLOWUP_DAYS,
  STORAGE_ALERT_TIME,
  computeBatteryStorageAlert,
  computeOpenStorageAlerts,
  formatStorageAlertMessage,
  type BatteryStorageAlert,
  type StorageAlertLevel,
  type StorageAlertOptions,
  type StorageAlertStage,
} from './battery-storage-alerts.js';

export {
  createInMemoryFleetStorage,
  type ConsumableLevel,
  type CrashFilter,
  type CrashRecord,
  type DroneModelRecord,
  type DronePartRecord,
  type DroneRecord,
  type FleetStorage,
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
} from './fleet.js';

export {
  assessPreflight,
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
  NERV_EXPORT_TABLES,
  parseNervExport,
  type NervExport,
  type NervExportBattery,
  type NervExportBatteryNote,
  type NervExportBatteryResistance,
  type NervExportBatteryUsage,
  type NervExportBuild,
  type NervExportBuildComponent,
  type NervExportBuildWiring,
  type NervExportCrash,
  type NervExportDrone,
  type NervExportDroneModel,
  type NervExportDroneModelLink,
  type NervExportDronePart,
  type NervExportManufacturerDoc,
  type NervExportPhoto,
  type NervExportPhotoOwnerKind,
  type NervExportSpare,
  type NervExportTable,
} from './nerv-export.js';
