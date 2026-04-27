import * as Notifications from 'expo-notifications';
import type { DailyOracleData } from '../types';
import { HEXAGRAMS } from './hexagramData';
import { DAILY_QUOTES } from './dailyQuotes';
import { getDailyOracleData, saveDailyOracleData } from './storage';

// ─── Deterministic daily hexagram ─────────────────────────────────────────────
// Same hexagram all day, changes at midnight. Rotates through all 64 meaningfully.

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

export function computeDailyHexagramId(date: Date): number {
  const year = date.getFullYear();
  const day = getDayOfYear(date);
  // Prime-number scatter ensures good distribution with no obvious pattern
  const idx = ((year * 53 + day * 17) % 64 + 64) % 64;
  return HEXAGRAMS[idx].id;
}

export function computeDailyQuoteIndex(date: Date): number {
  const day = getDayOfYear(date);
  return day % DAILY_QUOTES.length;
}

export async function getTodaysDailyOracle(): Promise<DailyOracleData> {
  const today = new Date().toISOString().slice(0, 10);

  // Return cached if already generated today
  const cached = await getDailyOracleData();
  if (cached) return cached;

  const data: DailyOracleData = {
    date: today,
    hexagramId: computeDailyHexagramId(new Date()),
    checkedIn: false,
    quoteIndex: computeDailyQuoteIndex(new Date()),
  };

  await saveDailyOracleData(data);
  return data;
}

// ─── Streak milestone messages ─────────────────────────────────────────────────

export function streakMessage(streak: number): string {
  if (streak >= 100) return 'The oracle is woven into your life. 100 days.';
  if (streak >= 30)  return 'A full month of wisdom. The ancient path is yours.';
  if (streak >= 21)  return '21 days — a habit has been born.';
  if (streak >= 14)  return 'Two weeks of daily reflection.';
  if (streak >= 7)   return 'A full cycle of seven. The oracle deepens.';
  if (streak >= 3)   return 'The oracle recognizes your commitment.';
  if (streak === 1)  return 'Your journey begins.';
  return `${streak} days in a row.`;
}

// ─── Daily meaning template ────────────────────────────────────────────────────
// Bridges the hexagram to today's modern life without requiring an API call.

export function getDailyMeaning(hexagramId: number): string {
  const hex = HEXAGRAMS.find((h) => h.id === hexagramId);
  if (!hex) return '';
  const [k1, k2, k3] = hex.keywords;
  const templates = [
    `Today's energy carries the quality of ${k1}. Notice where ${k2} asks to be honored, and let ${k3} be your quiet guide through the hours ahead.`,
    `The oracle invites you into ${k1}. As you move through this day, stay curious about ${k2} — it may appear in unexpected ways. ${k3} is your inner compass.`,
    `${k1} is the thread running through your day. The ancient sage says: "${hex.xiang_zhuan}" — a reminder that ${k2} and ${k3} are always available to you.`,
  ];
  return templates[hexagramId % templates.length];
}

// ─── Push notifications ────────────────────────────────────────────────────────

export async function requestNotificationPermission(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleDailyNotification(timeString: string): Promise<void> {
  const [hours, minutes] = timeString.split(':').map(Number);

  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'I Ching Oracle',
      body: 'Your oracle for today is ready. What does ancient wisdom reveal?',
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: hours,
      minute: minutes,
    },
  });
}

export async function scheduleEveningReflection(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Evening Reflection',
      body: "How did today's oracle manifest in your life? Take a moment to journal.",
      sound: false,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 20,
      minute: 0,
    },
  });
}

export async function cancelNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// Configure how notifications appear when app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});
