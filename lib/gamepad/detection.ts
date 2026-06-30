import {
  DEFAULT_DETECTION_OPTIONS,
  type DetectionOptions,
  type GamepadSnapshot,
  type RawInput,
} from '@/types/gamepad';

/**
 * Pure input-detection helpers used by the gamepad capture flow.
 *
 * Detection works by comparing a "baseline" snapshot (taken when the user
 * clicks Assign) against the current snapshot. The first/strongest intentional
 * change becomes the detected input. Keeping this pure makes it trivial to test
 * against synthetic snapshots without a real device.
 */

/** Build a zeroed baseline from a snapshot's current values. */
export function snapshotBaseline(snapshot: GamepadSnapshot): {
  buttons: number[];
  axes: number[];
} {
  return {
    buttons: [...snapshot.buttons],
    axes: [...snapshot.axes],
  };
}

interface AxisCandidate {
  index: number;
  delta: number;
  value: number;
}

/**
 * Detect a single intentional input by diffing `current` against `baseline`.
 *
 * Buttons take priority over axes because a button press is unambiguous. If no
 * button crossed its press threshold, the axis with the largest movement beyond
 * the move threshold wins. Returns `null` when nothing meaningful changed.
 */
export function detectInput(
  baseline: { buttons: readonly number[]; axes: readonly number[] },
  current: GamepadSnapshot,
  options: DetectionOptions = DEFAULT_DETECTION_OPTIONS,
): RawInput | null {
  // 1) Buttons: a freshly-pressed button (was below threshold, now at/above).
  for (let i = 0; i < current.buttons.length; i += 1) {
    const now = current.buttons[i] ?? 0;
    const before = baseline.buttons[i] ?? 0;
    if (now >= options.buttonPressThreshold && before < options.buttonPressThreshold) {
      return {
        gamepadIndex: current.index,
        gamepadId: current.id,
        kind: 'button',
        index: i,
        value: now,
      };
    }
  }

  // 2) Axes: pick the axis that moved the most beyond the threshold.
  let best: AxisCandidate | null = null;
  for (let i = 0; i < current.axes.length; i += 1) {
    const now = current.axes[i] ?? 0;
    const before = baseline.axes[i] ?? 0;
    const delta = Math.abs(now - before);
    if (delta >= options.axisMoveThreshold && (best === null || delta > best.delta)) {
      best = { index: i, delta, value: now };
    }
  }

  if (best) {
    return {
      gamepadIndex: current.index,
      gamepadId: current.id,
      kind: 'axis',
      index: best.index,
      value: best.value,
    };
  }

  return null;
}
