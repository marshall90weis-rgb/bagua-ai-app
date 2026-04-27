// Animated coin-casting ritual: 3 coins revealed per line, hexagram builds bottom → top
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { YaoValue } from '../types';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const DIM_GOLD = 'rgba(201,168,76,0.3)';
const BG_COIN = 'rgba(201,168,76,0.08)';

// Traditional coin method: heads=3 (yang), tails=2 (yin)
// Randomise coin arrangement while preserving the correct sum parity
function getCoinFaces(yaoValue: YaoValue): [boolean, boolean, boolean] {
  const r = Math.random();
  switch (yaoValue) {
    case 6: return [false, false, false];          // 2+2+2 — old yin
    case 7:                                         // 3+2+2 — young yang (one head)
      return r < 0.33 ? [true, false, false]
           : r < 0.67 ? [false, true, false]
           :             [false, false, true];
    case 8:                                         // 3+3+2 — young yin (two heads)
      return r < 0.33 ? [true, true, false]
           : r < 0.67 ? [true, false, true]
           :             [false, true, true];
    case 9: return [true, true, true];             // 3+3+3 — old yang
  }
}

function isYangYao(v: YaoValue): boolean { return v === 7 || v === 9; }
function isChangingYao(v: YaoValue): boolean { return v === 6 || v === 9; }

// ─── Single animated coin ────────────────────────────────────────────────────

interface CoinProps {
  isYang: boolean;
  delay: number;
}

function Coin({ isYang, delay }: CoinProps) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const t = setTimeout(() => {
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          tension: 120,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    }, delay);
    return () => clearTimeout(t);
  }, []);

  return (
    <Animated.View style={{ opacity, transform: [{ scale }] }}>
      <View style={[styles.coin, isYang ? styles.coinYang : styles.coinYin]}>
        {/* ○ = heads (yang, open circle = heaven), ● = tails (yin, filled = earth) */}
        <Text style={[styles.coinFace, isYang ? styles.coinFaceYang : styles.coinFaceYin]}>
          {isYang ? '○' : '●'}
        </Text>
        <Text style={styles.coinValue}>{isYang ? '3' : '2'}</Text>
      </View>
    </Animated.View>
  );
}

// ─── Three coins for one yao (line) ─────────────────────────────────────────

interface CoinRowProps {
  yaoValue: YaoValue;
  lineNumber: number;
}

function CoinRow({ yaoValue, lineNumber }: CoinRowProps) {
  const faces = getCoinFaces(yaoValue);
  const total = faces.reduce((s, h) => s + (h ? 3 : 2), 0);
  const yang = isYangYao(yaoValue);
  const changing = isChangingYao(yaoValue);
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Header fades in immediately; coins staggered after
    Animated.timing(fadeIn, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  }, []);

  const lineLabel = ['1st', '2nd', '3rd', '4th', '5th', '6th'][lineNumber - 1] ?? `${lineNumber}th`;

  return (
    <Animated.View style={[styles.coinRowContainer, { opacity: fadeIn }]}>
      <Text style={styles.lineLabel}>Line {lineLabel}</Text>
      <View style={styles.coinsRow}>
        {faces.map((isYang, i) => (
          <Coin key={i} isYang={isYang} delay={i * 110} />
        ))}
      </View>
      <Text style={styles.coinSum}>
        {total} → {yang ? 'Yang' : 'Yin'}{changing ? '  ◉ changing' : ''}
      </Text>
    </Animated.View>
  );
}

// ─── One revealed hexagram line ───────────────────────────────────────────────

interface RevealedLineProps {
  yaoValue: YaoValue;
  lineNumber: number;
  isNew: boolean;
}

