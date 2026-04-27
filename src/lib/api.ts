// API 客户端 - 连接 Next.js 后端，支持 SSE 流式读卦
import type { HexagramReading } from '../types';

// 生产环境换成真实 URL，本地开发用电脑 IP（Expo 模拟器无法访问 localhost）
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export interface StreamCallbacks {
  onHexagram: (reading: HexagramReading) => void;
  onText: (chunk: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

/**
 * 发起算卦请求，使用 SSE 流式返回
 * @param question 用户问题
 * @param paymentToken RevenueCat 购买令牌（付费后提供）
 */
export async function generateReading(
  question: string,
  paymentToken: string | null,
  callbacks: StreamCallbacks
): Promise<void> {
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

    // 读取 SSE 流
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
    callbacks.onError(err instanceof Error ? err.message : '网络错误，请检查连接');
  }
}
