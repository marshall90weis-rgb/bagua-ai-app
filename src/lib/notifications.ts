import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const DAILY_ORACLE_ID = 'daily-oracle';
const EVENING_REFLECTION_ID = 'evening-reflection';

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export function setNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export async function scheduleDailyOracle(hour: number): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(DAILY_ORACLE_ID);

  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_ORACLE_ID,
    content: {
      title: '☯ Your Daily Oracle Is Ready',
      body: 'The I Ching has a message for you today. Tap to reveal your daily hexagram.',
      sound: true,
    },
    trigger: {
      type: 'calendar',
      hour,
      minute: 0,
      repeats: true,
    } as Notifications.CalendarTriggerInput,
  });
}

export async function scheduleEveningReflection(hour = 21): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(EVENING_REFLECTION_ID);

  await Notifications.scheduleNotificationAsync({
    identifier: EVENING_REFLECTION_ID,
    content: {
      title: 'How Did the Oracle Manifest?',
      body: "Take a moment to reflect — how did today's I Ching wisdom appear in your life?",
      sound: false,
    },
    trigger: {
      type: 'calendar',
      hour,
      minute: 0,
      repeats: true,
    } as Notifications.CalendarTriggerInput,
  });
}

export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
