import { HEXAGRAMS } from './hexagramData';
import type { DailyOracle } from '../types';

const GUIDANCE_BY_KEYWORD: Record<string, string> = {
  strength: 'Channel inner strength today — act from your core, not from fear.',
  receptivity: 'Open yourself to receive. The best action today may be patient attention.',
  new_beginning: 'Something is trying to begin through you. Stay alert to early signs.',
  difficulty: 'Difficulty is the teacher today. Lean in with steadiness.',
  inexperience: 'Embrace beginner\'s mind. Ask questions others consider obvious.',
  waiting: 'Patience is the practice. Trust the timing of what is ripening.',
  conflict: 'Notice where you are at war with reality — and choose peace.',
  unity: 'Connection is the theme. Reach across division with sincerity.',
  restraint: 'Hold back energy to concentrate it. Less force, more precision.',
  advance: 'Move forward — the conditions favor bold, aligned action.',
  peace: 'Rest in what is harmonious today. Preserve it rather than improve it.',
  stagnation: 'Clear out what no longer belongs. Stagnation wants to break open.',
  fellowship: 'Find your people. Share what you\'ve been carrying alone.',
  great_power: 'Your capacity is larger than you\'re allowing. Trust the magnitude.',
  humility: 'Bow to what is greater. Humility turns obstacles into doors.',
  enthusiasm: 'Follow what lights you up — enthusiasm is wisdom expressed.',
  following: 'Align with the current of the moment rather than forcing your direction.',
  renewal: 'Something needs repair. Address it now before it compounds.',
  approach: 'Move toward what calls you with deliberate, unhurried steps.',
  observation: 'Watch before you act. The whole picture is not yet visible.',
  transformation: 'You are mid-transformation. Trust the process unfolding.',
  grace: 'How you show up matters as much as what you do. Bring beauty to the ordinary.',
  splitting: 'Some things must fall away for the new to take root. Release with care.',
  return: 'Something essential is cycling back. Welcome the familiar with fresh eyes.',
  innocence: 'Act from genuine impulse, not calculation. Purity of motive matters now.',
  accumulation: 'Gather, study, prepare. Power is being stored for the right moment.',
  nourishment: 'Feed what matters — your body, your relationships, your craft.',
  excessive: 'The beam is bending. Balance what has grown too heavy on one side.',
  danger: 'Navigate carefully. Skill in the dark is different from avoiding it.',
  clinging: 'Seek clarity and light. What needs to be illuminated in your situation?',
  influence: 'Your impact is greater than you know. Act with that awareness.',
  duration: 'Commit to what endures. Fidelity over convenience today.',
  retreat: 'Strategic withdrawal is wisdom. Know when to pull back and preserve.',
  momentum: 'You are gathering speed. Align your direction before it accelerates.',
  progress: 'Forward movement is possible now. Step into the light with confidence.',
  injury: 'Protect what is tender. Some wounds need time before they can be spoken.',
  family: 'The foundation is the family — however you define it. Tend yours.',
  opposition: 'Apparent opposites contain a hidden unity. Look for it today.',
  obstruction: 'The obstacle is not in your way — it is the way. Face it directly.',
  deliverance: 'Release is possible now. Let go of what has been gripping you.',
  decrease: 'Give something up willingly. Simplicity creates space for what matters.',
  increase: 'Growth is available. What do you want to cultivate in this fertile window?',
  resolution: 'The tension is breaking. Name what needs to be resolved.',
  meeting: 'An encounter today may carry more weight than it appears. Stay present.',
  gathering: 'Bring together what has been scattered — people, ideas, intentions.',
  ascending: 'Climb steadily. Small consistent efforts are building into something real.',
  exhaustion: 'Your resources need replenishment. This is not failure — it\'s signal.',
  the_well: 'Return to the source. What in your life feeds others and never runs dry?',
  revolution: 'Change is not optional — only your relationship to it is. Embrace it.',
  the_cauldron: 'Transformation through fire. What is being forged in you right now?',
  thunder: 'A shock awakens. Let it stir you without knocking you over.',
  the_mountain: 'Hold still. Sometimes the most powerful action is complete stillness.',
  gradual: 'Trust the slow migration. Real change moves like a bird toward its tree.',
  marriage: 'Union and commitment. What are you ready to fully devote yourself to?',
  abundance: 'You are in a time of fullness. Share generously — abundance feeds abundance.',
  wandering: 'Travel light. Attach to the journey, not to a fixed destination.',
  gentle: 'Subtle, persistent pressure accomplishes what force cannot. Stay at it.',
  joy: 'Authentic joy is available. What calls forth your genuine delight today?',
  dissolution: 'Let rigid boundaries soften. Flow dissolves what resistance cannot.',
  limitation: 'Work within the constraint creatively. Limits define the art.',
  sincerity: 'Truth-telling is the practice. Align your words, actions, and inner knowing.',
  small_excess: 'Small steps only today. Modest action outperforms grand ambition.',
  already_complete: 'You are further along than you think. Honor what has already been done.',
  not_yet_complete: 'The crossing is almost finished — but not yet. Maintain care to the end.',
};

function dateHash(dateStr: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    h ^= dateStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const THEMES = [
  'Clarity', 'Transformation', 'Patience', 'Courage', 'Receptivity',
  'Reflection', 'Action', 'Connection', 'Renewal', 'Discernment',
  'Surrender', 'Leadership', 'Humility', 'Resilience', 'Joy',
  'Stillness', 'Flow', 'Wisdom', 'Integrity', 'Abundance',
];

export function generateDailyOracle(dateStr: string): DailyOracle {
  const h = dateHash(dateStr);
  const hexagramIdx = h % 64;
  const themeIdx = (h >> 6) % THEMES.length;

  const hexagram = HEXAGRAMS[hexagramIdx] ?? HEXAGRAMS[0];
  const theme = THEMES[themeIdx];

  // Try to match a keyword for personalized guidance
  let guidance = '';
  for (const kw of hexagram.keywords ?? []) {
    const key = kw.toLowerCase().replace(/\s+/g, '_');
    if (GUIDANCE_BY_KEYWORD[key]) {
      guidance = GUIDANCE_BY_KEYWORD[key];
      break;
    }
  }
  if (!guidance) {
    guidance = `The oracle of ${hexagram.name_en} guides today. Reflect on what its symbol reveals about your present moment.`;
  }

  return {
    date: dateStr,
    hexagramId: hexagram.id,
    theme,
    guidance,
  };
}

export function getTodayDateStr(): string {
  return new Date().toISOString().split('T')[0];
}
