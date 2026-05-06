import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ReadingHistoryItem, StreakState, OnboardingStatus } from '../types';

const KEYS = {
  HISTORY: '@iching_history',
  STREAK: '@iching_streak',
  ONBOARDING: '@iching_onboarding',
  DAILY_ORACLE: '@iching_daily_oracle',
  NATAL_DATA: '@iching_natal',
  DEVICE_ID: '@iching_device_id',
} as const;

// Stable device ID for quota tracking (no auth required).
// Generated once on first launch and persisted forever.
export async function getOrCreateDeviceId(): Promise<string> {
  try {
    const stored = await AsyncStorage.getItem(KEYS.DEVICE_ID);
    if (stored) return stored;
  } catch {
    // fall through to generate
  }
  // Simple UUID v4-ish without crypto dependency
  const id = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
  try {
    await AsyncStorage.setItem(KEYS.DEVICE_ID, id);
  } catch {
    // non-fatal
  }
  return id;
}

// Onboarding
export async function getOnboardingStatus(): Promise<OnboardingStatus> {
  try {
    const val = await AsyncStorage.getItem(KEYS.ONBOARDING);
    return (val as OnboardingStatus) ?? 'pending';
  } catch {
    return 'pending';
  }
}

export async function setOnboardingCompleted(): Promise<void> {
  await AsyncStorage.setItem(KEYS.ONBOARDING, 'completed');
}

// History
export async function getReadingHistory(): Promise<ReadingHistoryItem[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveReading(reading: ReadingHistoryItem): Promise<void> {
  const history = await getReadingHistory();
  history.unshift(reading);
  const trimmed = history.slice(0, 200);
  await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(trimmed));
}

export async function updateReflection(
  id: string,
  reflection: string
): Promise<void> {
  const history = await getReadingHistory();
  const idx = history.findIndex((r) => r.id === id);
  if (idx !== -1) {
    history[idx] = { ...history[idx], reflection };
    await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(history));
  }
}

export async function deleteReading(id: string): Promise<void> {
  const history = await getReadingHistory();
  const filtered = history.filter((r) => r.id !== id);
  await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(filtered));
}

// Streak
export async function getStreak(): Promise<StreakState> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.STREAK);
    return raw
      ? JSON.parse(raw)
      : { currentStreak: 0, longestStreak: 0, lastVisitDate: null, totalVisits: 0 };
  } catch {
    return { currentStreak: 0, longestStreak: 0, lastVisitDate: null, totalVisits: 0 };
  }
}

export async function recordVisit(): Promise<StreakState> {
  const streak = await getStreak();
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000)
    .toISOString()
    .split('T')[0];

  if (streak.lastVisitDate === today) {
    return streak;
  }

  if (streak.lastVisitDate === yesterday) {
    streak.currentStreak += 1;
  } else if (streak.lastVisitDate !== today) {
    streak.currentStreak = 1;
  }

  if (streak.currentStreak > streak.longestStreak) {
    streak.longestStreak = streak.currentStreak;
  }

  streak.lastVisitDate = today;
  streak.totalVisits += 1;
  await AsyncStorage.setItem(KEYS.STREAK, JSON.stringify(streak));
  return streak;
}

// Natal birth data
export async function saveNatalData(data: { birthDate: string; birthHour: number | null }): Promise<void> {
  await AsyncStorage.setItem(KEYS.NATAL_DATA, JSON.stringify(data));
}

export async function getNatalData(): Promise<{ birthDate: string; birthHour: number | null } | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.NATAL_DATA);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
