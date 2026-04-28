import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { getDailyOracle, saveDailyOracle } from '../lib/storage';
import { HEXAGRAMS } from '../lib/hexagramData';
import type { DailyOracle } from '../types';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';

function getTodaysHexagramId(): number {
  const today = new Date().toISOString().split('T')[0];
  let hash = 0;
  for (let i = 0; i < today.length; i++) {
    hash = ((hash << 5) - hash) + today.charCodeAt(i);
    hash |= 0;
  }
  return (Math.abs(hash) % 64) + 1;
}

export function DailyOracleCard() {
  const [oracle, setOracle] = useState<DailyOracle | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    async function load() {
      const cached = await getDailyOracle();
      if (cached) {
        setOracle(cached);
        return;
      }

      const hexId = getTodaysHexagramId();
      const hexagram = HEXAGRAMS.find((h) => h.id === hexId);
      if (!hexagram) return;

      const today = new Date().toISOString().split('T')[0];
      const newOracle: DailyOracle = {
        date: today,
        hexagramId: hexId,
        theme: hexagram.keywords[0] ?? 'wisdom',
        guidance: hexagram.xiang_zhuan,
      };

      await saveDailyOracle(newOracle);
      setOracle(newOracle);
    }
    load();
  }, []);

  if (!oracle) return null;

  const hexagram = HEXAGRAMS.find((h) => h.id === oracle.hexagramId);
  if (!hexagram) return null;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => setExpanded((v) => !v)}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.dayLabel}>TODAY'S ORACLE</Text>
          <Text style={styles.hexName}>
            {hexagram.name_en} · {hexagram.name_zh}
          </Text>
        </View>
        <Text style={styles.symbol}>{hexagram.symbol}</Text>
        <Text style={styles.chevron}>{expanded ? '▾' : '▸'}</Text>
      </View>

      {expanded && (
        <View style={styles.body}>
          <View style={styles.divider} />
          <Text style={styles.keywords}>
            {hexagram.keywords.slice(0, 3).join('  ·  ')}
          </Text>
          <Text style={styles.guidance}>{oracle.guidance}</Text>
          <View style={styles.reflectionBox}>
            <Text style={styles.reflectionLabel}>CONTEMPLATION</Text>
            <Text style={styles.reflectionText}>
              {hexagram.gua_ci_en ?? hexagram.gua_ci}
            </Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 14,
    backgroundColor: 'rgba(201,168,76,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 12,
    padding: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
  },
  dayLabel: {
    fontSize: 9,
    color: GOLD,
    letterSpacing: 3,
    marginBottom: 3,
  },
  hexName: {
    fontSize: 15,
    fontWeight: '600',
    color: LIGHT_GOLD,
    letterSpacing: 1,
  },
  symbol: {
    fontSize: 32,
    color: GOLD,
    marginHorizontal: 10,
  },
  chevron: {
    fontSize: 14,
    color: GOLD,
  },
  body: {
    marginTop: 10,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(201,168,76,0.2)',
    marginBottom: 12,
  },
  keywords: {
    fontSize: 11,
    color: '#888',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 10,
  },
  guidance: {
    fontSize: 14,
    color: '#d4c9a8',
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 12,
  },
  reflectionBox: {
    backgroundColor: 'rgba(201,168,76,0.06)',
    borderLeftWidth: 2,
    borderLeftColor: GOLD,
    padding: 10,
    borderRadius: 4,
  },
  reflectionLabel: {
    fontSize: 9,
    color: GOLD,
    letterSpacing: 3,
    marginBottom: 4,
  },
  reflectionText: {
    fontSize: 13,
    color: '#a89880',
    lineHeight: 20,
    fontStyle: 'italic',
  },
});
