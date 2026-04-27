// 起卦按钮 - 带动画效果 + 触觉反馈
import React, { useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  ActivityIndicator,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';

interface CastButtonProps {
  onPress: () => void;
  status: 'idle' | 'casting' | 'reading' | 'done' | 'error';
  disabled?: boolean;
}

export function CastButton({ onPress, status, disabled }: CastButtonProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (status === 'casting') {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.08,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [status]);

  const isLoading = status === 'casting' || status === 'reading';
  const isDisabled = disabled || isLoading;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onPress();
  };

  const getLabel = () => {
    switch (status) {
      case 'casting': return '问卦中…';
      case 'reading': return '解卦中…';
      case 'done': return '再次起卦';
      case 'error': return '重新起卦';
      default: return '问卦';
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
      <TouchableOpacity
        style={[styles.button, isDisabled && styles.buttonDisabled]}
        onPress={handlePress}
        disabled={isDisabled}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={getLabel()}
        accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      >
        {isLoading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color="#0a0a0f" />
            <Text style={[styles.label, { marginLeft: 8 }]}>{getLabel()}</Text>
          </View>
        ) : (
          <Text style={styles.label}>{getLabel()}</Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#C9A84C',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 160,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  label: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0a0a0f',
    letterSpacing: 3,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
