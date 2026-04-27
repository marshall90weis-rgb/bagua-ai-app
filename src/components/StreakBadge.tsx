import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { getStreak, recordVisit } from '../lib/storage';
import type { StreakState } from '../types';

const GOLD = '#C9A84C';

interface Milestone {
  days: number;
  label: string;
  emoji: string;
}

const MILESTONES: Milestone[] = [
  { days: 100, label: '100 days!', emoji: '🌟' },
  { days: 30,  label: '1 month!', emoji: '💫' },
  { days: 7,   label: '1 week!',  emoji: '✨' },
];

function getActiveMilestone(streak: number): Milestone | null {
  return MILESTONES.find((m) => streak >= m.days) ?? null;
}

export function StreakBadge() {
  const [streak, setStreak] = useState<StreakState | null>(null);
  const hapticFiredRef = useRef(false);

  useEffect(() => {
    recordVisit().then((s) => {
      setStreak(s);

      // Fire milestone haptic once per session when a threshold is exactly hit
      if (!hapticFiredRef.current) {
        const isMilestoneDay = MILESTONES.some((m) => s.currentStreak === m.days);
        if (isMilestoneDay) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          hapticFiredRef.current = true;
        }
      }
    });
  }, []);

  if (!streak || streak.currentStreak < 2) return null;

  const milestone = getActiveMilestone(streak.currentStreak);
  const isPersonalBest = streak.currentStreak === streak.longestStreak && streak.currentStreak >= 7;

  return (
    <View
      style={styles.badge}
      accessibilityLabel={
        `${streak.currentStreak} day streak` +
        (streak.longestStreak > streak.currentStreak
          ? `. Personal best: ${streak.longestStreak} days`
          : isPersonalBest
          ? '. Personal best!'
          : '')
      }
      accessibilityRole="text"
    >
      <Text style={styles.fire}>🔥</Text>
      <View style={styles.textGroup}>
        <Text style={styles.count}>{streak.currentStreak}</Text>
        <Text style={styles.label}>day streak</Text>
      </View>
      {milestone && (
        <View style={styles.milestoneTag}>
          <Text style={styles.milestoneEmoji}>{milestone.emoji}</Text>
          <Text style={styles.milestoneText}>{milestone.label}</Text>
        </View>
      )}
      {isPersonalBest && !milestone && (
        <View style={styles.pbTag}>
          <Text style={styles.pbText}>PB</Text>
        </View>
      )}
      {streak.longestStreak > streak.currentStreak && (
        <Text style={styles.best}>Best: {streak.longestStreak}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(201,168,76,0.08)',
    borderRadius: 20,
    alignSelf: 'center',
    marginBottom: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
  },
  fire: {
    fontSize: 16,
  },
  textGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  count: {
    fontSize: 16,
    fontWeight: '700',
    color: GOLD,
  },
  label: {
    fontSize: 12,
    color: GOLD,
    fontWeight: '500',
  },
  milestoneTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(201,168,76,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  milestoneEmoji: {
    fontSize: 11,
  },
  milestoneText: {
    fontSize: 11,
    color: '#E8C97A',
    fontWeight: '600',
  },
  pbTag: {
    backgroundColor: 'rgba(201,168,76,0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  pbText: {
    fontSize: 10,
    color: GOLD,
    fontWeight: '700',
    letterSpacing: 1,
  },
  best: {
    fontSize: 10,
    color: '#666',
    letterSpacing: 0.5,
  },
});
