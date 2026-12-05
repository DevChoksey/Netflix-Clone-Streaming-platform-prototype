import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AlertCircle } from "lucide-react";
import { VideoPlayer } from "@/components/watch/VideoPlayer";
import { getUserProfilesState } from "@/lib/profiles";
import { getMediaDetails, getTvSeasonEpisodes } from "@/lib/tmdb/client";
import { getTitleWatchProgress } from "@/lib/user-library";
import type { EpisodeItem, MediaType } from "@/types/media";

function parseMediaType(raw: string): MediaType | null {
  if (raw === "movie" || raw === "tv") return raw;
  return null;
}

async function WatchContent({
  params,
  searchParams,
}: {
  params: Promise<{ type: string; id: string }>;
  searchParams: Promise<{ season?: string | string[]; episode?: string | string[] }>;
}) {
  const [{ user, activeProfile }, resolvedParams, resolvedSearch] =
    await Promise.all([getUserProfilesState(), params, searchParams]);

  if (!user) {
    redirect("/login");
  }

  if (!activeProfile) {
    redirect("/profiles");
  }

  const mediaType = parseMediaType(resolvedParams.type);
  const parsedId = Number(resolvedParams.id);

  if (!mediaType || !Number.isInteger(parsedId) || parsedId <= 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black px-6 text-center">
        <div className="max-w-md space-y-4 rounded-xl border border-white/15 bg-[#181818] p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-[#e50914]" />
          <h1 className="text-xl font-bold text-white">Invalid Title Link</h1>
          <Link
            href="/browse"
            className="inline-block rounded-md bg-[#e50914] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to Browse
          </Link>
        </div>
      </main>
    );
  }

  const [details, savedProgress] = await Promise.all([
    getMediaDetails(parsedId, mediaType, activeProfile.is_kids),
    getTitleWatchProgress(user.id, activeProfile.id, parsedId, mediaType),
  ]);

  if (!details) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black px-6 text-center">
        <div className="max-w-md space-y-4 rounded-xl border border-white/15 bg-[#181818] p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-[#e50914]" />
          <h1 className="text-xl font-bold text-white">Title Not Found</h1>
          <p className="text-xs text-neutral-400">
            We couldn&apos;t load playback details for this title.
          </p>
          <Link
            href="/browse"
            className="inline-block rounded-md bg-[#e50914] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to Browse
          </Link>
        </div>
      </main>
    );
  }

  let activeEpisode: EpisodeItem | null = null;
  let nextEpisode: EpisodeItem | null = null;

  if (mediaType === "tv") {
    const requestedSeason = Number(resolvedSearch.season ?? 1);
    const requestedEpisode = Number(resolvedSearch.episode ?? 1);
    const seasonNumber =
      Number.isInteger(requestedSeason) && requestedSeason >= 0
        ? requestedSeason
        : 1;

    const seasonEpisodes =
      details.initialEpisodes[0]?.seasonNumber === seasonNumber
        ? details.initialEpisodes
        : await getTvSeasonEpisodes(parsedId, seasonNumber);

    const epIndex = seasonEpisodes.findIndex(
      (ep) => ep.episodeNumber === requestedEpisode
    );
    activeEpisode =
      epIndex >= 0 ? seasonEpisodes[epIndex] : seasonEpisodes[0] ?? null;
    if (epIndex >= 0 && epIndex + 1 < seasonEpisodes.length) {
      nextEpisode = seasonEpisodes[epIndex + 1];
    } else if (epIndex === -1 && seasonEpisodes.length > 1) {
      nextEpisode = seasonEpisodes[1];
    }
  }

  let initialProgressSeconds = 0;
  if (savedProgress && !savedProgress.completed && savedProgress.progress_seconds > 0) {
    if (
      mediaType === "movie" ||
      (activeEpisode &&
        savedProgress.season_number === activeEpisode.seasonNumber &&
        savedProgress.episode_number === activeEpisode.episodeNumber)
    ) {
      initialProgressSeconds = savedProgress.progress_seconds;
    }
  }

  return (
    <VideoPlayer
      details={details}
      activeEpisode={activeEpisode}
      nextEpisode={nextEpisode}
      profileName={activeProfile.name}
      initialProgressSeconds={initialProgressSeconds}
    />
  );
}

export default function WatchPage({
  params,
  searchParams,
}: PageProps<"/watch/[type]/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-black text-sm text-neutral-400">
          Loading player...
        </div>
      }
    >
      <WatchContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
