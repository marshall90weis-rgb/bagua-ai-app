import React, { forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Hexagram } from '../types';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';

interface Props {
  question: string;
  hexA: Hexagram;
  hexB: Hexagram;
  labelA?: string;
  labelB?: string;
}

export const CompareCard = forwardRef<View, Props>(
  (
    { question, hexA, hexB, labelA = 'Your Oracle', labelB = "Friend's Oracle" }: Props,
    ref: React.ForwardedRef<View>
  ) => {
    return (
      <View ref={ref} style={styles.card}>
        <View style={styles.inner}>
          <Text style={styles.brand}>I CHING · ORACLE DUEL</Text>

          <Text style={styles.questionLabel}>We both asked:</Text>
          <Text style={styles.question} numberOfLines={2}>
            "{question}"
          </Text>

          <View style={styles.divider} />

          <View style={styles.hexRow}>
            <HexCol hex={hexA} label={labelA} />
            <View style={styles.vsCol}>
              <Text style={styles.vsText}>vs</Text>
            </View>
            <HexCol hex={hexB} label={labelB} />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerCta}>Two oracles, one question. Which speaks to you?</Text>
            <Text style={styles.footerUrl}>baguaoracle.app</Text>
          </View>
        </View>
      </View>
    );
  }
);

function HexCol({ hex, label }: { hex: Hexagram; label: string }) {
  return (
    <View style={styles.hexCol}>
      <Text style={styles.hexLabel}>{label}</Text>
      <Text style={styles.hexSymbol}>{hex.symbol}</Text>
      <Text style={styles.hexName}>{hex.name_en}</Text>
      <Text style={styles.hexName_zh}>{hex.name_zh}</Text>
      <Text style={styles.hexWisdom} numberOfLines={3}>
        {hex.xiang_zhuan}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 375,
    height: 520,
    backgroundColor: BG,
    position: 'absolute',
    left: -9999,
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    padding: 22,
    margin: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
    borderRadius: 16,
  },
  brand: {
    fontSize: 9,
    color: '#555',
    letterSpacing: 3,
    marginBottom: 14,
    textTransform: 'uppercase',
  },
  questionLabel: {
    fontSize: 11,
    color: '#666',
    letterSpacing: 1,
    marginBottom: 6,
  },
  question: {
    fontSize: 14,
    color: LIGHT_GOLD,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 8,
    fontStyle: 'italic',
    marginBottom: 16,
  },
  divider: {
    width: 32,
    height: 1,
    backgroundColor: GOLD,
    marginBottom: 16,
  },
  hexRow: {
    flexDirection: 'row',
    width: '100%',
    flex: 1,
    alignItems: 'center',
  },
  hexCol: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  vsCol: {
    width: 28,
    alignItems: 'center',
  },
  vsText: {
    fontSize: 11,
    color: '#444',
    letterSpacing: 1,
  },
  hexLabel: {
    fontSize: 9,
    color: '#555',
    letterSpacing: 1,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  hexSymbol: {
    fontSize: 44,
    color: GOLD,
    marginBottom: 6,
  },
  hexName: {
    fontSize: 13,
    fontWeight: '700',
    color: LIGHT_GOLD,
    textAlign: 'center',
    marginBottom: 2,
  },
  hexName_zh: {
    fontSize: 11,
    color: '#888',
    marginBottom: 10,
  },
  hexWisdom: {
    fontSize: 11,
    color: '#a89880',
    lineHeight: 17,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  footer: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(201,168,76,0.15)',
    width: '100%',
    alignItems: 'center',
    gap: 4,
  },
  footerCta: {
    fontSize: 11,
    color: GOLD,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  footerUrl: {
    fontSize: 9,
    color: '#444',
    letterSpacing: 1,
  },
});
