import { NextRequest, NextResponse } from "next/server";
import { getUserProfilesState } from "@/lib/profiles";
import { createClient } from "@/lib/supabase/server";
import { getProfileContinueWatching } from "@/lib/user-library";
import type { MediaType } from "@/types/media";

function parseMediaType(raw: unknown): MediaType | null {
  if (raw === "movie" || raw === "tv") return raw;
  return null;
}

export async function GET() {
  const { user, activeProfile } = await getUserProfilesState();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!activeProfile) {
    return NextResponse.json({ error: "No active profile selected" }, { status: 400 });
  }

  const items = await getProfileContinueWatching(user.id, activeProfile.id);
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const { user, activeProfile } = await getUserProfilesState();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!activeProfile) {
    return NextResponse.json({ error: "No active profile selected" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const tmdbId = Number(body.tmdbId);
  const mediaType = parseMediaType(body.mediaType);
  const title = typeof body.title === "string" ? body.title.trim() : "";

  if (!Number.isInteger(tmdbId) || tmdbId <= 0 || !mediaType || !title) {
    return NextResponse.json(
      { error: "tmdbId, mediaType, and title are required" },
      { status: 400 }
    );
  }

  const seasonNumber = Math.max(0, Math.floor(Number(body.seasonNumber ?? 0) || 0));
  const episodeNumber = Math.max(0, Math.floor(Number(body.episodeNumber ?? 0) || 0));
  const progressSeconds = Math.max(
    0,
    Math.floor(Number(body.progressSeconds ?? 0) || 0)
  );
  const durationSeconds = Math.max(
    0,
    Math.floor(Number(body.durationSeconds ?? 0) || 0)
  );
  const completed =
    Boolean(body.completed) ||
    (durationSeconds > 30 && progressSeconds / durationSeconds >= 0.94);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("watch_history")
    .upsert(
      {
        user_id: user.id,
        profile_id: activeProfile.id,
        tmdb_id: tmdbId,
        media_type: mediaType,
        title: title.slice(0, 200),
        poster_path:
          typeof body.posterPath === "string" ? body.posterPath : null,
        backdrop_path:
          typeof body.backdropPath === "string" ? body.backdropPath : null,
        season_number: seasonNumber,
        episode_number: episodeNumber,
        progress_seconds: completed ? 0 : progressSeconds,
        duration_seconds: durationSeconds,
        completed,
        last_watched_at: new Date().toISOString(),
      },
      { onConflict: "profile_id,tmdb_id,media_type" }
    )
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ item: data });
}

export async function DELETE(request: NextRequest) {
  const { user, activeProfile } = await getUserProfilesState();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!activeProfile) {
    return NextResponse.json({ error: "No active profile selected" }, { status: 400 });
  }

  let tmdbId = Number(request.nextUrl.searchParams.get("tmdbId"));
  let mediaType = parseMediaType(request.nextUrl.searchParams.get("mediaType"));

  if (!tmdbId || !mediaType) {
    try {
      const body = (await request.json()) as Record<string, unknown>;
      tmdbId = Number(body.tmdbId);
      mediaType = parseMediaType(body.mediaType);
    } catch {
      // Fall through
    }
  }

  if (!Number.isInteger(tmdbId) || tmdbId <= 0 || !mediaType) {
    return NextResponse.json(
      { error: "Valid tmdbId and mediaType are required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("watch_history")
    .delete()
    .eq("user_id", user.id)
    .eq("profile_id", activeProfile.id)
    .eq("tmdb_id", tmdbId)
    .eq("media_type", mediaType);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ removed: true });
}
