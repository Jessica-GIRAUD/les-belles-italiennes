"use client";

import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, 30_000);
  return () => window.clearInterval(id);
};
// Minute courante : valeur stable entre deux rendus.
const getSnapshot = () => Math.floor(Date.now() / 60_000);
const getServerSnapshot = () => null;

/**
 * Heure courante, mise à jour chaque minute.
 * `null` pendant le rendu serveur : les infos dépendant de l'heure
 * (ouvert/fermé, jour en cours) ne sont jamais figées dans la page statique.
 */
export function useNow(): Date | null {
  const minute = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return minute === null ? null : new Date(minute * 60_000);
}
