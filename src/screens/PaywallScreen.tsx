import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { purchaseReading, restorePurchases } from '../lib/purchases';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';

const FEATURES = [
  { icon: '☯', text: 'Unlimited daily I Ching readings' },
  { icon: '📜', text: 'Full AI interpretation for every question' },
  { icon: '🌙', text: 'Evening reflection reminders' },
  { icon: '⭐', text: 'Deep natal chart & life hexagram analysis' },
  { icon: '📖', text: 'Complete learning curriculum (7-day course)' },
];

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function PaywallScreen() {
  const navigation = useNavigation<Nav>();
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'single'>('monthly');
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const handlePurchase = async () => {
    setLoading(true);
    const result = await purchaseReading();
    setLoading(false);

    if (result.success && result.token) {
      // Navigate to the Home tab inside Main with the fresh token
      navigation.navigate('Main', {
        screen: 'Home',
        params: { freshToken: result.token, freshTokenTs: Date.now() },
      } as never);
    } else if (result.error && result.error !== 'USER_CANCELLED') {
      Alert.alert('Purchase Failed', result.error);
    }
  };

  const handleRestore = async () => {
    setRestoring(true);
    const info = await restorePurchases();
    setRestoring(false);
    if (info) {
      Alert.alert('Restored', 'Your purchases have been restored.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert('Nothing to Restore', 'No prior purchases found on this account.');
    }
  };

  return (
    <View style={styles.root}>
      {/* Close */}
      <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.closeBtnText}>✕</Text>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <Text style={styles.symbol}>☯</Text>
        <Text style={styles.headline}>Unlock Your Oracle</Text>
        <Text style={styles.subheadline}>
          Ancient wisdom, unlimited access.{'\n'}One subscription, infinite insight.
        </Text>

        {/* Feature list */}
        <View style={styles.featureList}>
          {FEATURES.map((f) => (
            <View key={f.text} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>

        {/* Plan selector */}
        <View style={styles.plansContainer}>
          <TouchableOpacity
            style={[styles.planCard, selectedPlan === 'monthly' && styles.planCardSelected]}
            onPress={() => setSelectedPlan('monthly')}
            activeOpacity={0.8}
          >
            <View style={styles.planHeader}>
              <Text style={styles.planName}>Unlimited Monthly</Text>
              {selectedPlan === 'monthly' && <Text style={styles.planBadge}>BEST VALUE</Text>}
            </View>
            <Text style={styles.planPrice}>$5.99</Text>
            <Text style={styles.planPeriod}>per month · cancel anytime</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.planCard, selectedPlan === 'single' && styles.planCardSelected]}
            onPress={() => setSelectedPlan('single')}
            activeOpacity={0.8}
          >
            <Text style={styles.planName}>Single Reading</Text>
            <Text style={styles.planPrice}>$1.99</Text>
            <Text style={styles.planPeriod}>one-time · no commitment</Text>
          </TouchableOpacity>
        </View>

        {/* CTA */}
        <TouchableOpacity
          style={[styles.ctaButton, loading && styles.ctaButtonDisabled]}
          onPress={handlePurchase}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color={BG} />
          ) : (
            <Text style={styles.ctaText}>
              {selectedPlan === 'monthly' ? 'Start Monthly — $5.99/mo' : 'Buy Reading — $1.99'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Restore */}
        <TouchableOpacity style={styles.restoreBtn} onPress={handleRestore} disabled={restoring}>
          {restoring ? (
            <ActivityIndicator color={GOLD} size="small" />
          ) : (
            <Text style={styles.restoreBtnText}>Restore Purchases</Text>
          )}
        </TouchableOpacity>

        {/* Legal */}
        <Text style={styles.legalText}>
          Payment charged to your Apple ID at confirmation. Subscription renews automatically
          unless cancelled 24 hours before the renewal date. Manage in App Store Settings.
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
  closeBtn: {
    position: 'absolute',
    top: 56,
    right: 20,
    zIndex: 10,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontSize: 18,
    color: '#666',
  },
  scroll: {
    paddingTop: 80,
    paddingBottom: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  symbol: {
    fontSize: 52,
    color: GOLD,
    marginBottom: 16,
  },
  headline: {
    fontSize: 28,
    fontWeight: '700',
    color: LIGHT_GOLD,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 12,
  },
  subheadline: {
    fontSize: 15,
    color: '#A89880',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  featureList: {
    width: '100%',
    marginBottom: 28,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  featureIcon: {
    fontSize: 18,
    width: 32,
    textAlign: 'center',
    marginRight: 12,
  },
  featureText: {
    fontSize: 15,
    color: '#E0D5B8',
    lineHeight: 22,
    flex: 1,
  },
  plansContainer: {
    width: '100%',
    gap: 12,
    marginBottom: 24,
  },
  planCard: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderRadius: 12,
    padding: 18,
  },
  planCardSelected: {
    borderColor: GOLD,
    backgroundColor: 'rgba(201,168,76,0.07)',
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  planName: {
    fontSize: 16,
    fontWeight: '600',
    color: LIGHT_GOLD,
  },
  planBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: BG,
    backgroundColor: GOLD,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    letterSpacing: 1,
  },
  planPrice: {
    fontSize: 26,
    fontWeight: '700',
    color: GOLD,
    marginBottom: 2,
  },
  planPeriod: {
    fontSize: 12,
    color: '#666',
    letterSpacing: 0.5,
  },
  ctaButton: {
    backgroundColor: GOLD,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
    minHeight: 52,
    justifyContent: 'center',
  },
  ctaButtonDisabled: {
    opacity: 0.6,
  },
  ctaText: {
    fontSize: 17,
    fontWeight: '700',
    color: BG,
    letterSpacing: 1,
  },
  restoreBtn: {
    paddingVertical: 10,
    marginBottom: 24,
    minHeight: 36,
    justifyContent: 'center',
  },
  restoreBtnText: {
    fontSize: 13,
    color: '#555',
    textDecorationLine: 'underline',
    letterSpacing: 0.5,
  },
  legalText: {
    fontSize: 11,
    color: '#444',
    textAlign: 'center',
    lineHeight: 17,
  },
});
