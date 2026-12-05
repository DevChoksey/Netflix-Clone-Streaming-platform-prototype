"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Check,
  Film,
  Loader2,
  Play,
  Plus,
  Tv,
  Video,
  X,
} from "lucide-react";
import { useOptionalWatchlist } from "@/components/browse/WatchlistContext";
import { getTmdbImageUrl } from "@/lib/tmdb/genres";
import type { EpisodeItem, MediaDetails, MediaItem } from "@/types/media";

interface MediaDetailModalProps {
  item: MediaItem;
  onClose: () => void;
  onSelectSimilar: (item: MediaItem) => void;
}

export function MediaDetailModal({
  item,
  onClose,
  onSelectSimilar,
}: MediaDetailModalProps) {
  const [details, setDetails] = useState<MediaDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTrailer, setShowTrailer] = useState(false);
  const [heroImageError, setHeroImageError] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState<number>(1);
  const [episodes, setEpisodes] = useState<EpisodeItem[]>([]);
  const [loadingSeason, setLoadingSeason] = useState(false);
  const watchlist = useOptionalWatchlist();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/movies/${item.mediaType}/${item.id}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as MediaDetails;
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        setDetails(data);
        if (data?.seasons?.length) {
          setSelectedSeason(data.seasons[0].seasonNumber);
          setEpisodes(data.initialEpisodes);
        } else {
          setEpisodes([]);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [item.id, item.mediaType]);

  const handleSeasonChange = async (seasonNumber: number) => {
    setSelectedSeason(seasonNumber);
    setLoadingSeason(true);
    try {
      const res = await fetch(
        `/api/movies/tv/${item.id}/season/${seasonNumber}`
      );
      if (res.ok) {
        const data = (await res.json()) as { episodes: EpisodeItem[] };
        setEpisodes(data.episodes);
      }
    } finally {
      setLoadingSeason(false);
    }
  };

  const active = details ?? item;
  const trailerKey = details?.trailerYoutubeKey ?? item.trailerYoutubeKey;
  const backdropUrl = !heroImageError
    ? getTmdbImageUrl(active.backdropPath ?? active.posterPath, "w1280")
    : null;

  const matchPercent =
    active.voteAverage > 0
      ? Math.min(99, Math.max(68, Math.round(active.voteAverage * 10 + 9)))
      : 94;

  const watchHref =
    active.mediaType === "tv"
      ? `/watch/tv/${active.id}?season=${selectedSeason}&episode=${episodes[0]?.episodeNumber ?? 1}`
      : `/watch/movie/${active.id}`;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/80 px-3 py-8 backdrop-blur-sm sm:px-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div
        className="mx-auto w-full max-w-4xl overflow-hidden rounded-xl border border-white/15 bg-[#181818] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Hero / Inline Trailer */}
        <div
          className={`relative aspect-video w-full overflow-hidden bg-gradient-to-br ${active.accentGradient}`}
        >
          {showTrailer && trailerKey ? (
            <iframe
              title={`${active.title} Trailer`}
              src={`https://www.youtube-nocookie.com/embed/${trailerKey}?autoplay=1&rel=0`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : (
            <>
              {backdropUrl && (
                <Image
                  src={backdropUrl}
                  alt={active.title}
                  fill
                  sizes="(max-width: 896px) 100vw, 896px"
                  onError={() => setHeroImageError(true)}
                  className="object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181818] via-[#181818]/40 to-black/25"
              />
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#181818]/85 text-white ring-1 ring-white/20 transition hover:bg-black"
          >
            <X className="h-5 w-5" />
          </button>

          {!showTrailer && (
            <div className="absolute bottom-5 left-6 right-6 z-10 space-y-3 sm:bottom-7 sm:left-8 sm:right-8">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-200">
                <span className="flex h-4 w-4 items-center justify-center rounded-sm bg-[#e50914] text-[10px] font-black text-white">
                  N
                </span>
                <span>{active.mediaType === "tv" ? "Series" : "Film"}</span>
              </div>

              <h2
                id="detail-modal-title"
                className="text-2xl font-black tracking-tight text-white drop-shadow sm:text-4xl"
              >
                {active.title}
              </h2>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={watchHref}
                  className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2 text-sm font-bold text-black transition hover:bg-neutral-200"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Play</span>
                </Link>

                {trailerKey && (
                  <button
                    type="button"
                    onClick={() => setShowTrailer(true)}
                    className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-black/55 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:border-white hover:bg-black/80"
                  >
                    <Video className="h-4 w-4 text-[#e50914]" />
                    <span>Preview Trailer</span>
                  </button>
                )}

                {watchlist && (
                  <button
                    type="button"
                    disabled={watchlist.isSaving(active.id, active.mediaType)}
                    onClick={() => void watchlist.toggleWatchlist(active)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                      watchlist.isInWatchlist(active.id, active.mediaType)
                        ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30"
                        : "border-white/40 bg-black/50 text-white hover:border-white"
                    }`}
                  >
                    {watchlist.isInWatchlist(active.id, active.mediaType) ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>In My List</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        <span>My List</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Metadata Body */}
        <div className="space-y-8 p-6 sm:p-8">
          {showTrailer && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/40 px-4 py-2.5">
              <span className="text-xs font-medium text-neutral-300">
                Playing trailer for <strong className="text-white">{active.title}</strong>
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowTrailer(false)}
                  className="text-xs font-medium text-neutral-300 hover:text-white"
                >
                  Back to Backdrop
                </button>
                <Link
                  href={watchHref}
                  className="inline-flex items-center gap-1.5 rounded bg-white px-3.5 py-1.5 text-xs font-bold text-black hover:bg-neutral-200"
                >
                  <Play className="h-3 w-3 fill-current" />
                  <span>Open Full Player</span>
                </Link>
              </div>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-4 md:col-span-2">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-neutral-300 sm:text-sm">
                <span className="font-bold text-emerald-400">
                  {matchPercent}% Match
                </span>
                <span>{active.releaseYear}</span>
                <span className="rounded border border-white/35 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                  {active.maturityRating}
                </span>
                {active.seasonsCount ? (
                  <span>
                    {active.seasonsCount}{" "}
                    {active.seasonsCount === 1 ? "Season" : "Seasons"}
                  </span>
                ) : active.runtimeMinutes ? (
                  <span>
                    {Math.floor(active.runtimeMinutes / 60)}h{" "}
                    {active.runtimeMinutes % 60}m
                  </span>
                ) : null}
                <span className="rounded border border-white/25 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-neutral-200">
                  HD
                </span>
              </div>

              {details?.tagline && (
                <p className="text-sm font-medium italic text-neutral-300">
                  &ldquo;{details.tagline}&rdquo;
                </p>
              )}

              <p className="text-sm leading-relaxed text-neutral-200 sm:text-[15px]">
                {active.overview}
              </p>
            </div>

            <div className="space-y-2.5 text-xs leading-relaxed text-neutral-400">
              {loading ? (
                <div className="flex items-center gap-2 text-neutral-300">
                  <Loader2 className="h-4 w-4 animate-spin text-[#e50914]" />
                  <span>Loading full credits &amp; metadata...</span>
                </div>
              ) : (
                <>
                  {details && details.cast.length > 0 && (
                    <p>
                      <span className="text-neutral-500">Cast: </span>
                      <span className="text-neutral-200">
                        {details.cast
                          .slice(0, 5)
                          .map((c) => c.name)
                          .join(", ")}
                      </span>
                    </p>
                  )}
                  {details && details.creatorsOrDirectors.length > 0 && (
                    <p>
                      <span className="text-neutral-500">
                        {active.mediaType === "tv" ? "Creators: " : "Director / Crew: "}
                      </span>
                      <span className="text-neutral-200">
                        {details.creatorsOrDirectors
                          .map((c) => c.name)
                          .join(", ")}
                      </span>
                    </p>
                  )}
                  <p>
                    <span className="text-neutral-500">Genres: </span>
                    <span className="text-neutral-200">
                      {active.genres.join(", ") || "General"}
                    </span>
                  </p>
                  {details?.status && (
                    <p>
                      <span className="text-neutral-500">Status: </span>
                      <span className="text-neutral-200">{details.status}</span>
                    </p>
                  )}
                  <p>
                    <span className="text-neutral-500">Language: </span>
                    <span className="uppercase text-neutral-200">
                      {active.originalLanguage}
                    </span>
                  </p>
                </>
              )}
            </div>
          </div>

          {/* TV Episodes & Season Selector */}
          {active.mediaType === "tv" && details && details.seasons.length > 0 && (
            <section className="space-y-4 border-t border-white/10 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Tv className="h-4 w-4 text-[#e50914]" />
                  <h3 className="text-lg font-bold text-white">Episodes</h3>
                </div>

                {details.seasons.length > 1 ? (
                  <select
                    aria-label="Select season"
                    value={selectedSeason}
                    onChange={(e) => handleSeasonChange(Number(e.target.value))}
                    className="rounded-md border border-white/20 bg-[#242424] px-3 py-1.5 text-xs font-medium text-white outline-none focus:border-white"
                  >
                    {details.seasons.map((season) => (
                      <option key={season.id} value={season.seasonNumber}>
                        {season.name} ({season.episodeCount} episodes)
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-xs font-medium text-neutral-400">
                    {details.seasons[0].name}
                  </span>
                )}
              </div>

              {loadingSeason ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className="h-24 animate-pulse rounded-lg bg-white/5"
                    />
                  ))}
                </div>
              ) : episodes.length === 0 ? (
                <p className="text-xs text-neutral-400">
                  No episode details available for this season yet.
                </p>
              ) : (
                <div className="divide-y divide-white/10 rounded-lg border border-white/10 bg-[#141414]">
                  {episodes.map((ep) => {
                    const stillUrl = getTmdbImageUrl(ep.stillPath, "w342");
                    return (
                      <Link
                        key={ep.id}
                        href={`/watch/tv/${active.id}?season=${ep.seasonNumber}&episode=${ep.episodeNumber}`}
                        className="group flex flex-col gap-4 p-4 transition hover:bg-white/[0.05] sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-3.5">
                          <span className="w-6 text-center text-base font-bold text-neutral-400">
                            {ep.episodeNumber}
                          </span>
                          <div className="relative flex aspect-video w-32 shrink-0 items-center justify-center overflow-hidden rounded bg-[#222222]">
                            {stillUrl ? (
                              <Image
                                src={stillUrl}
                                alt={ep.name}
                                fill
                                sizes="128px"
                                className="object-cover"
                              />
                            ) : (
                              <Film className="h-5 w-5 text-neutral-500" />
                            )}
                            <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white opacity-0 transition group-hover:opacity-100">
                              <Play className="h-3.5 w-3.5 fill-current" />
                            </span>
                          </div>
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-3">
                            <p className="truncate text-sm font-semibold text-white group-hover:underline">
                              {ep.name}
                            </p>
                            {ep.runtime && (
                              <span className="shrink-0 text-xs text-neutral-400">
                                {ep.runtime}m
                              </span>
                            )}
                          </div>
                          <p className="line-clamp-2 text-xs leading-relaxed text-neutral-400">
                            {ep.overview}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Full Cast Grid */}
          {details && details.cast.length > 0 && (
            <section className="space-y-3 border-t border-white/10 pt-6">
              <h3 className="text-base font-bold text-white">Top Cast</h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                {details.cast.slice(0, 8).map((member) => (
                  <div
                    key={member.id}
                    className="rounded-lg border border-white/10 bg-[#141414] px-3 py-2.5"
                  >
                    <p className="truncate text-xs font-semibold text-white">
                      {member.name}
                    </p>
                    <p className="truncate text-[11px] text-neutral-400">
                      {member.character}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* More Like This */}
          {details && details.similar.length > 0 && (
            <section className="space-y-4 border-t border-white/10 pt-6">
              <h3 className="text-lg font-bold text-white">More Like This</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {details.similar.slice(0, 6).map((sim) => {
                  const simImg = getTmdbImageUrl(
                    sim.backdropPath ?? sim.posterPath,
                    "w500"
                  );
                  return (
                    <button
                      key={`${sim.mediaType}-${sim.id}`}
                      type="button"
                      onClick={() => onSelectSimilar(sim)}
                      className="group overflow-hidden rounded-lg border border-white/10 bg-[#222222] text-left transition hover:border-white/40"
                    >
                      <div
                        className={`relative flex aspect-video items-end bg-gradient-to-br ${sim.accentGradient} p-3`}
                      >
                        {simImg && (
                          <Image
                            src={simImg}
                            alt={sim.title}
                            fill
                            sizes="(max-width: 640px) 100vw, 280px"
                            className="object-cover transition group-hover:scale-105"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                        <span className="relative z-10 line-clamp-1 text-sm font-bold text-white">
                          {sim.title}
                        </span>
                      </div>
                      <div className="space-y-1.5 p-3">
                        <div className="flex items-center gap-2 text-[11px] text-neutral-300">
                          <span className="rounded border border-white/25 px-1 py-0.5 text-[10px]">
                            {sim.maturityRating}
                          </span>
                          <span>{sim.releaseYear}</span>
                        </div>
                        <p className="line-clamp-2 text-xs text-neutral-400">
                          {sim.overview}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
