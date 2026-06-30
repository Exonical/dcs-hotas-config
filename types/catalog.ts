/**
 * Core data model for aircraft action catalogs and controller definitions.
 *
 * The design is deliberately data-driven: the binding engine, UI, and exporter
 * operate on these generic shapes, so supporting a new aircraft or controller is
 * a matter of adding JSON data rather than code.
 */

/** DCS analog axis tokens, in the conventional ordering used by DirectInput. */
export type DcsAxisKey =
  | 'JOY_X'
  | 'JOY_Y'
  | 'JOY_Z'
  | 'JOY_RX'
  | 'JOY_RY'
  | 'JOY_RZ'
  | 'JOY_SLIDER1'
  | 'JOY_SLIDER2';

export type DcsActionType = 'key' | 'axis';

/**
 * A single bindable DCS action.
 *
 * `id` is the exact diff key DCS uses to identify the command, e.g.
 * `d3003pnilu3003cd13vd1vpnilvu0` (a button command) or `a2001cdnil` (an axis).
 * These are module-specific and are sourced from the aircraft's `default.lua`.
 */
export interface AircraftAction {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly type: DcsActionType;
}

/** A complete aircraft module definition. */
export interface AircraftModule {
  readonly id: string;
  readonly name: string;
  /**
   * The folder name DCS uses under `Config/Input/<dcsFolder>/`.
   * For the Hornet this is `FA-18C_hornet`.
   */
  readonly dcsFolder: string;
  /** Ordered category list for grouping in the UI. */
  readonly categories: readonly string[];
  readonly actions: readonly AircraftAction[];
}

/** One physical analog axis on a controller, mapped to a DCS axis token. */
export interface ControllerAxis {
  /** Axis index as reported by the browser Gamepad API. */
  readonly index: number;
  readonly label: string;
  readonly dcsKey: DcsAxisKey;
}

/**
 * A controller model definition.
 *
 * `dcsDeviceName` is the human-readable device name DCS uses in the binding
 * file name, e.g. `VPC Stick MT-50CM3`. Because browsers cannot read the DCS
 * device GUID, this name plus a placeholder GUID is used for export and the user
 * renames the file to match their system (best-effort workflow).
 */
export interface ControllerModel {
  readonly id: string;
  readonly name: string;
  readonly manufacturer: string;
  readonly dcsDeviceName: string;
  readonly buttonCount: number;
  readonly axes: readonly ControllerAxis[];
  /** Optional friendly labels per button index (string key for JSON). */
  readonly buttonLabels?: Readonly<Record<string, string>>;
}
