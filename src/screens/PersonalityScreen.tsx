import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { computePersonality, getTrigramLabel, MIN_READINGS_TO_UNLOCK, TRIGRAM_PROFILES, type PersonalityProfile } from '../lib/personality';
import { PersonalityCard } from '../components/PersonalityCard';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';

export function PersonalityScreen() {
  const [profile, setProfile] = useState<PersonalityProfile | null>(null);
  const [revealed, setRevealed] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const cardRef = useRef<View>(null);

  useEffect(() => {
    computePersonality().then(setProfile);
  }, []);

  const handleReveal = useCallback(() => {
    setRevealed(true);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 40, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  useEffect(() => {
    if (profile?.isUnlocked) {
      const t = setTimeout(handleReveal, 300);
      return () => clearTimeout(t);
    }
  }, [profile, handleReveal]);

  const handleShare = useCallback(async () => {
    if (!profile || !cardRef.current) return;

    try {
      const uri = await captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile' });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: '分享我的易经人格' });
      }
    } catch {
      // Fallback to text share
      await Share.share({ message: profile.shareQuote });
    }
  }, [profile]);

  const handleShareText = useCallback(async () => {
    if (!profile) return;
    await Share.share({ message: profile.shareQuote });
  }, [profile]);

  if (!profile) {
    return (
      <View style={styles.root}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingSymbol}>☯</Text>
          <Text style={styles.loadingText}>Consulting the oracle…</Text>
        </View>
      </View>
    );
  }

  if (!profile.isUnlocked) {
    return <LockedView totalReadings={profile.totalReadings} />;
  }

  const trigramEntries = (Object.entries(profile.trigramBreakdown) as [string, number][]).sort(([, a], [, b]) => b - a);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hidden share card */}
      {profile && <PersonalityCard ref={cardRef} profile={profile} />}

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerLabel}>YOUR HEXAGRAM PERSONALITY</Text>
        <Text style={styles.headerSub}>Based on {profile.totalReadings} oracle readings</Text>
      </View>

      {/* Main personality reveal */}
      <Animated.View style={[styles.profileCard, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.symbolCircle}>
          <Text style={styles.symbolLarge}>{profile.symbol}</Text>
        </View>

        <Text style={styles.archetype}>{profile.archetype}</Text>
        <Text style={styles.archetype_zh}>{profile.archetype_zh}</Text>

        <View style={styles.divider} />

        <Text style={styles.tagline}>「{profile.tagline_zh}」</Text>

        <Text style={styles.description}>{profile.description}</Text>

        <View style={styles.traitsRow}>
          {profile.traits.map((trait: string) => (
            <View key={trait} style={styles.traitChip}>
              <Text style={styles.traitText}>{trait}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      {/* Share buttons */}
      <Animated.View style={[styles.shareSection, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.shareImageButton} onPress={handleShare} activeOpacity={0.8}>
          <Text style={styles.shareImageButtonText}>Share Personality Card</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.shareTextButton} onPress={handleShareText} activeOpacity={0.8}>
          <Text style={styles.shareTextButtonText}>Copy Share Quote</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Trigram breakdown */}
      {trigramEntries.length > 1 && (
        <Animated.View style={[styles.breakdownSection, { opacity: fadeAnim }]}>
          <Text style={styles.breakdownTitle}>Your Hexagram Distribution</Text>
          {trigramEntries.map(([trigram, count]) => {
            const data = TRIGRAM_PROFILES[trigram];
            if (!data) return null;
            const pct = Math.round((count / profile.totalReadings) * 100);
            const isDominant = trigram === profile.dominantTrigram;
            return (
              <View key={trigram} style={styles.breakdownRow}>
                <Text style={styles.breakdownSymbol}>{data.symbol}</Text>
                <View style={styles.breakdownMeta}>
                  <View style={styles.breakdownLabelRow}>
                    <Text style={[styles.breakdownLabel, isDominant && styles.breakdownLabelDominant]}>
                      {getTrigramLabel(trigram)}
                    </Text>
                    {isDominant && <Text style={styles.dominantBadge}>主导</Text>}
                  </View>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${pct}%` as any }]} />
                  </View>
                </View>
                <Text style={styles.breakdownCount}>{count}次</Text>
              </View>
            );
          })}
        </Animated.View>
      )}

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

function LockedView({ totalReadings }: { totalReadings: number }) {
  const needed = MIN_READINGS_TO_UNLOCK - totalReadings;
  return (
    <View style={styles.root}>
      <View style={styles.lockedContainer}>
        <Text style={styles.lockedSymbol}>☯</Text>
        <Text style={styles.lockedTitle}>Hexagram Personality</Text>
        <Text style={styles.lockedSubtitle}>Unlock after {MIN_READINGS_TO_UNLOCK} readings</Text>
        <View style={styles.progressRow}>
          {Array.from({ length: MIN_READINGS_TO_UNLOCK }).map((_, i) => (
            <View
              key={i}
              style={[styles.progressDot, i < totalReadings && styles.progressDotFilled]}
            />
          ))}
        </View>
        <Text style={styles.lockedCta}>
          {needed === 1
            ? 'One more reading to reveal your archetype.'
            : `${needed} more readings to reveal your archetype.`}
        </Text>
        <Text style={styles.lockedHint}>
          The oracle needs to observe your questions before it can reflect your nature back to you.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  container: { paddingTop: 60, paddingHorizontal: 16 },

  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingSymbol: { fontSize: 48, color: GOLD, marginBottom: 16 },
  loadingText: { fontSize: 14, color: '#555', letterSpacing: 2 },

  header: { alignItems: 'center', marginBottom: 28 },
  headerLabel: { fontSize: 11, color: '#555', letterSpacing: 3, marginBottom: 4 },
  headerSub: { fontSize: 13, color: '#888' },

  profileCard: {
    backgroundColor: 'rgba(201,168,76,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    marginBottom: 20,
  },
  symbolCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(201,168,76,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  symbolLarge: { fontSize: 48, color: GOLD },
  archetype: {
    fontSize: 24,
    fontWeight: '700',
    color: LIGHT_GOLD,
    letterSpacing: 1,
    marginBottom: 4,
  },
  archetype_zh: {
    fontSize: 14,
    color: '#888',
    letterSpacing: 2,
    marginBottom: 20,
  },
  divider: {
    width: 40,
    height: 1,
    backgroundColor: GOLD,
    marginBottom: 16,
  },
  tagline: {
    fontSize: 14,
    color: '#a89880',
    lineHeight: 22,
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  description: {
    fontSize: 15,
    color: '#d4c9a8',
    lineHeight: 26,
    textAlign: 'center',
    marginBottom: 20,
  },
  traitsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  traitChip: {
    backgroundColor: 'rgba(201,168,76,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  traitText: { fontSize: 12, color: GOLD },

  shareSection: {
    alignItems: 'center',
    gap: 10,
    marginBottom: 24,
  },
  shareImageButton: {
    backgroundColor: GOLD,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 8,
    minWidth: 220,
    alignItems: 'center',
  },
  shareImageButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: BG,
    letterSpacing: 1,
  },
  shareTextButton: {
    backgroundColor: 'rgba(201,168,76,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.4)',
    paddingVertical: 10,
    paddingHorizontal: 28,
    borderRadius: 8,
    minWidth: 220,
    alignItems: 'center',
  },
  shareTextButtonText: {
    fontSize: 13,
    color: GOLD,
    letterSpacing: 1,
  },

  breakdownSection: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.12)',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  breakdownTitle: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 16,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  breakdownSymbol: { fontSize: 22, color: GOLD, width: 28, textAlign: 'center' },
  breakdownMeta: { flex: 1 },
  breakdownLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  breakdownLabel: { fontSize: 13, color: '#888' },
  breakdownLabelDominant: { color: LIGHT_GOLD, fontWeight: '600' },
  dominantBadge: {
    fontSize: 10,
    color: BG,
    backgroundColor: GOLD,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  barTrack: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: 4,
    backgroundColor: GOLD,
    borderRadius: 2,
  },
  breakdownCount: { fontSize: 12, color: '#555', width: 28, textAlign: 'right' },

  lockedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  lockedSymbol: { fontSize: 56, color: 'rgba(201,168,76,0.3)', marginBottom: 20 },
  lockedTitle: { fontSize: 22, fontWeight: '700', color: '#888', letterSpacing: 2, marginBottom: 8 },
  lockedSubtitle: { fontSize: 13, color: '#555', letterSpacing: 1, marginBottom: 24 },
  progressRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  progressDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(201,168,76,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
  },
  progressDotFilled: {
    backgroundColor: GOLD,
    borderColor: GOLD,
  },
  lockedCta: {
    fontSize: 15,
    color: '#d4c9a8',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 12,
  },
  lockedHint: {
    fontSize: 13,
    color: '#555',
    textAlign: 'center',
    lineHeight: 20,
    fontStyle: 'italic',
  },
});
