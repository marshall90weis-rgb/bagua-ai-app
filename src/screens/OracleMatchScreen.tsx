import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { Hexagram, HexagramReading, QuestionCategory } from '../types';
import { extractHookSentence } from '../lib/hookSentence';
import { shareOracleMatchInvite } from '../lib/sharing';

type OracleMatchParams = {
  OracleMatch: {
    reading: HexagramReading;
    primaryHexagram: Hexagram;
    interpretation: string;
    category: QuestionCategory | null;
  };
};

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';
const TEXT_PRIMARY = '#E0D5B8';
const TEXT_SECONDARY = '#A89880';
const TEXT_DIM = '#555';

const STEPS = [
  {
    n: '①',
    text: 'Your hexagram is sealed in a private link',
  },
  {
    n: '②',
    text: 'A friend opens the link and casts their own oracle',
  },
  {
    n: '③',
    text: 'Your readings combine into a shared interpretation',
  },
];

export function OracleMatchScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<OracleMatchParams, 'OracleMatch'>>();
  const { reading, primaryHexagram, interpretation } = route.params;

  const [sharing, setSharing] = useState(false);
  const hookSentence = extractHookSentence(interpretation);

  const handleShare = useCallback(async () => {
    setSharing(true);
    await shareOracleMatchInvite(primaryHexagram.id, primaryHexagram.name_en);
    setSharing(false);
  }, [primaryHexagram.id, primaryHexagram.name_en]);

  const handleClose = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return (
    <View style={styles.root}>
      {/* Close button */}
      <TouchableOpacity style={styles.closeButton} onPress={handleClose} hitSlop={16}>
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Oracle Match</Text>
          <Text style={styles.subtitle}>
            Two readings. One shared thread.
          </Text>
        </View>

        {/* Your hexagram card */}
        <View style={styles.hexCard}>
          <Text style={styles.hexSymbol}>{primaryHexagram.symbol}</Text>
          <Text style={styles.hexName}>{primaryHexagram.name_en}</Text>
          <Text style={styles.hexSub}>
            {primaryHexagram.name_zh}  ·  Hexagram {primaryHexagram.id}
          </Text>
          <View style={styles.hexDivider} />
          <Text style={styles.hookPreview}>"{hookSentence}"</Text>
        </View>

        {/* How it works */}
        <View style={styles.stepsSection}>
          <Text style={styles.stepsLabel}>HOW IT WORKS</Text>
          {STEPS.map((step) => (
            <View key={step.n} style={styles.stepRow}>
              <Text style={styles.stepNumber}>{step.n}</Text>
              <Text style={styles.stepText}>{step.text}</Text>
            </View>
          ))}
        </View>

        {/* Expiry note */}
        <Text style={styles.expiryNote}>Invite link expires in 48 hours</Text>

        {/* CTA */}
        <TouchableOpacity
          style={[styles.inviteButton, sharing && styles.inviteButtonDisabled]}
          onPress={handleShare}
          disabled={sharing}
          activeOpacity={0.8}
        >
          {sharing ? (
            <ActivityIndicator color={BG} size="small" />
          ) : (
            <Text style={styles.inviteButtonText}>✦  Create Oracle Match Invite</Text>
          )}
        </TouchableOpacity>

        {/* Changing lines note */}
        {reading.changingLines.length > 0 && (
          <Text style={styles.changingNote}>
            {reading.changingLines.length} changing line
            {reading.changingLines.length > 1 ? 's' : ''} — your reading is in motion
          </Text>
        )}

        {/* Footer wisdom */}
        <Text style={styles.footerWisdom}>
          "The oracle finds deeper meaning in connection."
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  closeButton: {
    position: 'absolute',
    top: 56,
    right: 20,
    zIndex: 10,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 18,
    color: TEXT_DIM,
  },
  container: {
    paddingTop: 80,
    paddingBottom: 60,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '300',
    color: GOLD,
    letterSpacing: 6,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: TEXT_SECONDARY,
    letterSpacing: 1,
    textAlign: 'center',
  },
  hexCard: {
    width: '100%',
    backgroundColor: 'rgba(201,168,76,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 16,
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
    marginBottom: 28,
  },
  hexSymbol: {
    fontSize: 64,
    color: GOLD,
    lineHeight: 72,
    marginBottom: 8,
  },
  hexName: {
    fontSize: 20,
    fontWeight: '700',
    color: LIGHT_GOLD,
    letterSpacing: 1,
    marginBottom: 4,
  },
  hexSub: {
    fontSize: 12,
    color: TEXT_DIM,
    letterSpacing: 2,
    marginBottom: 20,
  },
  hexDivider: {
    width: 40,
    height: 1,
    backgroundColor: 'rgba(201,168,76,0.3)',
    marginBottom: 16,
  },
  hookPreview: {
    fontSize: 14,
    color: TEXT_SECONDARY,
    lineHeight: 22,
    textAlign: 'center',
    fontStyle: 'italic',
    paddingHorizontal: 8,
  },
  stepsSection: {
    width: '100%',
    marginBottom: 24,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.1)',
    padding: 20,
  },
  stepsLabel: {
    fontSize: 10,
    color: TEXT_DIM,
    letterSpacing: 3,
    marginBottom: 16,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  stepNumber: {
    fontSize: 15,
    color: GOLD,
    width: 28,
    marginTop: 1,
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: TEXT_PRIMARY,
    lineHeight: 22,
  },
  expiryNote: {
    fontSize: 12,
    color: TEXT_DIM,
    letterSpacing: 1,
    marginBottom: 20,
  },
  inviteButton: {
    backgroundColor: GOLD,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
    minHeight: 54,
    justifyContent: 'center',
  },
  inviteButtonDisabled: {
    opacity: 0.6,
  },
  inviteButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: BG,
    letterSpacing: 2,
  },
  changingNote: {
    fontSize: 12,
    color: 'rgba(201,168,76,0.5)',
    letterSpacing: 1,
    marginBottom: 32,
    textAlign: 'center',
  },
  footerWisdom: {
    fontSize: 13,
    color: TEXT_DIM,
    fontStyle: 'italic',
    textAlign: 'center',
    letterSpacing: 0.5,
    marginTop: 8,
  },
});
