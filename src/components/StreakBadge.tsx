import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getStreak, recordVisit } from '../lib/storage';
import type { StreakState } from '../types';

const GOLD = '#C9A84C';

export function StreakBadge() {
  const [streak, setStreak] = useState<StreakState | null>(null);

  useEffect(() => {
    recordVisit().then(setStreak);
  }, []);

  if (!streak || streak.currentStreak < 2) return null;

  return (
    <View style={styles.badge}>
      <Text style={styles.fire}>🔥</Text>
      <Text style={styles.text}>{streak.currentStreak} day streak</Text>
      {streak.currentStreak >= 7 && (
        <Text style={styles.milestone}>✨ 1 week!</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(201,168,76,0.08)',
    borderRadius: 20,
    alignSelf: 'center',
    marginBottom: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
  },
  fire: {
    fontSize: 14,
  },
  text: {
    fontSize: 13,
    color: GOLD,
    fontWeight: '600',
  },
  milestone: {
    fontSize: 12,
    color: '#E8C97A',
  },
});
