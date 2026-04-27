import type { HexagramReading } from '../types';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export interface StreamCallbacks {
  onHexagram: (reading: HexagramReading) => void;
  onText: (chunk: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

export async function generateReading(
  question: string,
  paymentToken: string | null,
  callbacks: StreamCallbacks
): Promise<void> {
  try {
    const body: Record<string, string> = {
      question,
      locale: 'en',
      // Instructs the backend AI to respond in English with a Western-accessible,
      // psychologically-grounded tone — bridging Eastern wisdom to modern life.
      style: 'western_bridge',
    };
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
      callbacks.onError(text || 'The oracle could not be reached. Please try again.');
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      callbacks.onError("Unable to read the oracle's response.");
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
          // skip non-JSON lines
        }
      }
    }
  } catch (err) {
    callbacks.onError(
      err instanceof Error ? err.message : 'Network error. Please check your connection.'
    );
  }
}
