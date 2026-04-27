import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ReadingHistoryItem, StreakState, OnboardingStatus } from '../types';

const KEYS = {
  HISTORY: '@iching_history',
  STREAK: '@iching_streak',
  ONBOARDING: '@iching_onboarding',
  DAILY_ORACLE: '@iching_daily_oracle',
  NATAL_DATA: '@iching_natal',
  NOTIF_PREFS: '@iching_notif_prefs',
  OFFLINE_CACHE: '@iching_offline_cache',
} as const;

// ─── ID Generation ──────────────────────────────────────────────────────────

/** Generates a collision-resistant ID without external dependencies */
export function generateId(): string {
  const timestamp = Date.now().toString(36);
  const rand1 = Math.random().toString(36).slice(2, 8);
  const rand2 = Math.random().toString(36).slice(2, 6);
  return `${timestamp}-${rand1}-${rand2}`;
}

// ─── Onboarding ──────────────────────────────────────────────────────────────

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

// ─── History ─────────────────────────────────────────────────────────────────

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

export async function updateReflection(id: string, reflection: string): Promise<void> {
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

// ─── Streak ──────────────────────────────────────────────────────────────────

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
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  // Already visited today — no update needed
  if (streak.lastVisitDate === today) {
    return streak;
  }

  // Consecutive day extends streak; any gap resets it to 1
  streak.currentStreak = streak.lastVisitDate === yesterday
    ? streak.currentStreak + 1
    : 1;

  if (streak.currentStreak > streak.longestStreak) {
    streak.longestStreak = streak.currentStreak;
  }

  streak.lastVisitDate = today;
  streak.totalVisits += 1;
  await AsyncStorage.setItem(KEYS.STREAK, JSON.stringify(streak));
  return streak;
}

// ─── Natal birth data ────────────────────────────────────────────────────────

export async function saveNatalData(data: {
  birthDate: string;
  birthHour: number | null;
}): Promise<void> {
  await AsyncStorage.setItem(KEYS.NATAL_DATA, JSON.stringify(data));
}

export async function getNatalData(): Promise<{
  birthDate: string;
  birthHour: number | null;
} | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.NATAL_DATA);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// ─── Notification Preferences ────────────────────────────────────────────────

export interface NotificationPrefs {
  morningEnabled: boolean;
  morningHour: number;
  eveningEnabled: boolean;
  eveningHour: number;
}

const DEFAULT_NOTIF_PREFS: NotificationPrefs = {
  morningEnabled: true,
  morningHour: 8,
  eveningEnabled: true,
  eveningHour: 21,
};

export async function getNotificationPrefs(): Promise<NotificationPrefs> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.NOTIF_PREFS);
    return raw ? { ...DEFAULT_NOTIF_PREFS, ...JSON.parse(raw) } : DEFAULT_NOTIF_PREFS;
  } catch {
    return DEFAULT_NOTIF_PREFS;
  }
}

export async function saveNotificationPrefs(prefs: NotificationPrefs): Promise<void> {
  await AsyncStorage.setItem(KEYS.NOTIF_PREFS, JSON.stringify(prefs));
}

// ─── Offline Reading Cache ───────────────────────────────────────────────────

export interface CachedReading {
  question: string;
  interpretation: string;
  hexagramId: number;
  cachedAt: string;
}

const MAX_CACHE_ENTRIES = 10;

export async function getCachedReadings(): Promise<CachedReading[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.OFFLINE_CACHE);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function cacheReading(entry: CachedReading): Promise<void> {
  try {
    const existing = await getCachedReadings();
    // Remove duplicate question if present
    const filtered = existing.filter((c) => c.question !== entry.question);
    filtered.unshift(entry);
    const trimmed = filtered.slice(0, MAX_CACHE_ENTRIES);
    await AsyncStorage.setItem(KEYS.OFFLINE_CACHE, JSON.stringify(trimmed));
  } catch {
    // Cache failures are non-fatal
  }
}

export async function findCachedReading(question: string): Promise<CachedReading | null> {
  try {
    const cache = await getCachedReadings();
    // Exact match first
    const exact = cache.find((c) => c.question === question);
    if (exact) return exact;
    // Fallback to most recent
    return cache[0] ?? null;
  } catch {
    return null;
  }
}
