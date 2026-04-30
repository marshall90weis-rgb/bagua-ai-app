import type { HexagramReading, ReferralStats } from '../types';
import { generateMockReading, type MockStreamCallbacks } from './mockApi';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
const isMockMode = API_BASE_URL === 'http://localhost:3000';

export interface StreamCallbacks {
  onHexagram: (reading: HexagramReading) => void;
  onText: (chunk: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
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
  mockReading?: HexagramReading,
): Promise<void> {
  if (isMockMode && mockReading) {
    await generateMockReading(mockReading, question, {
      onText: callbacks.onText,
      onDone: callbacks.onDone,
      onError: callbacks.onError,
    });
    return;
  }

  try {
    const body: Record<string, string> = { question };
    if (paymentToken) {
      body.paymentToken = paymentToken;
    }

    const response = await fetch(`${API_BASE_URL}/api/reading/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (response.status === 402) {
      callbacks.onError('QUOTA_EXCEEDED');
      return;
    }

    if (!response.ok) {
      const text = await response.text();
      callbacks.onError(text || '请求失败，请稍后重试');
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      callbacks.onError('无法读取响应流');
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
          const event = JSON.parse(jsonStr);
          if (event.type === 'hexagram') {
            callbacks.onHexagram(event.data as HexagramReading);
          } else if (event.type === 'text') {
            callbacks.onText(event.chunk as string);
          } else if (event.type === 'done') {
            callbacks.onDone();
          } else if (event.type === 'error') {
            callbacks.onError(event.message as string);
          }
        } catch {
          // 忽略非 JSON 行
        }
      }
    }
  } catch (err) {
    if (mockReading) {
      await generateMockReading(mockReading, question, {
        onText: callbacks.onText,
        onDone: callbacks.onDone,
        onError: callbacks.onError,
      });
      return;
    }
    callbacks.onError(err instanceof Error ? err.message : '网络错误，请检查连接');
  }
}

export async function generateInviteLink(): Promise<GenerateInviteLinkResponse | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/referral/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (response.ok) {
      return await response.json();
    }
  } catch {
    // 降级：返回 null，由客户端本地生成
  }
  return null;
}

export async function claimInviteRewardOnServer(
  code: string
): Promise<ClaimInviteResponse | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/referral/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    if (response.ok) {
      return await response.json();
    }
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
    if (response.ok) {
      return await response.json();
    }
  } catch {
    return null;
  }
  return null;
}
