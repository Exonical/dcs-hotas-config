'use client';

import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

/**
 * Returns `false` during SSR and the first client render, then `true` once
 * hydrated. Uses `useSyncExternalStore` (rather than a setState-in-effect) so it
 * is safe for hydration and satisfies the react-hooks lint rules.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}
