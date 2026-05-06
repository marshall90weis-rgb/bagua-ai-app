import { getReadingHistory } from './storage';
import { HEXAGRAMS } from './hexagramData';

export interface PersonalityProfile {
  dominantTrigram: string;
  trigram_en: string;
  symbol: string;
  archetype: string;
  archetype_zh: string;
  tagline: string;
  tagline_zh: string;
  description: string;
  traits: string[];
  shareQuote: string;
  totalReadings: number;
  trigramBreakdown: Record<string, number>;
  isUnlocked: boolean;
}

interface TrigramData {
  trigram_en: string;
  symbol: string;
  archetype: string;
  archetype_zh: string;
  tagline: string;
  tagline_zh: string;
  description: string;
  traits: string[];
  shareQuote: string;
}

const TRIGRAM_PROFILES: Record<string, TrigramData> = {
  '乾': {
    trigram_en: 'Heaven',
    symbol: '☰',
    archetype: 'The Visionary',
    archetype_zh: '天行健型',
    tagline: "Heaven's force drives your path forward.",
    tagline_zh: '天行健，君子以自强不息',
    description:
      'You are driven by an inner force that never rests. Like heaven in constant motion, you pursue excellence with relentless energy. You lead not by position, but by the power of your conviction and the clarity of your vision.',
    traits: ['Natural leader', 'Visionary drive', 'Tireless energy', 'Creative force'],
    shareQuote: '我的易经人格是「天行健型」—— 天行健，君子以自强不息。',
  },
  '坤': {
    trigram_en: 'Earth',
    symbol: '☷',
    archetype: 'The Nurturer',
    archetype_zh: '厚德载物型',
    tagline: "Earth's depth sustains everything that grows.",
    tagline_zh: '地势坤，君子以厚德载物',
    description:
      'You carry others without complaint, like earth beneath all living things. Your strength lies not in assertion but in unwavering presence and deep resilience. People are drawn to your steadiness in a turbulent world.',
    traits: ['Deeply supportive', 'Patient strength', 'Quietly powerful', 'Enduring reliability'],
    shareQuote: '我的易经人格是「厚德载物型」—— 地势坤，君子以厚德载物。',
  },
  '震': {
    trigram_en: 'Thunder',
    symbol: '☳',
    archetype: 'The Awakener',
    archetype_zh: '雷霆行动型',
    tagline: 'Thunder shakes the earth and awakens all.',
    tagline_zh: '洊雷，震；君子以恐惧修省',
    description:
      'You move through life with the force of thunder — sudden, decisive, impossible to ignore. You awaken people to new possibilities and catalyze change wherever you arrive. Your boldness is both your gift and your charge.',
    traits: ['Bold initiator', 'Electrifying presence', 'Decisive action', 'Transformative energy'],
    shareQuote: '我的易经人格是「雷霆行动型」—— 雷霆一击，以行动唤醒一切。',
  },
  '坎': {
    trigram_en: 'Water',
    symbol: '☵',
    archetype: 'The Depths',
    archetype_zh: '上善若水型',
    tagline: 'Water flows through every obstacle, unstoppable.',
    tagline_zh: '水善利万物而不争',
    description:
      'Like water, you find a way through every obstacle. You possess deep emotional intelligence and an ability to navigate uncertainty that others find mysterious. Your perseverance is absolute — you never force, you flow.',
    traits: ['Emotionally intelligent', 'Fluid adaptability', 'Persistent', 'Deeply perceptive'],
    shareQuote: '我的易经人格是「上善若水型」—— 上善若水，水善利万物而不争。',
  },
  '艮': {
    trigram_en: 'Mountain',
    symbol: '☶',
    archetype: 'The Anchor',
    archetype_zh: '重如泰山型',
    tagline: 'The mountain stands unmoved through every storm.',
    tagline_zh: '兼山，艮；君子以思不出其位',
    description:
      'You are the still point in a turning world. Your steadiness and clarity of mind give others a foundation to stand on. Where others act impulsively, you wait — and your timing is always right.',
    traits: ['Unshakeable stability', 'Deep thinker', 'Patient wisdom', 'Grounding presence'],
    shareQuote: '我的易经人格是「重如泰山型」—— 立如泰山，静而后能定。',
  },
  '巽': {
    trigram_en: 'Wind',
    symbol: '☴',
    archetype: 'The Influencer',
    archetype_zh: '随风潜入型',
    tagline: 'Wind shapes the world through gentle, persistent force.',
    tagline_zh: '随风，巽；君子以申命行事',
    description:
      "You influence others without force, like wind reshaping a landscape over time. Your power is in persistence and adaptability — you find the path of least resistance and make it your own. Subtle, but everywhere.",
    traits: ['Quietly persuasive', 'Highly adaptable', 'Strategic patience', 'Pervasive influence'],
    shareQuote: '我的易经人格是「随风潜入型」—— 随风潜入夜，润物细无声。',
  },
  '离': {
    trigram_en: 'Fire',
    symbol: '☲',
    archetype: 'The Illuminator',
    archetype_zh: '烈火明心型',
    tagline: 'Fire brings clarity and warmth to everything it touches.',
    tagline_zh: '明两作，离；大人以继明照于四方',
    description:
      'You bring clarity and illumination wherever you go. Your passion is contagious, your insights sharp. You cannot help but shine — and in your light, others find their direction.',
    traits: ['Radiant energy', 'Sharp insight', 'Passionate conviction', 'Natural clarity'],
    shareQuote: '我的易经人格是「烈火明心型」—— 以光明照四方，以热情点燃他人。',
  },
  '兑': {
    trigram_en: 'Lake',
    symbol: '☱',
    archetype: 'The Connector',
    archetype_zh: '悦泽共鸣型',
    tagline: 'The lake reflects all and connects heaven with earth.',
    tagline_zh: '丽泽，兑；君子以朋友讲习',
    description:
      'You bring joy and genuine connection wherever you are. Like a lake that reflects the sky, you mirror others\' best qualities back to them. Your gift is making people feel seen, heard, and delighted.',
    traits: ['Magnetic joy', 'Deep connector', 'Expressive openness', 'Uplifting presence'],
    shareQuote: '我的易经人格是「悦泽共鸣型」—— 以喜悦连接世界，以真心感动人心。',
  },
};

export const MIN_READINGS_TO_UNLOCK = 3;

export async function computePersonality(): Promise<PersonalityProfile> {
  const history = await getReadingHistory();
  const totalReadings = history.length;

  const trigramCount: Record<string, number> = {};

  for (const item of history) {
    const hexagram = HEXAGRAMS.find((h) => h.id === item.primaryHexagramId);
    if (hexagram) {
      const t = hexagram.upper_trigram;
      trigramCount[t] = (trigramCount[t] ?? 0) + 1;
    }
  }

  let dominant = '乾';
  let maxCount = 0;
  for (const [trigram, count] of Object.entries(trigramCount)) {
    if (count > maxCount) {
      maxCount = count;
      dominant = trigram;
    }
  }

  const profileData = TRIGRAM_PROFILES[dominant] ?? TRIGRAM_PROFILES['乾'];

  return {
    dominantTrigram: dominant,
    ...profileData,
    totalReadings,
    trigramBreakdown: trigramCount,
    isUnlocked: totalReadings >= MIN_READINGS_TO_UNLOCK,
  };
}

export function getTrigramLabel(trigram: string): string {
  return TRIGRAM_PROFILES[trigram]?.archetype_zh ?? trigram;
}

export { TRIGRAM_PROFILES };
