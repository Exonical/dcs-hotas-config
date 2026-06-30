import type { AircraftModule } from '@/types/catalog';
import { FA_18C } from './aircraft/fa-18c';

export { CONTROLLERS, getController } from './controllers';

/** All aircraft modules available in the app, keyed by id. */
export const AIRCRAFT: readonly AircraftModule[] = [FA_18C];

export function getAircraft(id: string): AircraftModule | undefined {
  return AIRCRAFT.find((a) => a.id === id);
}
