import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';

const BG = '#0A0A0F';
const SHIMMER = 'rgba(201,168,76,0.06)';

function SkeletonBlock({
  width,
  height,
  borderRadius = 6,
}: {
  width: number | string;
  height: number;
  borderRadius?: number;
}) {
  const pulse = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.3,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: SHIMMER,
          opacity: pulse,
        },
      ]}
    />
  );
}

export function ReadingSkeleton() {
  return (
    <View style={styles.container}>
      {/* 标题骨架 */}
      <View style={styles.centered}>
        <SkeletonBlock width={160} height={36} borderRadius={8} />
        <View style={{ height: 8 }} />
        <SkeletonBlock width={120} height={14} borderRadius={4} />
      </View>

      {/* 名言卡片 */}
      <View style={styles.card}>
        <SkeletonBlock width="80%" height={14} borderRadius={4} />
        <View style={{ height: 8 }} />
        <SkeletonBlock width="60%" height={14} borderRadius={4} />
      </View>

      {/* 输入框 */}
      <View style={styles.card}>
        <SkeletonBlock width="100%" height={80} borderRadius={10} />
      </View>

      {/* 分类标签 */}
      <View style={styles.row}>
        <SkeletonBlock width={80} height={32} borderRadius={16} />
        <SkeletonBlock width={80} height={32} borderRadius={16} />
        <SkeletonBlock width={80} height={32} borderRadius={16} />
      </View>

      {/* 按钮 */}
      <View style={styles.centered}>
        <SkeletonBlock width={200} height={52} borderRadius={8} />
      </View>
    </View>
  );
}

export function InterpretationSkeleton() {
  return (
    <View style={styles.container}>
      {/* 卦象 */}
      <View style={styles.card}>
        <View style={styles.centered}>
          <SkeletonBlock width={80} height={28} borderRadius={4} />
          <View style={{ height: 12 }} />
          <SkeletonBlock width="90%" height={14} borderRadius={4} />
          <SkeletonBlock width="70%" height={14} borderRadius={4} />
        </View>
      </View>

      {/* 解释 */}
      <View style={styles.card}>
        <View style={styles.centered}>
          <SkeletonBlock width={120} height={12} borderRadius={4} />
        </View>
        <View style={{ height: 12 }} />
        <SkeletonBlock width="100%" height={14} borderRadius={4} />
        <View style={{ height: 8 }} />
        <SkeletonBlock width="95%" height={14} borderRadius={4} />
        <View style={{ height: 8 }} />
        <SkeletonBlock width="88%" height={14} borderRadius={4} />
        <View style={{ height: 8 }} />
        <SkeletonBlock width="92%" height={14} borderRadius={4} />
      </View>
    </View>
  );
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <View style={styles.container}>
      {Array.from({ length: rows }).map((_, i) => (
        <View key={i} style={styles.card}>
          <View style={styles.row}>
            <SkeletonBlock width={40} height={40} borderRadius={20} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <SkeletonBlock width="60%" height={16} borderRadius={4} />
              <View style={{ height: 6 }} />
              <SkeletonBlock width="40%" height={12} borderRadius={4} />
            </View>
          </View>
          <View style={{ height: 10, marginTop: 10 }} />
          <SkeletonBlock width="100%" height={14} borderRadius={4} />
          <View style={{ height: 6 }} />
          <SkeletonBlock width="70%" height={14} borderRadius={4} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
    paddingTop: 60,
    paddingHorizontal: 16,
    gap: 14,
  },
  centered: {
    alignItems: 'center',
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.08)',
    borderRadius: 12,
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
  },
});
