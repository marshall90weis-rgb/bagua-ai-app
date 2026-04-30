import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Hexagram, HexagramReading } from '../types';
import { HEXAGRAMS } from './hexagramData';

const QUOTA_KEY = '@iching_mock_quota';
const DAILY_LIMIT = 1;

function todayKey(): string {
  return new Date().toISOString().split('T')[0];
}

async function checkQuota(): Promise<boolean> {
  const raw = await AsyncStorage.getItem(QUOTA_KEY);
  const data: { date: string; count: number } = raw
    ? JSON.parse(raw)
    : { date: todayKey(), count: 0 };
  if (data.date !== todayKey()) {
    await AsyncStorage.setItem(QUOTA_KEY, JSON.stringify({ date: todayKey(), count: 1 }));
    return true;
  }
  if (data.count >= DAILY_LIMIT) return false;
  data.count += 1;
  await AsyncStorage.setItem(QUOTA_KEY, JSON.stringify(data));
  return true;
}

const LINE_MEANINGS: Record<string, string[]> = {
  line1: [
    'The foundation stirs — what begins in secret soon demands the light.',
    'At the root of your question, a quiet truth is already stirring.',
  ],
  line2: [
    'The second line speaks of inner development — the part of you that knows before the mind catches up.',
    'Below the surface, your deeper self is aligning with this moment.',
  ],
  line3: [
    'The third line marks a threshold. You stand between what was and what could be.',
    'Transition is uncomfortable because it is honest. Let it be.',
  ],
  line4: [
    'The fourth line looks outward — the world is mirroring something you need to see.',
    'External events are not random. Notice what repeats.',
  ],
  line5: [
    'The fifth line is the ruler’s place — take ownership of your next step.',
    'Authority comes not from control but from alignment with what is true.',
  ],
  line6: [
    'The sixth line warns of going too far. Wisdom knows when to pause.',
    'At the peak, the only direction is transformation. Surrender gracefully.',
  ],
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildInterpretation(
  question: string,
  primary: Hexagram,
  result: Hexagram | null,
  changingLines: number[]
): string[] {
  const chunks: string[] = [];

  chunks.push(`\n\nYou asked: "${question}"\n\n`);
  chunks.push(`The oracle responds with Hexagram ${primary.id} — **${primary.name_en}** ${primary.symbol}.\n\n`);

  const guaCi = primary.gua_ci_en || primary.gua_ci;
  chunks.push(`*"${guaCi}"*\n\n`);

  chunks.push(
    `This hexagram speaks of ${primary.keywords.slice(0, 3).join(', ')}. `
  );
  chunks.push(
    `In the context of your question, this energy suggests you are in a phase where ${primary.keywords[0]} is both your gift and your challenge.\n\n`
  );

  if (changingLines.length > 0) {
    chunks.push(
      `You have **${changingLines.length} changing line${changingLines.length > 1 ? 's' : ''}** — line${changingLines.length > 1 ? 's' : ''} ${changingLines.join(', ')}. `
    );
    for (const line of changingLines) {
      const key = `line${line}` as keyof typeof LINE_MEANINGS;
      chunks.push(pick(LINE_MEANINGS[key]) + ' ');
    }
    chunks.push('\n\n');

    if (result) {
      chunks.push(
        `These changing lines transform the reading into Hexagram ${result.id} — **${result.name_en}** ${result.symbol}. `
      );
      chunks.push(
        `This is where the energy is heading. The oracle does not predict fate — it reveals momentum. The ${result.keywords.slice(0, 2).join(' and ')} quality is emerging. `
      );
      chunks.push(
        `While ${primary.name_en} describes your current situation, ${result.name_en} points to what this situation is becoming.\n\n`
      );
    }
  } else {
    chunks.push(
      'No lines are changing in this reading. The situation is stable — the oracle suggests sitting with this energy rather than forcing movement. Stillness itself is a response.\n\n'
    );
  }

  chunks.push('### How to Work With This\n\n');
  const adviceOptions = [
    `Carry this hexagram with you today. When you face a decision, pause and ask: "What would ${primary.name_en} do?"`,
    `Journal on the keyword "${primary.keywords[0]}" — where is it showing up in your life right now?`,
    `Notice synchronicities over the next 24 hours. The oracle often speaks through coincidence.`,
    `Share this reading with someone you trust. Wisdom deepens in dialogue.`,
    `Revisit this reading in three days. The meaning often ripens with time.`,
  ];
  chunks.push(pick(adviceOptions) + '\n');

  return chunks;
}

export interface MockStreamCallbacks {
  onText: (chunk: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

export async function generateMockReading(
  reading: HexagramReading,
  question: string,
  callbacks: MockStreamCallbacks
): Promise<void> {
  try {
    const hasQuota = await checkQuota();
    if (!hasQuota) {
      callbacks.onError('QUOTA_EXCEEDED');
      return;
    }

    const primary = HEXAGRAMS.find((h) => h.id === reading.primaryHexagramId);
    if (!primary) {
      callbacks.onError('Unable to interpret this reading.');
      return;
    }

    const result = reading.resultHexagramId
      ? HEXAGRAMS.find((h) => h.id === reading.resultHexagramId) ?? null
      : null;

    const chunks = buildInterpretation(
      question,
      primary,
      result,
      reading.changingLines
    );

    // Simulate streaming with staggered delivery
    for (let i = 0; i < chunks.length; i++) {
      const words = chunks[i].split(' ');
      for (const word of words) {
        callbacks.onText(word + ' ');
        await new Promise((r) => setTimeout(r, 15 + Math.random() * 30));
      }
      if (i < chunks.length - 1) {
        await new Promise((r) => setTimeout(r, 80 + Math.random() * 120));
      }
    }

    callbacks.onDone();
  } catch (err) {
    callbacks.onError(
      err instanceof Error ? err.message : 'Interpretation failed'
    );
  }
}

export async function resetMockQuota(): Promise<void> {
  await AsyncStorage.removeItem(QUOTA_KEY);
}
