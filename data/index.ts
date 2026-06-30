import type { AircraftModule } from '@/types/catalog';
import { FA_18C } from './aircraft/fa-18c';
import { A_10C_II } from './aircraft/a-10c-ii';

export { CONTROLLERS, getController } from './controllers';

/** All aircraft modules available in the app, keyed by id. */
export const AIRCRAFT: readonly AircraftModule[] = [FA_18C, A_10C_II];

export function getAircraft(id: string): AircraftModule | undefined {
  return AIRCRAFT.find((a) => a.id === id);
}
