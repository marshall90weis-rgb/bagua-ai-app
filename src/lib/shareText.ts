import type { Hexagram } from '../types';

export interface ShareTexts {
  buttonLabel: string;
  shareMessage: string;
  cardTagline: string;
}

// Hexagram-specific viral messages. xiang_zhuan is already perfect wisdom —
// we wrap it in a human hook that prompts forwarding.
const SHARE_OVERRIDES: Partial<Record<number, string>> = {
  1:  '天行健，君子以自强不息 —— 易经说，此刻就是你振翅的时机。',
  2:  '地势坤，君子以厚德载物 —— 你的力量来自承载，而非对抗。',
  11: '天地交，泰 —— 易经说，繁荣来自沟通与流通，而非封闭。',
  12: '天地不交，否 —— 易经提醒我：停滞期是沉淀，不是终点。',
  14: '火在天上，大有 —— 易经说，此刻丰盛，懂得给予才能持续。',
  24: '雷在地中，复 —— 易经说，回归本心，一切从头开始。',
  29: '水洊至，习坎 —— 易经说，危险中持守内心，才能穿越险境。',
  30: '明两作，离 —— 易经说，用你的光明照亮四方。',
  36: '明入地中，明夷 —— 易经说，黑暗中保持智慧，光明终将归来。',
  40: '雷雨作，解 —— 易经说，释放已经过去的，才能迎接新的开始。',
  42: '风雷，益 —— 易经说，见善则迁，有过则改。成长就在当下。',
  49: '泽中有火，革 —— 易经说，真正的改变需要时机与决心。',
  63: '水在火上，既济 —— 易经说，成功之后，保持警觉才能守住成果。',
  64: '火在水上，未济 —— 易经说，旅程未完，但潜力已在你手中。',
};

export function getShareTexts(hexagram: Hexagram): ShareTexts {
  const override = SHARE_OVERRIDES[hexagram.id];
  const cardTagline = hexagram.xiang_zhuan;

  const shareMessage = override
    ?? `「${hexagram.xiang_zhuan}」\n\n—— 易经·${hexagram.name_zh}卦给我的启示。\n\n你有什么问题想问易经吗？`;

  const isPositive = hexagram.keywords.some((k) =>
    ['peace', 'abundance', 'progress', 'breakthrough', 'increase', 'strength', 'fellowship', 'joy'].includes(k)
  );

  const buttonLabel = isPositive ? 'Share This Reading' : 'Share Your Journey';

  return { buttonLabel, shareMessage, cardTagline };
}
