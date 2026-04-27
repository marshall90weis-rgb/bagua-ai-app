import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';

interface CoinAnimationProps {
  visible: boolean;
  onComplete?: () => void;
}

const GOLD = '#C9A84C';

export function CoinAnimation({ visible, onComplete }: CoinAnimationProps) {
  const coin1Rotate = useRef(new Animated.Value(0)).current;
  const coin2Rotate = useRef(new Animated.Value(0)).current;
  const coin3Rotate = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();

    const createCoinFlip = (anim: Animated.Value, delay: number, index: number) => {
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

          Animated.sequence([
            Animated.timing(anim, {
              toValue: 1,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0,
              duration: 400,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
          ]).start(() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            resolve();
          });
        }, delay);
      });
    };

    const runAnimation = async () => {
      try {
        await Promise.all([
          createCoinFlip(coin1Rotate, 200, 0),
          createCoinFlip(coin2Rotate, 600, 1),
          createCoinFlip(coin3Rotate, 1000, 2),
        ]);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onComplete?.();
      } catch {
        onComplete?.();
      }
    };

    runAnimation();
  }, [visible]);

  if (!visible) return null;

  const spinInterpolate = (anim: Animated.Value) =>
    anim.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: ['0deg', '1080deg', '2160deg'],
    });

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <View style={styles.coinsRow}>
        {[coin1Rotate, coin2Rotate, coin3Rotate].map((anim, idx) => (
          <Animated.View
            key={idx}
            style={[
              styles.coin,
              {
                transform: [
                  { rotateX: spinInterpolate(anim) },
                  { translateY: anim.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0, -30, -60],
                  })},
                ],
              },
            ]}
          >
            <Text style={styles.coinText}>☯</Text>
          </Animated.View>
        ))}
      </View>
      <Text style={styles.subtitle}>The coins are falling...</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  coinsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 16,
  },
  coin: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(201,168,76,0.12)',
    borderWidth: 2,
    borderColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinText: {
    fontSize: 24,
    color: GOLD,
  },
  subtitle: {
    fontSize: 13,
    color: '#888',
    letterSpacing: 2,
  },
});
