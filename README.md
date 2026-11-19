# CineLib — Premium Modern Video Library & Streaming Platform

CineLib is a modern, high-performance video streaming library web application built on an indexed SQLite database of 11,000+ videos. It features a dark cinematic aesthetic inspired by Netflix, Apple TV, and modern streaming platforms with selective glassmorphism, responsive playback, real-time search, and zero-latency queries via Node.js native `node:sqlite`.

---

## Key Features

1. **Dark Cinematic + Glassmorphism UI:**
   - Deep dark surfaces (`#07090e`), subtle violet/indigo glow, and clean typography.
   - Smooth hover zoom, glowing accents, and fluid transitions.
   - 100% mobile-friendly responsive navigation with slide drawer.

2. **Discover / Home Hub:**
   - Auto-rotating featured hero spotlight banner with quick play and add-to-list.
   - "Continue Watching" row loaded from persistent local watch history.
   - "Recently Added" releases carousel.
   - Curated provider showcase rows (Vidara Network, Playmogo Streams).

3. **Complete Video Catalog (11,000+ entries):**
   - Paginated grid with 24 items per page and server-side `LIMIT`/`OFFSET`.
   - Real-time debounced search by video title, keyword, or uploader.
   - Filter pills by hosting provider (`vidara.to`, `vidara.so`, `playmogo.com`, `vidaraa.cc`).
   - Sorting by Newest, Oldest, Title A-Z, Title Z-A.
   - Skeleton loading animations and empty state fallbacks.

4. **Cinematic Video Player:**
   - Dedicated watch view with deep linking (`?v=<id>` or `#watch-<id>`).
   - Responsive 16:9 iframe embed player supporting `vidara.to`, `vidara.so`, `playmogo.com`, and `vidaraa.cc`.
   - Native HTML5 `<video>` player fallback for direct streamable links.
   - **Cinema Lights Mode (Key: `L`):** Dims the entire interface into dark theater mode.
   - **Theater Mode (Key: `T`):** Expands the player across the full viewport width.
   - Fullscreen API support and direct external host link launcher.
   - Related videos suggestion grid from the same curator or provider.

5. **Watchlist & History (Local Persistence):**
   - Save bookmarks to "Favorites" with one click.
   - Automated playback tracking with timestamps and resume capability.
   - Zero login required; stored safely in browser `localStorage`.

6. **Live Library Analytics:**
   - Real-time breakdown of provider distribution, indexed curators leaderboard, and database engine health.

---

## Technology Stack

- **Backend:** Node.js (v26), Express, native C++ `node:sqlite` (`DatabaseSync`).
- **Frontend:** React 19, Vite, Tailwind CSS, Lucide Icons.
- **Database:** SQLite 3 (`data/videos.db` or original `C:\Users\ASUS\Documents\agent\scrap\videos.db`).
- **Build Output:** Production bundle optimized into `dist/`.

---

## Getting Started

### 1. Prerequisites
- Node.js >= 20 (Node 22+ recommended for built-in `node:sqlite`)
- npm >= 10

### 2. Environment Setup
The project uses `.env` (or defaults automatically):
```bash
PORT=3000
DATABASE_PATH=./data/videos.db
```

### 3. Build & Run Production Server
```bash
# Build optimized frontend bundle
npm run build

# Start full-stack server
npm start
```
The application will be accessible at:
```
http://localhost:3000
```

### 4. Development Mode (Hot Reload)
```bash
# Terminal 1: Start Express API server
npm run dev:server

# Terminal 2: Start Vite Dev Server with HMR
npm run dev:client
```
Access the Vite dev server at `http://localhost:5173`.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/stats` | Global library metrics, provider breakdown, top curators |
| `GET` | `/api/discovery` | Curated sections for the Discover home screen |
| `GET` | `/api/videos` | Paginated catalog (`page`, `limit`, `search`, `provider`, `sort`) |
| `GET` | `/api/videos/:id` | Single video details + 8 related suggestions |
| `GET` | `/api/providers` | List of hosting providers with count statistics |

---

## Keyboard Shortcuts

- `T`: Toggle Theater Mode (widescreen player).
- `L`: Toggle Cinema Lights (dim/bright background).
- `Esc`: Exit Theater / Cinema Lights mode, or return to library.
