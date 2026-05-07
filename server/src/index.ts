import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import readingRouter from './routes/reading';
import referralRouter from './routes/referral';

const app = express();
const PORT = parseInt(process.env.PORT ?? '3000', 10);

// ── CORS ──────────────────────────────────────────────────────────────────────
const rawOrigins = process.env.ALLOWED_ORIGINS ?? '';
const allowedOrigins = rawOrigins
  .split(',')
  .map((s: string) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Device-Id'],
  })
);

// ── Body parsing ───────────────────────────────────────────────────────────────
app.use(express.json({ limit: '32kb' }));

// ── Health check ───────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString() });
});

// ── Routes ─────────────────────────────────────────────────────────────────────
app.use('/api/reading', readingRouter);
app.use('/api/referral', referralRouter);

// ── 404 ────────────────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// ── Global error handler ───────────────────────────────────────────────────────
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[server] unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`✦ Bagua AI server running on port ${PORT}`);
  console.log(`  DeepSeek key: ${process.env.DEEPSEEK_API_KEY ? '✓ set' : '✗ MISSING'}`);
});
