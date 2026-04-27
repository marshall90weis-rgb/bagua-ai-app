import React, { useRef, useCallback } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import type { Hexagram } from '../types';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';

interface ShareCardProps {
  visible: boolean;
  onClose: () => void;
  hexagram: Hexagram;
  interpretation: string;
}

// Extract the first meaningful sentence from the AI interpretation
function extractKeyInsight(text: string): string {
  if (!text) return '';
  const sentences = text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20 && s.length < 200);
  return sentences[0] ?? text.slice(0, 160);
}

// ─── The shareable card UI (captured as image) ────────────────────────────────

function CardContent({ hexagram, insight }: { hexagram: Hexagram; insight: string }) {
  return (
    <View style={cardStyles.card}>
      {/* Top decorative row */}
      <Text style={cardStyles.decor}>✦  ✦  ✦</Text>

      {/* Hexagram symbol */}
      <Text style={cardStyles.symbol}>{hexagram.symbol}</Text>

      {/* Name */}
      <Text style={cardStyles.number}>Hexagram {hexagram.id}</Text>
      <Text style={cardStyles.name}>{hexagram.name_en.toUpperCase()}</Text>
      <Text style={cardStyles.nameZh}>{hexagram.name_zh} 卦</Text>

      {/* Divider */}
      <View style={cardStyles.divider} />

      {/* Key insight */}
      <Text style={cardStyles.insight}>"{insight}"</Text>

      {/* Divider */}
      <View style={cardStyles.divider} />

      {/* Watermark */}
      <Text style={cardStyles.watermark}>I CHING ORACLE  ✦</Text>
    </View>
  );
}

// ─── Modal wrapper ────────────────────────────────────────────────────────────

export function ShareCard({ visible, onClose, hexagram, interpretation }: ShareCardProps) {
  const shotRef = useRef<ViewShot>(null);
  const insight = extractKeyInsight(interpretation);

  const handleShare = useCallback(async () => {
    try {
      const uri = await shotRef.current?.capture?.();
      if (!uri) {
        Alert.alert('Could not capture card', 'Please try again.');
        return;
      }
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert('Sharing not available', 'Sharing is not supported on this device.');
        return;
      }
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share your I Ching reading',
      });
    } catch {
      Alert.alert('Share failed', 'Please try again.');
    }
  }, []);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Share Your Reading</Text>
          <Text style={styles.subtitle}>
            A beautiful card for Instagram, messages, or your journal.
          </Text>

          {/* Preview */}
          <ViewShot
            ref={shotRef}
            options={{ format: 'png', quality: 1.0 }}
            style={styles.preview}
          >
            <CardContent hexagram={hexagram} insight={insight} />
          </ViewShot>

          {/* Actions */}
          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Text style={styles.shareLabel}>Save & Share  ↑</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeLabel}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ─── Card styles (captured as image) ─────────────────────────────────────────

const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: '#0a0a0f',
    width: 320,
    paddingVertical: 36,
    paddingHorizontal: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
  },
  decor: { fontSize: 12, color: 'rgba(201,168,76,0.4)', letterSpacing: 8, marginBottom: 20 },
  symbol: { fontSize: 80, color: GOLD, lineHeight: 90, marginBottom: 12 },
  number: { fontSize: 10, color: '#555', letterSpacing: 3, marginBottom: 4 },
  name: { fontSize: 22, fontWeight: '300', color: LIGHT_GOLD, letterSpacing: 4, marginBottom: 6 },
  nameZh: { fontSize: 14, color: '#555', marginBottom: 20 },
  divider: { width: '60%', height: 1, backgroundColor: 'rgba(201,168,76,0.2)', marginVertical: 20 },
  insight: { fontSize: 13, color: '#c8bc9e', lineHeight: 22, textAlign: 'center', fontStyle: 'italic' },
  watermark: { fontSize: 9, color: 'rgba(201,168,76,0.3)', letterSpacing: 3 },
});

// ─── Modal / overlay styles ───────────────────────────────────────────────────

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#0d0d14',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(201,168,76,0.15)',
  },
  title: { fontSize: 18, fontWeight: '300', color: LIGHT_GOLD, letterSpacing: 1, marginBottom: 6 },
  subtitle: { fontSize: 12, color: '#555', marginBottom: 20, textAlign: 'center' },
  preview: { marginBottom: 20, borderRadius: 4, overflow: 'hidden' },
  shareButton: {
    backgroundColor: GOLD,
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
    marginBottom: 10,
  },
  shareLabel: { fontSize: 15, fontWeight: '700', color: '#0a0a0f', letterSpacing: 1 },
  closeButton: { paddingVertical: 10 },
  closeLabel: { fontSize: 13, color: '#444' },
});
