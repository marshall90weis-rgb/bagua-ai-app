// QR Code 组件 — 嵌入邀请链接
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

interface ReferralQRCodeProps {
  referralLink: string;
  size?: number;
  showLabel?: boolean;
}

const GOLD = '#C9A84C';
const BG = '#0A0A0F';

export function ReferralQRCode({
  referralLink,
  size = 100,
  showLabel = true,
}: ReferralQRCodeProps) {
  return (
    <View style={styles.container}>
      <View style={styles.qrWrapper}>
        <QRCode
          value={referralLink}
          size={size}
          color={GOLD}
          backgroundColor={BG}
        />
      </View>
      {showLabel && (
        <Text style={styles.label}>扫一扫 免费问卦</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 8,
  },
  qrWrapper: {
    padding: 8,
    backgroundColor: BG,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
  },
  label: {
    fontSize: 12,
    color: GOLD,
    letterSpacing: 2,
  },
});
