import React, { useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  ActivityIndicator,
  View,
} from 'react-native';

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

  const getLabel = () => {
    switch (status) {
      case 'casting': return 'Casting...';
      case 'reading': return 'Reading...';
      case 'done':    return 'New Reading';
      case 'error':   return 'Try Again';
      default:        return 'Consult the Oracle';
    }
  };

  return (
    <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
      <TouchableOpacity
        style={[styles.button, isDisabled && styles.buttonDisabled]}
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.8}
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
    minWidth: 200,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0a0a0f',
    letterSpacing: 1.5,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
