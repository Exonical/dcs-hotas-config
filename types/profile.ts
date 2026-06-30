import type { RawInputKind } from './gamepad';

/**
 * Profile / binding data model.
 *
 * A {@link Profile} ties an aircraft to one or more controller instances and a
 * set of {@link Binding}s. Everything is plain serializable data so it can be
 * persisted to localStorage and later synced to a backend without changes.
 */

/** DCS axis tuning filter, mirrored 1:1 to the exported Lua `filter` table. */
export interface AxisFilter {
  invert: boolean;
  /** Deadzone in [0, 1]. */
  deadzone: number;
  /** Output saturation X/Y in [0, 1]. */
  saturationX: number;
  saturationY: number;
  /** DCS curvature array; a single value is the common "user curve" case. */
  curvature: number[];
  /** Whether the axis is treated as a slider (0..1) vs centered (-1..1). */
  slider: boolean;
}

export const DEFAULT_AXIS_FILTER: AxisFilter = {
  invert: false,
  deadzone: 0,
  saturationX: 1,
  saturationY: 1,
  curvature: [0],
  slider: false,
};

/** An instance of a controller added to a profile (the same model could appear twice). */
export interface DeviceInstance {
  /** Stable unique id for this instance within the profile. */
  readonly instanceId: string;
  /** References a {@link ControllerModel} id from the catalog. */
  readonly controllerId: string;
  /** Editable DCS device name used when generating export file names. */
  dcsDeviceName: string;
  /** The live gamepad slot this instance is currently associated with, if any. */
  gamepadIndex: number | null;
}

/** A single assignment of a physical input to a DCS action on a device. */
export interface Binding {
  readonly actionId: string;
  readonly deviceInstanceId: string;
  /** DCS key token, e.g. `JOY_BTN1` or `JOY_X`. */
  dcsKey: string;
  inputKind: RawInputKind;
  inputIndex: number;
  /** Axis tuning; only present for axis bindings. */
  filter?: AxisFilter;
}

/** A complete, named control profile for one aircraft. */
export interface Profile {
  readonly id: string;
  name: string;
  aircraftId: string;
  devices: DeviceInstance[];
  bindings: Binding[];
  readonly createdAt: number;
  updatedAt: number;
  /** Schema/versioning hook for future migrations. */
  schemaVersion: number;
}

export const PROFILE_SCHEMA_VERSION = 1;
