// Referral API — real backend stubs that can be wired to a DB later.
// For now: in-memory store sufficient for early launch (<10k users).
import { Router, type Request, type Response } from 'express';

const router = Router();

interface ReferralRecord {
  code: string;
  totalInvites: number;
  claimedInvites: number;
  freeReadingsEarned: number;
  createdAt: string;
}

// code → record
const referrals = new Map<string, ReferralRecord>();
// invitee deviceId → inviter code (prevent double-claim)
const claimed = new Set<string>();

function makeRecord(code: string): ReferralRecord {
  return { code, totalInvites: 0, claimedInvites: 0, freeReadingsEarned: 0, createdAt: new Date().toISOString() };
}

// POST /api/referral/generate  — called by ShareCard/InviteDashboard
router.post('/generate', (req: Request, res: Response) => {
  const code: string = typeof req.body.code === 'string' && req.body.code.length > 0
    ? req.body.code
    : Math.random().toString(36).slice(2, 10).toUpperCase();

  if (!referrals.has(code)) referrals.set(code, makeRecord(code));
  const link = `https://baguaoracle.app/invite?code=${encodeURIComponent(code)}`;
  res.json({ code, link });
});

// POST /api/referral/claim  — called by new user on first reading
router.post('/claim', (req: Request, res: Response) => {
  const { code, deviceId } = req.body as { code?: unknown; deviceId?: unknown };

  if (typeof code !== 'string' || !code) {
    res.status(400).json({ error: 'code required' });
    return;
  }

  const claimKey = `${code}:${typeof deviceId === 'string' ? deviceId : req.ip}`;
  if (claimed.has(claimKey)) {
    res.json({ success: false, reason: 'already_claimed' });
    return;
  }

  const record = referrals.get(code);
  if (!record) {
    // Unknown code — still reward the new user (prevents friction)
    claimed.add(claimKey);
    res.json({ success: true, reward: { type: 'free_reading', amount: 1 } });
    return;
  }

  claimed.add(claimKey);
  record.totalInvites += 1;
  record.claimedInvites += 1;
  record.freeReadingsEarned += 1;

  res.json({ success: true, reward: { type: 'free_reading', amount: 1 } });
});

// GET /api/referral/stats?code=XXX
router.get('/stats', (req: Request, res: Response) => {
  const code = typeof req.query.code === 'string' ? req.query.code : null;
  if (!code) {
    res.status(400).json({ error: 'code required' });
    return;
  }

  const record = referrals.get(code) ?? makeRecord(code);
  res.json({
    totalInvites: record.totalInvites,
    claimedInvites: record.claimedInvites,
    pendingInvites: record.totalInvites - record.claimedInvites,
    freeReadingsEarned: record.freeReadingsEarned,
  });
});

export default router;
