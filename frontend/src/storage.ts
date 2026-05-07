import AsyncStorage from '@react-native-async-storage/async-storage';

// Keys
export const KEYS = {
  TIMER_PRESETS: 'timer_presets',
  ROUTINES: 'routines',
  ROUTINE_HISTORY: 'routine_history',
  JOURNAL: 'journal_entries',
  PROTOCOLS: 'protocols',
  AUDIO_FAVORITES: 'audio_favorites',
  SENSORY_PROFILE: 'sensory_profile',
  SHUTDOWN_MESSAGES: 'shutdown_messages',
  SHUTDOWN_CUSTOM: 'shutdown_custom',
  CURRENT_CHECKIN: 'current_checkin',
  EXPERIENCES: 'experiences',
  EVENTS: 'energy_events',
  SEEDED: 'seeded_v1',
};

export async function loadJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function saveJSON<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
