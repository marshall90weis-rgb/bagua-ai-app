// 裂变引擎 — 邀请码生成、追踪、奖励
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ReferralState, ReferralStats } from '../types';
import { buildInviteLink } from './deepLink';

const KEYS = {
  REFERRAL: '@iching_referral',
  CLAIMED_REWARD: '@iching_claimed_reward',
  INVITER_CODE: '@iching_inviter',
} as const;

// 生成 8 位短邀请码
function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 避开易混淆字符 0/O/1/I
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

/**
 * 获取或创建用户邀请码
 */
export async function getOrCreateReferralCode(): Promise<string> {
  const state = await getReferralState();
  return state.referralCode;
}

/**
 * 获取完整邀请状态
 */
export async function getReferralState(): Promise<ReferralState> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.REFERRAL);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // 首次使用，创建新状态
  }

  const code = generateCode();
  const state: ReferralState = {
    referralCode: code,
    inviterCode: await AsyncStorage.getItem(KEYS.INVITER_CODE),
    totalInvites: 0,
    freeReadingsEarned: 0,
    referralLink: buildInviteLink(code),
  };

  await AsyncStorage.setItem(KEYS.REFERRAL, JSON.stringify(state));
  return state;
}

/**
 * 记录用户被谁邀请
 */
export async function setInviterCode(code: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.INVITER_CODE, code);
  const state = await getReferralState();
  state.inviterCode = code;
  await AsyncStorage.setItem(KEYS.REFERRAL, JSON.stringify(state));
}

/**
 * 获取用户的邀请统计数据
 */
export async function getReferralStats(): Promise<ReferralStats> {
  const state = await getReferralState();

  // 从后端获取实时数据，本地作为 fallback
  try {
    const response = await fetch(
      `${process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000'}/api/referral/stats?code=${state.referralCode}`
    );
    if (response.ok) {
      const data = await response.json();
      return {
        totalInvites: data.totalInvites ?? state.totalInvites,
        claimedInvites: data.claimedInvites ?? 0,
        pendingInvites: data.pendingInvites ?? 0,
        freeReadingsEarned: data.freeReadingsEarned ?? state.freeReadingsEarned,
        weeklyRank: data.weeklyRank,
      };
    }
  } catch {
    // 后端不可用时使用本地数据
  }

  return {
    totalInvites: state.totalInvites,
    claimedInvites: 0,
    pendingInvites: 0,
    freeReadingsEarned: state.freeReadingsEarned,
  };
}

/**
 * 领取被邀请奖励（被邀请人首次使用时调用）
 */
export async function claimInviteReward(inviterCode: string): Promise<boolean> {
  const claimedKey = `${KEYS.CLAIMED_REWARD}_${inviterCode}`;
  const alreadyClaimed = await AsyncStorage.getItem(claimedKey);
  if (alreadyClaimed) return false;

  try {
    const response = await fetch(
      `${process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000'}/api/referral/claim`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: inviterCode }),
      }
    );

    if (response.ok) {
      await AsyncStorage.setItem(claimedKey, 'true');
      return true;
    }
  } catch {
    // 后端不可用时的降级：本地记录
    await AsyncStorage.setItem(claimedKey, 'true');
    return true;
  }

  return false;
}

/**
 * 本地增加邀请计数（后端成功后调用）
 */
export async function incrementInviteCount(): Promise<void> {
  const state = await getReferralState();
  state.totalInvites += 1;
  state.freeReadingsEarned += 1;
  await AsyncStorage.setItem(KEYS.REFERRAL, JSON.stringify(state));
}

/**
 * 消耗一次通过邀请获得的免费次数
 */
export async function consumeFreeReading(): Promise<boolean> {
  const state = await getReferralState();
  if (state.freeReadingsEarned > 0) {
    state.freeReadingsEarned -= 1;
    await AsyncStorage.setItem(KEYS.REFERRAL, JSON.stringify(state));
    return true;
  }
  return false;
}

/**
 * 获取可用免费次数（每日 1 次 + 邀请奖励剩余）
 */
export async function getAvailableFreeReadings(): Promise<{
  dailyFree: number;
  inviteEarned: number;
}> {
  const state = await getReferralState();
  // 每日免费次数由后端 quota 控制，这里只追踪邀请奖励
  return {
    dailyFree: 1,
    inviteEarned: state.freeReadingsEarned,
  };
}
