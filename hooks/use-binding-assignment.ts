'use client';

import { useCallback } from 'react';
import { useInputCapture } from './use-gamepads';
import { useProfileStore } from '@/state/profile-store';
import { getController } from '@/data';
import { rawInputToDcsKey } from '@/lib/dcs/keys';
import { resolveDeviceForInput } from '@/lib/bindings/resolve';
import type { RawInput } from '@/types/gamepad';

export type AssignmentResult =
  | { status: 'assigned'; dcsKey: string; deviceInstanceId: string }
  | { status: 'no-device' }
  | { status: 'unmappable' };

/**
 * Orchestrates the "press to bind" flow for a single action:
 * arm capture -> resolve the device from the captured input -> map to a DCS key
 * -> replace any existing binding for the action. Reads fresh store state at
 * resolution time to avoid stale closures. Returns a cancel function.
 */
export function useBindingAssignment(): {
  assign: (actionId: string, onResult: (result: AssignmentResult) => void) => () => void;
  isSupported: boolean;
} {
  const { capture, isSupported } = useInputCapture();

  const assign = useCallback(
    (actionId: string, onResult: (result: AssignmentResult) => void) =>
      capture((input: RawInput) => {
        const state = useProfileStore.getState();
        const profileId = state.activeProfileId;
        const profile = profileId ? state.profiles[profileId] : null;
        if (!profile) return onResult({ status: 'no-device' });

        const device = resolveDeviceForInput(profile, input.gamepadIndex);
        if (!device) return onResult({ status: 'no-device' });

        const controller = getController(device.controllerId);
        const dcsKey = rawInputToDcsKey(input, controller);
        if (!dcsKey) return onResult({ status: 'unmappable' });

        // Enforce one input per action in the MVP, then assign on the resolved device.
        state.clearActionBindings(actionId);
        state.assignBinding({
          actionId,
          deviceInstanceId: device.instanceId,
          dcsKey,
          inputKind: input.kind,
          inputIndex: input.index,
        });
        if (device.gamepadIndex === null) {
          state.setDeviceGamepadIndex(device.instanceId, input.gamepadIndex);
        }
        onResult({ status: 'assigned', dcsKey, deviceInstanceId: device.instanceId });
      }),
    [capture],
  );

  return { assign, isSupported };
}
