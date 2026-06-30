import { describe, expect, it } from 'vitest';
import { axisCommandId, keyCommandId } from '@/lib/dcs/command-key';

/**
 * These assertions pin the encoder to REAL, verified F/A-18C diff keys taken
 * from working `.diff.lua` files. If the encoder ever drifts from DCS's format,
 * these break.
 */
describe('keyCommandId', () => {
  it('encodes a momentary button (Weapon Release)', () => {
    expect(keyCommandId({ down: 3003, up: 3003, device: 13, valueDown: 1, valueUp: 0 })).toBe(
      'd3003pnilu3003cd13vd1vpnilvu0',
    );
  });

  it('encodes a pressed/held command (Trimmer PULL)', () => {
    expect(
      keyCommandId({ pressed: 3014, up: 3014, device: 13, valuePressed: 1, valueUp: 0 }),
    ).toBe('dnilp3014u3014cd13vdnilvp1vu0');
  });

  it('encodes negative values (Speed Brake Extend)', () => {
    expect(keyCommandId({ down: 3035, up: 3035, device: 13, valueDown: -1, valueUp: 0 })).toBe(
      'd3035pnilu3035cd13vd-1vpnilvu0',
    );
  });

  it('encodes missing up/value fields (Speed Brake Off)', () => {
    expect(keyCommandId({ down: 3035, device: 13, valueDown: 0 })).toBe(
      'd3035pnilunilcd13vd0vpnilvunil',
    );
  });

  it('encodes decimal values (COMM 1)', () => {
    expect(keyCommandId({ down: 3027, up: 3027, device: 13, valueDown: 0.2, valueUp: 0 })).toBe(
      'd3027pnilu3027cd13vd0.2vpnilvu0',
    );
  });

  it('encodes a device-less UI command (Communication Menu)', () => {
    expect(keyCommandId({ down: 179 })).toBe('d179pnilunilcdnilvdnilvpnilvunil');
  });
});

describe('axisCommandId', () => {
  it('encodes a standard flight axis (Pitch)', () => {
    expect(axisCommandId(2001)).toBe('a2001cdnil');
  });

  it('encodes Zoom View', () => {
    expect(axisCommandId(2012)).toBe('a2012cdnil');
  });
});
