import type { AircraftModule } from '@/types/catalog';
import type { Binding, Profile } from '@/types/profile';

/**
 * Pure binding-engine helpers. None of these mutate their inputs; they return
 * new arrays/objects so they compose cleanly with React state and are trivial to
 * unit test.
 */

/** Find the binding for a given action on a specific device instance. */
export function findBinding(
  bindings: readonly Binding[],
  actionId: string,
  deviceInstanceId: string,
): Binding | undefined {
  return bindings.find(
    (b) => b.actionId === actionId && b.deviceInstanceId === deviceInstanceId,
  );
}

/** All bindings for an action across every device. */
export function findBindingsForAction(
  bindings: readonly Binding[],
  actionId: string,
): Binding[] {
  return bindings.filter((b) => b.actionId === actionId);
}

/**
 * Insert or replace the binding for a given (action, device) pair. A device can
 * only map one physical input to a given action; reassigning replaces it.
 */
export function upsertBinding(bindings: readonly Binding[], next: Binding): Binding[] {
  const filtered = bindings.filter(
    (b) =>
      !(b.actionId === next.actionId && b.deviceInstanceId === next.deviceInstanceId),
  );
  return [...filtered, next];
}

/** Remove the binding for a given (action, device) pair. */
export function clearBinding(
  bindings: readonly Binding[],
  actionId: string,
  deviceInstanceId: string,
): Binding[] {
  return bindings.filter(
    (b) => !(b.actionId === actionId && b.deviceInstanceId === deviceInstanceId),
  );
}

export interface ProfileProgress {
  total: number;
  bound: number;
  /** Percentage [0, 100] of catalog actions that have at least one binding. */
  percent: number;
}

/**
 * Compute completion stats for a profile against its aircraft catalog.
 *
 * No action is "required": a profile may target a single device (e.g. a throttle
 * only), so we simply report how many of the aircraft's actions are bound.
 */
export function computeProgress(
  aircraft: AircraftModule,
  profile: Profile,
): ProfileProgress {
  const boundActionIds = new Set(profile.bindings.map((b) => b.actionId));
  let bound = 0;
  for (const action of aircraft.actions) {
    if (boundActionIds.has(action.id)) bound += 1;
  }

  const total = aircraft.actions.length;
  return {
    total,
    bound,
    percent: total === 0 ? 0 : Math.round((bound / total) * 100),
  };
}

/** A detected conflict: one physical input on one device bound to >1 action. */
export interface BindingConflict {
  deviceInstanceId: string;
  dcsKey: string;
  actionIds: string[];
}

/**
 * Detect duplicate bindings: the same DCS key on the same device assigned to
 * multiple actions. (Cross-device duplicates are allowed and common.)
 */
export function detectConflicts(profile: Profile): BindingConflict[] {
  const groups = new Map<string, Set<string>>();
  for (const b of profile.bindings) {
    const key = `${b.deviceInstanceId}::${b.dcsKey}`;
    const set = groups.get(key) ?? new Set<string>();
    set.add(b.actionId);
    groups.set(key, set);
  }

  const conflicts: BindingConflict[] = [];
  for (const [key, actionIds] of groups) {
    if (actionIds.size > 1) {
      const [deviceInstanceId, dcsKey] = key.split('::');
      conflicts.push({
        deviceInstanceId: deviceInstanceId ?? '',
        dcsKey: dcsKey ?? '',
        actionIds: [...actionIds],
      });
    }
  }
  return conflicts;
}

/** Quick lookup set of "deviceInstanceId::dcsKey" strings that are in conflict. */
export function conflictKeySet(conflicts: readonly BindingConflict[]): Set<string> {
  return new Set(conflicts.map((c) => `${c.deviceInstanceId}::${c.dcsKey}`));
}