function RevealedLine({ yaoValue, lineNumber, isNew }: RevealedLineProps) {
  const opacity = useRef(new Animated.Value(isNew ? 0 : 1)).current;
  const translateY = useRef(new Animated.Value(isNew ? -6 : 0)).current;
  const yang = isYangYao(yaoValue);
  const changing = isChangingYao(yaoValue);

  useEffect(() => {
    if (isNew) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 280, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 0, duration: 280, useNativeDriver: true }),
      ]).start();
    }
  }, []);

  return (
    <Animated.View style={[styles.revealedRow, { opacity, transform: [{ translateY }] }]}>
      <Text style={styles.revealedNum}>{lineNumber}</Text>
      <View style={styles.revealedLineBar}>
        {yang ? (
          <View style={[styles.yangBar, changing && styles.changingBar]} />
        ) : (
          <View style={styles.yinBars}>
            <View style={[styles.yinHalf, changing && styles.changingBar]} />
            <View style={styles.yinGap} />
            <View style={[styles.yinHalf, changing && styles.changingBar]} />
          </View>
        )}
      </View>
      {changing && <Text style={styles.changingDot}>○</Text>}
    </Animated.View>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface CoinCastAnimationProps {
  castData: YaoValue[];      // index 0 = 初爻 (line 1, bottom)
  changingLines: number[];   // 1-indexed
  onComplete: () => void;
}

const LINE_REVEAL_MS = 680; // time between each line reveal
const COMPLETE_DELAY_MS = 600; // pause before handing off to AI reading

export function CoinCastAnimation({
  castData,
  changingLines,
  onComplete,
}: CoinCastAnimationProps) {
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    if (revealedCount >= 6) {
      const t = setTimeout(onComplete, COMPLETE_DELAY_MS);
      return () => clearTimeout(t);
    }

    const delay = revealedCount === 0 ? 400 : LINE_REVEAL_MS;
    const t = setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setRevealedCount((c: number) => c + 1);
    }, delay);
    return () => clearTimeout(t);
  }, [revealedCount, onComplete]);

  const isDone = revealedCount >= 6;
  // Current line being cast (0-indexed); when done, no active cast row
  const currentIdx = revealedCount; // 0-5 during animation, 6 when done

  // Lines already revealed, displayed top→bottom (highest line number first)
  // We reveal bottom-up (line 1 first), so display them reversed for hexagram look
  const revealedLines = Array.from({ length: revealedCount }, (_, i) => i)
    .slice()
    .reverse(); // show line 6 at top, line 1 at bottom

  return (
    <View style={styles.container}>
      {/* Active coin cast for current line */}
      {!isDone && currentIdx < castData.length && (
        <View style={styles.coinSection}>
          <CoinRow
            key={currentIdx}
            yaoValue={castData[currentIdx]}
            lineNumber={currentIdx + 1}
          />
        </View>
      )}

      {/* Status text */}
      <Text style={styles.statusText}>
        {isDone
          ? 'The oracle has spoken…'
          : `Casting line ${currentIdx + 1} of 6`}
      </Text>

      {/* Divider */}
      {revealedCount > 0 && <View style={styles.divider} />}

      {/* Hexagram building up (most recent at top = highest line number) */}
      <View style={styles.hexagramBuild}>
        {revealedLines.map((idx) => (
          <RevealedLine
            key={idx}
            yaoValue={castData[idx]}
            lineNumber={idx + 1}
            isNew={idx === revealedCount - 1}
          />
        ))}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },

  // Active coin row
  coinSection: {
    width: '100%',
    marginBottom: 12,
  },
  coinRowContainer: {
    alignItems: 'center',
    backgroundColor: BG_COIN,
    borderWidth: 1,
    borderColor: DIM_GOLD,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  lineLabel: {
    fontSize: 10,
    color: '#666',
    letterSpacing: 2,
    marginBottom: 10,
  },
  coinsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 10,
  },
  coin: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  coinYang: {
    backgroundColor: 'rgba(201,168,76,0.15)',
    borderColor: GOLD,
  },
  coinYin: {
    backgroundColor: 'rgba(201,168,76,0.04)',
    borderColor: 'rgba(201,168,76,0.35)',
  },
  coinFace: {
    fontSize: 20,
    lineHeight: 22,
  },
  coinFaceYang: {
    color: LIGHT_GOLD,
  },
  coinFaceYin: {
    color: 'rgba(201,168,76,0.5)',
  },
  coinValue: {
    fontSize: 9,
    color: '#555',
    marginTop: 1,
  },
  coinSum: {
    fontSize: 11,
    color: '#888',
    letterSpacing: 1,
  },

  // Status
  statusText: {
    fontSize: 12,
    color: '#555',
    letterSpacing: 2,
    marginBottom: 12,
    fontStyle: 'italic',
  },

  // Divider
  divider: {
    width: '60%',
    height: 1,
    backgroundColor: 'rgba(201,168,76,0.15)',
    marginBottom: 14,
  },

  // Hexagram lines building
  hexagramBuild: {
    width: 220,
    gap: 6,
  },
  revealedRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  revealedNum: {
    width: 20,
    fontSize: 10,
    color: '#555',
    textAlign: 'center',
  },
  revealedLineBar: {
    flex: 1,
    height: 8,
    marginHorizontal: 6,
    justifyContent: 'center',
  },
  yangBar: {
    height: 8,
    backgroundColor: GOLD,
    borderRadius: 4,
  },
  changingBar: {
    backgroundColor: LIGHT_GOLD,
    opacity: 0.8,
  },
  yinBars: {
    flexDirection: 'row',
    height: 8,
    alignItems: 'center',
  },
  yinHalf: {
    flex: 1,
    height: 8,
    backgroundColor: GOLD,
    borderRadius: 4,
  },
  yinGap: {
    width: 18,
  },
  changingDot: {
    width: 18,
    fontSize: 13,
    color: LIGHT_GOLD,
    textAlign: 'center',
  },
});
