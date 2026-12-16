import { Injectable } from '@angular/core';
import { FleetStore } from '../../fpv-core/index';

/** Invented demo fleet: the app has no fleet storage yet, so the store starts with these (F-011-T04). */
function seedDemoFleet(fleet: FleetStore): void {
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
}

/** The app's one fleet store, shared by the drones and warehouse pages (F-011-T04). */
@Injectable({ providedIn: 'root' })
export class FleetService {
  readonly fleet = new FleetStore();

  constructor() {
    seedDemoFleet(this.fleet);
  }
}

const ACRONYMS = new Set(['fc', 'esc', 'vtx', 'rx', 'gps']);

/** A part or spare category or a position in words: "fc" reads "FC", "front-left" reads "Front left". */
export function fleetLabel(value: string): string {
  if (ACRONYMS.has(value)) return value.toUpperCase();
  const words = value.replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}
