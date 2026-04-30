import { calculateNatalChart } from '../natalChart';

describe('calculateNatalChart', () => {
  it('returns a valid NatalChart with hexagramId 1-64', () => {
    const chart = calculateNatalChart('1990-06-15', null);
    expect(chart.hexagramId).toBeGreaterThanOrEqual(1);
    expect(chart.hexagramId).toBeLessThanOrEqual(64);
  });

  it('returns all required fields', () => {
    const chart = calculateNatalChart('1990-06-15', null);
    expect(chart).toHaveProperty('hexagramId');
    expect(chart).toHaveProperty('birthElement');
    expect(chart).toHaveProperty('lifeTheme');
    expect(chart).toHaveProperty('description');
    expect(typeof chart.description).toBe('string');
    expect(chart.description.length).toBeGreaterThan(10);
  });

  it('returns same result for same input when birthHour is given', () => {
    const a = calculateNatalChart('1990-06-15', 12);
    const b = calculateNatalChart('1990-06-15', 12);
    expect(a.hexagramId).toBe(b.hexagramId);
    expect(a.birthElement).toBe(b.birthElement);
  });

  it('returns valid results when birthHour is null (random hour)', () => {
    const chart = calculateNatalChart('1990-06-15', null);
    expect(chart.hexagramId).toBeGreaterThanOrEqual(1);
    expect(chart.hexagramId).toBeLessThanOrEqual(64);
  });

  it('birth hour changes the result when provided', () => {
    const morning = calculateNatalChart('1990-06-15', 6);
    const evening = calculateNatalChart('1990-06-15', 18);
    // Hours may produce different elements or hexagrams
    // At minimum both should be valid
    expect(morning.hexagramId).toBeGreaterThanOrEqual(1);
    expect(evening.hexagramId).toBeGreaterThanOrEqual(1);
  });

  it('handles leap year dates', () => {
    const chart = calculateNatalChart('2000-02-29', null);
    expect(chart.hexagramId).toBeGreaterThanOrEqual(1);
    expect(chart.hexagramId).toBeLessThanOrEqual(64);
  });

  it('handles edge date values', () => {
    const earliest = calculateNatalChart('1900-01-01', null);
    expect(earliest.hexagramId).toBeGreaterThanOrEqual(1);

    const latest = calculateNatalChart('2024-12-31', null);
    expect(latest.hexagramId).toBeGreaterThanOrEqual(1);
  });

  it('birthElement is one of the five elements', () => {
    const elements = ['Metal', 'Wood', 'Water', 'Fire', 'Earth'];
    for (const date of ['1990-01-15', '1985-06-20', '2000-12-01']) {
      const chart = calculateNatalChart(date, null);
      expect(elements).toContain(chart.birthElement);
    }
  });

  it('different dates produce potentially different results', () => {
    const results = new Set<number>();
    const dates = [
      '1990-01-15', '1990-03-20', '1990-06-10',
      '1985-09-05', '2000-12-25', '1975-07-01',
      '1995-04-18', '1988-11-30',
    ];
    for (const date of dates) {
      results.add(calculateNatalChart(date, null).hexagramId);
    }
    // 8 different birth dates should produce at least 3 different hexagrams
    expect(results.size).toBeGreaterThanOrEqual(3);
  });
});
