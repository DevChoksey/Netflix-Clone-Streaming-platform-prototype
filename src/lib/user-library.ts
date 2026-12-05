import { createClient } from "@/lib/supabase/server";
import { pickAccentGradient } from "@/lib/tmdb/genres";
import type { WatchHistoryRow, WatchlistItemRow } from "@/types/database";
import type {
  ContinueWatchingItem,
  MediaItem,
  MediaType,
} from "@/types/media";

function mapWatchlistRowToMediaItem(row: WatchlistItemRow): MediaItem {
  const mediaType: MediaType = row.media_type === "tv" ? "tv" : "movie";
  return {
    id: row.tmdb_id,
    mediaType,
    title: row.title,
    overview: "Saved in your personal My List.",
    posterPath: row.poster_path,
    backdropPath: row.backdrop_path,
    releaseDate: row.release_year ? `${row.release_year}-01-01` : "",
    releaseYear: row.release_year ?? "TBA",
    voteAverage: typeof row.vote_average === "number" ? row.vote_average : 0,
    voteCount: 0,
    popularity: 0,
    genreIds: [],
    genres: [mediaType === "tv" ? "Series" : "Movie"],
    maturityRating: mediaType === "tv" ? "TV-14" : "PG-13",
    adult: false,
    originalLanguage: "en",
    accentGradient: pickAccentGradient(row.tmdb_id),
  };
}

export function mapHistoryRowToContinueWatching(
  row: WatchHistoryRow
): ContinueWatchingItem {
  const mediaType: MediaType = row.media_type === "tv" ? "tv" : "movie";
  const progressPercent =
    row.duration_seconds > 0
      ? Math.min(
          98,
          Math.max(4, Math.round((row.progress_seconds / row.duration_seconds) * 100))
        )
      : 10;

  return {
    id: row.tmdb_id,
    mediaType,
    title: row.title,
    overview:
      mediaType === "tv" && row.season_number > 0 && row.episode_number > 0
        ? `Resume Season ${row.season_number}, Episode ${row.episode_number}`
        : "Resume where you left off.",
    posterPath: row.poster_path,
    backdropPath: row.backdrop_path,
    releaseDate: "",
    releaseYear:
      mediaType === "tv" && row.season_number > 0
        ? `S${row.season_number}:E${row.episode_number}`
        : "Resume",
    voteAverage: 0,
    voteCount: 0,
    popularity: 0,
    genreIds: [],
    genres: [mediaType === "tv" ? "Series" : "Movie"],
    maturityRating: mediaType === "tv" ? "TV-14" : "PG-13",
    adult: false,
    originalLanguage: "en",
    accentGradient: pickAccentGradient(row.tmdb_id),
    seasonNumber: row.season_number,
    episodeNumber: row.episode_number,
    progressSeconds: row.progress_seconds,
    durationSeconds: row.duration_seconds,
    progressPercent,
    lastWatchedAt: row.last_watched_at,
  };
}

export async function getProfileWatchlist(
  userId: string,
  profileId: number
): Promise<MediaItem[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("watchlist_items")
    .select("*")
    .eq("user_id", userId)
    .eq("profile_id", profileId)
    .order("added_at", { ascending: false });

  return (data ?? []).map(mapWatchlistRowToMediaItem);
}

export async function getProfileContinueWatching(
  userId: string,
  profileId: number
): Promise<ContinueWatchingItem[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("watch_history")
    .select("*")
    .eq("user_id", userId)
    .eq("profile_id", profileId)
    .eq("completed", false)
    .gt("progress_seconds", 0)
    .order("last_watched_at", { ascending: false })
    .limit(15);

  return (data ?? []).map(mapHistoryRowToContinueWatching);
}

export async function getTitleWatchProgress(
  userId: string,
  profileId: number,
  tmdbId: number,
  mediaType: MediaType
): Promise<WatchHistoryRow | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("watch_history")
    .select("*")
    .eq("user_id", userId)
    .eq("profile_id", profileId)
    .eq("tmdb_id", tmdbId)
    .eq("media_type", mediaType)
    .maybeSingle();

  return data ?? null;
}
