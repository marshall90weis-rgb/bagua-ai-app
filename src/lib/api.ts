// API 客户端 - 连接 Next.js 后端，支持 SSE 流式读卦、自动重试、离线缓存
import type { HexagramReading } from '../types';
import { findCachedReading, cacheReading } from './storage';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
const MAX_RETRIES = 3;
const RETRY_BASE_MS = 1000;

export interface StreamCallbacks {
  onHexagram: (reading: HexagramReading) => void;
  onText: (chunk: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
  onOfflineCache?: (interpretation: string, hexagramId: number) => void;
}

function isNetworkError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes('network') ||
    msg.includes('fetch') ||
    msg.includes('connection') ||
    msg.includes('timeout') ||
    msg.includes('offline') ||
    msg.includes('failed to fetch')
  );
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries: number
): Promise<Response> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout
      const response = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timeoutId);
      return response;
    } catch (err) {
      if (attempt === retries) throw err;
      if (!isNetworkError(err)) throw err; // Don't retry non-network errors
      await sleep(RETRY_BASE_MS * Math.pow(2, attempt));
    }
  }
  throw new Error('Request failed after retries');
}

/**
 * 发起算卦请求，使用 SSE 流式返回，支持自动重试和离线缓存降级
 */
export async function generateReading(
  question: string,
  paymentToken: string | null,
  callbacks: StreamCallbacks
): Promise<void> {
  try {
    const body: Record<string, string> = { question };
    if (paymentToken) body.paymentToken = paymentToken;

    let response: Response;
    try {
      response = await fetchWithRetry(
        `${API_BASE_URL}/api/reading/generate`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
        MAX_RETRIES
      );
    } catch (err) {
      // Network totally unavailable — try offline cache
      if (isNetworkError(err)) {
        const cached = await findCachedReading(question);
        if (cached && callbacks.onOfflineCache) {
          callbacks.onOfflineCache(cached.interpretation, cached.hexagramId);
          return;
        }
        callbacks.onError(
          'No internet connection. Connect to the network and try again.'
        );
        return;
      }
      throw err;
    }

    if (response.status === 402) {
      callbacks.onError('QUOTA_EXCEEDED');
      return;
    }

    if (response.status === 429) {
      callbacks.onError('Too many requests. Please wait a moment and try again.');
      return;
    }

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      callbacks.onError(text || `Server error (${response.status}). Please try again.`);
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      callbacks.onError('Unable to read response stream. Please try again.');
      return;
    }

    const decoder = new TextDecoder();
    let buffer = '';
    let fullInterpretation = '';
    let hexagramIdForCache: number | null = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const jsonStr = line.slice(6).trim();
        if (!jsonStr) continue;

        try {
          const event = JSON.parse(jsonStr);
          if (event.type === 'hexagram') {
            const reading = event.data as HexagramReading;
            hexagramIdForCache = reading.primaryHexagramId;
            callbacks.onHexagram(reading);
          } else if (event.type === 'text') {
            const chunk = event.chunk as string;
            fullInterpretation += chunk;
            callbacks.onText(chunk);
          } else if (event.type === 'done') {
            callbacks.onDone();
            // Persist to offline cache after successful reading
            if (hexagramIdForCache !== null && fullInterpretation) {
              cacheReading({
                question,
                interpretation: fullInterpretation,
                hexagramId: hexagramIdForCache,
                cachedAt: new Date().toISOString(),
              });
            }
          } else if (event.type === 'error') {
            callbacks.onError(event.message as string);
          }
        } catch {
          // Ignore non-JSON SSE lines
        }
      }
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error occurred.';
    callbacks.onError(
      isNetworkError(err)
        ? 'Network connection lost. Please check your connection and try again.'
        : message
    );
  }
}
