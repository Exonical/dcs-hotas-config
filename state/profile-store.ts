'use client';

import { create } from 'zustand';
import {
  DEFAULT_AXIS_FILTER,
  PROFILE_SCHEMA_VERSION,
  type AxisFilter,
  type Binding,
  type DeviceInstance,
  type Profile,
} from '@/types/profile';
import { getController } from '@/data';
import { clearBinding as clearBindingPure, upsertBinding } from '@/lib/bindings/engine';
import { profileRepository } from '@/lib/repositories/profile-repository';

/** Generate a reasonably unique id, preferring the crypto API when available. */
function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

interface ProfileState {
  profiles: Record<string, Profile>;
  activeProfileId: string | null;
  hydrated: boolean;

  hydrate: () => void;
  createProfile: (aircraftId: string, name: string) => string;
  setActiveProfile: (id: string | null) => void;
  deleteProfile: (id: string) => void;

  addDevice: (controllerId: string) => void;
  removeDevice: (instanceId: string) => void;
  setDeviceName: (instanceId: string, name: string) => void;
  setDeviceGamepadIndex: (instanceId: string, gamepadIndex: number | null) => void;

  assignBinding: (binding: Binding) => void;
  clearBinding: (actionId: string, deviceInstanceId: string) => void;
  clearActionBindings: (actionId: string) => void;
  setAxisFilter: (actionId: string, deviceInstanceId: string, filter: AxisFilter) => void;
}

/** Apply a pure update to the active profile, bump `updatedAt`, and persist it. */
function withActiveProfile(
  state: ProfileState,
  update: (profile: Profile) => Profile,
): Partial<ProfileState> {
  const id = state.activeProfileId;
  if (!id) return {};
  const current = state.profiles[id];
  if (!current) return {};
  const next: Profile = { ...update(current), updatedAt: Date.now() };
  profileRepository.save(next);
  return { profiles: { ...state.profiles, [id]: next } };
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profiles: {},
  activeProfileId: null,
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    const list = profileRepository.list();
    const profiles: Record<string, Profile> = {};
    for (const p of list) profiles[p.id] = p;
    set({ profiles, hydrated: true });
  },

  createProfile: (aircraftId, name) => {
    const now = Date.now();
    const profile: Profile = {
      id: uid(),
      name: name.trim() || 'Untitled Profile',
      aircraftId,
      devices: [],
      bindings: [],
      createdAt: now,
      updatedAt: now,
      schemaVersion: PROFILE_SCHEMA_VERSION,
    };
    profileRepository.save(profile);
    set((s) => ({
      profiles: { ...s.profiles, [profile.id]: profile },
      activeProfileId: profile.id,
    }));
    return profile.id;
  },

  setActiveProfile: (id) => set({ activeProfileId: id }),

  deleteProfile: (id) => {
    profileRepository.remove(id);
    set((s) => {
      const next = { ...s.profiles };
      delete next[id];
      return {
        profiles: next,
        activeProfileId: s.activeProfileId === id ? null : s.activeProfileId,
      };
    });
  },

  addDevice: (controllerId) =>
    set((s) =>
      withActiveProfile(s, (p) => {
        const model = getController(controllerId);
        const instance: DeviceInstance = {
          instanceId: uid(),
          controllerId,
          dcsDeviceName: model?.dcsDeviceName ?? controllerId,
          gamepadIndex: null,
        };
        return { ...p, devices: [...p.devices, instance] };
      }),
    ),

  removeDevice: (instanceId) =>
    set((s) =>
      withActiveProfile(s, (p) => ({
        ...p,
        devices: p.devices.filter((d) => d.instanceId !== instanceId),
        bindings: p.bindings.filter((b) => b.deviceInstanceId !== instanceId),
      })),
    ),

  setDeviceName: (instanceId, name) =>
    set((s) =>
      withActiveProfile(s, (p) => ({
        ...p,
        devices: p.devices.map((d) =>
          d.instanceId === instanceId ? { ...d, dcsDeviceName: name } : d,
        ),
      })),
    ),

  setDeviceGamepadIndex: (instanceId, gamepadIndex) =>
    set((s) =>
      withActiveProfile(s, (p) => ({
        ...p,
        devices: p.devices.map((d) =>
          d.instanceId === instanceId ? { ...d, gamepadIndex } : d,
        ),
      })),
    ),

  assignBinding: (binding) =>
    set((s) =>
      withActiveProfile(s, (p) => ({
        ...p,
        bindings: upsertBinding(p.bindings, {
          ...binding,
          filter:
            binding.inputKind === 'axis'
              ? (binding.filter ?? { ...DEFAULT_AXIS_FILTER })
              : undefined,
        }),
      })),
    ),

  clearBinding: (actionId, deviceInstanceId) =>
    set((s) =>
      withActiveProfile(s, (p) => ({
        ...p,
        bindings: clearBindingPure(p.bindings, actionId, deviceInstanceId),
      })),
    ),

  clearActionBindings: (actionId) =>
    set((s) =>
      withActiveProfile(s, (p) => ({
        ...p,
        bindings: p.bindings.filter((b) => b.actionId !== actionId),
      })),
    ),

  setAxisFilter: (actionId, deviceInstanceId, filter) =>
    set((s) =>
      withActiveProfile(s, (p) => ({
        ...p,
        bindings: p.bindings.map((b) =>
          b.actionId === actionId && b.deviceInstanceId === deviceInstanceId
            ? { ...b, filter }
            : b,
        ),
      })),
    ),
}));

/** Convenience selector for the currently active profile (or null). */
export function useActiveProfile(): Profile | null {
  return useProfileStore((s) => (s.activeProfileId ? s.profiles[s.activeProfileId] ?? null : null));
}
