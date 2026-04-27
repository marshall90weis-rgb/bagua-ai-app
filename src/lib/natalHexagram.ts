import { HEXAGRAMS } from './hexagramData';
import type { Hexagram } from '../types';

// ─── Numerological calculation ──────────────────────────────────────────────
// Reduces birth date to a number 1-64 using digit-sum reduction.
// This mirrors traditional numerology familiar to Western audiences.

function sumDigits(n: number): number {
  return String(Math.abs(n))
    .split('')
    .reduce((acc, d) => acc + Number(d), 0);
}

function reduceToRange(n: number, max: number): number {
  while (n > max) {
    n = sumDigits(n);
  }
  return n === 0 ? max : n;
}

export function calculateNatalHexagramId(
  year: number,
  month: number,
  day: number
): number {
  const raw = sumDigits(year) + sumDigits(month) + sumDigits(day);
  return reduceToRange(raw, 64);
}

export function getNatalHexagram(
  year: number,
  month: number,
  day: number
): Hexagram | undefined {
  const id = calculateNatalHexagramId(year, month, day);
  return HEXAGRAMS.find((h) => h.id === id);
}

// ─── Personalized description ────────────────────────────────────────────────

export function getNatalDescription(hexagram: Hexagram): string {
  const [k1, k2, k3] = hexagram.keywords;
  return (
    `People born under ${hexagram.name_en} carry a deep affinity with ${k1} and ${k2}. ` +
    `Your natal hexagram suggests a life path where ${k3} is a recurring theme — ` +
    `sometimes a challenge, always a teacher. ` +
    `The ancient text says: "${hexagram.xiang_zhuan}" ` +
    `This wisdom is your inheritance.`
  );
}

// ─── Parse user-entered birth date ──────────────────────────────────────────

export function parseBirthDate(
  yearStr: string,
  monthStr: string,
  dayStr: string
): { year: number; month: number; day: number } | null {
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);

  if (
    isNaN(year) || isNaN(month) || isNaN(day) ||
    year < 1900 || year > new Date().getFullYear() ||
    month < 1 || month > 12 ||
    day < 1 || day > 31
  ) {
    return null;
  }

  return { year, month, day };
}
