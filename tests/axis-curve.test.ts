import { describe, expect, it } from 'vitest';
import { applyAxisFilter } from '@/lib/dcs/axis-curve';
import { DEFAULT_AXIS_FILTER } from '@/types/profile';

describe('applyAxisFilter', () => {
  it('is identity with default filter', () => {
    expect(applyAxisFilter(0.5, DEFAULT_AXIS_FILTER)).toBeCloseTo(0.5);
    expect(applyAxisFilter(-1, DEFAULT_AXIS_FILTER)).toBeCloseTo(-1);
  });

  it('inverts when invert is set', () => {
    expect(applyAxisFilter(0.5, { ...DEFAULT_AXIS_FILTER, invert: true })).toBeCloseTo(-0.5);
  });

  it('zeroes input inside the deadzone', () => {
    expect(applyAxisFilter(0.1, { ...DEFAULT_AXIS_FILTER, deadzone: 0.2 })).toBe(0);
  });

  it('rescales input beyond the deadzone', () => {
    // With dz=0.5, an input of 0.75 maps to (0.75-0.5)/0.5 = 0.5.
    expect(applyAxisFilter(0.75, { ...DEFAULT_AXIS_FILTER, deadzone: 0.5 })).toBeCloseTo(0.5);
  });

  it('softens response with positive curvature', () => {
    const out = applyAxisFilter(0.5, { ...DEFAULT_AXIS_FILTER, curvature: [0.5] });
    expect(out).toBeLessThan(0.5);
    expect(out).toBeGreaterThan(0);
  });

  it('scales by output saturation', () => {
    expect(applyAxisFilter(1, { ...DEFAULT_AXIS_FILTER, saturationY: 0.5 })).toBeCloseTo(0.5);
  });
});
