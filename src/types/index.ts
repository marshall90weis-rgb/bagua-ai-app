// Core I Ching types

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
}

export interface HexagramReading {
  primaryHexagramId: number;
  resultHexagramId: number | null;
  changingLines: number[];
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

// ─── Persistence types ────────────────────────────────────────────────────────

export interface SavedReading {
  id: string;
  date: string;                   // ISO string
  question: string;
  hexagramId: number;
  hexagramName: string;           // English name
  hexagramSymbol: string;
  resultHexagramId: number | null;
  resultHexagramName: string | null;
  changingLines: number[];
  interpretation: string;
  reflection: string;             // User's evening note
  reflectionDate: string | null;
}

export interface UserProfile {
  birthDate: string | null;       // YYYY-MM-DD
  natalHexagramId: number | null;
  notificationTime: string;       // "HH:MM" 24h
  notificationsEnabled: boolean;
  streak: number;
  lastCheckInDate: string | null; // YYYY-MM-DD
}

export interface DailyOracleData {
  date: string;                   // YYYY-MM-DD
  hexagramId: number;
  checkedIn: boolean;
  quoteIndex: number;
}

// ─── Trigram types ────────────────────────────────────────────────────────────

export interface Trigram {
  name_zh: string;
  name_en: string;
  symbol: string;
  element: string;
  nature: string;
  modern_analogy: string;
  jungian: string;
  description: string;
  keywords: string[];
}
