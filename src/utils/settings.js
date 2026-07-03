/**
 * settings.js
 * Tiny global settings store with AsyncStorage persistence.
 * Read synchronously from anywhere (game loop included) via `settings`,
 * subscribe from React via `useSettings()`.
 */
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'noodle-quest:settings:v1';

export const settings = {
  sound: true,
  haptics: true,
  best: 0, // most noodle bowls banked in a single run
};

const listeners = new Set();
let snapshot = { ...settings };

const emit = () => {
  snapshot = { ...settings };
  listeners.forEach((fn) => fn());
};

const persist = () => {
  AsyncStorage.setItem(KEY, JSON.stringify(settings)).catch(() => {});
};

export async function loadSettings() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) Object.assign(settings, JSON.parse(raw));
  } catch {}
  emit();
}

export function setSetting(key, value) {
  settings[key] = value;
  emit();
  persist();
}

/** Records a new best score if it beats the stored one. Returns true if it did. */
export function recordBest(score) {
  if (score > settings.best) {
    setSetting('best', score);
    return true;
  }
  return false;
}

export function useSettings() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => snapshot
  );
}
