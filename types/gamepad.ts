/**
 * Types for the browser Gamepad subsystem.
 *
 * These are intentionally decoupled from DCS concepts: the manager only knows
 * about physical buttons/axes by index. Mapping a physical input to a DCS key
 * token (e.g. `JOY_BTN1`, `JOY_X`) is done later using a controller definition,
 * because the browser cannot reliably tell us which axis is "X" vs "rudder".
 */

/** A normalized, immutable snapshot of one connected gamepad for a single frame. */
export interface GamepadSnapshot {
  /** Stable navigator index (slot) of the gamepad. */
  readonly index: number;
  /** Browser-provided device id string (vendor/product description). */
  readonly id: string;
  readonly connected: boolean;
  /** Button values in range [0, 1]. Most buttons are 0 or 1; triggers vary. */
  readonly buttons: readonly number[];
  /** Axis values in range [-1, 1]. */
  readonly axes: readonly number[];
  /** Browser high-resolution timestamp of the underlying Gamepad reading. */
  readonly timestamp: number;
}

/** The kind of physical input that was detected during a capture session. */
export type RawInputKind = 'button' | 'axis';

/**
 * A single physical input event detected by diffing snapshots.
 * `index` is the button index or axis index within the source gamepad.
 */
export interface RawInput {
  readonly gamepadIndex: number;
  readonly gamepadId: string;
  readonly kind: RawInputKind;
  readonly index: number;
  /** The raw value at the moment of detection (button [0,1] or axis [-1,1]). */
  readonly value: number;
}

/** Tunable thresholds used by the detection algorithm. */
export interface DetectionOptions {
  /** Button value at/above which a button counts as "pressed". */
  readonly buttonPressThreshold: number;
  /** Minimum change from baseline for an axis to count as intentional movement. */
  readonly axisMoveThreshold: number;
}

export const DEFAULT_DETECTION_OPTIONS: DetectionOptions = {
  buttonPressThreshold: 0.5,
  axisMoveThreshold: 0.5,
};
