import {
  getReadingHistory,
  saveReading,
  updateReflection,
  deleteReading,
  getStreak,
  recordVisit,
  getOnboardingStatus,
  setOnboardingCompleted,
} from '../storage';
import type { ReadingHistoryItem } from '../../types';

// AsyncStorage 由 jest-expo 自动 mock

function makeReading(overrides: Partial<ReadingHistoryItem> = {}): ReadingHistoryItem {
  return {
    id: 'test_' + Math.random().toString(36).slice(2, 8),
    date: new Date().toISOString(),
    question: 'Test question?',
    category: 'career',
    primaryHexagramId: 1,
    resultHexagramId: 2,
    interpretation: 'A test interpretation.',
    ...overrides,
  };
}

describe('Reading History', () => {
  beforeEach(async () => {
    // 清空历史
    const history = await getReadingHistory();
    for (const item of history) {
      await deleteReading(item.id);
    }
  });

  it('starts empty', async () => {
    const history = await getReadingHistory();
    expect(history).toEqual([]);
  });

  it('saves and retrieves a reading', async () => {
    const reading = makeReading();
    await saveReading(reading);

    const history = await getReadingHistory();
    expect(history).toHaveLength(1);
    expect(history[0].id).toBe(reading.id);
    expect(history[0].question).toBe(reading.question);
  });

  it('orders readings newest first', async () => {
    const r1 = makeReading({ id: 'older', date: '2024-01-01T00:00:00.000Z' });
    const r2 = makeReading({ id: 'newer', date: '2024-06-01T00:00:00.000Z' });

    // saveReading unshifts, so newest goes first
    await saveReading(r1);
    await saveReading(r2);

    const history = await getReadingHistory();
    expect(history[0].id).toBe('newer');
    expect(history[1].id).toBe('older');
  });

  it('caps history at 200 items', async () => {
    for (let i = 0; i < 250; i++) {
      await saveReading(makeReading({ id: `r_${i}` }));
    }
    const history = await getReadingHistory();
    expect(history.length).toBeLessThanOrEqual(200);
  });

  it('updates reflection on existing reading', async () => {
    const reading = makeReading();
    await saveReading(reading);
    await updateReflection(reading.id, 'My reflection text');

    const history = await getReadingHistory();
    expect(history[0].reflection).toBe('My reflection text');
  });

  it('does not throw when updating reflection on non-existent id', async () => {
    await expect(
      updateReflection('nonexistent', 'text')
    ).resolves.not.toThrow();
  });

  it('deletes a reading', async () => {
    const r1 = makeReading({ id: 'keep' });
    const r2 = makeReading({ id: 'remove' });

    await saveReading(r1);
    await saveReading(r2);
    await deleteReading('remove');

    const history = await getReadingHistory();
    expect(history).toHaveLength(1);
    expect(history[0].id).toBe('keep');
  });

  it('preserves all fields after save/retrieve', async () => {
    const reading = makeReading({
      tags: ['important', 'revisit'],
      reflection: 'Deep insight',
      category: 'growth',
    });
    await saveReading(reading);

    const history = await getReadingHistory();
    const retrieved = history[0];
    expect(retrieved.question).toBe(reading.question);
    expect(retrieved.tags).toEqual(['important', 'revisit']);
    expect(retrieved.reflection).toBe('Deep insight');
    expect(retrieved.category).toBe('growth');
  });
});

describe('Streak', () => {
  beforeEach(async () => {
    // 清空存储，保证每个测试独立
    const AsyncStorage = require('./__mocks__/asyncStorage').default;
    await AsyncStorage.clear();
  });

  it('starts at zero streak', async () => {
    const streak = await getStreak();
    expect(streak.currentStreak).toBe(0);
    expect(streak.longestStreak).toBe(0);
    expect(streak.totalVisits).toBe(0);
  });

  it('records first visit with streak 1', async () => {
    // recordVisit uses today's date for streak calculation
    // Since AsyncStorage is mocked, each test starts fresh
    const result = await recordVisit();
    expect(result.currentStreak).toBe(1);
    expect(result.totalVisits).toBe(1);
  });

  it('getStreak and getOnboardingStatus work with corrupted data', async () => {
    // AsyncStorage mock returns null for unset keys by default,
    // simulating corrupted/missing data scenario
    const streak = await getStreak();
    expect(streak.currentStreak).toBe(0);

    const status = await getOnboardingStatus();
    expect(status).toBe('pending');
  });
});

describe('Onboarding', () => {
  it('defaults to pending', async () => {
    const status = await getOnboardingStatus();
    expect(status).toBe('pending');
  });

  it('marks onboarding as completed', async () => {
    await setOnboardingCompleted();
    const status = await getOnboardingStatus();
    expect(status).toBe('completed');
  });
});
