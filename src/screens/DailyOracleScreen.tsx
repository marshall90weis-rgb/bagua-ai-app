import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { DailyOracleData, UserProfile } from '../types';
import { getHexagramById } from '../lib/hexagram';
import { DAILY_QUOTES } from '../lib/dailyQuotes';
import {
  getTodaysDailyOracle,
  getDailyMeaning,
  streakMessage,
  scheduleDailyNotification,
  scheduleEveningReflection,
  cancelNotifications,
  requestNotificationPermission,
} from '../lib/dailyOracle';
import {
  getProfile,
  updateProfile,
  checkInToday,
  isCheckedInToday,
  saveDailyOracleData,
} from '../lib/storage';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0a0a0f';
const CARD_BG = 'rgba(201,168,76,0.05)';
const DIM = '#555';

const NOTIFICATION_TIMES = [
  { label: '6:00 AM', value: '06:00' },
  { label: '7:00 AM', value: '07:00' },
  { label: '8:00 AM', value: '08:00' },
  { label: '9:00 AM', value: '09:00' },
  { label: '12:00 PM', value: '12:00' },
];

export function DailyOracleScreen() {
  const [dailyData, setDailyData] = useState<DailyOracleData | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [checkedIn, setCheckedIn] = useState(false);
  const [streak, setStreak] = useState(0);
  const symbolAnim = useState(new Animated.Value(0))[0];

  const load = useCallback(async () => {
    const [data, prof, alreadyIn] = await Promise.all([
      getTodaysDailyOracle(),
      getProfile(),
      isCheckedInToday(),
    ]);
    setDailyData(data);
    setProfile(prof);
    setCheckedIn(alreadyIn);
    setStreak(prof.streak);

    Animated.timing(symbolAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCheckIn = useCallback(async () => {
    const newStreak = await checkInToday();
    setCheckedIn(true);
    setStreak(newStreak);
    if (dailyData) {
      await saveDailyOracleData({ ...dailyData, checkedIn: true });
    }
  }, [dailyData]);

  const handleToggleNotifications = useCallback(async (enabled: boolean) => {
    if (enabled) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert(
          'Permission needed',
          'Please allow notifications in your device settings to receive daily oracle reminders.'
        );
        return;
      }
      const time = profile?.notificationTime ?? '08:00';
      await scheduleDailyNotification(time);
      await scheduleEveningReflection();
    } else {
      await cancelNotifications();
    }
    await updateProfile({ notificationsEnabled: enabled });
    setProfile((p) => (p ? { ...p, notificationsEnabled: enabled } : p));
  }, [profile]);

  const handleSetTime = useCallback(async (time: string) => {
    await updateProfile({ notificationTime: time });
    setProfile((p) => (p ? { ...p, notificationTime: time } : p));
    if (profile?.notificationsEnabled) {
      await scheduleDailyNotification(time);
    }
  }, [profile]);

  if (!dailyData || !profile) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Consulting the oracle…</Text>
      </View>
    );
  }

  const hexagram = getHexagramById(dailyData.hexagramId);
  const quote = DAILY_QUOTES[dailyData.quoteIndex];
  const meaning = getDailyMeaning(dailyData.hexagramId);

  if (!hexagram) return null;

  const today = new Date();
  const dayName = today.toLocaleDateString('en-US', { weekday: 'long' });
  const dateStr = today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Date header */}
        <View style={styles.dateHeader}>
          <Text style={styles.dayName}>{dayName}</Text>
          <Text style={styles.dateStr}>{dateStr}</Text>
          <Text style={styles.sectionTag}>DAILY ORACLE</Text>
        </View>

        {/* Hexagram hero */}
        <Animated.View style={[styles.heroCard, { opacity: symbolAnim }]}>
          <Text style={styles.heroSymbol}>{hexagram.symbol}</Text>
          <Text style={styles.heroNumber}>Hexagram {hexagram.id}</Text>
          <Text style={styles.heroName}>{hexagram.name_en}</Text>
          <Text style={styles.heroNameZh}>{hexagram.name_zh} 卦</Text>

          {/* Keyword pills */}
          <View style={styles.keywords}>
            {hexagram.keywords.slice(0, 4).map((k) => (
              <View key={k} style={styles.pill}>
                <Text style={styles.pillText}>{k}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Today's meaning */}
        <View style={styles.meaningCard}>
          <Text style={styles.sectionLabel}>WHAT THIS MEANS TODAY</Text>
          <Text style={styles.meaningText}>{meaning}</Text>
        </View>

        {/* Daily quote */}
        {quote && (
          <View style={styles.quoteCard}>
            <Text style={styles.quoteText}>"{quote.translation_en}"</Text>
            <Text style={styles.quoteSource}>— {quote.source_en}</Text>
            <Text style={styles.quoteOriginal}>「{quote.content}」</Text>
          </View>
        )}

        {/* Check-in + streak */}
        <View style={styles.streakCard}>
          {checkedIn ? (
            <>
              <Text style={styles.streakFlame}>☀</Text>
              <Text style={styles.streakCount}>{streak} day{streak !== 1 ? 's' : ''} in a row</Text>
              <Text style={styles.streakMessage}>{streakMessage(streak)}</Text>
            </>
          ) : (
            <>
              <Text style={styles.streakPrompt}>
                Begin your day with this wisdom
              </Text>
              <TouchableOpacity style={styles.checkInButton} onPress={handleCheckIn}>
                <Text style={styles.checkInLabel}>Check In  ✦</Text>
              </TouchableOpacity>
              {streak > 0 && (
                <Text style={styles.streakCurrent}>Current streak: {streak} days</Text>
              )}
            </>
          )}
        </View>

        {/* Notification settings */}
        <View style={styles.settingsCard}>
          <Text style={styles.sectionLabel}>MORNING REMINDER</Text>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Daily oracle notification</Text>
            <Switch
              value={profile.notificationsEnabled}
              onValueChange={handleToggleNotifications}
              trackColor={{ false: '#222', true: 'rgba(201,168,76,0.4)' }}
              thumbColor={profile.notificationsEnabled ? GOLD : '#444'}
            />
          </View>

          {profile.notificationsEnabled && (
            <View style={styles.timePicker}>
              <Text style={styles.timePickerLabel}>Remind me at:</Text>
              <View style={styles.timeButtons}>
                {NOTIFICATION_TIMES.map(({ label, value }) => (
                  <TouchableOpacity
                    key={value}
                    style={[
                      styles.timeBtn,
                      profile.notificationTime === value && styles.timeBtnActive,
                    ]}
                    onPress={() => handleSetTime(value)}
                  >
                    <Text
                      style={[
                        styles.timeBtnText,
                        profile.notificationTime === value && styles.timeBtnTextActive,
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  scroll: { flex: 1 },
  container: { paddingTop: 8, paddingHorizontal: 16, paddingBottom: 40 },
  loading: { flex: 1, backgroundColor: BG, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: DIM, fontSize: 13, letterSpacing: 2 },

  dateHeader: { alignItems: 'center', marginBottom: 20 },
  dayName: { fontSize: 13, color: GOLD, letterSpacing: 3, marginBottom: 2 },
  dateStr: { fontSize: 11, color: DIM, letterSpacing: 1, marginBottom: 8 },
  sectionTag: { fontSize: 9, color: '#333', letterSpacing: 4 },

  heroCard: {
    backgroundColor: CARD_BG,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 16,
    alignItems: 'center',
    paddingVertical: 28,
    marginBottom: 14,
  },
  heroSymbol: { fontSize: 72, color: GOLD, lineHeight: 80 },
  heroNumber: { fontSize: 11, color: DIM, letterSpacing: 2, marginTop: 8, marginBottom: 4 },
  heroName: { fontSize: 26, fontWeight: '300', color: LIGHT_GOLD, letterSpacing: 2 },
  heroNameZh: { fontSize: 14, color: DIM, marginTop: 4 },
  keywords: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16, justifyContent: 'center' },
  pill: {
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  pillText: { fontSize: 11, color: '#a89880', letterSpacing: 0.5 },

  meaningCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.1)',
    padding: 18,
    marginBottom: 14,
  },
  sectionLabel: { fontSize: 9, color: '#444', letterSpacing: 3, marginBottom: 10 },
  meaningText: { fontSize: 14, color: '#c8bc9e', lineHeight: 24 },

  quoteCard: {
    borderLeftWidth: 2,
    borderLeftColor: GOLD,
    paddingLeft: 16,
    paddingVertical: 4,
    marginBottom: 14,
  },
  quoteText: { fontSize: 14, color: LIGHT_GOLD, fontStyle: 'italic', lineHeight: 22, marginBottom: 6 },
  quoteSource: { fontSize: 11, color: DIM, marginBottom: 4 },
  quoteOriginal: { fontSize: 12, color: '#3a3a3a' },

  streakCard: {
    backgroundColor: CARD_BG,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    padding: 20,
    alignItems: 'center',
    marginBottom: 14,
  },
  streakFlame: { fontSize: 32, marginBottom: 8 },
  streakCount: { fontSize: 22, fontWeight: '300', color: LIGHT_GOLD, letterSpacing: 1, marginBottom: 4 },
  streakMessage: { fontSize: 12, color: DIM, fontStyle: 'italic', textAlign: 'center' },
  streakPrompt: { fontSize: 13, color: '#888', textAlign: 'center', marginBottom: 16, lineHeight: 20 },
  checkInButton: {
    backgroundColor: GOLD,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 8,
    alignItems: 'center',
  },
  checkInLabel: { fontSize: 15, fontWeight: '700', color: '#0a0a0f', letterSpacing: 1.5 },
  streakCurrent: { fontSize: 11, color: DIM, marginTop: 12 },

  settingsCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.1)',
    padding: 18,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchLabel: { fontSize: 13, color: '#a89880' },
  timePicker: { marginTop: 16 },
  timePickerLabel: { fontSize: 11, color: DIM, letterSpacing: 1, marginBottom: 10 },
  timeButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  timeBtn: {
    borderWidth: 1,
    borderColor: '#2a2a2a',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  timeBtnActive: { borderColor: GOLD, backgroundColor: 'rgba(201,168,76,0.1)' },
  timeBtnText: { fontSize: 12, color: '#555' },
  timeBtnTextActive: { color: GOLD },
});
