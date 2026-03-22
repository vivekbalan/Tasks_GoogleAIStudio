# Deploying to Vercel

This app runs as a **Vite static frontend** + **Vercel serverless function** (Express) + **MongoDB Atlas**.

---

## Prerequisites

- [Vercel account](https://vercel.com/signup) (free tier works)
- [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (free M0 tier works)
- [Vercel CLI](https://vercel.com/docs/cli) *(optional, for CLI deploy)*

---

## Step 1 — Set Up MongoDB Atlas

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Under **Database Access**, create a database user with a password
3. Under **Network Access**, add `0.0.0.0/0` to allow connections from Vercel
4. Click **Connect → Drivers** and copy your connection string:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/tasks_db?retryWrites=true&w=majority
   ```

---

## Step 2 — Deploy via Vercel Dashboard

1. Push this repository to GitHub (if not already done)
2. Go to [vercel.com/new](https://vercel.com/new) and import your repository
3. Vercel auto-detects the config from `vercel.json` — no framework preset changes needed
4. Under **Environment Variables**, add:

   | Name | Value |
   |------|-------|
   | `GEMINI_API_KEY` | Your Gemini API key |
   | `MONGODB_URI` | Your Atlas connection string |

   > `GEMINI_API_KEY` is used **at build time** (bundled into the client by Vite). Make sure it's set before building.

5. Click **Deploy**

---

## Step 2 (Alternative) — Deploy via Vercel CLI

```bash
# Install CLI
npm i -g vercel

# From repo root — follow the prompts
vercel

# Set environment variables
vercel env add GEMINI_API_KEY
vercel env add MONGODB_URI

# Deploy to production
vercel --prod
```

---

## How It Works on Vercel

| Part | How it's served |
|------|----------------|
| React frontend | Static files built by `npm run build` → served from `client/dist/` |
| `/api/*` routes | Routed to `api/index.ts` — a serverless function wrapping Express |
| MongoDB | Connects via `MONGODB_URI` on first invocation; connection is reused across warm instances |

The routing rules live in `vercel.json`:
- `/api/:path*` → `api/index.ts` (serverless)
- Everything else → `client/dist/index.html` (SPA fallback)

---

## Files Added for Vercel

| File | Purpose |
|------|---------|
| `vercel.json` | Build command, output directory, and rewrite rules |
| `api/index.ts` | Express app exported as a Vercel serverless handler |

---

## Redeploying

Any push to the default branch triggers an automatic redeploy. To redeploy manually:

```bash
vercel --prod
```

---

## Troubleshooting

**Build fails with `GEMINI_API_KEY` error**
→ Make sure `GEMINI_API_KEY` is set in Vercel's Environment Variables (it's needed at build time, not just runtime).

**API returns 500 / MongoDB connection error**
→ Check that your Atlas cluster's Network Access list includes `0.0.0.0/0` and that `MONGODB_URI` is set correctly in Vercel.

**Changes to `/api` routes not reflecting**
→ Vercel caches functions. Run `vercel --prod --force` to bypass the cache.
