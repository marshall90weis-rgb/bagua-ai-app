// 八卦核心逻辑 - 起卦算法（三硬币法）
import type { YaoValue, HexagramReading, Hexagram } from '../types';
import { HEXAGRAMS, HEXAGRAM_BY_BINARY } from './hexagramData';

export { HEXAGRAMS, HEXAGRAM_BY_BINARY };

// 投一爻：三枚铜钱，正面=3，背面=2
function castOneLine(): YaoValue {
  let sum = 0;
  for (let i = 0; i < 3; i++) {
    sum += Math.random() < 0.5 ? 2 : 3;
  }
  return sum as YaoValue;
}

// 爻值→阴阳位：7(少阳)/9(老阳)=1(阳)，6(老阴)/8(少阴)=0(阴)
function yaoToBit(yao: YaoValue): '0' | '1' {
  return yao === 7 || yao === 9 ? '1' : '0';
}

// 变爻后的位：老阴6→变阳1，老阳9→变阴0，少阴少阳不变
function yaoChangedBit(yao: YaoValue, original: '0' | '1'): '0' | '1' {
  if (yao === 6) return '1';
  if (yao === 9) return '0';
  return original;
}

// 起卦主函数
export function castHexagram(): HexagramReading {
  const rawCastData: YaoValue[] = [];
  for (let i = 0; i < 6; i++) {
    rawCastData.push(castOneLine());
  }

  // 本卦二进制（index 0=初爻=最低位）
  const primaryBits = rawCastData.map(yaoToBit);
  const binaryCode = primaryBits.join(''); // 6位字符串

  // 变爻（1-6，1=初爻）
  const changingLines: number[] = [];
  rawCastData.forEach((yao, i) => {
    if (yao === 6 || yao === 9) {
      changingLines.push(i + 1);
    }
  });

  // 之卦二进制
  const resultBits = rawCastData.map((yao, i) => yaoChangedBit(yao, primaryBits[i]));
  const resultBinaryCode = resultBits.join('');

  // 查卦表
  const primaryHex = HEXAGRAM_BY_BINARY[binaryCode];
  const primaryHexagramId = primaryHex?.id ?? 1;

  let resultHexagramId: number | null = null;
  if (changingLines.length > 0) {
    const resultHex = HEXAGRAM_BY_BINARY[resultBinaryCode];
    resultHexagramId = resultHex?.id ?? null;
  }

  return {
    primaryHexagramId,
    resultHexagramId,
    changingLines,
    binaryCode,
    rawCastData,
  };
}

// 根据ID获取卦象
export function getHexagramById(id: number): Hexagram | undefined {
  return HEXAGRAMS.find((h) => h.id === id);
}
