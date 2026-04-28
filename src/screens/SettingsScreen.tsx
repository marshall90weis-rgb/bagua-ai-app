import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  getStreak,
  clearAllData,
  getNotificationSettings,
  saveNotificationSettings,
  type NotificationSettings,
} from '../lib/storage';
import {
  scheduleDailyOracle,
  scheduleEveningReflection,
  cancelAllNotifications,
  requestNotificationPermission,
} from '../lib/notifications';
import type { StreakState } from '../types';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';

const MORNING_HOURS = [6, 7, 8, 9, 10];

export function SettingsScreen() {
  const [streak, setStreak] = useState<StreakState>({
    currentStreak: 0,
    longestStreak: 0,
    lastVisitDate: null,
    totalVisits: 0,
  });
  const [notifSettings, setNotifSettings] = useState<NotificationSettings>({
    enabled: true,
    morningHour: 8,
  });

  useFocusEffect(
    useCallback(() => {
      getStreak().then(setStreak);
      getNotificationSettings().then(setNotifSettings);
    }, [])
  );

  const handleToggleNotifications = async (value: boolean) => {
    const updated = { ...notifSettings, enabled: value };
    setNotifSettings(updated);
    await saveNotificationSettings(updated);

    if (value) {
      const granted = await requestNotificationPermission();
      if (granted) {
        await scheduleDailyOracle(updated.morningHour);
        await scheduleEveningReflection();
      }
    } else {
      await cancelAllNotifications();
    }
  };

  const handleChangeMorningHour = async (hour: number) => {
    const updated = { ...notifSettings, morningHour: hour };
    setNotifSettings(updated);
    await saveNotificationSettings(updated);
    if (updated.enabled) {
      await scheduleDailyOracle(hour);
    }
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Clear All History',
      'This will permanently delete all your readings, reflections, and streak data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Everything',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            setStreak({ currentStreak: 0, longestStreak: 0, lastVisitDate: null, totalVisits: 0 });
            Alert.alert('Cleared', 'All data has been removed.');
          },
        },
      ]
    );
  };

  const formatLastVisit = (date: string | null) => {
    if (!date) return 'Never';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.pageTitle}>Settings</Text>

      {/* Streak Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Practice</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCell}>
            <Text style={styles.statNumber}>{streak.currentStreak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCell}>
            <Text style={styles.statNumber}>{streak.longestStreak}</Text>
            <Text style={styles.statLabel}>Best Streak</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCell}>
            <Text style={styles.statNumber}>{streak.totalVisits}</Text>
            <Text style={styles.statLabel}>Total Sessions</Text>
          </View>
        </View>
        <Text style={styles.lastVisitText}>
          Last visit: {formatLastVisit(streak.lastVisitDate)}
        </Text>
      </View>

      {/* Notifications */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>

        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Text style={styles.rowLabel}>Daily Oracle Reminder</Text>
            <Text style={styles.rowSub}>Morning prompt + evening reflection</Text>
          </View>
          <Switch
            value={notifSettings.enabled}
            onValueChange={handleToggleNotifications}
            trackColor={{ false: '#333', true: 'rgba(201,168,76,0.4)' }}
            thumbColor={notifSettings.enabled ? GOLD : '#666'}
          />
        </View>

        {notifSettings.enabled && (
          <View style={styles.hourPicker}>
            <Text style={styles.hourPickerLabel}>Morning reminder time</Text>
            <View style={styles.hourRow}>
              {MORNING_HOURS.map((h) => (
                <TouchableOpacity
                  key={h}
                  style={[
                    styles.hourChip,
                    notifSettings.morningHour === h && styles.hourChipActive,
                  ]}
                  onPress={() => handleChangeMorningHour(h)}
                >
                  <Text
                    style={[
                      styles.hourChipText,
                      notifSettings.morningHour === h && styles.hourChipTextActive,
                    ]}
                  >
                    {h < 12 ? `${h} AM` : `${h - 12} PM`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>

      {/* Data */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data</Text>
        <TouchableOpacity style={styles.dangerButton} onPress={handleClearHistory}>
          <Text style={styles.dangerButtonText}>Clear All Readings & History</Text>
        </TouchableOpacity>
        <Text style={styles.dangerHint}>
          Permanently removes all readings, journal entries, and streak data.
        </Text>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>I Ching Oracle</Text>
          <Text style={styles.aboutVersion}>Version 1.0.0</Text>
          <Text style={styles.aboutBody}>
            Built on 3,000 years of wisdom. The I Ching is not fortune-telling — it is a
            mirror for the clarity you already carry within.
          </Text>
          <View style={styles.aboutDivider} />
          <Text style={styles.aboutQuote}>
            "The I Ching does not offer itself with proofs and results; it does not vaunt itself,
            nor is it easy to approach."{'\n'}— Carl Jung
          </Text>
        </View>
      </View>

      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  container: {
    paddingTop: 60,
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '300',
    color: GOLD,
    letterSpacing: 6,
    marginBottom: 28,
    textAlign: 'center',
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 10,
    color: '#666',
    letterSpacing: 3,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(201,168,76,0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    paddingVertical: 20,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: GOLD,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    letterSpacing: 1,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(201,168,76,0.15)',
  },
  lastVisitText: {
    fontSize: 12,
    color: '#555',
    textAlign: 'center',
    marginTop: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.1)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  rowLeft: {
    flex: 1,
    marginRight: 12,
  },
  rowLabel: {
    fontSize: 15,
    color: '#d0c4a8',
    marginBottom: 2,
  },
  rowSub: {
    fontSize: 12,
    color: '#555',
  },
  hourPicker: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.1)',
    padding: 14,
  },
  hourPickerLabel: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 1,
    marginBottom: 10,
  },
  hourRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  hourChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    backgroundColor: 'transparent',
  },
  hourChipActive: {
    backgroundColor: GOLD,
    borderColor: GOLD,
  },
  hourChipText: {
    fontSize: 13,
    color: '#666',
  },
  hourChipTextActive: {
    color: '#0A0A0F',
    fontWeight: '700',
  },
  dangerButton: {
    borderWidth: 1,
    borderColor: 'rgba(180,60,60,0.4)',
    backgroundColor: 'rgba(180,60,60,0.08)',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 8,
  },
  dangerButtonText: {
    fontSize: 14,
    color: '#e88',
    fontWeight: '600',
    letterSpacing: 1,
  },
  dangerHint: {
    fontSize: 12,
    color: '#444',
    textAlign: 'center',
    lineHeight: 18,
  },
  aboutCard: {
    backgroundColor: 'rgba(201,168,76,0.04)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    padding: 20,
  },
  aboutTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: LIGHT_GOLD,
    marginBottom: 2,
  },
  aboutVersion: {
    fontSize: 12,
    color: '#555',
    marginBottom: 12,
  },
  aboutBody: {
    fontSize: 14,
    color: '#a89880',
    lineHeight: 22,
    marginBottom: 16,
  },
  aboutDivider: {
    height: 1,
    backgroundColor: 'rgba(201,168,76,0.12)',
    marginBottom: 16,
  },
  aboutQuote: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    lineHeight: 20,
  },
});
