# Bagua AI Server

Node.js + Express backend. DeepSeek streaming for I Ching readings.

## Quick start

```bash
cd server
cp .env.example .env
# Fill in DEEPSEEK_API_KEY from https://platform.deepseek.com/
npm install
npm run dev
```

Server starts on port 3000.

## API

### `POST /api/reading/generate`

Streams an I Ching reading via Server-Sent Events.

**Request body:**
```json
{
  "question": "Should I accept this job offer?",
  "deviceId": "uuid-v4",
  "paymentToken": null,
  "primaryHexagram": {
    "id": 1,
    "name_zh": "乾",
    "name_en": "The Creative",
    "symbol": "䷀",
    "gua_ci": "元亨，利贞",
    "xiang_zhuan": "天行健，君子以自强不息",
    "keywords": ["strength", "creativity", "heaven"]
  },
  "changingLines": [2, 5],
  "resultHexagram": { ... } | null
}
```

**SSE events:**
```
data: {"type":"text","chunk":"The oracle reveals..."}
data: {"type":"done"}
data: {"type":"error","message":"..."}
```

**HTTP 402** — daily quota exceeded (free users: 1/day).

### `POST /api/referral/generate`
### `POST /api/referral/claim`
### `GET  /api/referral/stats?code=XXX`

## Deployment

1. **Railway / Render / Fly.io** — push the `server/` directory, set env vars.
2. Update `EXPO_PUBLIC_API_URL` in the Expo app to point to the deployed URL.
3. Set `ALLOWED_ORIGINS=https://baguaoracle.app` to restrict CORS.

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DEEPSEEK_API_KEY` | ✓ | DeepSeek platform API key |
| `PORT` | | Server port (default: 3000) |
| `DAILY_FREE_QUOTA` | | Free readings per day (default: 1) |
| `ALLOWED_ORIGINS` | | Comma-separated CORS origins (empty = all) |
| `PAYMENT_SECRET` | | Token validation salt (future use) |

## Upgrade path

- **Quota persistence**: replace `src/lib/quota.ts` Map with Redis (`ioredis`)
- **Referral DB**: replace `src/routes/referral.ts` Map with Postgres (`pg`)
- **Auth**: add JWT middleware before quota check
