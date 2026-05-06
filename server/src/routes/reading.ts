import { Router, type Request, type Response } from 'express';
import { checkAndConsumeQuota } from '../lib/quota';
import { streamReading } from '../lib/deepseek';
import { buildUserPrompt, SYSTEM_PROMPT, type HexagramData } from '../lib/prompt';

const router = Router();

interface ReadingBody {
  question?: unknown;
  deviceId?: unknown;
  paymentToken?: unknown;
  primaryHexagram?: unknown;
  changingLines?: unknown;
  resultHexagram?: unknown;
}

function isHexagramData(v: unknown): v is HexagramData {
  if (typeof v !== 'object' || v === null) return false;
  const h = v as Record<string, unknown>;
  return (
    typeof h.id === 'number' &&
    typeof h.name_zh === 'string' &&
    typeof h.name_en === 'string' &&
    typeof h.symbol === 'string' &&
    typeof h.gua_ci === 'string' &&
    typeof h.xiang_zhuan === 'string' &&
    Array.isArray(h.keywords)
  );
}

// SSE helper
function sseWrite(res: Response, data: object): void {
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

// POST /api/reading/generate
router.post('/generate', (req: Request<object, object, ReadingBody>, res: Response) => {
  const { question, deviceId, paymentToken, primaryHexagram, changingLines, resultHexagram } =
    req.body;

  // ── Validation ────────────────────────────────────────────────────
  if (typeof question !== 'string' || !question.trim()) {
    res.status(400).json({ error: 'question is required' });
    return;
  }
  if (!isHexagramData(primaryHexagram)) {
    res.status(400).json({ error: 'primaryHexagram is required and must be valid' });
    return;
  }
  const lines: number[] = Array.isArray(changingLines)
    ? (changingLines as unknown[]).filter((n): n is number => typeof n === 'number')
    : [];

  const resultHex =
    isHexagramData(resultHexagram) ? resultHexagram : null;

  // ── Quota check ───────────────────────────────────────────────────
  const isPremium = typeof paymentToken === 'string' && paymentToken.length > 8;
  const id = typeof deviceId === 'string' && deviceId.length > 0
    ? deviceId
    : (req.ip ?? 'unknown');

  if (!isPremium) {
    const status = checkAndConsumeQuota(id);
    if (status === 'exceeded') {
      res.status(402).json({ error: 'QUOTA_EXCEEDED' });
      return;
    }
  }

  // ── SSE setup ─────────────────────────────────────────────────────
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // ── Stream from DeepSeek ──────────────────────────────────────────
  const userPrompt = buildUserPrompt({
    question: question.trim(),
    primaryHexagram,
    changingLines: lines,
    resultHexagram: resultHex,
    isPremium,
  });

  streamReading(SYSTEM_PROMPT, userPrompt, {
    onChunk: (text) => sseWrite(res, { type: 'text', chunk: text }),
    onDone: () => {
      sseWrite(res, { type: 'done' });
      res.end();
    },
    onError: (err) => {
      console.error('[reading] DeepSeek error:', err.message);
      sseWrite(res, { type: 'error', message: 'The oracle is momentarily silent. Please try again.' });
      res.end();
    },
  });

  // Clean up if client disconnects mid-stream
  req.on('close', () => {
    if (!res.writableEnded) res.end();
  });
});

export default router;
