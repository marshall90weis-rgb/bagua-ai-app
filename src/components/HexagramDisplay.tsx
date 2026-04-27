import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { HexagramReading, Hexagram, YaoValue } from '../types';

interface HexagramDisplayProps {
  reading: HexagramReading;
  primaryHexagram: Hexagram;
  resultHexagram: Hexagram | null;
}

function getLineName(n: number): string {
  return ['1st', '2nd', '3rd', '4th', '5th', '6th'][n - 1] ?? '';
}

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
  const lineType = isYang ? 'unbroken yang line' : 'broken yin line';
  const changingNote = isChanging ? ', changing' : '';

  return (
    <View
      style={styles.yaoRow}
      accessibilityLabel={`${getLineName(lineNumber)} line: ${lineType}${changingNote}`}
    >
      <Text style={styles.lineLabel} accessibilityElementsHidden>
        {getLineName(lineNumber)}
      </Text>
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
      {isChanging && (
        <Text style={styles.changingMark} accessibilityElementsHidden>
          ○
        </Text>
      )}
    </View>
  );
}

export function HexagramDisplay({
  reading,
  primaryHexagram,
  resultHexagram,
}: HexagramDisplayProps) {
  const { rawCastData, changingLines } = reading;
  const linesTopToBottom = [...rawCastData].reverse();

  const judgmentText = primaryHexagram.gua_ci_en ?? primaryHexagram.gua_ci;
  const imageText = primaryHexagram.xiang_zhuan_en ?? primaryHexagram.xiang_zhuan;

  const hexagramAccessLabel =
    `Hexagram ${primaryHexagram.id}: ${primaryHexagram.name_en}, ` +
    `Chinese name ${primaryHexagram.name_zh}. ` +
    `Upper trigram: ${primaryHexagram.upper_trigram}. ` +
    `Lower trigram: ${primaryHexagram.lower_trigram}.` +
    (changingLines.length > 0
      ? ` Changing lines: ${changingLines.map(getLineName).join(', ')}.`
      : ' No changing lines.');

  return (
    <View style={styles.container}>
      {/* 本卦 */}
      <View
        style={styles.hexagramSection}
        accessibilityLabel={hexagramAccessLabel}
      >
        <Text style={styles.hexagramSymbol} accessibilityElementsHidden>
          {primaryHexagram.symbol}
        </Text>
        <Text style={styles.hexagramName}>{primaryHexagram.name_en}</Text>
        <Text style={styles.hexagramSubname}>
          {primaryHexagram.name_zh} · Hexagram {primaryHexagram.id}
        </Text>
        <View style={styles.trigramRow}>
          <Text style={styles.trigramLabel}>▲ {primaryHexagram.upper_trigram}</Text>
          <Text style={styles.trigramDivider}>·</Text>
          <Text style={styles.trigramLabel}>{primaryHexagram.lower_trigram} ▼</Text>
        </View>
      </View>

      {/* 六爻线 */}
      {rawCastData.length > 0 && (
        <View
          style={styles.linesContainer}
          accessibilityLabel="Six lines of the hexagram"
        >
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
      )}

      {/* 卦辞 */}
      <View
        style={styles.guaCiContainer}
        accessibilityLabel={`Judgment: ${judgmentText}`}
      >
        <Text style={styles.guaCiLabel}>Judgment</Text>
        <Text style={styles.guaCiText}>{judgmentText}</Text>
        {primaryHexagram.gua_ci_en && (
          <Text style={styles.guaCiOriginal}>{primaryHexagram.gua_ci}</Text>
        )}
      </View>

      {/* 象传 */}
      <View
        style={styles.xiangContainer}
        accessibilityLabel={`Image: ${imageText}`}
      >
        <Text style={styles.guaCiLabel}>Image</Text>
        <Text style={styles.xiangText}>{imageText}</Text>
        {primaryHexagram.xiang_zhuan_en && (
          <Text style={styles.xiangOriginal}>{primaryHexagram.xiang_zhuan}</Text>
        )}
      </View>

      {/* 之卦 */}
      {resultHexagram && changingLines.length > 0 && (
        <View
          style={styles.resultContainer}
          accessibilityLabel={`Transforming to hexagram ${resultHexagram.id}: ${resultHexagram.name_en}, ${resultHexagram.name_zh}`}
        >
          <Text style={styles.resultArrow}>↓ Transforming to</Text>
          <Text style={styles.resultSymbol} accessibilityElementsHidden>
            {resultHexagram.symbol}
          </Text>
          <Text style={styles.resultName}>
            {resultHexagram.name_en} ({resultHexagram.name_zh})
          </Text>
        </View>
      )}

      {/* 变爻提示 */}
      {changingLines.length > 0 && (
        <Text style={styles.changingNote} accessibilityElementsHidden>
          Changing: {changingLines.map(getLineName).join(', ')}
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
  },
  trigramRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  trigramLabel: {
    fontSize: 12,
    color: 'rgba(201,168,76,0.6)',
  },
  trigramDivider: {
    fontSize: 12,
    color: DIM,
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
  guaCiOriginal: {
    fontSize: 12,
    color: DIM,
    marginTop: 4,
    fontStyle: 'italic',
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
  xiangOriginal: {
    fontSize: 11,
    color: DIM,
    marginTop: 4,
    fontStyle: 'italic',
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
