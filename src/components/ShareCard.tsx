import React, { forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Hexagram, HexagramReading, QuestionCategory } from '../types';
import { extractHookSentence } from '../lib/hookSentence';

interface ShareCardProps {
  reading: HexagramReading;
  primaryHexagram: Hexagram;
  interpretation: string;
  category?: QuestionCategory | null;
}

const CATEGORY_LABELS: Record<QuestionCategory, string> = {
  career: 'about work & purpose',
  love: 'about love & connection',
  growth: 'about inner growth',
  creativity: 'about creative direction',
  health: 'about wellbeing',
  decision: 'about a crossroads',
};

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';
const TEXT_PRIMARY = '#E0D5B8';
const TEXT_DIM = '#555555';

// 9:16 Story card — designed for Instagram / TikTok Stories
// Captured off-screen via react-native-view-shot
export const ShareCard = forwardRef<View, ShareCardProps>(
  ({ reading: _reading, primaryHexagram, interpretation, category }, ref) => {
    const hookSentence = extractHookSentence(interpretation);
    const categoryLabel = category ? CATEGORY_LABELS[category] : 'about what matters most';

    return (
      <View ref={ref} style={styles.card}>
        {/* Top ornament */}
        <View style={styles.topOrnament}>
          <View style={styles.ornamentLine} />
          <Text style={styles.ornamentDot}>✦</Text>
          <View style={styles.ornamentLine} />
        </View>

        {/* Brand */}
        <Text style={styles.brand}>I  C H I N G</Text>

        {/* Hexagram symbol — hero element */}
        <View style={styles.symbolSection}>
          <Text style={styles.symbol}>{primaryHexagram.symbol}</Text>
          <Text style={styles.hexagramName}>{primaryHexagram.name_en}</Text>
          <Text style={styles.hexagramSub}>
            {primaryHexagram.name_zh}  ·  Hexagram {primaryHexagram.id}
          </Text>
        </View>

        {/* Gold divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.divider} />
        </View>

        {/* Hook sentence — the viral payload */}
        <View style={styles.hookSection}>
          <Text style={styles.hookText}>"{hookSentence}"</Text>
        </View>

        {/* Category label */}
        <Text style={styles.categoryText}>— {categoryLabel}</Text>

        {/* Spacer */}
        <View style={styles.spacer} />

        {/* Footer CTA */}
        <View style={styles.footer}>
          <View style={styles.footerDivider} />
          <Text style={styles.ctaText}>See your reading  →</Text>
          <Text style={styles.domain}>oracle.app</Text>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  // 9:16 ratio — 390 × 693 pt
  card: {
    width: 390,
    height: 693,
    backgroundColor: BG,
    position: 'absolute',
    left: -9999,
    alignItems: 'center',
    paddingHorizontal: 36,
    paddingTop: 56,
    paddingBottom: 44,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.12)',
  },
  topOrnament: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '60%',
    marginBottom: 24,
  },
  ornamentLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(201,168,76,0.3)',
  },
  ornamentDot: {
    fontSize: 10,
    color: GOLD,
    marginHorizontal: 8,
  },
  brand: {
    fontSize: 11,
    color: 'rgba(201,168,76,0.7)',
    letterSpacing: 8,
    marginBottom: 40,
    textTransform: 'uppercase',
  },
  symbolSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  symbol: {
    fontSize: 108,
    color: GOLD,
    lineHeight: 120,
    marginBottom: 12,
  },
  hexagramName: {
    fontSize: 24,
    fontWeight: '700',
    color: LIGHT_GOLD,
    letterSpacing: 2,
    marginBottom: 4,
  },
  hexagramSub: {
    fontSize: 12,
    color: TEXT_DIM,
    letterSpacing: 2,
  },
  dividerContainer: {
    width: '50%',
    alignItems: 'center',
    marginBottom: 28,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(201,168,76,0.4)',
  },
  hookSection: {
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  hookText: {
    fontSize: 17,
    color: TEXT_PRIMARY,
    lineHeight: 28,
    textAlign: 'center',
    fontStyle: 'italic',
    letterSpacing: 0.3,
  },
  categoryText: {
    fontSize: 12,
    color: 'rgba(201,168,76,0.55)',
    letterSpacing: 2,
    textAlign: 'center',
  },
  spacer: {
    flex: 1,
  },
  footer: {
    alignItems: 'center',
    width: '100%',
  },
  footerDivider: {
    width: 40,
    height: 1,
    backgroundColor: 'rgba(201,168,76,0.2)',
    marginBottom: 16,
  },
  ctaText: {
    fontSize: 13,
    color: GOLD,
    letterSpacing: 2,
    marginBottom: 4,
  },
  domain: {
    fontSize: 11,
    color: TEXT_DIM,
    letterSpacing: 3,
  },
});
