// 邀请仪表盘 — 邀请码、统计、分享入口
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Share,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { getReferralState, getReferralStats, consumeFreeReading } from '../lib/referral';
import type { ReferralState, ReferralStats } from '../types';

const GOLD = '#C9A84C';
const LIGHT_GOLD = '#E8C97A';
const BG = '#0A0A0F';

interface InviteDashboardProps {
  onFreeReadingConsumed?: () => void;
}

export function InviteDashboard({ onFreeReadingConsumed }: InviteDashboardProps) {
  const [referralState, setReferralState] = useState<ReferralState | null>(null);
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [consuming, setConsuming] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const state = await getReferralState();
    setReferralState(state);
    const st = await getReferralStats();
    setStats(st);
    setLoading(false);
  };

  const handleShare = useCallback(async () => {
    if (!referralState) return;
    try {
      await Share.share(
        {
          message:
            Platform.OS === 'android'
              ? `我用易经 AI 问卦，每次解读都让人深思。用我的邀请链接，你能免费问一卦。${referralState.referralLink}`
              : `我用易经 AI 问卦，每次解读都让人深思。用我的邀请链接，你能免费问一卦。`,
          url: referralState.referralLink,
        },
        { dialogTitle: '邀请朋友问卦' }
      );
    } catch {
      // 用户取消
    }
  }, [referralState]);

  const handleConsumeFree = async () => {
    setConsuming(true);
    const consumed = await consumeFreeReading();
    if (consumed) {
      await loadData();
      onFreeReadingConsumed?.();
    }
    setConsuming(false);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color={GOLD} />
      </View>
    );
  }

  const hasFreeReadings = (stats?.freeReadingsEarned ?? 0) > 0;
  const totalInvited = stats?.totalInvites ?? 0;
  const earnedCount = stats?.freeReadingsEarned ?? 0;

  return (
    <View style={styles.container}>
      {/* 标题栏 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>邀请朋友 · 解锁卦象</Text>
        <Text style={styles.headerSubtitle}>
          {totalInvited === 0
            ? '每邀请一位朋友问卦，双方各得一次免费解读'
            : totalInvited === 1
              ? '已有 1 位朋友加入了你的易经之旅'
              : `已有 ${totalInvited} 位朋友加入了你的易经之旅`}
        </Text>
      </View>

      {/* 奖励状态 */}
      {hasFreeReadings && (
        <View style={styles.rewardBanner}>
          <Text style={styles.rewardText}>
            你有 {earnedCount} 次免费解读可用
          </Text>
          <TouchableOpacity
            style={styles.consumeBtn}
            onPress={handleConsumeFree}
            disabled={consuming}
          >
            {consuming ? (
              <ActivityIndicator size="small" color={BG} />
            ) : (
              <Text style={styles.consumeBtnText}>立即使用</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* 邀请码展示 */}
      <View style={styles.codeBox}>
        <Text style={styles.codeLabel}>你的邀请码</Text>
        <Text style={styles.codeValue}>{referralState?.referralCode ?? '----'}</Text>
      </View>

      {/* 统计卡片 */}
      {totalInvited > 0 && (
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalInvited}</Text>
            <Text style={styles.statLabel}>邀请人数</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{earnedCount}</Text>
            <Text style={styles.statLabel}>获得次数</Text>
          </View>
          {stats?.weeklyRank != null && (
            <View style={styles.statCard}>
              <Text style={styles.statValue}>#{stats.weeklyRank}</Text>
              <Text style={styles.statLabel}>本周排名</Text>
            </View>
          )}
        </View>
      )}

      {/* 分享按钮 */}
      <TouchableOpacity
        style={styles.shareButton}
        onPress={handleShare}
        activeOpacity={0.8}
      >
        <Text style={styles.shareButtonText}>分享邀请链接</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: 'rgba(201,168,76,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    borderRadius: 12,
    padding: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: GOLD,
    letterSpacing: 1,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
    lineHeight: 18,
  },
  rewardBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(201,168,76,0.12)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  rewardText: {
    fontSize: 13,
    color: LIGHT_GOLD,
    fontWeight: '600',
    flex: 1,
  },
  consumeBtn: {
    backgroundColor: GOLD,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  consumeBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: BG,
  },
  codeBox: {
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    borderStyle: 'dashed',
    marginBottom: 12,
  },
  codeLabel: {
    fontSize: 10,
    color: '#666',
    letterSpacing: 2,
    marginBottom: 4,
  },
  codeValue: {
    fontSize: 22,
    fontWeight: '700',
    color: LIGHT_GOLD,
    letterSpacing: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 8,
    padding: 10,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: GOLD,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    color: '#666',
    letterSpacing: 1,
  },
  shareButton: {
    backgroundColor: GOLD,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  shareButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: BG,
    letterSpacing: 2,
  },
});
