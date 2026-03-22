<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

# Modern Tasks Tracker

A modern task management application with a glassmorphic UI, priority levels, due dates, and categories — powered by a Node.js/Express backend and MongoDB.

[![AI Studio](https://img.shields.io/badge/Google%20AI%20Studio-View%20App-blue)](https://ai.studio/apps/44df890b-30bc-4f83-b15d-49fe1a659d47)
[![Deploy to Vercel](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel)](deploy.md)

</div>

---

## Tech Stack

| Layer       | Technology                              |
| ----------- | --------------------------------------- |
| Frontend    | React 19, TypeScript, Vite 6            |
| Styling     | Tailwind CSS v4, MUI v7, `motion/react` |
| Icons       | Lucide React                            |
| HTTP Client | Axios                                   |
| Backend     | Node.js, Express 4, TypeScript (`tsx`)  |
| Database    | MongoDB via Mongoose 9                  |
| AI          | Google Gemini (`@google/genai`)         |
| Dev Tooling | Concurrently, TypeScript 5.8            |

---

## Project Structure

```
Tasks_GoogleAIStudio/
├── client/                   # React SPA (Vite)
│   ├── src/
│   │   ├── App.tsx           # Root component — all UI and task logic
│   │   ├── main.tsx          # React entry point
│   │   └── index.css         # Global styles + .glass and .overdue utilities
│   ├── vite.config.ts        # Vite config: proxy, Tailwind plugin, env loading
│   ├── tsconfig.json
│   └── package.json
│
├── server/                   # Express REST API
│   ├── index.ts              # Server entry: MongoDB connection + Express setup
│   ├── models/
│   │   └── Task.ts           # Mongoose schema with _id → id transform
│   ├── routes/
│   │   └── taskRoutes.ts     # CRUD handlers: GET/POST/PUT/DELETE /api/tasks
│   └── package.json
│
├── .env.example              # Template for required environment variables
├── .env.local                # Local secrets — copy from .env.example (not committed)
├── metadata.json             # AI Studio app name and description
└── package.json              # Root scripts (dev, build, lint) using concurrently
```

---

## Environment Variables

Copy `.env.example` to `.env.local` at the repo root:

```bash
cp .env.example .env.local
```

| Variable         | Required | Default                              | Description                                                               |
| ---------------- | -------- | ------------------------------------ | ------------------------------------------------------------------------- |
| `GEMINI_API_KEY` | ✅ Yes   | —                                    | Google Gemini API key — get one at [ai.google.dev](https://ai.google.dev) |
| `MONGODB_URI`    | No       | `mongodb://localhost:27017/tasks_db` | MongoDB connection string (local or Atlas)                                |
| `APP_URL`        | No       | —                                    | Deployment URL — injected automatically by AI Studio at runtime           |

> **How Vite picks up env vars:** `vite.config.ts` calls `loadEnv(mode, '..')`, loading `.env.local` from the **repo root** (one level above `client/`). `GEMINI_API_KEY` is bundled into the client at build time via Vite's `define`. The server reads vars via `dotenv.config()`.

---

## Setup & Running Locally

**Prerequisites:** Node.js 18+, a running MongoDB instance (local or [Atlas](https://www.mongodb.com/atlas))

```bash
# 1. Install dependencies for all packages
npm install
cd client && npm install && cd ..
cd server && npm install && cd ..

# 2. Configure environment
cp .env.example .env.local
# Open .env.local and fill in GEMINI_API_KEY and MONGODB_URI

# 3. Start client + server together
npm run dev
```

| Service                  | URL                   |
| ------------------------ | --------------------- |
| Client (Vite dev server) | http://localhost:3000 |
| Server (Express API)     | http://localhost:3001 |

The Vite dev server automatically proxies all `/api/*` requests to the Express server, so the client only ever uses relative paths like `/api/tasks`.

---

## Available Scripts

Run from the **repo root** unless noted:

```bash
npm run dev       # Start client and server concurrently
npm run build     # Build the client for production (output: dist/)
npm run preview   # Serve the production build locally
npm run lint      # TypeScript type-check the client (tsc --noEmit)
npm run clean     # Delete the dist/ folder
```

---

## API Reference

Base path: `/api/tasks`

| Method   | Endpoint         | Description                        |
| -------- | ---------------- | ---------------------------------- |
| `GET`    | `/api/tasks`     | Get all tasks, sorted newest first |
| `POST`   | `/api/tasks`     | Create a new task                  |
| `PUT`    | `/api/tasks/:id` | Update fields on an existing task  |
| `DELETE` | `/api/tasks/:id` | Delete a task                      |

**Task object:**

```ts
{
  id: string                        // MongoDB ObjectId as string
  text: string                      // Task description (required)
  completed: boolean                // Default: false
  category: string                  // Free-text label, default: "General"
  priority: "High" | "Medium" | "Low"  // Default: "Medium"
  dueDate?: string                  // ISO date string (optional)
  createdAt: string                 // Set automatically on creation
}
```

---

## Important Files

| File                          | Why it matters                                                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `client/src/App.tsx`          | The entire frontend lives here — state management, all CRUD calls, and every UI element                                  |
| `client/src/index.css`        | Defines the two custom CSS utilities: `.glass` (frosted-glass card) and `.overdue` (red border for past-due tasks)       |
| `client/vite.config.ts`       | Sets up the `/api` proxy to Express, registers the Tailwind v4 Vite plugin, and injects `GEMINI_API_KEY` into the bundle |
| `server/index.ts`             | Connects to MongoDB and mounts the task router — the single entry point for the API                                      |
| `server/models/Task.ts`       | Mongoose schema; the `toJSON` transform here is what converts `_id` → `id` for all API responses                         |
| `server/routes/taskRoutes.ts` | All four CRUD route handlers                                                                                             |
| `.env.example`                | Source of truth for which environment variables the app needs                                                            |
