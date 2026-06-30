import type { ControllerModel, DcsAxisKey } from '@/types/catalog';
import type { RawInput } from '@/types/gamepad';

/**
 * Maps physical gamepad inputs (button/axis indices) to DCS key tokens.
 *
 * Buttons map deterministically: gamepad button index `i` -> `JOY_BTN${i+1}`,
 * matching DCS's 1-based button numbering. Axes are ambiguous across drivers, so
 * we use the controller definition's explicit axis mapping when available and
 * fall back to the conventional DirectInput ordering otherwise.
 */

/** Conventional DirectInput axis ordering used as a fallback. */
export const DEFAULT_AXIS_ORDER: readonly DcsAxisKey[] = [
  'JOY_X',
  'JOY_Y',
  'JOY_Z',
  'JOY_RX',
  'JOY_RY',
  'JOY_RZ',
  'JOY_SLIDER1',
  'JOY_SLIDER2',
];

/** DCS key token for a 0-based gamepad button index. */
export function buttonDcsKey(index: number): string {
  return `JOY_BTN${index + 1}`;
}

/** DCS axis token for a 0-based gamepad axis index, using the controller map first. */
export function axisDcsKey(index: number, controller?: ControllerModel): DcsAxisKey | null {
  const mapped = controller?.axes.find((a) => a.index === index);
  if (mapped) return mapped.dcsKey;
  return DEFAULT_AXIS_ORDER[index] ?? null;
}

/** Resolve a captured raw input to its DCS key token (or null if unmappable). */
export function rawInputToDcsKey(input: RawInput, controller?: ControllerModel): string | null {
  if (input.kind === 'button') return buttonDcsKey(input.index);
  return axisDcsKey(input.index, controller);
}

/** Human-friendly label for a captured raw input, using controller metadata. */
export function rawInputLabel(input: RawInput, controller?: ControllerModel): string {
  if (input.kind === 'button') {
    const custom = controller?.buttonLabels?.[String(input.index)];
    return custom ? `${custom} (BTN ${input.index + 1})` : `Button ${input.index + 1}`;
  }
  const mapped = controller?.axes.find((a) => a.index === input.index);
  return mapped ? mapped.label : `Axis ${input.index}`;
}
