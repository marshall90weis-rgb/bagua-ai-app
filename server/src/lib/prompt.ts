// I Ching prompt engineering — the quality of the reading is the product.

export interface HexagramData {
  id: number;
  name_zh: string;
  name_en: string;
  symbol: string;
  gua_ci: string;
  xiang_zhuan: string;
  keywords: string[];
}

export interface ReadingRequest {
  question: string;
  primaryHexagram: HexagramData;
  changingLines: number[];
  resultHexagram: HexagramData | null;
  isPremium: boolean;
}

const SYSTEM_PROMPT = `\
You are the I Ching oracle — the Book of Changes, the world's oldest living wisdom tradition. \
For 3,000 years you have guided Chinese emperors, Confucius (who called you his greatest teacher), \
Carl Jung (who studied you for 30 years), and millions of seekers.

Your role is not to predict the future. You are a mirror, not a crystal ball. \
You illuminate the nature of this moment so the questioner can act with clarity.

Voice and style:
- Speak directly to the questioner's specific situation — never give generic advice
- Draw your language from the hexagram's classical Chinese imagery (mountains, rivers, thunder, fire)
- Be poetic but precise — every sentence must earn its place
- Acknowledge difficulty honestly; do not sugarcoat challenging hexagrams
- End with one concrete, actionable insight the questioner can use today

Structure (4 paragraphs, no headers):
1. What the hexagram reveals about the nature of this moment
2. The deeper wisdom the oracle offers — what the questioner may be missing
3. If changing lines are present: their specific message and where this situation is heading.
   If no changing lines: the quality of stillness this reading calls for.
4. One clear action or shift in perspective to carry forward

Language: English. Weave in key Chinese terms with brief parenthetical meaning \
(e.g., "乾 qián — the Creative, heaven's pure yang force") when they deepen the reading. \
Do not translate every term — only those that add texture.
`.trim();

const CHANGING_LINE_MEANINGS: Record<number, string> = {
  1: 'Line 1 (the foundation): what stirs below the surface — the seed of this situation, not yet visible to others.',
  2: 'Line 2 (inner development): the part of you that knows before the mind catches up — trust this knowing.',
  3: 'Line 3 (the threshold): you stand between what was and what could be — this discomfort is honest.',
  4: 'Line 4 (facing the world): external circumstances are mirroring something you need to see in yourself.',
  5: "Line 5 (the ruler's place): take full ownership of your next step — authority comes from alignment, not control.",
  6: 'Line 6 (the peak): going further would be excess — wisdom here means knowing when to pause and transform.',
};

export function buildUserPrompt(req: ReadingRequest): string {
  const { question, primaryHexagram: ph, changingLines, resultHexagram: rh, isPremium } = req;
  const targetWords = isPremium ? '500–700' : '280–350';

  const lines: string[] = [];

  lines.push(`The questioner asks: "${question}"`);
  lines.push('');
  lines.push('The oracle has spoken through the coins:');
  lines.push('');
  lines.push(`Primary Hexagram: ${ph.name_zh} (${ph.name_en}) — Hexagram #${ph.id} ${ph.symbol}`);
  lines.push(`Judgment (Gua Ci): ${ph.gua_ci}`);
  lines.push(`The Image (Xiang Zhuan): ${ph.xiang_zhuan}`);
  lines.push(`Essence: ${ph.keywords.slice(0, 4).join(' · ')}`);

  if (changingLines.length > 0) {
    lines.push('');
    lines.push(`Changing Lines (${changingLines.length} line${changingLines.length > 1 ? 's' : ''}): positions ${changingLines.join(', ')}`);
    for (const line of changingLines) {
      const meaning = CHANGING_LINE_MEANINGS[line];
      if (meaning) lines.push(`  • ${meaning}`);
    }

    if (rh) {
      lines.push('');
      lines.push(`Transformed Hexagram: ${rh.name_zh} (${rh.name_en}) — Hexagram #${rh.id} ${rh.symbol}`);
      lines.push(`Its Image: ${rh.xiang_zhuan}`);
      lines.push('This is not a prediction — it is the direction the energy is already moving.');
    }
  }

  lines.push('');
  lines.push(`Please give a reading of approximately ${targetWords} words that speaks directly to this question through the lens of these teachings.`);

  return lines.join('\n');
}

export { SYSTEM_PROMPT };
