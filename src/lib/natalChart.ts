/**
 * 本命卦计算 — 基于八字四柱理论的简化实现
 *
 * 传统方法：取年柱天干、月柱地支、日柱干支、时柱地支，
 * 分别对应上卦与下卦，查得本命卦。
 *
 * 本实现遵循以下规则：
 *  - 天干 (Heavenly Stems): 以甲子年1984年为基准，10年一循环
 *  - 地支 (Earthly Branches): 12年一循环 (子丑寅卯辰巳午未申酉戌亥)
 *  - 时辰 (Two-hour periods): 将24小时分为12时辰
 *  - 上卦 ← 年天干 + 月地支 → mod 8
 *  - 下卦 ← 日干支序数 + 时辰地支 → mod 8
 */
import type { Hexagram, NatalChart } from '../types';
import { HEXAGRAMS } from './hexagramData';

// 先天八卦序（伏羲八卦）顺序：乾兑离震巽坎艮坤
const TRIGRAM_SEQUENCE = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'] as const;
type TrigramName = (typeof TRIGRAM_SEQUENCE)[number];

// 天干 (10 Heavenly Stems)
// 1984 = 甲子年, stem index 0 = 甲
const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

// 地支 (12 Earthly Branches)
const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// 五行映射 (Element per Trigram)
const TRIGRAM_ELEMENT: Record<TrigramName, string> = {
  乾: 'Metal',
  兑: 'Metal',
  离: 'Fire',
  震: 'Wood',
  巽: 'Wood',
  坎: 'Water',
  艮: 'Earth',
  坤: 'Earth',
};

function getYearStemIndex(year: number): number {
  // 甲 = 0, based on 1984 = 甲子
  return ((year - 1984) % 10 + 10) % 10;
}

function getYearBranchIndex(year: number): number {
  // 子 = 0, based on 1984 = 甲子
  return ((year - 1984) % 12 + 12) % 12;
}

function getMonthBranchIndex(month: number): number {
  // 正月(寅月) = month 1 → branch index 2 (寅)
  return ((month - 1 + 2) % 12);
}

function getHourBranchIndex(hour: number): number {
  // 子时(23-00) = 0, 丑时(01-02) = 1 … 亥时(21-22) = 11
  if (hour === 23) return 0;
  return Math.floor((hour + 1) / 2) % 12;
}

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / 86400000);
}

function trigramIndex(yearStem: number, monthBranch: number, dayOfYear: number, hourBranch: number): [number, number] {
  const upper = (yearStem + monthBranch) % 8;
  const lower = (dayOfYear + hourBranch) % 8;
  return [upper, lower];
}

function findHexagramByTrigrams(upper: TrigramName, lower: TrigramName): Hexagram {
  const found = HEXAGRAMS.find(
    (h) => h.upper_trigram === upper && h.lower_trigram === lower
  );
  // Fallback to Hexagram #1 (乾) only if lookup fails — should not happen with valid data
  return found ?? HEXAGRAMS[0];
}

function getLifeTheme(hexagram: Hexagram): string {
  const themes: Record<string, string> = {
    strength: 'You are here to lead with courage and conviction.',
    creativity: 'Creation flows through you — your life is a canvas.',
    receptivity: 'Your strength lies in receiving, nurturing, and supporting.',
    transformation: 'You are a catalyst for change in every room you enter.',
    wisdom: 'Knowledge seeks you out so you can illuminate others.',
    harmony: 'Balance is your gift — you bridge worlds and perspectives.',
    growth: 'You turn seeds into forests. Patience is your superpower.',
    illumination: 'You shine light into darkness. Others see clearly because of you.',
    flow: 'You move like water — adapting, persisting, and finding the way.',
    stillness: 'In stillness, you find truths that others miss in noise.',
    peace: 'Harmony radiates from you; you naturally resolve tension.',
    modesty: 'True power comes through you quietly, like mountain roots.',
    enthusiasm: 'Your spirit ignites others. Joy is your sacred mission.',
    following: 'You sense the moment and move with perfect timing.',
    perseverance: 'Endurance is your gift — you outlast every storm.',
    beginning: 'New cycles begin through you. Embrace the first step.',
    learning: 'You are a lifelong student of life\'s deeper truths.',
    nourishment: 'You sustain and nourish — others grow in your presence.',
    return: 'Renewal is your nature; you always find your way back.',
    innocence: 'Authentic and pure, you walk in alignment with the natural order.',
    duration: 'Constancy and commitment are your deepest strengths.',
    retreat: 'Strategic withdrawal is wisdom; you know when to step back.',
    power: 'Righteous power moves through you — use it with care.',
    abundance: 'You carry the vibration of fullness and radiant success.',
    completion: 'You bring things to fruition. Your presence seals outcomes.',
  };

  for (const keyword of hexagram.keywords) {
    if (themes[keyword]) return themes[keyword];
  }
  return 'Your path is uniquely yours — the oracle reveals your latent potential.';
}

export function calculateNatalChart(
  birthDate: string,
  birthHour: number | null
): NatalChart {
  const date = new Date(birthDate);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;

  // If birth hour is unknown, default to noon (午时, hour 12) — traditional practice
  // uses the most neutral time rather than random, to avoid inconsistent results
  const hour = birthHour ?? 12;

  const yearStemIdx = getYearStemIndex(year);
  const yearBranchIdx = getYearBranchIndex(year);
  const monthBranchIdx = getMonthBranchIndex(month);
  const hourBranchIdx = getHourBranchIndex(hour);
  const dayOfYear = getDayOfYear(date);

  const [upperIdx, lowerIdx] = trigramIndex(
    yearStemIdx,
    monthBranchIdx,
    dayOfYear + yearBranchIdx,
    hourBranchIdx
  );

  const upperTrigram = TRIGRAM_SEQUENCE[upperIdx];
  const lowerTrigram = TRIGRAM_SEQUENCE[lowerIdx];
  const hexagram = findHexagramByTrigrams(upperTrigram, lowerTrigram);

  const yearStem = HEAVENLY_STEMS[yearStemIdx];
  const yearBranch = EARTHLY_BRANCHES[yearBranchIdx];
  const hourBranch = EARTHLY_BRANCHES[hourBranchIdx];
  const element = TRIGRAM_ELEMENT[upperTrigram];

  const bornUnderNote = birthHour !== null
    ? `Born in the ${hourBranch}时 hour (${hour}:00).`
    : 'Birth hour unknown — noon (午时) used as traditional default.';

  return {
    hexagramId: hexagram.id,
    birthElement: element,
    lifeTheme: getLifeTheme(hexagram),
    description:
      `Your natal hexagram is ${hexagram.name_en} (${hexagram.name_zh}). ` +
      `Your year pillar is ${yearStem}${yearBranch} — ` +
      `upper trigram ${upperTrigram} (${TRIGRAM_ELEMENT[upperTrigram]}), ` +
      `lower trigram ${lowerTrigram}. ` +
      `${bornUnderNote} ` +
      (hexagram.gua_ci_en
        ? hexagram.gua_ci_en
        : `"${hexagram.gua_ci}"`) +
      ` Your life path resonates with themes of ${hexagram.keywords.slice(0, 3).join(', ')}.`,
  };
}
