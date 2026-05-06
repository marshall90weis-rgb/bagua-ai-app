// 八卦核心类型定义

export type YaoValue = 6 | 7 | 8 | 9;

export interface Hexagram {
  id: number;
  name_zh: string;
  name_en: string;
  symbol: string;
  upper_trigram: string;
  lower_trigram: string;
  binary_code: string;
  gua_ci: string;
  xiang_zhuan: string;
  keywords: string[];
  // 英文翻译
  gua_ci_en?: string;
  xiang_zhuan_en?: string;
}

export interface HexagramReading {
  primaryHexagramId: number;
  resultHexagramId: number | null;
  changingLines: number[];
  binaryCode: string;
  rawCastData: YaoValue[];
}

export type ReadingStatus = 'idle' | 'casting' | 'reading' | 'done' | 'error';

export interface ReadingState {
  status: ReadingStatus;
  question: string;
  reading: HexagramReading | null;
  primaryHexagram: Hexagram | null;
  resultHexagram: Hexagram | null;
  interpretation: string;
  errorMessage: string;
}

export interface DailyQuote {
  id: number;
  content: string;
  source: string;
  translation: string;
}

export interface PurchaseState {
  hasPaidToken: boolean;
  paidToken: string | null;
  isLoading: boolean;
  isPurchasing: boolean;
}

// 问题分类
export type QuestionCategory =
  | 'career'
  | 'love'
  | 'growth'
  | 'creativity'
  | 'health'
  | 'decision';

export interface QuestionTemplate {
  category: QuestionCategory;
  emoji: string;
  label: string;
  examples: string[];
}

// 历史记录
export interface ReadingHistoryItem {
  id: string;
  date: string; // ISO 8601
  question: string;
  category: QuestionCategory | null;
  primaryHexagramId: number;
  resultHexagramId: number | null;
  interpretation: string;
  reflection?: string;
  tags?: string[];
}

// 连续签到
export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastVisitDate: string | null;
  totalVisits: number;
}

// 每日卦象
export interface DailyOracle {
  date: string;
  hexagramId: number;
  theme: string;
  guidance: string;
}

// 学习内容章节
export interface LearnChapter {
  id: string;
  title: string;
  duration: string; // "3 min"
  content: string;
  modern_analogy: string;
  reflection_question: string;
}

export type OnboardingStatus = 'pending' | 'completed';

// 本命卦
export interface NatalChart {
  hexagramId: number;
  birthElement: string;
  lifeTheme: string;
  description: string;
}

// 裂变引擎 — 邀请与推荐系统

export interface ReferralState {
  referralCode: string; // 用户自己的邀请码
  inviterCode: string | null; // 用户是被谁邀请来的
  totalInvites: number; // 累计邀请人数
  freeReadingsEarned: number; // 通过邀请获得的免费次数
  referralLink: string; // 完整邀请链接
}

export interface ReferralStats {
  totalInvites: number;
  claimedInvites: number; // 已转化为注册/问卦的邀请
  pendingInvites: number;
  freeReadingsEarned: number;
  weeklyRank?: number; // 周排名
}

// Deep Link 处理

export interface DeepLinkAction {
  type: 'invite' | 'share' | 'daily_oracle' | 'compare';
  payload: Record<string, string>;
}
