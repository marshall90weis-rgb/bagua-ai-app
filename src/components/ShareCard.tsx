// 分享卡片 — 支持两种比例、嵌入邀请码 QR Code
import React, { forwardRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Hexagram, HexagramReading } from '../types';
import { getOrCreateReferralCode } from '../lib/referral';
import { buildInviteLink } from '../lib/deepLink';
import { ReferralQRCode } from './ReferralQRCode';

interface ShareCardProps {
  reading: HexagramReading;
  primaryHexagram: Hexagram;
  interpretation: string;
  ratio?: 'square' | 'story'; // 1:1 朋友圈 / 9:16 Story
}

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';

export const ShareCard = forwardRef<View, ShareCardProps>(
  ({ reading, primaryHexagram, interpretation, ratio = 'square' }, ref) => {
    const [referralLink, setReferralLink] = useState('');

    useEffect(() => {
      getOrCreateReferralCode().then((code) => {
        setReferralLink(buildInviteLink(code));
      });
    }, []);

    const insight =
      ratio === 'story'
        ? interpretation.slice(0, 100)
        : interpretation.slice(0, 200);

    const isStory = ratio === 'story';
    const cardWidth = isStory ? 375 : 375;
    const cardHeight = isStory ? 667 : 500;

    return (
      <View
        ref={ref}
        style={[
          styles.card,
          { width: cardWidth, height: cardHeight },
        ]}
      >
        <View style={[styles.cardInner, isStory && styles.cardInnerStory]}>
          {/* 品牌 */}
          <Text style={styles.brand}>I CHING ORACLE</Text>

          {/* 卦象 */}
          <Text style={[styles.symbol, isStory && styles.symbolStory]}>
            {primaryHexagram.symbol}
          </Text>
          <Text style={[styles.name, isStory && styles.nameStory]}>
            {primaryHexagram.name_en}
          </Text>
          <Text style={styles.subname}>
            {primaryHexagram.name_zh} · Hexagram {primaryHexagram.id}
          </Text>

          {reading.changingLines.length > 0 && (
            <Text style={styles.changing}>
              → Changing: {reading.changingLines.join(', ')}
            </Text>
          )}

          <View style={[styles.divider, isStory && styles.dividerStory]} />

          {/* 金句 */}
          <Text style={[styles.insight, isStory && styles.insightStory]} numberOfLines={6}>
            "{insight}{insight.length < interpretation.length ? '...' : ''}"
          </Text>

          {/* QR Code + CTA */}
          {referralLink !== '' && (
            <View style={[styles.qrSection, isStory && styles.qrSectionStory]}>
              <ReferralQRCode
                referralLink={referralLink}
                size={isStory ? 88 : 72}
                showLabel={true}
              />
            </View>
          )}

          {/* 底部 */}
          <View style={styles.footer}>
            <Text style={styles.footerCta}>Scan to ask the I Ching</Text>
            <Text style={styles.footerUrl}>baguaoracle.app</Text>
          </View>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: BG,
    position: 'absolute',
    left: -9999,
  },
  cardInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
    borderRadius: 16,
    margin: 16,
  },
  cardInnerStory: {
    padding: 24,
    justifyContent: 'space-between',
  },
  brand: {
    fontSize: 11,
    color: '#666',
    letterSpacing: 3,
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  symbol: {
    fontSize: 64,
    color: GOLD,
    marginBottom: 8,
  },
  symbolStory: {
    fontSize: 72,
    marginBottom: 4,
  },
  name: {
    fontSize: 20,
    color: LIGHT_GOLD,
    fontWeight: '700',
    marginBottom: 2,
  },
  nameStory: {
    fontSize: 22,
  },
  subname: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  changing: {
    fontSize: 11,
    color: '#888',
    marginTop: 4,
  },
  divider: {
    width: 40,
    height: 1,
    backgroundColor: GOLD,
    marginVertical: 14,
  },
  dividerStory: {
    marginVertical: 12,
  },
  insight: {
    fontSize: 14,
    color: '#d4c9a8',
    lineHeight: 22,
    textAlign: 'center',
    paddingHorizontal: 8,
    marginBottom: 12,
  },
  insightStory: {
    fontSize: 18,
    lineHeight: 28,
    marginBottom: 8,
  },
  qrSection: {
    alignItems: 'center',
    marginTop: 4,
  },
  qrSectionStory: {
    marginTop: 0,
  },
  footer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(201,168,76,0.15)',
    width: '100%',
    alignItems: 'center',
  },
  footerCta: {
    fontSize: 13,
    color: GOLD,
    letterSpacing: 1,
    fontWeight: '600',
    marginBottom: 4,
  },
  footerUrl: {
    fontSize: 10,
    color: '#555',
    letterSpacing: 1,
  },
});
