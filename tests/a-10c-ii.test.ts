import { describe, expect, it } from 'vitest';
import { A_10C_II } from '@/data/aircraft/a-10c-ii';

/**
 * Pins A-10C II catalog ids to the REAL diff keys from an in-game exported
 * `.diff.lua`. If the encoder or the catalog codes drift, these break.
 */
function idFor(name: string): string | undefined {
  return A_10C_II.actions.find((a) => a.name === name)?.id;
}

describe('A-10C II catalog', () => {
  it('uses the correct DCS folder', () => {
    expect(A_10C_II.dcsFolder).toBe('A-10C_2');
  });

  it.each([
    ['Weapon Release', 'd350pnilu351cdnilvdnilvpnilvunil'],
    ['Gun Trigger', 'd554pnilu638cdnilvdnilvpnilvunil'],
    ['HOTAS Coolie Switch Up', 'd539pnilu543cdnilvdnilvpnilvunil'],
    ['HOTAS Coolie Switch Right', 'd542pnilu543cdnilvdnilvpnilvunil'],
    ['HOTAS China Hat Forward', 'd566pnilu589cdnilvdnilvpnilvunil'],
    ['HOTAS Boat Switch Center', 'd565pnilunilcdnilvdnilvpnilvunil'],
    ['HOTAS Left Throttle Button', 'd571pnilu1557cdnilvdnilvpnilvunil'],
    ['HOTAS Nosewheel Steering Button', 'd562pnilu606cdnilvdnilvpnilvunil'],
    ['Flaps Down', 'd145pnilunilcdnilvdnilvpnilvunil'],
    ['Landing Gear Up', 'd430pnilunilcdnilvdnilvpnilvunil'],
  ])('matches the exported key for %s', (name, expected) => {
    expect(idFor(name)).toBe(expected);
  });

  it.each([
    ['Pitch', 'a2001cdnil'],
    ['Roll', 'a2002cdnil'],
    ['Rudder', 'a2003cdnil'],
    ['Zoom View', 'a2012cdnil'],
    ['HOTAS Slew Horizontal', 'a2033cdnil'],
    ['HOTAS Slew Vertical', 'a2034cdnil'],
  ])('matches the exported axis key for %s', (name, expected) => {
    expect(idFor(name)).toBe(expected);
  });
});
