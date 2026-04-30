import type { Hexagram, NatalChart } from '../types';
import { HEXAGRAMS } from './hexagramData';

const ELEMENTS = ['Metal', 'Water', 'Wood', 'Fire', 'Earth'] as const;

function birthToHexagramId(birthDate: string, birthHour: number | null): number {
  const date = new Date(birthDate);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = birthHour ?? Math.floor(Math.random() * 24);

  // 生辰八字风格：用年+月+日+时生成种子
  const seed = (year * 10000 + month * 100 + day + hour * 0.37);
  const value = Math.floor(Math.abs(Math.sin(seed * 0.01745)) * 64) + 1;
  return Math.min(value, 64);
}

function getElement(hexagramId: number): string {
  // 简化五行映射：基于上卦
  const hex = HEXAGRAMS.find((h) => h.id === hexagramId);
  if (!hex) return 'Water';

  const trigramElement: Record<string, string> = {
    '乾': 'Metal',
    '兑': 'Metal',
    '离': 'Fire',
    '震': 'Wood',
    '巽': 'Wood',
    '坎': 'Water',
    '艮': 'Earth',
    '坤': 'Earth',
  };

  return trigramElement[hex.upper_trigram] ?? 'Water';
}

function getLifeTheme(hexagram: Hexagram): string {
  const themes: Record<string, string> = {
    'strength': 'You are here to lead with courage and conviction.',
    'creativity': 'Creation flows through you — your life is a canvas.',
    'receptivity': 'Your strength lies in receiving, nurturing, and supporting.',
    'transformation': 'You are a catalyst for change in every room you enter.',
    'wisdom': 'Knowledge seeks you out so you can illuminate others.',
    'harmony': 'Balance is your gift — you bridge worlds and perspectives.',
    'growth': 'You turn seeds into forests. Patience is your superpower.',
    'illumination': 'You shine light into darkness. Others see clearly because of you.',
    'flow': 'You move like water — adapting, persisting, and finding the way.',
    'stillness': 'In stillness, you find truths that others miss in noise.',
  };

  const keyword = hexagram.keywords[0] ?? '';
  return themes[keyword] ?? 'Your path is uniquely yours — the oracle sees your potential.';
}

export function calculateNatalChart(
  birthDate: string,
  birthHour: number | null
): NatalChart {
  const hexagramId = birthToHexagramId(birthDate, birthHour);
  const hexagram = HEXAGRAMS.find((h) => h.id === hexagramId) ?? HEXAGRAMS[0];

  return {
    hexagramId,
    birthElement: getElement(hexagramId),
    lifeTheme: getLifeTheme(hexagram),
    description: `Your natal hexagram is ${hexagram.name_en} (${hexagram.name_zh}). ${hexagram.gua_ci_en ?? hexagram.gua_ci} Born under the element of ${getElement(hexagramId)}, your life path resonates with themes of ${hexagram.keywords.slice(0, 2).join(' and ')}.`,
  };
}
