import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const hasSupabaseUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasPublishableKey = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
  const hasTmdbKey = Boolean(process.env.TMDB_API_KEY);

  if (!hasSupabaseUrl || !hasPublishableKey) {
    return NextResponse.json(
      {
        status: "misconfigured",
        supabase: "missing_env",
        tmdbConfigured: hasTmdbKey,
      },
      { status: 500 }
    );
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();

    return NextResponse.json({
      status: "ok",
      supabase: error ? "auth_error" : "connected",
      authenticated: Boolean(data?.claims),
      tmdbConfigured: hasTmdbKey,
      error: error ? error.message : null,
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "error",
        supabase: "unreachable",
        tmdbConfigured: hasTmdbKey,
        error: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
