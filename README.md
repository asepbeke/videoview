# CineLib — Premium Modern Video Library Platform

CineLib is an enterprise-grade, modern video library and streaming web platform engineered with a decoupled monorepo architecture:
- **Frontend:** SvelteKit 5 with Svelte 5 runes (`$state`, `$derived`, `$props`), TypeScript, Tailwind CSS, and Lucide icons.
- **Backend:** Next.js Route Handlers, TypeScript, and Zod input validation.
- **Database:** SQLite 3 powered by native Node 26 `node:sqlite` (`DatabaseSync`) executing queries in sub-millisecond latency across 11,000+ scraped records.
- **Shared Package:** `@cinelib/shared` containing cross-boundary types, interfaces, and video playback classification algorithms.

---

## Architecture Overview

```
video-view/
├── apps/
│   ├── frontend/                 # SvelteKit 5 + TypeScript + Tailwind CSS
│   │   ├── src/
│   │   │   ├── lib/
│   │   │   │   ├── api/client.ts # Typed HTTP client connecting to Next.js API
│   │   │   │   ├── components/   # Svelte 5 components (Navbar, Hero, Player, etc.)
│   │   │   │   └── stores/       # Reactive LocalStorage stores
│   │   │   └── routes/
│   │   │       ├── +layout.svelte
│   │   │       ├── +page.svelte           # Discover / Home Hub
│   │   │       ├── library/+page.svelte   # Video Catalog with Filters & Pagination
│   │   │       ├── watch/[id]/+page.svelte# Dedicated Cinematic Player
│   │   │       ├── favorites/+page.svelte # Bookmarked Watchlist
│   │   │       ├── history/+page.svelte   # Watch History
│   │   │       └── stats/+page.svelte     # Real-Time Analytics
│   │   └── package.json
│   │
│   └── backend/                  # Next.js Route Handlers + Zod + SQLite
│       ├── src/
│       │   ├── app/api/
│       │   │   ├── health/       # GET /api/health
│       │   │   ├── videos/       # GET /api/videos, /api/videos/[id]
│       │   │   ├── search/       # GET /api/search?q=
│       │   │   ├── categories/   # GET /api/categories
│       │   │   ├── sources/      # GET /api/sources
│       │   │   ├── favorites/    # GET & POST /api/favorites
│       │   │   └── history/      # GET & POST /api/history
│       │   └── lib/
│       │       ├── database/     # Native node:sqlite client with connection reuse
│       │       ├── services/     # Video service query abstraction
│       │       └── validators/   # Zod request schemas
│       └── package.json
│
├── packages/
│   └── shared/                   # Shared types & Playback Classifier
│       └── src/index.ts
│
├── docs/
│   └── DATABASE_ANALYSIS.md      # Comprehensive Forensic Analysis Report
│
├── scripts/
│   └── test-system.js            # Automated End-to-End System Test Suite
│
├── .env.example
├── package.json
└── README.md
```

---

## Database Forensics & Playback Classification

* **Database File:** `C:\Users\ASUS\Documents\agent\scrap\videos.db` (preserved intact, zero row mutations or deletions).
* **Working Replica:** `data/videos.db` (with performance indexes `idx_videos_provider` & `idx_videos_username`).
* **Record Count:** `11,161` rows (100% unique URLs).
* **Playback Types:**
  1. **Embed Format (`vidara.to`, `vidara.so`, `vidaraa.cc`):** 9,402 items (~84.2%). Automatically converts `/v/{id}` to `/e/{id}` for direct iframe playback.
  2. **DoodStream Embed (`playmogo.com`):** 328 items (~2.9%). Direct responsive iframe embed.
  3. **Direct Media Streams:** `.mp4`, `.webm`, `.m3u8` direct files rendered via native `<video>` tags.
  4. **Fallback:** Clean alert with direct host launcher if an external provider imposes strict X-Frame restrictions.

Full forensic report available in: [docs/DATABASE_ANALYSIS.md](file:///c:/Users/ASUS/Documents/agent/video-view/docs/DATABASE_ANALYSIS.md).

---

## Getting Started & Startup Commands

### 1. Prerequisites
- Node.js >= 20 (Node 22+ recommended for native `node:sqlite`)
- npm >= 10

### 2. Environment Setup
Copy `.env.example` to `.env`:
```bash
# Frontend Port
FRONTEND_PORT=5173

# Backend Port
BACKEND_PORT=3000

# SQLite Database Location
DATABASE_PATH=C:/Users/ASUS/Documents/agent/scrap/videos.db
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

### 3. Install All Dependencies
```bash
npm install
```

### 4. Build Everything
```bash
# Builds Next.js backend and SvelteKit frontend
npm run build
```

### 5. Run Integration Tests
```bash
npm test
```
Verifies SQLite queries, Next.js Route Handlers, and SvelteKit production build assets.

### 6. Development Mode
Run both applications concurrently:
```bash
# Terminal 1: Start Next.js Route Handlers Backend
npm run dev:backend

# Terminal 2: Start SvelteKit 5 Frontend
npm run dev:frontend
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000/api/health`

### 7. Production Mode
```bash
# Terminal 1: Next.js API
npm run start:backend

# Terminal 2: SvelteKit Static Preview
npm run start:frontend
```

---

## API Documentation

| Endpoint | Method | Params / Body | Description |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | None | Engine status, database connectivity, total record count |
| `/api/videos` | `GET` | `page`, `limit`, `search`, `source`, `sort` | Paginated catalog with SQL-level LIMIT/OFFSET |
| `/api/videos/[id]` | `GET` | `id` (path) | Single video metadata + 8 related video recommendations |
| `/api/videos/[id]/playback` | `GET` | `id` (path) | Normalized playback type and verified stream URL |
| `/api/videos/featured` | `GET` | None | Top 6 featured spotlight releases for hero banner |
| `/api/videos/recent` | `GET` | None | Top 12 recent video releases |
| `/api/videos/related/[id]` | `GET` | `id` (path) | Related releases by curator and host |
| `/api/search` | `GET` | `q` (query) | Full-text wildcard search with parameterized queries |
| `/api/sources` | `GET` | None | List of active hosting providers with counts |
| `/api/categories` | `GET` | None | List of active curators/uploaders with counts |
| `/api/favorites` | `POST` | `{ videoId }` | Validates and verifies favorite bookmark |
| `/api/history` | `POST` | `{ videoId, progressSeconds }` | Validates and logs playback progress |

---

## Keyboard Shortcuts in Player

- `T`: Toggle Theater Mode (widens playback stage to full viewport width).
- `L`: Toggle Cinema Lights (dim/bright background).
- `Esc`: Exit Theater / Cinema Lights, or return to catalog.
