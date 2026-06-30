'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { GamepadManager } from '@/lib/gamepad/manager';
import type { GamepadSnapshot, RawInput } from '@/types/gamepad';

/**
 * A single shared GamepadManager instance for the whole app. The Gamepad API is
 * global, so one polling loop is both sufficient and most efficient. We
 * reference-count active hook consumers and stop the loop when none remain.
 */
let sharedManager: GamepadManager | null = null;
let consumerCount = 0;

const EMPTY_SNAPSHOTS: ReadonlyMap<number, GamepadSnapshot> = new Map();

function getManager(): GamepadManager {
  if (!sharedManager) sharedManager = new GamepadManager();
  return sharedManager;
}

/**
 * Mounts the shared gamepad polling loop for the lifetime of the component and
 * returns the manager plus a helper for the "press to bind" capture flow.
 */
export function useGamepadManager(): {
  supported: boolean;
  manager: GamepadManager;
} {
  const manager = getManager();

  useEffect(() => {
    if (!GamepadManager.isSupported) return;
    consumerCount += 1;
    manager.start();
    return () => {
      consumerCount -= 1;
      if (consumerCount <= 0) {
        consumerCount = 0;
        manager.stop();
      }
    };
  }, [manager]);

  return { supported: GamepadManager.isSupported, manager };
}

/**
 * Subscribes to live per-frame snapshots of all connected gamepads. Components
 * using this re-render each animation frame while inputs change, which is the
 * desired behaviour for live indicators.
 */
export function useGamepadSnapshots(): ReadonlyMap<number, GamepadSnapshot> {
  const manager = getManager();

  const subscribe = useCallback(
    (onChange: () => void) => manager.subscribe(onChange),
    [manager],
  );

  return useSyncExternalStore(
    subscribe,
    () => manager.getSnapshots(),
    () => EMPTY_SNAPSHOTS,
  );
}

/**
 * Imperative capture helper. Call `capture(onDetect, gamepadIndex?)` to arm the
 * next-input detector; returns a cancel function. Automatically cancels on
 * unmount to avoid dangling sessions.
 */
export function useInputCapture(): {
  capture: (onDetect: (input: RawInput) => void, gamepadIndex?: number | null) => () => void;
  isSupported: boolean;
} {
  const manager = getManager();
  const activeRef = useRef(false);

  const capture = useCallback(
    (onDetect: (input: RawInput) => void, gamepadIndex: number | null = null) => {
      activeRef.current = true;
      manager.startCapture((input) => {
        activeRef.current = false;
        onDetect(input);
      }, gamepadIndex);
      return () => {
        if (activeRef.current) {
          activeRef.current = false;
          manager.cancelCapture();
        }
      };
    },
    [manager],
  );

  useEffect(() => {
    return () => {
      if (activeRef.current) {
        activeRef.current = false;
        manager.cancelCapture();
      }
    };
  }, [manager]);

  return { capture, isSupported: GamepadManager.isSupported };
}
