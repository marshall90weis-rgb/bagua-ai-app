import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
} from 'react-native';
import { calculateNatalChart } from '../lib/natalChart';
import { saveNatalData, getNatalData } from '../lib/storage';
import { HEXAGRAMS } from '../lib/hexagramData';
import type { NatalChart } from '../types';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';

const GOLD = '#C9A84C';
const BG = '#0A0A0F';

export function NatalChartScreen() {
  const [chart, setChart] = useState<NatalChart | null>(null);
  const [birthDate, setBirthDate] = useState('');
  const [birthHour, setBirthHour] = useState('');
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      getNatalData().then((data) => {
        if (data) {
          setBirthDate(data.birthDate);
          if (data.birthHour) setBirthHour(String(data.birthHour));
          const c = calculateNatalChart(data.birthDate, data.birthHour);
          setChart(c);
        }
      });
    }, [])
  );

  const handleCalculate = async () => {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(birthDate)) {
      setError('Please enter a valid date: YYYY-MM-DD');
      return;
    }
    setError('');

    const hour = birthHour ? parseInt(birthHour, 10) : null;
    if (hour !== null && (hour < 0 || hour > 23)) {
      setError('Hour must be 0-23');
      return;
    }

    const c = calculateNatalChart(birthDate, hour);
    setChart(c);
    await saveNatalData({ birthDate, birthHour: hour });
  };

  const hexagram = chart ? HEXAGRAMS.find((h) => h.id === chart.hexagramId) : null;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Your Natal Hexagram</Text>
      <Text style={styles.subtitle}>
        Like a zodiac sign for the I Ching — your birth hexagram reveals your
        elemental nature and life path
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>Birth Date</Text>
        <TextInput
          style={styles.input}
          value={birthDate}
          onChangeText={setBirthDate}
          placeholder="YYYY-MM-DD (e.g., 1990-06-15)"
          placeholderTextColor="#444"
          keyboardType="default"
        />
        <Text style={styles.label}>Birth Hour (optional)</Text>
        <TextInput
          style={styles.input}
          value={birthHour}
          onChangeText={setBirthHour}
          placeholder="0-23 (e.g., 14 for 2 PM)"
          placeholderTextColor="#444"
          keyboardType="numeric"
          maxLength={2}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <TouchableOpacity
          style={styles.calcButton}
          onPress={handleCalculate}
          activeOpacity={0.8}
        >
          <Text style={styles.calcButtonText}>Reveal My Natal Hexagram</Text>
        </TouchableOpacity>
      </View>

      {chart && hexagram && (
        <View style={styles.result}>
          <Text style={styles.resultSymbol}>{hexagram.symbol}</Text>
          <Text style={styles.resultName}>
            {hexagram.name_en} ({hexagram.name_zh})
          </Text>
          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{chart.birthElement}</Text>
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
  result: {
    alignItems: 'center',
    backgroundColor: 'rgba(201,168,76,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 16,
    padding: 24,
  },
  resultSymbol: {
    fontSize: 72,
    color: GOLD,
    marginBottom: 12,
  },
  resultName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#E8C97A',
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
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
    marginBottom: 16,
    fontStyle: 'italic',
  },
  divider: {
    width: 40,
    height: 1,
    backgroundColor: 'rgba(201,168,76,0.3)',
    marginBottom: 16,
  },
  resultDesc: {
    fontSize: 14,
    color: '#a89880',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 16,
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
});
