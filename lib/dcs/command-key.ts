/**
 * Builds DCS command "diff keys" — the deterministic string DCS uses to identify
 * a command in `.diff.lua` files — from a command's raw parameters.
 *
 * The key is NOT an opaque hash; it is a structured encoding of the command
 * definition from the module's `default.lua`:
 *
 *   key  command: d<down>p<pressed>u<up>cd<device>vd<valueDown>vp<valuePressed>vu<valueUp>
 *   axis command: a<absId>cd<device>
 *
 * where any absent field is the literal token `nil`. This was reverse-engineered
 * and verified against real F/A-18C keys (see `command-key.test.ts`), e.g.:
 *   { down: 3003, up: 3003, device: 13, valueDown: 1, valueUp: 0 }
 *     -> "d3003pnilu3003cd13vd1vpnilvu0"   (Weapon Release Button)
 *   axis 2001 -> "a2001cdnil"               (Pitch)
 *
 * Generating keys this way means a catalog only needs each command's real
 * numeric codes (from `default.lua`) to produce DCS-correct bindings.
 */

export interface KeyCommandSpec {
  /** Command code fired on press (DCS `down`). */
  down?: number | null;
  /** Command code fired while held (DCS `pressed`). */
  pressed?: number | null;
  /** Command code fired on release (DCS `up`). */
  up?: number | null;
  /** Cockpit device id (DCS `cockpit_device_id`). */
  device?: number | null;
  valueDown?: number | null;
  valuePressed?: number | null;
  valueUp?: number | null;
}

/** Format a value as DCS does in the diff key: `nil`, integers, or decimals. */
function token(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'nil';
  return String(value);
}

/** Build the diff key for a button/switch (keyCommands) entry. */
export function keyCommandId(spec: KeyCommandSpec): string {
  return (
    `d${token(spec.down)}` +
    `p${token(spec.pressed)}` +
    `u${token(spec.up)}` +
    `cd${token(spec.device)}` +
    `vd${token(spec.valueDown)}` +
    `vp${token(spec.valuePressed)}` +
    `vu${token(spec.valueUp)}`
  );
}

/** Build the diff key for an axis (axisCommands) entry. */
export function axisCommandId(absId: number, device?: number | null): string {
  return `a${absId}cd${token(device)}`;
}
