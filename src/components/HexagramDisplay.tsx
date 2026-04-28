import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import type { HexagramReading, Hexagram, YaoValue } from '../types';

interface HexagramDisplayProps {
  reading: HexagramReading;
  primaryHexagram: Hexagram;
  resultHexagram: Hexagram | null;
}

// 单爻线
function YaoLine({
  yaoValue,
  isChanging,
  lineNumber,
}: {
  yaoValue: YaoValue;
  isChanging: boolean;
  lineNumber: number;
}) {
  const isYang = yaoValue === 7 || yaoValue === 9;

  return (
    <View style={styles.yaoRow}>
      <Text style={styles.lineLabel}>{getLineName(lineNumber)}</Text>
      <View style={styles.lineContainer}>
        {isYang ? (
          <View style={styles.yangLine} />
        ) : (
          <View style={styles.yinContainer}>
            <View style={styles.yinSegment} />
            <View style={styles.yinGap} />
            <View style={styles.yinSegment} />
          </View>
        )}
      </View>
      {isChanging && <Text style={styles.changingMark}>○</Text>}
    </View>
  );
}

function getLineName(n: number): string {
  const names = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
  return names[n - 1] ?? '';
}

export function HexagramDisplay({
  reading,
  primaryHexagram,
  resultHexagram,
}: HexagramDisplayProps) {
  const { rawCastData, changingLines } = reading;
  const linesTopToBottom = [...rawCastData].reverse();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
    >
      {/* 本卦 */}
      <View style={styles.hexagramSection}>
        <Text style={styles.hexagramSymbol}>{primaryHexagram.symbol}</Text>
        <Text style={styles.hexagramName}>{primaryHexagram.name_en}</Text>
        <Text style={styles.hexagramSubname}>
          {primaryHexagram.name_zh} · Hexagram {primaryHexagram.id}
        </Text>
      </View>

      {/* 六爻线 */}
      <View style={styles.linesContainer}>
        {linesTopToBottom.map((yao, idx) => {
          const lineNumber = 6 - idx;
          const isChanging = changingLines.includes(lineNumber);
          return (
            <YaoLine
              key={lineNumber}
              yaoValue={yao}
              isChanging={isChanging}
              lineNumber={lineNumber}
            />
          );
        })}
      </View>

      {/* 卦辞 */}
      <View style={styles.guaCiContainer}>
        <Text style={styles.guaCiLabel}>Judgment</Text>
        <Text style={styles.guaCiText}>{primaryHexagram.gua_ci}</Text>
      </View>

      {/* 象传 */}
      <View style={styles.xiangContainer}>
        <Text style={styles.guaCiLabel}>Image</Text>
        <Text style={styles.xiangText}>{primaryHexagram.xiang_zhuan}</Text>
      </View>

      {/* 之卦 */}
      {resultHexagram && changingLines.length > 0 && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultArrow}>↓ Transforming to</Text>
          <Text style={styles.resultSymbol}>{resultHexagram.symbol}</Text>
          <Text style={styles.resultName}>
            {resultHexagram.name_en} ({resultHexagram.name_zh})
          </Text>
        </View>
      )}

      {/* 变爻提示 */}
      {changingLines.length > 0 && (
        <Text style={styles.changingNote}>
          Changing: {changingLines.map((n) => getLineName(n)).join(', ')}
        </Text>
      )}
    </Animated.View>
  );
}

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const DIM = '#666';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  hexagramSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  hexagramSymbol: {
    fontSize: 52,
    color: GOLD,
    lineHeight: 60,
  },
  hexagramName: {
    fontSize: 22,
    fontWeight: '700',
    color: LIGHT_GOLD,
    marginTop: 4,
  },
  hexagramSubname: {
    fontSize: 12,
    color: DIM,
    marginTop: 2,
  },
  linesContainer: {
    width: 200,
    marginBottom: 16,
  },
  yaoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  lineLabel: {
    width: 24,
    fontSize: 10,
    color: DIM,
    textAlign: 'center',
  },
  lineContainer: {
    flex: 1,
    height: 8,
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  yangLine: {
    height: 8,
    backgroundColor: GOLD,
    borderRadius: 4,
  },
  yinContainer: {
    flexDirection: 'row',
    height: 8,
    alignItems: 'center',
  },
  yinSegment: {
    flex: 1,
    height: 8,
    backgroundColor: GOLD,
    borderRadius: 4,
  },
  yinGap: {
    width: 20,
  },
  changingMark: {
    width: 20,
    fontSize: 14,
    color: GOLD,
    textAlign: 'center',
  },
  guaCiContainer: {
    width: '90%',
    marginTop: 8,
    padding: 12,
    borderLeftWidth: 2,
    borderLeftColor: GOLD,
    backgroundColor: 'rgba(201,168,76,0.06)',
    borderRadius: 4,
  },
  guaCiLabel: {
    fontSize: 10,
    color: DIM,
    marginBottom: 4,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  guaCiText: {
    fontSize: 14,
    color: '#e0d5b8',
    lineHeight: 22,
  },
  xiangContainer: {
    width: '90%',
    marginTop: 8,
    padding: 12,
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(201,168,76,0.4)',
    backgroundColor: 'rgba(201,168,76,0.03)',
    borderRadius: 4,
  },
  xiangText: {
    fontSize: 13,
    color: '#a89880',
    lineHeight: 20,
  },
  resultContainer: {
    alignItems: 'center',
    marginTop: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
    borderRadius: 8,
    width: '90%',
  },
  resultArrow: {
    fontSize: 12,
    color: DIM,
    marginBottom: 4,
  },
  resultSymbol: {
    fontSize: 36,
    color: GOLD,
  },
  resultName: {
    fontSize: 14,
    color: '#a89880',
    marginTop: 4,
  },
  changingNote: {
    fontSize: 11,
    color: DIM,
    marginTop: 8,
    letterSpacing: 1,
  },
});
