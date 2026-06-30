import { describe, expect, it } from 'vitest';
import { detectInput, snapshotBaseline } from '@/lib/gamepad/detection';
import type { GamepadSnapshot } from '@/types/gamepad';

function snap(buttons: number[], axes: number[]): GamepadSnapshot {
  return { index: 0, id: 'test', connected: true, buttons, axes, timestamp: 0 };
}

describe('detectInput', () => {
  it('returns null when nothing changed', () => {
    const base = snapshotBaseline(snap([0, 0], [0, 0]));
    expect(detectInput(base, snap([0, 0], [0, 0]))).toBeNull();
  });

  it('detects a freshly pressed button', () => {
    const base = snapshotBaseline(snap([0, 0, 0], [0]));
    const result = detectInput(base, snap([0, 0, 1], [0]));
    expect(result).toMatchObject({ kind: 'button', index: 2, value: 1 });
  });

  it('does not re-detect a button already held in the baseline', () => {
    const base = snapshotBaseline(snap([1], [0]));
    expect(detectInput(base, snap([1], [0]))).toBeNull();
  });

  it('detects the axis with the largest movement', () => {
    const base = snapshotBaseline(snap([], [0, 0, 0]));
    const result = detectInput(base, snap([], [0.2, 0.9, -0.6]));
    expect(result).toMatchObject({ kind: 'axis', index: 1 });
  });

  it('prefers a button press over an axis movement', () => {
    const base = snapshotBaseline(snap([0], [0]));
    const result = detectInput(base, snap([1], [1]));
    expect(result?.kind).toBe('button');
  });

  it('ignores axis jitter below the threshold', () => {
    const base = snapshotBaseline(snap([], [0]));
    expect(detectInput(base, snap([], [0.1]))).toBeNull();
  });
});
