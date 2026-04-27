// 六爻卦象显示组件
import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import type { HexagramReading, Hexagram, YaoValue } from '../types';

interface HexagramDisplayProps {
  reading: HexagramReading;
  primaryHexagram: Hexagram;
  resultHexagram: Hexagram | null;
}

// 单爻线渲染
function YaoLine({
  yaoValue,
  isChanging,
  lineNumber,
}: {
  yaoValue: YaoValue;
  isChanging: boolean;
  lineNumber: number;
}) {
  const isYang = yaoValue === 7 || yaoValue === 9; // 阳爻

  return (
    <View style={styles.yaoRow}>
      <Text style={styles.lineLabel}>{getLineName(lineNumber)}</Text>
      <View style={styles.lineContainer}>
        {isYang ? (
          // 阳爻：整条实线
          <View style={styles.yangLine} />
        ) : (
          // 阴爻：两段断线
          <View style={styles.yinContainer}>
            <View style={styles.yinSegment} />
            <View style={styles.yinGap} />
            <View style={styles.yinSegment} />
          </View>
        )}
      </View>
      {isChanging && (
        <Text style={styles.changingMark}>○</Text>
      )}
    </View>
  );
}

function getLineName(n: number): string {
  const names = ['初', '二', '三', '四', '五', '上'];
  return names[n - 1] ?? '';
}

export function HexagramDisplay({
  reading,
  primaryHexagram,
  resultHexagram,
}: HexagramDisplayProps) {
  const { rawCastData, changingLines } = reading;

  // 六爻从上（第6爻）到下（初爻）显示
  const linesTopToBottom = [...rawCastData].reverse();

  return (
    <View style={styles.container}>
      {/* 本卦 */}
      <View style={styles.hexagramSection}>
        <Text style={styles.hexagramSymbol}>{primaryHexagram.symbol}</Text>
        <Text style={styles.hexagramName}>{primaryHexagram.name_zh}卦</Text>
        <Text style={styles.hexagramSubname}>{primaryHexagram.name_en}</Text>
      </View>

      {/* 六爻线（上爻→初爻） */}
      <View style={styles.linesContainer}>
        {linesTopToBottom.map((yao, idx) => {
          const lineNumber = 6 - idx; // 从上往下：6,5,4,3,2,1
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
        <Text style={styles.guaCiLabel}>卦辞</Text>
        <Text style={styles.guaCiText}>{primaryHexagram.gua_ci}</Text>
      </View>

      {/* 象传 */}
      <View style={styles.xiangContainer}>
        <Text style={styles.guaCiLabel}>象传</Text>
        <Text style={styles.xiangText}>{primaryHexagram.xiang_zhuan}</Text>
      </View>

      {/* 之卦 */}
      {resultHexagram && changingLines.length > 0 && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultArrow}>↓ 变卦</Text>
          <Text style={styles.resultSymbol}>{resultHexagram.symbol}</Text>
          <Text style={styles.resultName}>
            {resultHexagram.name_zh}卦（{resultHexagram.name_en}）
          </Text>
        </View>
      )}

      {/* 变爻提示 */}
      {changingLines.length > 0 && (
        <Text style={styles.changingNote}>
          动爻：{changingLines.map((n) => getLineName(n) + '爻').join('、')}
        </Text>
      )}
    </View>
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
    fontStyle: 'italic',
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
    fontSize: 11,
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
