import type { DeviceInstance, Profile } from '@/types/profile';

/**
 * Resolve which profile device a captured input belongs to.
 *
 * Preference order:
 *  1. A device already associated with the input's gamepad slot.
 *  2. If the profile has exactly one device, assume it (and we associate the
 *     slot on first capture).
 * Returns null when the device is ambiguous (multiple devices, no association).
 */
export function resolveDeviceForInput(
  profile: Profile,
  gamepadIndex: number,
): DeviceInstance | null {
  const bySlot = profile.devices.find((d) => d.gamepadIndex === gamepadIndex);
  if (bySlot) return bySlot;
  if (profile.devices.length === 1) return profile.devices[0] ?? null;
  return null;
}
