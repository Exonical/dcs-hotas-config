import type { AxisFilter } from '@/types/profile';

/**
 * Approximate DCS axis response for live preview/visualization.
 *
 * This is a visual approximation of DCS's axis tuning (deadzone, saturation,
 * curvature, invert), not a bit-exact reimplementation of the in-sim curve. It
 * is good enough to show users the shape and direction of their tuning. The
 * exported `filter` values are what DCS actually consumes.
 *
 * Input and output are in [-1, 1].
 */
export function applyAxisFilter(input: number, filter: AxisFilter): number {
  let v = Math.max(-1, Math.min(1, input));
  if (filter.invert) v = -v;

  const sign = Math.sign(v);
  let mag = Math.abs(v);

  // Deadzone: ignore small movements near center, rescale the remainder.
  if (filter.deadzone > 0) {
    if (mag <= filter.deadzone) {
      mag = 0;
    } else {
      mag = (mag - filter.deadzone) / (1 - filter.deadzone);
    }
  }

  // Curvature: c in [-1, 1]. Positive softens around center, negative sharpens.
  const c = filter.curvature[0] ?? 0;
  if (c !== 0 && mag > 0) {
    const exponent = c >= 0 ? 1 + 3 * c : 1 / (1 - 3 * c);
    mag = Math.pow(mag, exponent);
  }

  // Output saturation scales the final magnitude.
  mag *= filter.saturationY;

  return Math.max(-1, Math.min(1, sign * mag));
}
