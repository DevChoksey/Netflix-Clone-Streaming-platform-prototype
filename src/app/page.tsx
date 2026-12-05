import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  Film,
  Lock,
  Play,
  ShieldCheck,
  Users,
} from "lucide-react";
import { signOutAction } from "@/app/(auth)/actions";
import { createClient } from "@/lib/supabase/server";

interface RoadmapPhase {
  phase: string;
  title: string;
  status: "complete" | "next" | "upcoming";
  summary: string;
}

const PHASES: RoadmapPhase[] = [
  {
    phase: "Phase 1",
    title: "Foundation, Postgres & RLS",
    status: "complete",
    summary:
      "Next.js 16 App Router, TypeScript, Tailwind CSS v4, Supabase SSR proxy, and PostgreSQL tables with Row Level Security.",
  },
  {
    phase: "Phase 2",
    title: "Auth & Multi-Profile Switcher",
    status: "complete",
    summary:
      "Sign up / sign in flows, email verification routes, protected proxy middleware, and \"Who's watching?\" profile manager.",
  },
  {
    phase: "Phase 3",
    title: "TMDB Catalog & Browse Feed",
    status: "complete",
    summary:
      "Server-side TMDB API aggregation, Hero Billboard, sticky transparent-to-dark Navbar, and horizontal category carousels.",
  },
  {
    phase: "Phase 4",
    title: "Media Info Modal, Search & Player",
    status: "complete",
    summary:
      "Full cast, maturity ratings, TV season/episode breakdowns, live debounced search, and fullscreen playback.",
  },
  {
    phase: "Phase 5",
    title: "My List & Continue Watching",
    status: "complete",
    summary:
      "Profile-scoped watchlist and playback resume synced to Supabase Postgres, loading skeletons, and polish.",
  },
];

async function AuthHeaderActions() {
  let isAuthenticated = false;

  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    isAuthenticated = Boolean(data?.claims);
  } catch {
    isAuthenticated = false;
  }

  if (isAuthenticated) {
    return (
      <div className="flex items-center gap-3">
        <Link
          href="/profiles"
          className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-white/10"
        >
          <Users className="h-3.5 w-3.5" />
          <span>Profiles</span>
        </Link>
        <Link
          href="/browse"
          className="rounded-md bg-[#e50914] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#f40612]"
        >
          Open Browse
        </Link>
        <form action={signOutAction}>
          <button
            type="submit"
            className="rounded-md border border-white/15 px-3 py-2 text-xs font-medium text-neutral-300 transition hover:bg-white/10 hover:text-white"
          >
            Sign Out
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/api/health"
        className="hidden rounded-md border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-neutral-200 transition hover:bg-white/10 sm:inline-block"
      >
        /api/health
      </Link>
      <Link
        href="/login"
        className="rounded-md bg-[#e50914] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#f40612]"
      >
        Sign In
      </Link>
    </div>
  );
}

