import React, { forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { DailyOracleData } from '../lib/dailyOracle';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';

interface Props {
  oracle: DailyOracleData;
}

export const DailyOracleCard = forwardRef<View, Props>(
  ({ oracle }: Props, ref: React.ForwardedRef<View>) => {
    return (
      <View ref={ref} style={styles.card}>
        <View style={styles.inner}>
          <Text style={styles.brand}>I CHING · 每日卦象</Text>

          <Text style={styles.weekday}>{oracle.weekday}</Text>
          <Text style={styles.date}>{oracle.dateLabel}</Text>

          <View style={styles.divider} />

          <Text style={styles.symbol}>{oracle.hexagram.symbol}</Text>
          <Text style={styles.name}>{oracle.hexagram.name_en}</Text>
          <Text style={styles.name_zh}>
            {oracle.hexagram.name_zh} · Hexagram {oracle.hexagram.id}
          </Text>

          <View style={styles.wisdomBox}>
            <Text style={styles.wisdom}>「{oracle.hexagram.xiang_zhuan}」</Text>
          </View>

          <Text style={styles.guidance}>{oracle.guidance}</Text>

          <View style={styles.footer}>
            <Text style={styles.footerUrl}>baguaoracle.app</Text>
          </View>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    width: 375,
    height: 500,
    backgroundColor: BG,
    position: 'absolute',
    left: -9999,
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    margin: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
    borderRadius: 16,
  },
  brand: {
    fontSize: 10,
    color: '#555',
    letterSpacing: 3,
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  weekday: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 2,
    marginBottom: 2,
  },
  date: {
    fontSize: 15,
    color: LIGHT_GOLD,
    letterSpacing: 1,
    marginBottom: 16,
  },
  divider: {
    width: 32,
    height: 1,
    backgroundColor: GOLD,
    marginBottom: 20,
  },
  symbol: {
    fontSize: 60,
    color: GOLD,
    marginBottom: 8,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: LIGHT_GOLD,
    marginBottom: 2,
  },
  name_zh: {
    fontSize: 12,
    color: '#888',
    marginBottom: 20,
  },
  wisdomBox: {
    backgroundColor: 'rgba(201,168,76,0.05)',
    borderLeftWidth: 2,
    borderLeftColor: GOLD,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 4,
    width: '100%',
    marginBottom: 14,
  },
  wisdom: {
    fontSize: 13,
    color: '#a89880',
    lineHeight: 20,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  guidance: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  footer: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(201,168,76,0.15)',
    width: '100%',
    alignItems: 'center',
  },
  footerUrl: {
    fontSize: 10,
    color: '#444',
    letterSpacing: 1,
  },
});
