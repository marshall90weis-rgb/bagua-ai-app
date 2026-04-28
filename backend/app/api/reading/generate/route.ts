import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';
import { SYSTEM_PROMPT, buildUserMessage, type ReadingInput } from '../../../../lib/prompt';
import { checkRateLimit, isTokenValid } from '../../../../lib/rateLimit';

export const runtime = 'nodejs';
// No hard timeout on Vercel Pro; on free tier SSE streams are limited to 10s.
// For local dev this is unconstrained.

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── SSE helpers ──────────────────────────────────────────────────────────────

function sse(data: object): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

function sseError(message: string): string {
  return sse({ type: 'error', message });
}

// ─── OPTIONS (CORS preflight) ─────────────────────────────────────────────────

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

// ─── POST /api/reading/generate ───────────────────────────────────────────────

export async function POST(req: NextRequest) {
  // 1. Parse body
  let body: {
    question?: string;
    reading?: {
      primaryHexagramId?: number;
      resultHexagramId?: number | null;
      changingLines?: number[];
    };
    paymentToken?: string;
  };

  try {
    body = await req.json();
  } catch {
    return new Response(sseError('Invalid JSON body'), { status: 400 });
  }

  const { question, reading, paymentToken } = body;

  if (!question || typeof question !== 'string' || question.trim().length === 0) {
    return new Response(sseError('question is required'), { status: 400 });
  }

  if (
    !reading ||
    typeof reading.primaryHexagramId !== 'number' ||
    !Array.isArray(reading.changingLines)
  ) {
    return new Response(sseError('reading is required (primaryHexagramId, changingLines)'), { status: 400 });
  }

  const readingInput: ReadingInput = {
    question: question.trim(),
    primaryHexagramId: reading.primaryHexagramId,
    resultHexagramId: reading.resultHexagramId ?? null,
    changingLines: reading.changingLines,
  };

  // 2. Rate limiting (skip for paid tokens)
  if (!isTokenValid(paymentToken)) {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
      req.headers.get('x-real-ip') ??
      '0.0.0.0';

    const { allowed } = checkRateLimit(ip);
    if (!allowed) {
      return new Response(sseError('QUOTA_EXCEEDED'), { status: 402 });
    }
  }

  // 3. Build prompt
  let userMessage: string;
  try {
    userMessage = buildUserMessage(readingInput);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to build prompt';
    return new Response(sseError(msg), { status: 400 });
  }

  // 4. Stream from Claude
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const push = (chunk: string) => controller.enqueue(encoder.encode(chunk));

      try {
        const claudeStream = await client.messages.stream({
          model: 'claude-opus-4-7',
          max_tokens: 1024,
          system: [
            {
              type: 'text',
              text: SYSTEM_PROMPT,
              // Cache the system prompt — it's large and stable.
              // Cache hits reduce cost ~90% and latency ~85%.
              cache_control: { type: 'ephemeral' },
            },
          ],
          messages: [{ role: 'user', content: userMessage }],
        });

        for await (const event of claudeStream) {
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            push(sse({ type: 'text', chunk: event.delta.text }));
          }
        }

        push(sse({ type: 'done' }));
      } catch (err) {
        const message =
          err instanceof Anthropic.APIError
            ? `Claude API error ${err.status}: ${err.message}`
            : err instanceof Error
              ? err.message
              : 'Unknown streaming error';
        push(sseError(message));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
