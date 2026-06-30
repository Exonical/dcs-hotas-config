import { describe, expect, it } from 'vitest';
import {
  clearBinding,
  computeProgress,
  detectConflicts,
  findBindingsForAction,
  upsertBinding,
} from '@/lib/bindings/engine';
import type { AircraftModule } from '@/types/catalog';
import type { Binding, Profile } from '@/types/profile';

const aircraft: AircraftModule = {
  id: 'test',
  name: 'Test',
  dcsFolder: 'Test',
  categories: ['A'],
  actions: [
    { id: 'req1', name: 'Action 1', category: 'A', type: 'axis' },
    { id: 'req2', name: 'Action 2', category: 'A', type: 'key' },
    { id: 'opt1', name: 'Action 3', category: 'A', type: 'key' },
  ],
};

function binding(actionId: string, dcsKey: string, device = 'dev1'): Binding {
  return { actionId, deviceInstanceId: device, dcsKey, inputKind: 'button', inputIndex: 0 };
}

function profile(bindings: Binding[]): Profile {
  return {
    id: 'p', name: 'p', aircraftId: 'test', devices: [], bindings,
    createdAt: 0, updatedAt: 0, schemaVersion: 1,
  };
}

describe('upsertBinding / clearBinding', () => {
  it('replaces an existing binding for the same action+device', () => {
    let bindings: Binding[] = [binding('req2', 'JOY_BTN1')];
    bindings = upsertBinding(bindings, binding('req2', 'JOY_BTN5'));
    expect(bindings).toHaveLength(1);
    expect(bindings[0]?.dcsKey).toBe('JOY_BTN5');
  });

  it('keeps separate bindings per device', () => {
    let bindings: Binding[] = [binding('req2', 'JOY_BTN1', 'dev1')];
    bindings = upsertBinding(bindings, binding('req2', 'JOY_BTN1', 'dev2'));
    expect(bindings).toHaveLength(2);
  });

  it('clears a specific binding', () => {
    const bindings = clearBinding([binding('req2', 'JOY_BTN1')], 'req2', 'dev1');
    expect(bindings).toHaveLength(0);
  });
});

describe('computeProgress', () => {
  it('reports overall bound vs total (nothing is required)', () => {
    const p = profile([binding('req1', 'JOY_X'), binding('opt1', 'JOY_BTN3')]);
    const progress = computeProgress(aircraft, p);
    expect(progress.bound).toBe(2);
    expect(progress.total).toBe(3);
    expect(progress.percent).toBe(67);
  });

  it('is 0% with no bindings', () => {
    const progress = computeProgress(aircraft, profile([]));
    expect(progress.bound).toBe(0);
    expect(progress.percent).toBe(0);
  });
});

describe('detectConflicts', () => {
  it('flags duplicate keys on the same device', () => {
    const p = profile([binding('req2', 'JOY_BTN1'), binding('opt1', 'JOY_BTN1')]);
    const conflicts = detectConflicts(p);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]?.actionIds.sort()).toEqual(['opt1', 'req2']);
  });

  it('allows the same key on different devices', () => {
    const p = profile([
      binding('req2', 'JOY_BTN1', 'dev1'),
      binding('opt1', 'JOY_BTN1', 'dev2'),
    ]);
    expect(detectConflicts(p)).toHaveLength(0);
  });
});

describe('findBindingsForAction', () => {
  it('returns all bindings for an action across devices', () => {
    const p = profile([
      binding('req2', 'JOY_BTN1', 'dev1'),
      binding('req2', 'JOY_BTN1', 'dev2'),
      binding('opt1', 'JOY_BTN2'),
    ]);
    expect(findBindingsForAction(p.bindings, 'req2')).toHaveLength(2);
  });
});
