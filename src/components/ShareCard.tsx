import React, { forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Hexagram, HexagramReading } from '../types';

interface ShareCardProps {
  reading: HexagramReading;
  primaryHexagram: Hexagram;
  interpretation: string;
}

export const ShareCard = forwardRef<View, ShareCardProps>(
  ({ reading, primaryHexagram, interpretation }, ref) => {
    const insight = interpretation.slice(0, 280);

    return (
      <View ref={ref} style={styles.card}>
        <View style={styles.cardInner}>
          <Text style={styles.brand}>I Ching Oracle</Text>
          <Text style={styles.symbol}>{primaryHexagram.symbol}</Text>
          <Text style={styles.name}>
            {primaryHexagram.name_en} ({primaryHexagram.name_zh})
          </Text>
          {reading.changingLines.length > 0 && (
            <Text style={styles.changing}>
              Changing lines: {reading.changingLines.map((n) => n).join(', ')}
            </Text>
          )}
          <View style={styles.divider} />
          <Text style={styles.insight} numberOfLines={8}>
            {insight}
            {insight.length >= 280 ? '...' : ''}
          </Text>
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Asked the I Ching today
            </Text>
          </View>
        </View>
      </View>
    );
  }
);

const GOLD = '#C9A84C';
const BG = '#0A0A0F';

const styles = StyleSheet.create({
  card: {
    width: 375,
    height: 560,
    backgroundColor: BG,
    position: 'absolute',
    left: -9999,
  },
  cardInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
    borderRadius: 16,
    margin: 16,
  },
  brand: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 3,
    marginBottom: 20,
    textTransform: 'uppercase',
  },
  symbol: {
    fontSize: 72,
    color: GOLD,
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    color: '#E8C97A',
    fontWeight: '700',
    marginBottom: 4,
  },
  changing: {
    fontSize: 12,
    color: '#888',
    marginBottom: 16,
  },
  divider: {
    width: 40,
    height: 1,
    backgroundColor: GOLD,
    marginVertical: 16,
  },
  insight: {
    fontSize: 16,
    color: '#d4c9a8',
    lineHeight: 24,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  footer: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(201,168,76,0.15)',
    width: '100%',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 1,
  },
});
