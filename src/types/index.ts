// 八卦核心类型定义

export type YaoValue = 6 | 7 | 8 | 9;

export interface Hexagram {
  id: number;
  name_zh: string;
  name_en: string;
  symbol: string;
  upper_trigram: string;
  lower_trigram: string;
  binary_code: string; // 6位，低位=初爻
  gua_ci: string;
  xiang_zhuan: string;
  keywords: string[];
}

export interface HexagramReading {
  primaryHexagramId: number;
  resultHexagramId: number | null;
  changingLines: number[]; // 1-6, 1=初爻
  binaryCode: string;
  rawCastData: YaoValue[];
}

export interface ReadingState {
  status: 'idle' | 'casting' | 'reading' | 'done' | 'error';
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
  source_en: string;
  translation_en: string;
}

export interface PurchaseState {
  hasPaidToken: boolean;
  paidToken: string | null;
  isLoading: boolean;
  isPurchasing: boolean;
}
