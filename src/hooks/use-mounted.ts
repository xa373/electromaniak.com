"use client";

import { useSyncExternalStore } from "react";

/**
 * true uniquement après le premier montage client (garde d'hydratation).
 * Implémenté via useSyncExternalStore : aucun setState dans un effet.
 */
const emptySubscribe = () => () => undefined;

export function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
