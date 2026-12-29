import {
  BatteryRegistry,
  FleetStore,
  assessPreflight,
  buildStoreSnapshot,
  preflightAnswer,
  type FpvBuddyStoreSnapshot,
} from '../../fpv-core/index';

/** Invented packs moved out of BatteryRegistryService so production code never shows them (F-114-T01). */
export function createDemoBatteryRegistry(): BatteryRegistry {
  const registry = new BatteryRegistry();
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
  const uses: [string, 'charged' | 'discharged' | 'stored', string][] = [
    ['bat-9', 'charged', '2026-05-04T08:00:00.000Z'],
    ['bat-9', 'discharged', '2026-05-04T18:00:00.000Z'],
    ['bat-15', 'charged', '2026-05-05T08:00:00.000Z'],
    ['bat-15', 'discharged', '2026-05-05T18:00:00.000Z'],
    ['bat-15', 'stored', '2026-05-05T20:00:00.000Z'],
    ['bat-9', 'charged', '2026-05-06T08:00:00.000Z'],
    ['bat-9', 'discharged', '2026-05-07T18:00:00.000Z'],
    ['bat-9', 'charged', '2026-05-12T08:00:00.000Z'],
    ['bat-9', 'discharged', '2026-05-12T18:00:00.000Z'],
    ['bat-15', 'charged', '2026-05-13T08:00:00.000Z'],
    ['bat-15', 'discharged', '2026-05-14T18:00:00.000Z'],
    ['bat-15', 'stored', '2026-05-14T20:00:00.000Z'],
    ['bat-9', 'charged', '2026-05-26T08:00:00.000Z'],
    ['bat-9', 'discharged', '2026-05-27T18:00:00.000Z'],
  ];
  for (const [id, state, at] of uses) registry.recordState(id, state, at);
  registry.retire('bat-6', '2026-06-01T10:00:00.000Z');
  return registry;
}

/** Invented fleet moved out of FleetService so production code never shows it (F-114-T01). */
export function createDemoFleetStore(): FleetStore {
  const fleet = new FleetStore();
  const at = '2026-01-12T10:00:00.000Z';
  fleet.addDrone({ id: 'drone-1', name: 'Wren', frame: 'Apex 5', createdAt: at });
  fleet.addDrone({ id: 'drone-2', name: 'Kestrel', frame: 'Source One 3', createdAt: at });
  const parts: [string, string, string, string][] = [
    ['Wren', 'motor', 'front-left', 'Example Motor 2207'],
    ['Wren', 'motor', 'front-right', 'Example Motor 2207'],
    ['Wren', 'fc', 'main', 'Orbis F7'],
    ['Wren', 'vtx', 'main', 'Halo HD'],
    ['Kestrel', 'motor', 'rear-left', 'Example Motor 1404'],
    ['Kestrel', 'fc', 'main', 'Lumo F4'],
  ];
  for (const [droneIdOrName, category, position, componentModel] of parts) {
    fleet.setPart({ droneIdOrName, category, position, componentModel, installedAt: at });
  }
  fleet.recordCrash({
    droneName: 'Kestrel',
    category: 'motor',
    position: 'rear-left',
    damage: 'Bent shaft',
    crashedAt: '2026-05-03T16:20:00.000Z',
  });
  fleet.addDroneLog({
    drone: 'Wren',
    kind: 'check',
    part: 'Front left arm',
    text: 'Check the arm for cracks',
    date: '2026-04-20T18:00:00.000Z',
  });
  fleet.addDroneLog({
    drone: 'Kestrel',
    kind: 'repair',
    part: 'Rear left motor',
    text: 'Swapped the bent motor for a spare',
    date: '2026-05-04T09:30:00.000Z',
  });
  fleet.upsertSpare({
    componentModel: 'Example Motor 2207',
    category: 'motor',
    newCount: 2,
    usedCount: 1,
  });
  fleet.upsertSpare({
    componentModel: 'Example Prop 5x4.3',
    category: 'prop',
    newCount: 8,
    usedCount: 0,
  });
  fleet.upsertSpare({
    componentModel: 'Example Prop 3x3',
    category: 'prop',
    newCount: 0,
    usedCount: 2,
  });
  fleet.upsertSpare({ componentModel: 'Lumo F4', category: 'fc', newCount: 0, usedCount: 0 });
  return fleet;
}

export function createJsonResponse(
  body: unknown,
  status = 200,
  contentType = 'application/json; charset=utf-8',
): Response {
  const payload = typeof body === 'string' ? body : JSON.stringify(body);
  return new Response(payload, { status, headers: { 'content-type': contentType } });
}

export function createDemoStoreSnapshot(): FpvBuddyStoreSnapshot {
  const batteries = createDemoBatteryRegistry();
  const fleet = createDemoFleetStore();
  const now = new Date('2026-06-02T10:00:00.000Z');
  const preflight = preflightAnswer(assessPreflight({ batteries, fleet }, { now }));
  return { ...buildStoreSnapshot(batteries, fleet), preflight };
}
