import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from '@react-navigation/native';
import {
  getNotificationPrefs,
  saveNotificationPrefs,
  type NotificationPrefs,
} from '../lib/storage';
import {
  requestNotificationPermission,
  scheduleDailyOracle,
  scheduleEveningReflection,
  cancelAllNotifications,
} from '../lib/notifications';

const GOLD = '#C9A84C';
const BG = '#0A0A0F';

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, i) => i);

function formatHour(hour: number): string {
  if (hour === 0) return '12:00 AM';
  if (hour === 12) return '12:00 PM';
  return hour < 12 ? `${hour}:00 AM` : `${hour - 12}:00 PM`;
}

function HourPicker({
  value,
  onChange,
  accessibilityLabel,
}: {
  value: number;
  onChange: (h: number) => void;
  accessibilityLabel: string;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.hourPickerContent}
      accessibilityLabel={accessibilityLabel}
    >
      {HOUR_OPTIONS.map((h) => (
        <TouchableOpacity
          key={h}
          style={[styles.hourChip, value === h && styles.hourChipActive]}
          onPress={() => {
            Haptics.selectionAsync();
            onChange(h);
          }}
          accessibilityRole="button"
          accessibilityLabel={`${formatHour(h)}`}
          accessibilityState={{ selected: value === h }}
        >
          <Text style={[styles.hourChipText, value === h && styles.hourChipTextActive]}>
            {formatHour(h)}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

export function SettingsScreen() {
  const [prefs, setPrefs] = useState<NotificationPrefs>({
    morningEnabled: true,
    morningHour: 8,
    eveningEnabled: true,
    eveningHour: 21,
  });
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getNotificationPrefs().then(setPrefs);
    }, [])
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      const hasPermission = await requestNotificationPermission();
      if (!hasPermission && (prefs.morningEnabled || prefs.eveningEnabled)) {
        Alert.alert(
          'Notifications Disabled',
          'Please enable notifications in your device settings to receive oracle reminders.',
          [{ text: 'OK' }]
        );
        setSaving(false);
        return;
      }

      await saveNotificationPrefs(prefs);
      await cancelAllNotifications();

      if (hasPermission) {
        if (prefs.morningEnabled) {
          await scheduleDailyOracle(prefs.morningHour);
        }
        if (prefs.eveningEnabled) {
          await scheduleEveningReflection(prefs.eveningHour);
        }
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Saved', 'Your notification preferences have been updated.');
    } catch {
      Alert.alert('Error', 'Failed to save settings. Please try again.');
    }
    setSaving(false);
  };

  const updatePrefs = (patch: Partial<NotificationPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.pageTitle} accessibilityRole="header">
        Settings
      </Text>

      {/* ── Notifications ───────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>

        {/* Morning Oracle */}
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <View style={styles.cardLabelGroup}>
              <Text style={styles.cardLabel}>Morning Oracle</Text>
              <Text style={styles.cardSub}>Daily hexagram reminder</Text>
            </View>
            <Switch
              value={prefs.morningEnabled}
              onValueChange={(v) => {
                Haptics.selectionAsync();
                updatePrefs({ morningEnabled: v });
              }}
              trackColor={{ false: '#333', true: 'rgba(201,168,76,0.5)' }}
              thumbColor={prefs.morningEnabled ? GOLD : '#666'}
              accessibilityLabel="Enable morning oracle notification"
              accessibilityRole="switch"
              accessibilityState={{ checked: prefs.morningEnabled }}
            />
          </View>
          {prefs.morningEnabled && (
            <View style={styles.pickerSection}>
              <Text style={styles.pickerLabel}>Time: {formatHour(prefs.morningHour)}</Text>
              <HourPicker
                value={prefs.morningHour}
                onChange={(h) => updatePrefs({ morningHour: h })}
                accessibilityLabel="Select morning notification hour"
              />
            </View>
          )}
        </View>

        {/* Evening Reflection */}
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <View style={styles.cardLabelGroup}>
              <Text style={styles.cardLabel}>Evening Reflection</Text>
              <Text style={styles.cardSub}>End-of-day oracle check-in</Text>
            </View>
            <Switch
              value={prefs.eveningEnabled}
              onValueChange={(v) => {
                Haptics.selectionAsync();
                updatePrefs({ eveningEnabled: v });
              }}
              trackColor={{ false: '#333', true: 'rgba(201,168,76,0.5)' }}
              thumbColor={prefs.eveningEnabled ? GOLD : '#666'}
              accessibilityLabel="Enable evening reflection notification"
              accessibilityRole="switch"
              accessibilityState={{ checked: prefs.eveningEnabled }}
            />
          </View>
          {prefs.eveningEnabled && (
            <View style={styles.pickerSection}>
              <Text style={styles.pickerLabel}>Time: {formatHour(prefs.eveningHour)}</Text>
              <HourPicker
                value={prefs.eveningHour}
                onChange={(h) => updatePrefs({ eveningHour: h })}
                accessibilityLabel="Select evening notification hour"
              />
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel="Save notification settings"
          accessibilityState={{ disabled: saving }}
        >
          <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Save Notification Settings'}</Text>
        </TouchableOpacity>
      </View>

      {/* ── About ──────────────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.card}>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutKey}>App</Text>
            <Text style={styles.aboutValue}>I Ching Oracle</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutKey}>Version</Text>
            <Text style={styles.aboutValue}>1.0.0</Text>
          </View>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutKey}>Tradition</Text>
            <Text style={styles.aboutValue}>周易 (Zhou Yi)</Text>
          </View>
          <View style={[styles.aboutRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.aboutKey}>Reading Method</Text>
            <Text style={styles.aboutValue}>Three-coin oracle</Text>
          </View>
        </View>
      </View>

      {/* ── Readings ───────────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Oracle Info</Text>
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            Free tier: 1 reading per day.{'\n'}
            Premium: Unlimited readings at $5.99/month.{'\n\n'}
            All reading history is stored locally on your device.
            No account required.
          </Text>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  container: {
    paddingTop: 24,
    paddingHorizontal: 16,
    paddingBottom: 60,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '300',
    color: GOLD,
    letterSpacing: 4,
    marginBottom: 24,
    textAlign: 'center',
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 11,
    color: '#888',
    letterSpacing: 3,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 10,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  cardLabelGroup: {
    flex: 1,
  },
  cardLabel: {
    fontSize: 15,
    color: '#d4c9a8',
    fontWeight: '500',
  },
  cardSub: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  pickerSection: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(201,168,76,0.1)',
  },
  pickerLabel: {
    fontSize: 12,
    color: GOLD,
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 10,
  },
  hourPickerContent: {
    gap: 6,
    paddingVertical: 4,
  },
  hourChip: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  hourChipActive: {
    backgroundColor: 'rgba(201,168,76,0.2)',
    borderColor: GOLD,
  },
  hourChipText: {
    fontSize: 11,
    color: '#888',
  },
  hourChipTextActive: {
    color: GOLD,
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: GOLD,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0A0A0F',
    letterSpacing: 1,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  aboutKey: {
    fontSize: 13,
    color: '#888',
  },
  aboutValue: {
    fontSize: 13,
    color: '#d4c9a8',
    fontWeight: '500',
  },
  infoCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.12)',
    borderRadius: 12,
    padding: 16,
  },
  infoText: {
    fontSize: 13,
    color: '#888',
    lineHeight: 22,
  },
});
