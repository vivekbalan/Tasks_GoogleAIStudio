# Copilot Instructions

## Architecture

Full-stack TypeScript task manager built for Google AI Studio deployment.

- **`client/`** — React 19 SPA (Vite + Tailwind CSS v4 + MUI + `motion/react`)
- **`server/`** — Express.js REST API with Mongoose/MongoDB, run via `tsx`

**Request flow:** Client (`localhost:3000`) proxies all `/api/*` requests to the server (`localhost:3001`). The Vite proxy is configured in `client/vite.config.ts`. Client always uses relative paths like `/api/tasks`.

**Env vars** are loaded from `.env.local` at the repo root. Vite loads them with `loadEnv(mode, '..')` (one level up from `client/`). The server uses `dotenv.config()`.

## Commands

```bash
# Run both client and server concurrently (from repo root)
npm run dev

# Type-check (lint) the client
npm run lint          # from root
npm run lint          # from client/

# Build the client for production
npm run build

# Run server only (from server/)
npm run dev           # tsx index.ts
```

There is no test suite.

## Key Conventions

### Server

- All server files use ESM (`"type": "module"`). Imports of local `.ts` files **must use the `.js` extension** (e.g., `import taskRoutes from './routes/taskRoutes.js'`).
- The `Task` Mongoose model applies a `toJSON` transform that renames `_id` → `id` and strips `__v`. The frontend always uses `task.id` (string), never `_id`.
- Server listens on port `3001`, hardcoded in `server/index.ts`.

### Client

- Animations use **`motion/react`** (not `framer-motion`). Import `motion`, `AnimatePresence` from `'motion/react'`.
- Tailwind v4 syntax: use `@import "tailwindcss"` in CSS, not `@tailwind base/components/utilities` directives.
- Two custom CSS utility classes defined in `client/src/index.css`:
  - `.glass` — glassmorphism card style (frosted blur background)
  - `.overdue` — red border + tinted background for past-due incomplete tasks
- Task `priority` is a strict union type: `'High' | 'Medium' | 'Low'`. Category is a free-text string defaulting to `'General'`.
- `GEMINI_API_KEY` is injected into the client bundle at build time via Vite's `define` in `vite.config.ts`. The `@google/genai` SDK is available client-side.

### Environment Setup

Copy `.env.example` to `.env.local` and populate:

- `GEMINI_API_KEY` — Gemini API key
- `MONGODB_URI` — defaults to `mongodb://localhost:27017/tasks_db`
- `APP_URL` — service URL (injected automatically by AI Studio at runtime)
