// In-memory daily quota per deviceId.
// Survives process restarts? No — that's intentional for MVP.
// Upgrade path: swap Map for Redis with a one-line change.

const DAILY_FREE_QUOTA = parseInt(process.env.DAILY_FREE_QUOTA ?? '1', 10);

interface QuotaEntry {
  date: string; // YYYY-MM-DD
  count: number;
}

const store = new Map<string, QuotaEntry>();
let lastCleanup = Date.now();

function today(): string {
  return new Date().toISOString().split('T')[0];
}

// Evict stale entries periodically to prevent unbounded growth.
function maybeCleanup(): void {
  const now = Date.now();
  if (now - lastCleanup < 3_600_000) return; // every hour
  const t = today();
  for (const [key, entry] of store.entries()) {
    if (entry.date !== t) store.delete(key);
  }
  lastCleanup = now;
}

export function checkAndConsumeQuota(deviceId: string): 'allowed' | 'exceeded' {
  maybeCleanup();
  const t = today();
  const entry = store.get(deviceId);

  if (!entry || entry.date !== t) {
    store.set(deviceId, { date: t, count: 1 });
    return 'allowed';
  }

  if (entry.count >= DAILY_FREE_QUOTA) return 'exceeded';

  entry.count += 1;
  return 'allowed';
}

export function getRemainingQuota(deviceId: string): number {
  const t = today();
  const entry = store.get(deviceId);
  if (!entry || entry.date !== t) return DAILY_FREE_QUOTA;
  return Math.max(0, DAILY_FREE_QUOTA - entry.count);
}
