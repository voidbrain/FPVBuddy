import { Injectable } from '@angular/core';
import { BatteryRegistry } from '../../fpv-core/index';

/** Invented demo packs: the app has no battery storage yet, so the registry starts with these. */
function seedDemoBatteries(registry: BatteryRegistry): void {
  const base = { purchaseDate: '2026-01-10', recordedAt: '2026-01-10T10:00:00.000Z' };
  registry.register({
    ...base,
    id: 'bat-1',
    packNumber: 1,
    brand: 'Tattu',
    batteryType: 'R-Line 4S',
    cellCount: 4,
    capacityMah: 1300,
    initialState: 'charged',
    initialResistanceMohm: [4.1, 4.2, 4.1, 4.3],
  });
  registry.recordCycle('bat-1', 12);
  registry.recordResistance('bat-1', [4.6, 4.7, 4.5, 4.9], '2026-03-01T10:00:00.000Z');
  registry.register({
    ...base,
    id: 'bat-2',
    packNumber: 2,
    brand: 'Tattu',
    batteryType: 'R-Line 4S',
    cellCount: 4,
    capacityMah: 1300,
    initialState: 'charged',
    allowPendingResistance: true,
  });
  registry.register({
    ...base,
    id: 'bat-15',
    packNumber: 15,
    brand: 'GNB',
    batteryType: '6S 120C',
    cellCount: 6,
    capacityMah: 1100,
    initialState: 'stored',
    initialResistanceMohm: [3.2, 3.2, 3.3, 3.1, 3.2, 3.3],
  });
  registry.register({
    ...base,
    id: 'bat-9',
    packNumber: 9,
    brand: 'Lumenier',
    batteryType: 'Indestructible 4S',
    cellCount: 4,
    capacityMah: 1500,
    initialState: 'discharged',
    initialResistanceMohm: [5, 5.1, 5, 5.2],
  });
  registry.register({
    ...base,
    id: 'bat-6',
    packNumber: 6,
    brand: 'Puff-Pack',
    batteryType: '3S',
    cellCount: 3,
    capacityMah: 850,
    initialState: 'discharged',
    initialResistanceMohm: [12, 12.5, 12.2],
  });
  registry.retire('bat-6', '2026-06-01T10:00:00.000Z');
}

/** The app's one battery registry, shared by the list and the detail route. */
@Injectable({ providedIn: 'root' })
export class BatteryRegistryService {
  readonly registry = new BatteryRegistry();

  constructor() {
    seedDemoBatteries(this.registry);
  }
}
