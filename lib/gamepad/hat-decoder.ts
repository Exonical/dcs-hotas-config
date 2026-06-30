/**
 * POV "hat" decoding.
 *
 * DCS represents hats as eight directional buttons
 * (`JOY_BTN_POV1_U`, `_UR`, `_R`, `_DR`, `_D`, `_DL`, `_L`, `_UL`). Browsers
 * expose a hat in one of two ways depending on the driver:
 *  - as a dedicated axis whose value encodes the direction, or
 *  - as four discrete buttons.
 *
 * This module decodes the "hat as axis" case, which is the common Windows
 * DirectInput behaviour for HOTAS POV switches. The mapping from a physical hat
 * to DCS tokens is otherwise data-driven via the controller definition.
 */

export type HatDirection =
  | 'U'
  | 'UR'
  | 'R'
  | 'DR'
  | 'D'
  | 'DL'
  | 'L'
  | 'UL'
  | 'CENTER';

/** Suffixes that pair with a DCS POV prefix, e.g. `JOY_BTN_POV1_` + suffix. */
export const HAT_DIRECTION_SUFFIX: Record<Exclude<HatDirection, 'CENTER'>, string> = {
  U: 'U',
  UR: 'UR',
  R: 'R',
  DR: 'DR',
  D: 'D',
  DL: 'DL',
  L: 'L',
  UL: 'UL',
};

const DIRECTIONS: HatDirection[] = ['U', 'UR', 'R', 'DR', 'D', 'DL', 'L', 'UL'];

/**
 * Decode a DirectInput-style POV axis value to a direction.
 *
 * Many drivers report a centered hat as a value <= -1 (or exactly some
 * out-of-range sentinel), and the eight directions as evenly spaced values
 * across [-1, 1] going clockwise from "Up". We normalize to [0, 1) and bucket
 * into eight sectors. Values that look centered return `CENTER`.
 */
export function decodePovAxis(value: number, centerThreshold = -0.9): HatDirection {
  // A common convention: centered hat sits at or below -1; treat very low as center.
  if (!Number.isFinite(value) || value <= centerThreshold - 0.05) {
    return 'CENTER';
  }

  // Normalize [-1, 1] -> [0, 1).
  const normalized = ((value + 1) / 2) % 1;
  const sector = Math.round(normalized * 8) % 8;
  return DIRECTIONS[sector] ?? 'CENTER';
}

/** Build the DCS key token for a hat direction, e.g. ("POV1", "U") -> JOY_BTN_POV1_U. */
export function hatDcsKey(povName: string, direction: Exclude<HatDirection, 'CENTER'>): string {
  return `JOY_BTN_${povName}_${HAT_DIRECTION_SUFFIX[direction]}`;
}
