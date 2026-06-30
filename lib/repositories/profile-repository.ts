import { PROFILE_SCHEMA_VERSION, type Profile } from '@/types/profile';

/**
 * Persistence abstraction for profiles.
 *
 * The app is client-only today, so the default implementation uses
 * localStorage. Keeping this behind an interface means a future cloud backend
 * (e.g. a Cloudflare Worker + D1) can be dropped in by implementing the same
 * contract, with no changes to the store or UI.
 */
export interface ProfileRepository {
  list(): Profile[];
  get(id: string): Profile | null;
  save(profile: Profile): void;
  remove(id: string): void;
}

const STORAGE_KEY = 'dcs-hotas:profiles:v1';

function hasStorage(): boolean {
  try {
    return typeof window !== 'undefined' && !!window.localStorage;
  } catch {
    return false;
  }
}

/** localStorage-backed repository. All reads/writes are defensive against quota/SSR. */
export class LocalStorageProfileRepository implements ProfileRepository {
  private readAll(): Record<string, Profile> {
    if (!hasStorage()) return {};
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as Record<string, Profile>;
      return parsed ?? {};
    } catch {
      return {};
    }
  }

  private writeAll(map: Record<string, Profile>): void {
    if (!hasStorage()) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch {
      // Ignore quota / serialization errors; persistence is best-effort.
    }
  }

  list(): Profile[] {
    return Object.values(this.readAll()).sort((a, b) => b.updatedAt - a.updatedAt);
  }

  get(id: string): Profile | null {
    return this.readAll()[id] ?? null;
  }

  save(profile: Profile): void {
    const map = this.readAll();
    map[profile.id] = { ...profile, schemaVersion: PROFILE_SCHEMA_VERSION };
    this.writeAll(map);
  }

  remove(id: string): void {
    const map = this.readAll();
    delete map[id];
    this.writeAll(map);
  }
}

/** Shared default repository instance used by the store. */
export const profileRepository: ProfileRepository = new LocalStorageProfileRepository();
