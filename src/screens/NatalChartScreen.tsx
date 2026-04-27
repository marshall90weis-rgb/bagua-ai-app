import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { calculateNatalChart } from '../lib/natalChart';
import { saveNatalData, getNatalData } from '../lib/storage';
import { HEXAGRAMS } from '../lib/hexagramData';
import type { NatalChart } from '../types';
import { useFocusEffect } from '@react-navigation/native';

const GOLD = '#C9A84C';
const BG = '#0A0A0F';

const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const HOUR_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

function getYearStem(year: number): string {
  return HEAVENLY_STEMS[((year - 1984) % 10 + 10) % 10];
}
function getYearBranch(year: number): string {
  return EARTHLY_BRANCHES[((year - 1984) % 12 + 12) % 12];
}
function getMonthBranch(month: number): string {
  return EARTHLY_BRANCHES[((month - 1 + 2) % 12)];
}
function getHourBranch(hour: number): string {
  if (hour === 23) return HOUR_BRANCHES[0];
  return HOUR_BRANCHES[Math.floor((hour + 1) / 2) % 12];
}

/** Auto-insert hyphens as user types: YYYY-MM-DD */
function formatDateInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 4) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
}

function validateDate(dateStr: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return 'Enter date as YYYY-MM-DD, e.g. 1990-06-15';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (m < 1 || m > 12) return 'Month must be 01–12';
  if (d < 1 || d > 31) return 'Day must be 01–31';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 'Invalid date';
  const currentYear = new Date().getFullYear();
  if (y < 1900 || y > currentYear) return `Year must be between 1900 and ${currentYear}`;
  return null;
}

