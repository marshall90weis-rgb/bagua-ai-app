import React, { forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { PersonalityProfile } from '../lib/personality';

interface PersonalityCardProps {
  profile: PersonalityProfile;
}

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';

export const PersonalityCard = forwardRef<View, PersonalityCardProps>(
  ({ profile }: PersonalityCardProps, ref: React.ForwardedRef<View>) => {
    return (
      <View ref={ref} style={styles.card}>
        <View style={styles.inner}>
          <Text style={styles.brand}>I CHING · 易经人格</Text>

          <View style={styles.symbolRow}>
            <Text style={styles.symbol}>{profile.symbol}</Text>
          </View>

          <Text style={styles.archetype}>{profile.archetype}</Text>
          <Text style={styles.archetype_zh}>{profile.archetype_zh}</Text>

          <View style={styles.divider} />

          <Text style={styles.tagline_zh}>「{profile.tagline_zh}」</Text>

          <View style={styles.traitsRow}>
            {profile.traits.map((trait: string) => (
              <View key={trait} style={styles.traitChip}>
                <Text style={styles.traitText}>{trait}</Text>
              </View>
            ))}
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerCount}>
              Based on {profile.totalReadings} oracle readings
            </Text>
            <Text style={styles.footerUrl}>baguaoracle.app</Text>
          </View>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    width: 375,
    height: 500,
    backgroundColor: BG,
    position: 'absolute',
    left: -9999,
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    margin: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
    borderRadius: 16,
  },
  brand: {
    fontSize: 10,
    color: '#555',
    letterSpacing: 3,
    marginBottom: 20,
    textTransform: 'uppercase',
  },
  symbolRow: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(201,168,76,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  symbol: {
    fontSize: 44,
    color: GOLD,
  },
  archetype: {
    fontSize: 22,
    fontWeight: '700',
    color: LIGHT_GOLD,
    letterSpacing: 1,
    marginBottom: 4,
  },
  archetype_zh: {
    fontSize: 14,
    color: '#888',
    letterSpacing: 2,
    marginBottom: 16,
  },
  divider: {
    width: 40,
    height: 1,
    backgroundColor: GOLD,
    marginBottom: 16,
  },
  tagline_zh: {
    fontSize: 13,
    color: '#a89880',
    lineHeight: 20,
    textAlign: 'center',
    fontStyle: 'italic',
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  traitsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  traitChip: {
    backgroundColor: 'rgba(201,168,76,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  traitText: {
    fontSize: 11,
    color: GOLD,
    letterSpacing: 0.5,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(201,168,76,0.15)',
    width: '100%',
  },
  footerCount: {
    fontSize: 11,
    color: '#555',
    marginBottom: 2,
  },
  footerUrl: {
    fontSize: 10,
    color: '#444',
    letterSpacing: 1,
  },
});
