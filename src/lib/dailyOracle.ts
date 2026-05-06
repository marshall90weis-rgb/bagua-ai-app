import { HEXAGRAMS } from './hexagramData';
import type { Hexagram } from '../types';

export interface DailyOracleData {
  hexagram: Hexagram;
  date: string;      // YYYY-MM-DD
  dateLabel: string; // "May 6, 2026"
  weekday: string;   // "Tuesday"
  guidance: string;
}

const GUIDANCE_TEMPLATES = [
  (kw: string) => `Today's energy calls for ${kw}.`,
  (kw: string) => `The oracle points toward ${kw}.`,
  (kw: string) => `This moment is shaped by ${kw}.`,
  (kw: string) => `Today invites you into ${kw}.`,
  (kw: string) => `The universe speaks of ${kw}.`,
];

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

export function getDailyOracle(date: Date = new Date()): DailyOracleData {
  const day = getDayOfYear(date);
  const seed = date.getFullYear() * 1000 + day;

  const hexagram = HEXAGRAMS[seed % 64];
  const keyword = hexagram.keywords[seed % hexagram.keywords.length];
  const guidance = GUIDANCE_TEMPLATES[seed % GUIDANCE_TEMPLATES.length](keyword);

  const dateLabel = date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });

  return {
    hexagram,
    date: date.toISOString().split('T')[0],
    dateLabel,
    weekday,
    guidance,
  };
}
