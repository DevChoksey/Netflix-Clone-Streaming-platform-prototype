# Netflix Clone — Full-Stack Streaming Prototype

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel)](https://netflix-clone-streaming-platform-pr.vercel.app)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_%2B_RLS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)

> **Live App:** [netflix-clone-streaming-platform-pr.vercel.app](https://netflix-clone-streaming-platform-pr.vercel.app) · **Health Check:** [`/api/health`](https://netflix-clone-streaming-platform-pr.vercel.app/api/health)

A non-commercial, full-stack Netflix streaming prototype built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Supabase (PostgreSQL, Auth, Row Level Security)**, and the **TMDB API**.

---

## Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/01-profiles.png" alt="Multi-Profile Switcher" width="100%" />
      <br /><sub><b>Multi-Profile Switcher &amp; Kids Mode (<code>/profiles</code>)</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/02-browse.png" alt="Browse Hero and Continue Watching" width="100%" />
      <br /><sub><b>Hero Billboard &amp; Continue Watching (<code>/browse</code>)</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/03-detail-modal.png" alt="Media Detail Modal" width="100%" />
      <br /><sub><b>Detail Modal — Cast, Crew, Ratings &amp; Episodes</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/04-watch-player.png" alt="Fullscreen Video and Trailer Player" width="100%" />
      <br /><sub><b>Player HUD &amp; Official Trailer Switch (<code>/watch</code>)</b></sub>
    </td>
  </tr>
</table>

---

## System Architecture

```mermaid
flowchart LR
    U["Browser Client"] --> P["Next.js Proxy (src/proxy.ts)<br/>JWT Verification via getClaims()"]
    P -->|Unauthenticated Page| L["/login & /signup"]
    P -->|Authenticated Route| RSC["App Router RSC + Suspense<br/>(await io() + Active Profile Cookie)"]
    RSC --> SA["Server Actions & API Routes<br/>(/api/watchlist, /api/history, /api/movies/*)"]
    SA --> SB["Supabase PostgreSQL + RLS<br/>(profiles, watchlist_items, watch_history)"]
    SA --> TMDB["TMDB API v3 (Server-Side Only)<br/>+ Automatic Fallback Catalog"]
```

---

## Key Features & Engineering Highlights

- **Authentication & SSR Session Guard:** Email/password sign-up and sign-in, PKCE confirmation/callback handlers (`/auth/confirm`, `/auth/callback`), and Next.js `proxy.ts` validating JWTs via `supabase.auth.getClaims()` while letting `/api/*` routes return clean `401` JSON responses.
- **Multi-Profile System (`/profiles`):** Netflix-style *"Who's watching?"* switcher supporting up to 5 profiles per account, custom avatars, **Kids Mode** filtering, maturity rating ceilings (`G` to `TV-MA`), and HTTP-only active profile cookies.
- **Server-Side TMDB Engine (`/browse`, `/api/movies/*`):** Aggregates Trending, Top 10 Ranked, Netflix Originals, Top Rated, and genre carousels strictly on the server so `TMDB_API_KEY` never leaks to the browser, with graceful fallback to a built-in demo catalog.
- **Rich Media Detail Modal:** Displays match %, maturity rating, runtime/seasons, tagline, top cast & creators/directors, inline YouTube trailer preview, dynamic TV season & episode picker, and clickable *More Like This* recommendations.
- **Live Debounced Search (`/search`):** Multi-search across movies, series, and genres filtered automatically by the active profile's Kids Mode ceiling.
- **Player & Progress Sync (`/watch/[type]/[id]`):** Dual-mode player combining a custom HTML5 video HUD (`Play/Pause`, `±10s`, scrub timeline, keyboard shortcuts, TV *Next Episode*, local `/videos/sample.mp4` fallback) with an **Official Trailer** switch, syncing timestamps to `public.watch_history` for **Continue Watching** resume.
- **Profile-Scoped My List (`/my-list`):** Optimistic watchlist toggles synced atomically via Postgres `ON CONFLICT` upserts into `public.watchlist_items`.
- **Next.js 16 Partial Prerendering:** Dynamic auth/cookie reads are isolated inside `<Suspense>` boundaries with `io()` (`next/cache`), streaming personalized data alongside instant static shells and `loading.tsx` skeletons.

---

## Routes & API Endpoints

| Route | Type | Purpose |
| :--- | :--- | :--- |
| `/` | Public Page | Architecture overview, live Supabase status & auth entry |
| `/login`, `/signup`, `/auth/*` | Auth Flow | Email/password auth, PKCE verification & callback handlers |
| `/profiles` | Protected Page | Netflix *"Who's watching?"* manager (max 5 profiles, Kids mode) |
| `/browse` | Protected Page | Hero Billboard, Continue Watching, My List, Top 10 & TMDB rows |
| `/search` | Protected Page | Debounced multi-search filtered by active profile maturity state |
| `/my-list` | Protected Page | Dedicated profile-scoped watchlist grid |
| `/watch/[type]/[id]` | Protected Page | Custom HUD video player, YouTube trailer toggle & progress sync |
| `/api/movies/*` | Protected JSON API | Server-only TMDB proxy (`catalog`, `[type]/[id]`, `tv/[id]/season/[season]`, `search`) |
| `/api/watchlist`, `/api/history` | Protected JSON API | Atomic Postgres `ON CONFLICT` upserts & deletes enforced by RLS |
| `/api/health` | Public Health API | Verifies Supabase connectivity and `TMDB_API_KEY` readiness |

---

## Database & Security Architecture (Supabase PostgreSQL)

- **`public.profiles`**: Per-user profiles with `bigint generated always as identity` primary keys, `updated_at` trigger, and unique `(id, user_id)` constraint.
- **`public.watchlist_items` & `public.watch_history`**: Enforce database-level profile ownership via composite foreign keys `FOREIGN KEY (profile_id, user_id) REFERENCES public.profiles(id, user_id) ON DELETE CASCADE` and covering indexes (zero unindexed FKs).
- **Row Level Security (RLS):** Enabled across all public tables using explicit `TO authenticated` policies wrapped in `(select auth.uid()) = user_id` for index-backed evaluation.
- **Account Bootstrap:** `private.handle_new_user()` trigger on `auth.users` automatically creates a starter profile upon sign-up.

---

## Quick Walkthrough (Live Demo)

1. Open [netflix-clone-streaming-platform-pr.vercel.app](https://netflix-clone-streaming-platform-pr.vercel.app) and click **Get Started** to create an account.
2. On **`/profiles`**, create both a **Standard** profile and a **Kids** profile—switching profiles dynamically filters mature titles across **`/browse`** and **`/search`**.
3. Click any title for the **Detail Modal** (cast, maturity rating, trailer preview, TV episodes) and toggle **`+ My List`** (persists in **`/my-list`**).
4. Click **Play** to open **`/watch/[type]/[id]`**, watch or scrub **Sample Stream** (or switch to **Official Trailer**), and return to **`/browse`** to see **Continue Watching** with your saved progress bar.

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure your keys:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
   TMDB_API_KEY=your_tmdb_api_key_here
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Verify types, linting, and production build:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```

---

## Author & Contact

- **Name:** Dev Choksey
- **Email:** [chokseydev@gmail.com](mailto:chokseydev@gmail.com)
- **WhatsApp:** [+91 8989535387](https://wa.me/918989535387)
- **Instagram:** [@im.____dev](https://www.instagram.com/im.____dev/)
- **LinkedIn:** [https://www.linkedin.com/in/dev-choksey-337982322](https://www.linkedin.com/in/dev-choksey-337982322)
- **GitHub:** [https://github.com/DevChoksey](https://github.com/DevChoksey)
