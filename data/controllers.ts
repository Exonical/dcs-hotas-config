import type { ControllerModel } from '@/types/catalog';

/**
 * Controller definitions for the MVP: the Virpil Constellation ALPHA grip on a
 * MongoosT-50CM3 base, plus the matching VPC MT-50CM3 throttle.
 *
 * Notes on fidelity:
 * - `dcsDeviceName` values are the conventional DCS names for these devices. The
 *   exact name (and the GUID) vary per system, so the export step treats these
 *   as editable defaults and pairs them with a placeholder GUID (best-effort
 *   workflow). Confirmed against real F/A-18C bindings using "VPC Stick MT-50CM3"
 *   and "VPC Throttle MT-50CM3" device files.
 * - Button labels are intentionally sparse; the live press indicator is the
 *   source of truth for which physical button maps to which index.
 * - Axis -> DCS-key mappings are sensible defaults; users confirm them on the
 *   calibration screen because browsers do not expose a reliable axis identity.
 */

export const VIRPIL_CONSTELLATION_ALPHA: ControllerModel = {
  id: 'virpil-constellation-alpha-mt50cm3',
  name: 'VPC Constellation ALPHA (MongoosT-50CM3)',
  manufacturer: 'Virpil',
  dcsDeviceName: 'VPC Stick MT-50CM3',
  buttonCount: 48,
  axes: [
    { index: 0, label: 'Stick X (Roll)', dcsKey: 'JOY_X' },
    { index: 1, label: 'Stick Y (Pitch)', dcsKey: 'JOY_Y' },
    { index: 2, label: 'Stick Twist (Rudder)', dcsKey: 'JOY_RZ' },
  ],
  buttonLabels: {
    '0': 'Trigger (1st detent)',
    '5': 'Trigger (2nd detent)',
    '1': 'Weapon Release',
    '2': 'Sidewinder/A2',
    '3': 'Nosewheel Steering',
    '4': 'Paddle',
  },
};

export const VIRPIL_MT50CM3_THROTTLE: ControllerModel = {
  id: 'virpil-mt50cm3-throttle',
  name: 'VPC MongoosT-50CM3 Throttle',
  manufacturer: 'Virpil',
  dcsDeviceName: 'VPC Throttle MT-50CM3',
  buttonCount: 96,
  axes: [
    { index: 0, label: 'Throttle Left', dcsKey: 'JOY_RX' },
    { index: 1, label: 'Throttle Right', dcsKey: 'JOY_RY' },
    { index: 2, label: 'Antenna / Slider', dcsKey: 'JOY_Z' },
    { index: 3, label: 'Analog Axis 4', dcsKey: 'JOY_SLIDER1' },
  ],
};

/** All controllers available in the MVP, keyed by id. */
export const CONTROLLERS: readonly ControllerModel[] = [
  VIRPIL_CONSTELLATION_ALPHA,
  VIRPIL_MT50CM3_THROTTLE,
];

export function getController(id: string): ControllerModel | undefined {
  return CONTROLLERS.find((c) => c.id === id);
}
