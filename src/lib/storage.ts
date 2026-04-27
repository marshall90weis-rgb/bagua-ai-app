import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SavedReading, UserProfile, DailyOracleData } from '../types';

const KEYS = {
  readings: '@iching:readings',
  profile: '@iching:profile',
  daily: '@iching:daily',
} as const;

const DEFAULT_PROFILE: UserProfile = {
  birthDate: null,
  natalHexagramId: null,
  notificationTime: '08:00',
  notificationsEnabled: false,
  streak: 0,
  lastCheckInDate: null,
};

// ─── Readings ─────────────────────────────────────────────────────────────────

export async function saveReading(reading: SavedReading): Promise<void> {
  try {
    const existing = await getAllReadings();
    const updated = [reading, ...existing];
    await AsyncStorage.setItem(KEYS.readings, JSON.stringify(updated));
  } catch {
    // storage failures are non-fatal
  }
}

export async function getAllReadings(): Promise<SavedReading[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.readings);
    return raw ? (JSON.parse(raw) as SavedReading[]) : [];
  } catch {
    return [];
  }
}

export async function updateReflection(
  id: string,
  reflection: string
): Promise<void> {
  try {
    const readings = await getAllReadings();
    const updated = readings.map((r) =>
      r.id === id
        ? { ...r, reflection, reflectionDate: new Date().toISOString() }
        : r
    );
    await AsyncStorage.setItem(KEYS.readings, JSON.stringify(updated));
  } catch {}
}

export async function deleteReading(id: string): Promise<void> {
  try {
    const readings = await getAllReadings();
    const updated = readings.filter((r) => r.id !== id);
    await AsyncStorage.setItem(KEYS.readings, JSON.stringify(updated));
  } catch {}
}

// ─── User profile ──────────────────────────────────────────────────────────────

export async function getProfile(): Promise<UserProfile> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.profile);
    return raw ? { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<UserProfile>) } : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export async function updateProfile(updates: Partial<UserProfile>): Promise<void> {
  try {
    const current = await getProfile();
    await AsyncStorage.setItem(KEYS.profile, JSON.stringify({ ...current, ...updates }));
  } catch {}
}

// ─── Streak management ────────────────────────────────────────────────────────

function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10); // YYYY-MM-DD
}

export async function checkInToday(): Promise<number> {
  const profile = await getProfile();
  const today = toDateString(new Date());

  if (profile.lastCheckInDate === today) {
    return profile.streak; // already checked in
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const wasYesterday = profile.lastCheckInDate === toDateString(yesterday);

  const newStreak = wasYesterday ? profile.streak + 1 : 1;
  await updateProfile({ streak: newStreak, lastCheckInDate: today });
  return newStreak;
}

export async function isCheckedInToday(): Promise<boolean> {
  const profile = await getProfile();
  return profile.lastCheckInDate === toDateString(new Date());
}

// ─── Daily oracle state ────────────────────────────────────────────────────────

export async function getDailyOracleData(): Promise<DailyOracleData | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.daily);
    if (!raw) return null;
    const data = JSON.parse(raw) as DailyOracleData;
    // Expire if not today's data
    if (data.date !== toDateString(new Date())) return null;
    return data;
  } catch {
    return null;
  }
}

export async function saveDailyOracleData(data: DailyOracleData): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.daily, JSON.stringify(data));
  } catch {}
}

// ─── Monthly insight ──────────────────────────────────────────────────────────

export function getMostFrequentHexagram(
  readings: SavedReading[]
): { hexagramId: number; hexagramName: string; hexagramSymbol: string; count: number } | null {
  const now = new Date();
  const monthReadings = readings.filter((r) => {
    const d = new Date(r.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  if (monthReadings.length === 0) return null;

  const counts = new Map<number, SavedReading>();
  const freq = new Map<number, number>();
  for (const r of monthReadings) {
    freq.set(r.hexagramId, (freq.get(r.hexagramId) ?? 0) + 1);
    if (!counts.has(r.hexagramId)) counts.set(r.hexagramId, r);
  }

  let topId = 0;
  let topCount = 0;
  for (const [id, count] of freq.entries()) {
    if (count > topCount) { topCount = count; topId = id; }
  }

  const rep = counts.get(topId);
  if (!rep) return null;
  return {
    hexagramId: topId,
    hexagramName: rep.hexagramName,
    hexagramSymbol: rep.hexagramSymbol,
    count: topCount,
  };
}
