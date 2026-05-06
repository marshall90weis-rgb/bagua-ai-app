import React, { useCallback, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { castHexagram, getHexagramById } from '../lib/hexagram';
import { buildCompareLink } from '../lib/deepLink';
import type { Hexagram, HexagramReading } from '../types';
import { CoinAnimation } from '../components/CoinAnimation';
import { HexagramDisplay } from '../components/HexagramDisplay';
import { CompareCard } from '../components/CompareCard';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';

type Phase =
  | 'question'
  | 'casting_a'
  | 'result_a'
  | 'casting_b'
  | 'comparing';

export function CompareScreen() {
  const [phase, setPhase] = useState<Phase>('question');
  const [question, setQuestion] = useState('');

  const [readingA, setReadingA] = useState<HexagramReading | null>(null);
  const [hexA, setHexA] = useState<Hexagram | null>(null);
  const [readingB, setReadingB] = useState<HexagramReading | null>(null);
  const [hexB, setHexB] = useState<Hexagram | null>(null);

  const scrollRef = useRef<ScrollView>(null);
  const compareCardRef = useRef<View>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const revealComparison = useCallback(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }).start();
  }, [fadeAnim]);

  const handleStart = useCallback(() => {
    if (!question.trim()) return;
    setPhase('casting_a');
  }, [question]);

  const handleCoinCompleteA = useCallback(() => {
    const reading = castHexagram();
    const hex = getHexagramById(reading.primaryHexagramId);
    if (!hex) return;
    setReadingA(reading);
    setHexA(hex);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setPhase('result_a');
    setTimeout(() => scrollRef.current?.scrollTo({ y: 200, animated: true }), 300);
  }, []);

  const handleCastSecond = useCallback(() => {
    setPhase('casting_b');
  }, []);

  const handleCoinCompleteB = useCallback(() => {
    const reading = castHexagram();
    const hex = getHexagramById(reading.primaryHexagramId);
    if (!hex) return;
    setReadingB(reading);
    setHexB(hex);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setPhase('comparing');
    setTimeout(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      revealComparison();
    }, 300);
  }, [revealComparison]);

  const handleShareChallenge = useCallback(async () => {
    if (!hexA) return;
    const link = buildCompareLink(question, hexA.id);
    const message =
      `I asked the I Ching: "${question}"\n\n` +
      `The oracle gave me ${hexA.name_zh} (${hexA.name_en}) — ` +
      `「${hexA.xiang_zhuan}」\n\n` +
      `What does it say for you?\n${link}`;
    await Share.share({ message });
  }, [question, hexA]);

  const handleShareCard = useCallback(async () => {
    if (!compareCardRef.current || !hexA || !hexB) return;
    try {
      const uri = await captureRef(compareCardRef, { format: 'png', quality: 1, result: 'tmpfile' });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share Your Oracle Duel' });
      }
    } catch {
      const message =
        `Two oracles, one question: "${question}"\n\n` +
        `☰ ${hexA.name_zh}: 「${hexA.xiang_zhuan}」\n` +
        `${hexB.symbol} ${hexB.name_zh}: 「${hexB.xiang_zhuan}」\n\n` +
        `baguaoracle.app`;
      await Share.share({ message });
    }
  }, [question, hexA, hexB]);

  const handleReset = useCallback(() => {
    setPhase('question');
    setQuestion('');
    setReadingA(null);
    setHexA(null);
    setReadingB(null);
    setHexB(null);
    fadeAnim.setValue(0);
  }, [fadeAnim]);

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Hidden share card */}
      {hexA && hexB && (
        <CompareCard
          ref={compareCardRef}
          question={question}
          hexA={hexA}
          hexB={hexB}
        />
      )}

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Oracle Duel</Text>
          <Text style={styles.subtitle}>Two perspectives. One question.</Text>
        </View>

        {/* ── PHASE: question ── */}
        {phase === 'question' && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>
              Ask a question you'd want to compare with someone.
            </Text>
            <TextInput
              style={styles.input}
              value={question}
              onChangeText={setQuestion}
              placeholder='"Should I take this opportunity?"'
              placeholderTextColor="#444"
              multiline
              maxLength={200}
            />
            <Text style={styles.charCount}>{question.length}/200</Text>
            <TouchableOpacity
              style={[styles.primaryButton, !question.trim() && styles.primaryButtonDisabled]}
              onPress={handleStart}
              disabled={!question.trim()}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>Cast Your Oracle</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── PHASE: casting_a ── */}
        {phase === 'casting_a' && (
          <View style={styles.castingContainer}>
            <Text style={styles.castingLabel}>Casting your oracle…</Text>
            <Text style={styles.castingQuestion}>"{question}"</Text>
          </View>
        )}

        <CoinAnimation
          visible={phase === 'casting_a'}
          onComplete={handleCoinCompleteA}
        />

        {/* ── PHASE: casting_b ── */}
        {phase === 'casting_b' && (
          <View style={styles.castingContainer}>
            <Text style={styles.castingLabel}>Casting second oracle…</Text>
            <Text style={styles.castingQuestion}>"{question}"</Text>
          </View>
        )}

        <CoinAnimation
          visible={phase === 'casting_b'}
          onComplete={handleCoinCompleteB}
        />

        {/* ── PHASE: result_a ── */}
        {phase === 'result_a' && readingA && hexA && (
          <>
            <View style={styles.resultAHeader}>
              <Text style={styles.resultALabel}>YOUR ORACLE</Text>
              <Text style={styles.resultAQuestion}>"{question}"</Text>
            </View>
            <View style={styles.hexCard}>
              <HexagramDisplay
                reading={readingA}
                primaryHexagram={hexA}
                resultHexagram={null}
              />
            </View>
            <View style={styles.resultAActions}>
              <TouchableOpacity style={styles.primaryButton} onPress={handleCastSecond} activeOpacity={0.8}>
                <Text style={styles.primaryButtonText}>Cast Second Oracle</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryButton} onPress={handleShareChallenge} activeOpacity={0.8}>
                <Text style={styles.secondaryButtonText}>Challenge a Friend ↗</Text>
              </TouchableOpacity>
              <Text style={styles.challengeHint}>
                Share your reading and invite a friend to cast theirs for the same question.
              </Text>
            </View>
          </>
        )}

        {/* ── PHASE: comparing ── */}
        {phase === 'comparing' && hexA && hexB && readingA && readingB && (
          <Animated.View style={{ opacity: fadeAnim }}>
            <Text style={styles.compareTitle}>Two Oracles, One Question</Text>
            <Text style={styles.compareQuestion}>"{question}"</Text>

            <View style={styles.compareRow}>
              {/* Oracle A */}
              <View style={styles.compareCol}>
                <Text style={styles.compareColLabel}>First Oracle</Text>
                <View style={styles.compareHexCard}>
                  <Text style={styles.compareSymbol}>{hexA.symbol}</Text>
                  <Text style={styles.compareHexName}>{hexA.name_en}</Text>
                  <Text style={styles.compareHexName_zh}>{hexA.name_zh}</Text>
                  <Text style={styles.compareWisdom}>「{hexA.xiang_zhuan}」</Text>
                </View>
              </View>

              <View style={styles.vsDivider}>
                <View style={styles.vsLine} />
                <Text style={styles.vsLabel}>vs</Text>
                <View style={styles.vsLine} />
              </View>

              {/* Oracle B */}
              <View style={styles.compareCol}>
                <Text style={styles.compareColLabel}>Second Oracle</Text>
                <View style={styles.compareHexCard}>
                  <Text style={styles.compareSymbol}>{hexB.symbol}</Text>
                  <Text style={styles.compareHexName}>{hexB.name_en}</Text>
                  <Text style={styles.compareHexName_zh}>{hexB.name_zh}</Text>
                  <Text style={styles.compareWisdom}>「{hexB.xiang_zhuan}」</Text>
                </View>
              </View>
            </View>

            {/* Insight */}
            <View style={styles.insightCard}>
              <Text style={styles.insightLabel}>✦ ORACLE INSIGHT ✦</Text>
              <Text style={styles.insightText}>
                {hexA.id === hexB.id
                  ? `Both oracles spoke as one — ${hexA.name_zh} (${hexA.name_en}). The universe offers a single, clear answer.`
                  : `The oracle offered two paths: ${hexA.name_zh} and ${hexB.name_zh}. Different perspectives on the same moment reveal the full picture.`}
              </Text>
            </View>

            <View style={styles.compareActions}>
              <TouchableOpacity style={styles.primaryButton} onPress={handleShareCard} activeOpacity={0.8}>
                <Text style={styles.primaryButtonText}>Share This Duel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryButton} onPress={handleReset} activeOpacity={0.8}>
                <Text style={styles.secondaryButtonText}>New Question</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}

        <View style={{ height: 80 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  container: { paddingTop: 60, paddingHorizontal: 16 },

  header: { alignItems: 'center', marginBottom: 28 },
  title: {
    fontSize: 34,
    fontWeight: '300',
    color: GOLD,
    letterSpacing: 8,
    marginBottom: 6,
  },
  subtitle: { fontSize: 13, color: '#555', letterSpacing: 2 },

  section: { marginBottom: 24 },
  sectionLabel: {
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: '#e0d5b8',
    minHeight: 80,
    textAlignVertical: 'top',
    lineHeight: 24,
    marginBottom: 6,
  },
  charCount: {
    fontSize: 11,
    color: '#444',
    textAlign: 'right',
    marginBottom: 16,
  },

  primaryButton: {
    backgroundColor: GOLD,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryButtonDisabled: {
    opacity: 0.35,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: BG,
    letterSpacing: 2,
  },
  secondaryButton: {
    backgroundColor: 'rgba(201,168,76,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.35)',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  secondaryButtonText: {
    fontSize: 14,
    color: GOLD,
    letterSpacing: 1,
  },

  castingContainer: { alignItems: 'center', marginBottom: 20 },
  castingLabel: { fontSize: 13, color: '#555', letterSpacing: 2, marginBottom: 10 },
  castingQuestion: { fontSize: 15, color: LIGHT_GOLD, textAlign: 'center', lineHeight: 24, fontStyle: 'italic' },

  resultAHeader: { alignItems: 'center', marginBottom: 16 },
  resultALabel: { fontSize: 10, color: '#555', letterSpacing: 3, marginBottom: 8 },
  resultAQuestion: { fontSize: 15, color: LIGHT_GOLD, textAlign: 'center', lineHeight: 24, fontStyle: 'italic' },
  hexCard: {
    backgroundColor: 'rgba(201,168,76,0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    paddingVertical: 16,
    paddingHorizontal: 8,
    marginBottom: 20,
  },
  resultAActions: { gap: 0 },
  challengeHint: {
    fontSize: 12,
    color: '#555',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 4,
    fontStyle: 'italic',
  },

  compareTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: LIGHT_GOLD,
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: 6,
  },
  compareQuestion: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
    fontStyle: 'italic',
    marginBottom: 24,
  },
  compareRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    gap: 8,
  },
  compareCol: { flex: 1 },
  compareColLabel: {
    fontSize: 9,
    color: '#555',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  compareHexCard: {
    backgroundColor: 'rgba(201,168,76,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  compareSymbol: { fontSize: 36, color: GOLD, marginBottom: 6 },
  compareHexName: { fontSize: 13, fontWeight: '700', color: LIGHT_GOLD, textAlign: 'center', marginBottom: 2 },
  compareHexName_zh: { fontSize: 11, color: '#888', marginBottom: 10 },
  compareWisdom: {
    fontSize: 11,
    color: '#a89880',
    lineHeight: 16,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  vsDivider: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    gap: 6,
  },
  vsLine: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(201,168,76,0.2)',
  },
  vsLabel: { fontSize: 11, color: '#444', letterSpacing: 1 },

  insightCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.12)',
    borderRadius: 12,
    padding: 18,
    marginBottom: 20,
  },
  insightLabel: {
    fontSize: 10,
    color: GOLD,
    letterSpacing: 4,
    textAlign: 'center',
    marginBottom: 10,
  },
  insightText: {
    fontSize: 14,
    color: '#d4c9a8',
    lineHeight: 24,
    textAlign: 'center',
  },
  compareActions: { gap: 0 },
});
