// In-memory rate limiter: 1 free reading per IP per calendar day.
// Resets automatically at midnight (UTC) because the key includes the date.
// Not suitable for multi-instance deployments — use Redis for that.

interface Entry {
  count: number;
  key: string;
}

const store = new Map<string, Entry>();

function todayKey(ip: string): string {
  const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  return `${ip}::${date}`;
}

// Prune entries from previous days to prevent unbounded memory growth.
// Called lazily on each check — cheap because the store is small in practice.
function prune(): void {
  const today = new Date().toISOString().split('T')[0];
  for (const [, entry] of store) {
    if (!entry.key.endsWith(today)) {
      store.delete(entry.key);
    }
  }
}

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  prune();
  const key = todayKey(ip);
  const entry = store.get(key) ?? { count: 0, key };
  const FREE_LIMIT = 1;

  if (entry.count >= FREE_LIMIT) {
    return { allowed: false, remaining: 0 };
  }

  entry.count += 1;
  store.set(key, entry);
  return { allowed: true, remaining: FREE_LIMIT - entry.count };
}

// Bypass rate limit for requests that carry a valid paid token.
// The actual token validation happens in the route handler via RevenueCat.
export function isTokenValid(token: string | undefined): boolean {
  // Non-empty string is treated as paid. The route handler is responsible
  // for validating the token with RevenueCat before calling this path.
  return typeof token === 'string' && token.length > 0;
}
