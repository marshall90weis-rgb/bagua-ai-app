import type { Hexagram, HexagramReading, ReferralStats } from '../types';
import { generateMockReading, type MockStreamCallbacks } from './mockApi';
import { getOrCreateDeviceId } from './storage';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
const isMockMode = API_BASE_URL === 'http://localhost:3000';

export interface StreamCallbacks {
  onHexagram: (reading: HexagramReading) => void;
  onText: (chunk: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

export interface ReadingOptions {
  primaryHexagram?: Hexagram | null;
  resultHexagram?: Hexagram | null;
  changingLines?: number[];
  // Kept for mock-mode fallback
  mockReading?: HexagramReading;
}

export interface GenerateInviteLinkResponse {
  code: string;
  link: string;
}

export interface ClaimInviteResponse {
  success: boolean;
  reward?: { type: 'free_reading'; amount: number };
}

export interface ReferralStatsResponse extends ReferralStats {}

export async function generateReading(
  question: string,
  paymentToken: string | null,
  callbacks: StreamCallbacks,
  options?: ReadingOptions,
): Promise<void> {
  // ── Mock mode ─────────────────────────────────────────────────────
  if (isMockMode && options?.mockReading) {
    await generateMockReading(options.mockReading, question, {
      onText: callbacks.onText,
      onDone: callbacks.onDone,
      onError: callbacks.onError,
    } as MockStreamCallbacks);
    return;
  }

  // ── Real backend ──────────────────────────────────────────────────
  try {
    const deviceId = await getOrCreateDeviceId();

    const body: Record<string, unknown> = {
      question,
      deviceId,
      primaryHexagram: options?.primaryHexagram ?? null,
      changingLines: options?.changingLines ?? [],
      resultHexagram: options?.resultHexagram ?? null,
    };
    if (paymentToken) body.paymentToken = paymentToken;

    const response = await fetch(`${API_BASE_URL}/api/reading/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': deviceId,
      },
      body: JSON.stringify(body),
    });

    if (response.status === 402) {
      callbacks.onError('QUOTA_EXCEEDED');
      return;
    }

    if (!response.ok) {
      const text = await response.text();
      callbacks.onError(text || 'Request failed. Please try again.');
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      callbacks.onError('Unable to read response stream.');
      return;
    }

    const decoder = new TextDecoder();
    let buffer = '';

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
          const event = JSON.parse(jsonStr) as Record<string, unknown>;
          if (event.type === 'text') {
            callbacks.onText(event.chunk as string);
          } else if (event.type === 'done') {
            callbacks.onDone();
          } else if (event.type === 'error') {
            callbacks.onError(event.message as string);
          }
        } catch {
          // skip malformed SSE lines
        }
      }
    }
  } catch (err) {
    // Network failure — fall back to mock if available
    if (options?.mockReading) {
      await generateMockReading(options.mockReading, question, {
        onText: callbacks.onText,
        onDone: callbacks.onDone,
        onError: callbacks.onError,
      } as MockStreamCallbacks);
      return;
    }
    callbacks.onError(
      err instanceof Error ? err.message : 'Network error. Please check your connection.'
    );
  }
}

export async function generateInviteLink(): Promise<GenerateInviteLinkResponse | null> {
  try {
    const deviceId = await getOrCreateDeviceId();
    const response = await fetch(`${API_BASE_URL}/api/referral/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Device-Id': deviceId },
    });
    if (response.ok) return (await response.json()) as GenerateInviteLinkResponse;
  } catch {
    // degraded — local code generation
  }
  return null;
}

export async function claimInviteRewardOnServer(
  code: string
): Promise<ClaimInviteResponse | null> {
  try {
    const deviceId = await getOrCreateDeviceId();
    const response = await fetch(`${API_BASE_URL}/api/referral/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Device-Id': deviceId },
      body: JSON.stringify({ code, deviceId }),
    });
    if (response.ok) return (await response.json()) as ClaimInviteResponse;
  } catch {
    return null;
  }
  return null;
}

export async function fetchReferralStats(
  code: string
): Promise<ReferralStatsResponse | null> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/referral/stats?code=${encodeURIComponent(code)}`
    );
    if (response.ok) return (await response.json()) as ReferralStatsResponse;
  } catch {
    return null;
  }
  return null;
}