export function NatalChartScreen() {
  const [chart, setChart] = useState<NatalChart | null>(null);
  const [birthDate, setBirthDate] = useState('');
  const [birthHour, setBirthHour] = useState('');
  const [error, setError] = useState('');
  const [savedData, setSavedData] = useState<{
    birthDate: string;
    birthHour: number | null;
  } | null>(null);

  useFocusEffect(
    useCallback(() => {
      getNatalData().then((data) => {
        if (data) {
          setSavedData(data);
          setBirthDate(data.birthDate);
          if (data.birthHour !== null) setBirthHour(String(data.birthHour));
          const c = calculateNatalChart(data.birthDate, data.birthHour);
          setChart(c);
        }
      });
    }, [])
  );

  const handleDateChange = (text: string) => {
    const formatted = formatDateInput(text);
    setBirthDate(formatted);
    if (error) setError('');
  };

  const handleCalculate = async () => {
    const validationError = validateDate(birthDate);
    if (validationError) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(validationError);
      return;
    }

    const hour = birthHour.trim() ? parseInt(birthHour, 10) : null;
    if (hour !== null && (isNaN(hour) || hour < 0 || hour > 23)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError('Birth hour must be a number from 0 to 23');
      return;
    }

    setError('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const c = calculateNatalChart(birthDate, hour);
    setChart(c);
    await saveNatalData({ birthDate, birthHour: hour });
    setSavedData({ birthDate, birthHour: hour });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleReset = () => {
    Alert.alert('Clear Natal Data', 'Remove your saved birth data?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          setBirthDate('');
          setBirthHour('');
          setChart(null);
          setSavedData(null);
          saveNatalData({ birthDate: '', birthHour: null });
        },
      },
    ]);
  };

  const hexagram = chart ? HEXAGRAMS.find((h) => h.id === chart.hexagramId) : null;

  // Compute pillars for display
  const pillars = (() => {
    if (!savedData?.birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(savedData.birthDate)) return null;
    const [y, m] = savedData.birthDate.split('-').map(Number);
    const hour = savedData.birthHour;
    return {
      year: `${getYearStem(y)}${getYearBranch(y)}`,
      month: getMonthBranch(m),
      hourBranch: hour !== null ? getHourBranch(hour) : '午 (default)',
      hourLabel: hour !== null ? `${hour}:00` : 'Unknown (noon used)',
    };
  })();

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        Your Natal Hexagram
      </Text>
      <Text style={styles.subtitle}>
        Like a zodiac sign for the I Ching — your birth hexagram reveals your
        elemental nature and life path
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>Birth Date</Text>
        <TextInput
          style={styles.input}
          value={birthDate}
          onChangeText={handleDateChange}
          placeholder="YYYY-MM-DD (e.g., 1990-06-15)"
          placeholderTextColor="#444"
          keyboardType="number-pad"
          maxLength={10}
          accessibilityLabel="Birth date input, format year-month-day"
          accessibilityHint="Enter your birth date in year month day format"
        />

        <Text style={styles.label}>
          Birth Hour{' '}
          <Text style={styles.labelOptional}>(optional, 0–23)</Text>
        </Text>
        <TextInput
          style={styles.input}
          value={birthHour}
          onChangeText={(t) => {
            setBirthHour(t.replace(/\D/g, '').slice(0, 2));
            if (error) setError('');
          }}
          placeholder="e.g. 14 for 2 PM  ·  leave blank to use noon"
          placeholderTextColor="#444"
          keyboardType="number-pad"
          maxLength={2}
          accessibilityLabel="Birth hour input, 0 to 23, optional"
          accessibilityHint="Leave empty to use noon as default"
        />

        {error ? (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}

        <TouchableOpacity
          style={styles.calcButton}
          onPress={handleCalculate}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Calculate natal hexagram"
        >
          <Text style={styles.calcButtonText}>Reveal My Natal Hexagram</Text>
        </TouchableOpacity>

        {savedData && (
          <TouchableOpacity
            style={styles.resetButton}
            onPress={handleReset}
            accessibilityRole="button"
            accessibilityLabel="Clear saved birth data"
          >
            <Text style={styles.resetButtonText}>Clear Saved Data</Text>
          </TouchableOpacity>
        )}
      </View>

      {chart && hexagram && (
        <View style={styles.result} accessibilityLabel={`Natal hexagram: ${hexagram.name_en}. Element: ${chart.birthElement}. ${chart.lifeTheme}`}>
          <Text style={styles.resultSymbol} accessibilityElementsHidden>
            {hexagram.symbol}
          </Text>
          <Text style={styles.resultName}>
            {hexagram.name_en} ({hexagram.name_zh})
          </Text>

          {/* Four Pillars summary */}
          {pillars && (
            <View style={styles.pillarsCard} accessibilityLabel={`Birth pillars — Year: ${pillars.year}, Month branch: ${pillars.month}, Hour: ${pillars.hourLabel}`}>
              <Text style={styles.pillarsTitle}>Birth Pillars 四柱</Text>
              <View style={styles.pillarsRow}>
                <View style={styles.pillarItem}>
                  <Text style={styles.pillarValue}>{pillars.year}</Text>
                  <Text style={styles.pillarKey}>Year 年柱</Text>
                </View>
                <View style={styles.pillarDivider} />
                <View style={styles.pillarItem}>
                  <Text style={styles.pillarValue}>{pillars.month}</Text>
                  <Text style={styles.pillarKey}>Month 月支</Text>
                </View>
                <View style={styles.pillarDivider} />
                <View style={styles.pillarItem}>
                  <Text style={styles.pillarValue}>{pillars.hourBranch}</Text>
                  <Text style={styles.pillarKey}>Hour 时支</Text>
                </View>
              </View>
              {savedData?.birthHour === null && (
                <Text style={styles.pillarsNote}>
                  * Birth hour unknown — 午时 (noon) used as traditional default
                </Text>
              )}
            </View>
          )}

          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{chart.birthElement}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                #{hexagram.id} · {hexagram.upper_trigram}/{hexagram.lower_trigram}
              </Text>
            </View>
          </View>

          <Text style={styles.resultTheme}>{chart.lifeTheme}</Text>
          <View style={styles.divider} />
          <Text style={styles.resultDesc}>{chart.description}</Text>

          <View style={styles.actionBox}>
            <Text style={styles.actionTitle}>What This Means</Text>
            <Text style={styles.actionText}>
              Your natal hexagram is like your default lens on the world —
              the energy you naturally embody. When life gets confusing, return
              to this hexagram. It's the wisdom you were born with.
            </Text>
          </View>

          <View style={styles.keywordsRow}>
            {hexagram.keywords.slice(0, 4).map((kw) => (
              <View key={kw} style={styles.keywordTag}>
                <Text style={styles.keywordText}>{kw}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  container: {
    padding: 16,
    paddingTop: 24,
    paddingBottom: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: '300',
    color: GOLD,
    textAlign: 'center',
    letterSpacing: 3,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  form: {
    gap: 8,
    marginBottom: 24,
  },
  label: {
    fontSize: 12,
    color: '#a89880',
    letterSpacing: 1,
    marginTop: 8,
  },
  labelOptional: {
    color: '#666',
    fontSize: 11,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#e0d5b8',
  },
  error: {
    fontSize: 12,
    color: '#e88',
    marginTop: 4,
    lineHeight: 18,
  },
  calcButton: {
    backgroundColor: GOLD,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  calcButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0A0A0F',
    letterSpacing: 2,
  },
  resetButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  resetButtonText: {
    fontSize: 12,
    color: '#555',
    textDecorationLine: 'underline',
  },
  result: {
    alignItems: 'center',
    backgroundColor: 'rgba(201,168,76,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 16,
    padding: 24,
    gap: 12,
  },
  resultSymbol: {
    fontSize: 72,
    color: GOLD,
  },
  resultName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#E8C97A',
  },
  pillarsCard: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    borderRadius: 10,
    padding: 14,
  },
  pillarsTitle: {
    fontSize: 11,
    color: '#888',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 10,
  },
  pillarsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  pillarItem: {
    alignItems: 'center',
    flex: 1,
  },
  pillarValue: {
    fontSize: 22,
    fontWeight: '700',
    color: GOLD,
    marginBottom: 4,
  },
  pillarKey: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
  },
  pillarDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(201,168,76,0.2)',
  },
  pillarsNote: {
    fontSize: 10,
    color: '#555',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  badge: {
    backgroundColor: 'rgba(201,168,76,0.15)',
    paddingVertical: 4,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
  },
  badgeText: {
    fontSize: 13,
    color: GOLD,
    fontWeight: '600',
  },
  resultTheme: {
    fontSize: 16,
    color: '#d4c9a8',
    textAlign: 'center',
    lineHeight: 24,
    fontStyle: 'italic',
  },
  divider: {
    width: 40,
    height: 1,
    backgroundColor: 'rgba(201,168,76,0.3)',
  },
  resultDesc: {
    fontSize: 14,
    color: '#a89880',
    textAlign: 'center',
    lineHeight: 22,
  },
  actionBox: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: 14,
    borderRadius: 8,
    width: '100%',
  },
  actionTitle: {
    fontSize: 12,
    color: GOLD,
    letterSpacing: 2,
    marginBottom: 6,
    textAlign: 'center',
  },
  actionText: {
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
    lineHeight: 20,
  },
  keywordsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'center',
  },
  keywordTag: {
    backgroundColor: 'rgba(201,168,76,0.08)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
  },
  keywordText: {
    fontSize: 11,
    color: '#a89880',
    letterSpacing: 0.5,
  },
});
