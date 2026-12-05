# Netflix Clone — Full-Stack Streaming Prototype
[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://netflix-clone-streaming-platform-pr.vercel.app)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_%2B_RLS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)

> **Live App:** [netflix-clone-streaming-platform-pr.vercel.app](https://netflix-clone-streaming-platform-pr.vercel.app) · **Health Check:** [`/api/health`](https://netflix-clone-streaming-platform-pr.vercel.app/api/health)
A non-commercial, learning-focused full-stack Netflix clone built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Supabase (PostgreSQL, Auth, Row Level Security)**, and the **TMDB API**.

---

## Key Features

- **Authentication & SSR Session Protection:** Email/password sign-up and sign-in, PKCE confirmation/callback routes (`/auth/confirm`, `/auth/callback`), and Next.js `proxy.ts` refreshing tokens with `supabase.auth.getClaims()`.
- **Multi-Profile System (`/profiles`):** Netflix-style *"Who's watching?"* switcher supporting up to 5 profiles per account, custom avatars, Kids Mode filtering, maturity rating ceilings (`G` to `TV-MA`), and HTTP-only active profile cookies.
- **Server-Side TMDB Engine (`/browse`, `/api/movies/*`):** Aggregates Trending, Top 10 Ranked, Netflix Originals, Top Rated, and genre rows server-side without leaking `TMDB_API_KEY` to the browser—with automatic fallback to a built-in demo catalog when offline or before adding a TMDB key.
- **Rich Media Detail Modal:** Full synopsis, match %, release year, maturity rating, cast & crew credits, inline YouTube trailer toggle, TV season selector & episode list, and clickable *More Like This* recommendations.
- **Live Debounced Search (`/search`):** Instant search across movies, TV series, and genres with Kids Mode filtering and quick suggestion chips.
- **Fullscreen Player & Watch Progress Sync (`/watch/[type]/[id]`):** Custom HTML5 video HUD (`Play/Pause`, `±10s`, scrub bar, keyboard shortcuts `Space` / `←` / `→` / `M`, TV *Next Episode*), official YouTube trailer switch, and automatic timestamp sync to `public.watch_history` for **Continue Watching** resume.
- **Profile-Scoped My List (`/my-list`):** Optimistic watchlist toggles synced atomically via Postgres `ON CONFLICT` upserts into `public.watchlist_items`.

---

## Database & Security Architecture (Supabase PostgreSQL)

- **`public.profiles`**: Per-user profiles with `bigint generated always as identity` primary keys, `updated_at` trigger, and unique `(id, user_id)` constraint.
- **`public.watchlist_items` & `public.watch_history`**: Enforce database-level profile ownership via composite foreign keys `FOREIGN KEY (profile_id, user_id) REFERENCES public.profiles(id, user_id) ON DELETE CASCADE` and covering indexes.
- **Row Level Security (RLS):** Enabled across all public tables using explicit `TO authenticated` policies wrapped in `(select auth.uid()) = user_id` for index-backed evaluation.
- **Account Bootstrap:** `private.handle_new_user()` trigger on `auth.users` provisions a default profile upon signup.

---

## Build Progress

- [x] **Phase 1:** Next.js TypeScript scaffold, Supabase cloud project, PostgreSQL schema (`profiles`, `watchlist_items`, `watch_history`), RLS policies, and typed SSR clients
- [x] **Phase 2:** Auth screens (`/login`, `/signup`), PKCE callback routes, session protection, and Netflix `"Who's watching?"` multi-profile switcher (`/profiles`)
- [x] **Phase 3:** Server-side TMDB client, Hero Billboard, Navbar, and category carousels (`/browse`)
- [x] **Phase 4:** Rich Media Info Modal (cast, ratings, similar titles, TV seasons/episodes), live search (`/search`), and fullscreen `/watch/[type]/[id]` player
- [x] **Phase 5:** Profile-scoped **My List** (`/my-list`, `/api/watchlist`) and **Continue Watching** resume (`/api/history`) synced to Postgres, loading skeletons, and full verification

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