async function HeroActionButtons() {
  let isAuthenticated = false;

  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    isAuthenticated = Boolean(data?.claims);
  } catch {
    isAuthenticated = false;
  }

  if (isAuthenticated) {
    return (
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Link
          href="/profiles"
          className="inline-flex items-center gap-2 rounded-md bg-[#e50914] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#e50914]/25 transition hover:bg-[#f40612]"
        >
          <Play className="h-4 w-4 fill-current" />
          <span>Choose Profile</span>
        </Link>
        <Link
          href="/browse"
          className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-medium text-neutral-200 transition hover:bg-white/10"
        >
          <span>Go to Browse</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3 pt-1">
      <Link
        href="/signup"
        className="inline-flex items-center gap-2 rounded-md bg-[#e50914] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#e50914]/25 transition hover:bg-[#f40612]"
      >
        <Play className="h-4 w-4 fill-current" />
        <span>Get Started</span>
      </Link>
      <Link
        href="/login"
        className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-medium text-neutral-200 transition hover:bg-white/10"
      >
        <span>Sign In to Existing Account</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

async function SupabaseConnectionCard() {
  const hasUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasKey = Boolean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const hasTmdb = Boolean(process.env.TMDB_API_KEY);

  let authState = "Guest session (Sign up or Sign in to test multi-profiles)";
  let connectionOk = false;

  if (hasUrl && hasKey) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.getClaims();
      connectionOk = !error;
      if (data?.claims) {
        authState = `Signed in (${String(data.claims.email ?? data.claims.sub)})`;
      } else if (error) {
        authState = `Auth check error: ${error.message}`;
      }
    } catch {
      authState = "Could not reach Supabase client";
    }
  }

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="rounded-xl border border-white/10 bg-[#181818] p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
          <Database className="h-4 w-4 text-[#e50914]" />
          <span>Supabase SSR</span>
        </div>
        <p className="text-xs leading-relaxed text-neutral-300">
          {connectionOk
            ? "Connected to cloud PostgreSQL (ap-south-1) via cookie-aware SSR client & proxy."
            : "Environment variables missing or unreachable."}
        </p>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#181818] p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Auth &amp; Multi-Profiles</span>
        </div>
        <p className="text-xs leading-relaxed text-neutral-300">
          Email/password auth, PKCE callbacks, and up to 5 RLS-protected profiles
          per account (<code className="text-neutral-100">/profiles</code>).
        </p>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#181818] p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
          <Lock className="h-4 w-4 text-amber-400" />
          <span>Session &amp; TMDB Readiness</span>
        </div>
        <p className="text-xs leading-relaxed text-neutral-300">
          {authState}. TMDB API key:{" "}
          <span className="font-medium text-white">
            {hasTmdb ? "Configured" : "Pending (needed in Phase 3)"}
          </span>
          .
        </p>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#141414]">
      <header className="border-b border-white/10 bg-gradient-to-b from-black/80 to-transparent px-6 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-black tracking-tighter text-[#e50914]">
              NETFLIX
            </span>
            <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-neutral-300">
              Full-Stack Prototype · All 5 Phases Complete
            </span>
          </div>

          <Suspense
            fallback={
              <div className="h-8 w-24 animate-pulse rounded bg-white/10" />
            }
          >
            <AuthHeaderActions />
          </Suspense>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-white/10 px-6 py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(229,9,20,0.22),transparent_48%)]"
        />
        <div className="relative mx-auto max-w-6xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e50914]/40 bg-[#e50914]/10 px-3 py-1 text-xs font-medium text-[#ff6b72]">
            <Film className="h-3.5 w-3.5" />
            <span>All 5 Phases Complete — Full-Stack Netflix Clone Ready</span>
          </div>

          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Full-Stack Netflix Clone Architecture
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-neutral-300">
            Built step by step with Next.js App Router, TypeScript, Tailwind CSS,
            Supabase Auth + PostgreSQL Row Level Security, and server-side TMDB
            media aggregation.
          </p>

          <Suspense
            fallback={
              <div className="h-10 w-64 animate-pulse rounded bg-white/10" />
            }
          >
            <HeroActionButtons />
          </Suspense>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-10 px-6 py-12">
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-white">
            Live Backend &amp; Environment Check
          </h2>
          <Suspense
            fallback={
              <div className="grid gap-4 sm:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-28 animate-pulse rounded-xl border border-white/10 bg-[#181818]"
                  />
                ))}
              </div>
            }
          >
            <SupabaseConnectionCard />
          </Suspense>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-white">Build Roadmap</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {PHASES.map((item) => (
              <div
                key={item.phase}
                className={`rounded-xl border p-5 transition ${
                  item.status === "complete"
                    ? "border-emerald-500/40 bg-emerald-500/[0.06]"
                    : item.status === "next"
                      ? "border-[#e50914]/40 bg-[#e50914]/[0.06]"
                      : "border-white/10 bg-[#181818]"
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    {item.phase}
                  </span>
                  {item.status === "complete" ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Done
                    </span>
                  ) : item.status === "next" ? (
                    <span className="rounded bg-[#e50914]/20 px-2 py-0.5 text-[11px] font-medium text-[#ff7b82]">
                      Up Next
                    </span>
                  ) : (
                    <span className="text-[11px] text-neutral-500">Planned</span>
                  )}
                </div>
                <h3 className="mb-1.5 text-sm font-semibold text-white">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-neutral-300">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
