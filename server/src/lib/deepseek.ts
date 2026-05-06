// DeepSeek streaming client.
// DeepSeek's API is 100% OpenAI-compatible — we just swap the baseURL.
import OpenAI from 'openai';

let _client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!_client) {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) throw new Error('DEEPSEEK_API_KEY is not set');
    _client = new OpenAI({
      apiKey,
      baseURL: 'https://api.deepseek.com',
    });
  }
  return _client;
}

export interface StreamHandlers {
  onChunk: (text: string) => void;
  onDone: () => void;
  onError: (err: Error) => void;
}

export async function streamReading(
  systemPrompt: string,
  userPrompt: string,
  handlers: StreamHandlers
): Promise<void> {
  const client = getClient();

  try {
    const stream = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      stream: true,
      temperature: 0.85,
      max_tokens: 1024,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) handlers.onChunk(delta);
    }

    handlers.onDone();
  } catch (err) {
    handlers.onError(err instanceof Error ? err : new Error(String(err)));
  }
}
