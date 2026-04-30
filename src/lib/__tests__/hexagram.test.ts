import { castHexagram, getHexagramById } from '../hexagram';
import { HEXAGRAMS } from '../hexagramData';
import type { YaoValue } from '../../types';

describe('castHexagram', () => {
  it('returns a valid HexagramReading with 6 lines', () => {
    const reading = castHexagram();

    expect(reading.rawCastData).toHaveLength(6);
    expect(reading.binaryCode).toHaveLength(6);
    expect(reading.binaryCode).toMatch(/^[01]{6}$/);
  });

  it('returns a primaryHexagramId between 1 and 64', () => {
    for (let i = 0; i < 100; i++) {
      const reading = castHexagram();
      expect(reading.primaryHexagramId).toBeGreaterThanOrEqual(1);
      expect(reading.primaryHexagramId).toBeLessThanOrEqual(64);
    }
  });

  it('returns valid yao values (6, 7, 8, 9)', () => {
    for (let i = 0; i < 100; i++) {
      const reading = castHexagram();
      for (const yao of reading.rawCastData) {
        expect([6, 7, 8, 9]).toContain(yao);
      }
    }
  });

  it('correctly identifies changing lines (yao 6 or 9)', () => {
    for (let i = 0; i < 100; i++) {
      const reading = castHexagram();
      for (const line of reading.changingLines) {
        expect(line).toBeGreaterThanOrEqual(1);
        expect(line).toBeLessThanOrEqual(6);
        const yao = reading.rawCastData[line - 1];
        expect([6, 9]).toContain(yao);
      }
    }
  });

  it('resultHexagramId is null when no changing lines', () => {
    // 用大量样本验证统计特性
    let foundNoChange = false;
    for (let i = 0; i < 500; i++) {
      const reading = castHexagram();
      if (reading.changingLines.length === 0) {
        foundNoChange = true;
        expect(reading.resultHexagramId).toBeNull();
        break;
      }
    }
    expect(foundNoChange).toBe(true); // 统计上一定会出现
  });

  it('resultHexagramId is not null when there are changing lines', () => {
    let foundChange = false;
    for (let i = 0; i < 500; i++) {
      const reading = castHexagram();
      if (reading.changingLines.length > 0) {
        foundChange = true;
        expect(reading.resultHexagramId).not.toBeNull();
        expect(reading.resultHexagramId).toBeGreaterThanOrEqual(1);
        expect(reading.resultHexagramId).toBeLessThanOrEqual(64);
        break;
      }
    }
    expect(foundChange).toBe(true);
  });

  it('produces different readings (randomness check)', () => {
    const readings = new Set<string>();
    for (let i = 0; i < 100; i++) {
      readings.add(castHexagram().binaryCode);
    }
    // 64 种可能，100 次至少应该有 10+ 种不同的
    expect(readings.size).toBeGreaterThan(10);
  });

  it('all rawCastData produce correct binary mapping', () => {
    // 手动验证映射
    const yaoMap: Record<YaoValue, '0' | '1'> = {
      6: '0',
      7: '1',
      8: '0',
      9: '1',
    };

    for (let i = 0; i < 100; i++) {
      const reading = castHexagram();
      const expectedBinary = reading.rawCastData
        .map((y) => yaoMap[y])
        .join('');
      expect(reading.binaryCode).toBe(expectedBinary);
    }
  });
});

describe('getHexagramById', () => {
  it('returns the correct hexagram for each id', () => {
    for (const hex of HEXAGRAMS) {
      const result = getHexagramById(hex.id);
      expect(result).toBeDefined();
      expect(result!.id).toBe(hex.id);
      expect(result!.name_en).toBe(hex.name_en);
    }
  });

  it('returns undefined for invalid ids', () => {
    expect(getHexagramById(0)).toBeUndefined();
    expect(getHexagramById(65)).toBeUndefined();
    expect(getHexagramById(999)).toBeUndefined();
    expect(getHexagramById(-1)).toBeUndefined();
  });

  it('64 hexagram IDs are unique', () => {
    const ids = HEXAGRAMS.map((h) => h.id);
    expect(new Set(ids).size).toBe(64);
  });

  it('64 binary codes are unique', () => {
    const codes = HEXAGRAMS.map((h) => h.binary_code);
    expect(new Set(codes).size).toBe(64);
  });
});
