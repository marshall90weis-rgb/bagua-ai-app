import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import {
  requestNotificationPermission,
  scheduleDailyOracle,
  scheduleEveningReflection,
  cancelAllNotifications,
} from '../lib/notifications';
import { clearAllData, setOnboardingCompleted } from '../lib/storage';
import { getAppVersion } from '../lib/version';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';
const SURFACE = 'rgba(255,255,255,0.03)';
const BORDER = 'rgba(201,168,76,0.15)';

interface SettingRowProps {
  label: string;
  sublabel?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  danger?: boolean;
}

function SettingRow({ label, sublabel, onPress, rightElement, danger }: SettingRowProps) {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      disabled={!onPress && !rightElement}
      activeOpacity={0.7}
    >
      <View style={styles.rowLeft}>
        <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]}>{label}</Text>
        {sublabel ? <Text style={styles.rowSublabel}>{sublabel}</Text> : null}
      </View>
      {rightElement ? rightElement : onPress ? <Text style={styles.rowChevron}>›</Text> : null}
    </TouchableOpacity>
  );
}

function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title}</Text>;
}

export function SettingsScreen() {
  const [morningEnabled, setMorningEnabled] = useState(true);
  const [eveningEnabled, setEveningEnabled] = useState(true);

  useEffect(() => {
    // Could persist these toggle states; for now mirror defaults
  }, []);

  const handleMorningToggle = useCallback(
    async (value: boolean) => {
      setMorningEnabled(value);
      if (value) {
        const granted = await requestNotificationPermission();
        if (granted) await scheduleDailyOracle(8);
      } else {
        if (!eveningEnabled) await cancelAllNotifications();
        // Reschedule only evening if still on
        else {
          await cancelAllNotifications();
          await scheduleEveningReflection();
        }
      }
    },
    [eveningEnabled]
  );

  const handleEveningToggle = useCallback(
    async (value: boolean) => {
      setEveningEnabled(value);
      if (value) {
        const granted = await requestNotificationPermission();
        if (granted) await scheduleEveningReflection();
      } else {
        if (!morningEnabled) await cancelAllNotifications();
        else {
          await cancelAllNotifications();
          await scheduleDailyOracle(8);
        }
      }
    },
    [morningEnabled]
  );

  const handleResetOnboarding = useCallback(() => {
    Alert.alert(
      'Reset Onboarding',
      'This will show the welcome screens again on next launch.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          onPress: async () => {
            await setOnboardingCompleted(false);
            Alert.alert('Done', 'Restart the app to see the onboarding again.');
          },
        },
      ]
    );
  }, []);

  const handleClearData = useCallback(() => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete your reading history, journal entries, and streak. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            Alert.alert('Cleared', 'All local data has been deleted.');
          },
        },
      ]
    );
  }, []);

  const version = getAppVersion();

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>SETTINGS</Text>
        <Text style={styles.subtitle}>Preferences & account</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Notifications */}
        <SectionHeader title="NOTIFICATIONS" />
        <View style={styles.card}>
          <SettingRow
            label="Morning Oracle"
            sublabel="Daily reading delivered at 8:00 AM"
            rightElement={
              <Switch
                value={morningEnabled}
                onValueChange={handleMorningToggle}
                trackColor={{ false: '#333', true: 'rgba(201,168,76,0.5)' }}
                thumbColor={morningEnabled ? GOLD : '#666'}
              />
            }
          />
          <View style={styles.divider} />
          <SettingRow
            label="Evening Reflection"
            sublabel="Journaling reminder at 9:00 PM"
            rightElement={
              <Switch
                value={eveningEnabled}
                onValueChange={handleEveningToggle}
                trackColor={{ false: '#333', true: 'rgba(201,168,76,0.5)' }}
                thumbColor={eveningEnabled ? GOLD : '#666'}
              />
            }
          />
        </View>

        {/* Account */}
        <SectionHeader title="ACCOUNT" />
        <View style={styles.card}>
          <SettingRow
            label="Manage Subscription"
            sublabel="View or cancel in App Store Settings"
            onPress={() =>
              Alert.alert('Manage Subscription', 'Open the App Store → Your profile → Subscriptions.')
            }
          />
          <View style={styles.divider} />
          <SettingRow
            label="Restore Purchases"
            onPress={() =>
              Alert.alert('Restore', 'To restore, use Restore Purchases on the Oracle screen.')
            }
          />
        </View>

        {/* About */}
        <SectionHeader title="ABOUT" />
        <View style={styles.card}>
          <SettingRow label="Version" sublabel={version} />
          <View style={styles.divider} />
          <SettingRow
            label="Privacy Policy"
            onPress={() => Alert.alert('Privacy Policy', 'Visit our website for the full policy.')}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Terms of Service"
            onPress={() => Alert.alert('Terms of Service', 'Visit our website for full terms.')}
          />
        </View>

        {/* Advanced */}
        <SectionHeader title="ADVANCED" />
        <View style={styles.card}>
          <SettingRow label="Reset Onboarding" onPress={handleResetOnboarding} />
          <View style={styles.divider} />
          <SettingRow
            label="Clear All Data"
            danger
            onPress={handleClearData}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerSymbol}>☯</Text>
          <Text style={styles.footerText}>易经问卦 · I Ching Oracle</Text>
          <Text style={styles.footerSub}>Ancient wisdom for modern minds</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  header: {
    paddingTop: 64,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: GOLD,
    letterSpacing: 4,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 22,
    fontWeight: '300',
    color: LIGHT_GOLD,
    letterSpacing: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 48,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '600',
    color: GOLD,
    letterSpacing: 3,
    marginTop: 28,
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    backgroundColor: SURFACE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 52,
  },
  rowLeft: {
    flex: 1,
    marginRight: 12,
  },
  rowLabel: {
    fontSize: 15,
    color: '#E0D5B8',
  },
  rowLabelDanger: {
    color: '#EE8888',
  },
  rowSublabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    lineHeight: 17,
  },
  rowChevron: {
    fontSize: 20,
    color: '#555',
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: BORDER,
    marginLeft: 16,
  },
  footer: {
    alignItems: 'center',
    marginTop: 40,
    paddingBottom: 8,
  },
  footerSymbol: {
    fontSize: 28,
    color: 'rgba(201,168,76,0.3)',
    marginBottom: 8,
  },
  footerText: {
    fontSize: 13,
    color: '#444',
    letterSpacing: 2,
    marginBottom: 4,
  },
  footerSub: {
    fontSize: 11,
    color: '#333',
    letterSpacing: 1,
  },
});
