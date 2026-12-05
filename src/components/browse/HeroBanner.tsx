"use client";

import Image from "next/image";
import { useState } from "react";
import { Check, Info, Play, Plus, Sparkles } from "lucide-react";
import { useOptionalWatchlist } from "@/components/browse/WatchlistContext";
import { getTmdbImageUrl } from "@/lib/tmdb/genres";
import type { MediaItem } from "@/types/media";

interface HeroBannerProps {
  item: MediaItem;
  onSelect: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
}

export function HeroBanner({ item, onSelect, onPlay }: HeroBannerProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const watchlist = useOptionalWatchlist();
  const inWatchlist = watchlist?.isInWatchlist(item.id, item.mediaType) ?? false;
  const saving = watchlist?.isSaving(item.id, item.mediaType) ?? false;
  const backdropUrl = !imageFailed
    ? getTmdbImageUrl(item.backdropPath, "w1280")
    : null;
  const matchPercent =
    item.voteAverage > 0 ? Math.min(99, Math.max(68, Math.round(item.voteAverage * 10 + 9))) : 94;

  return (
    <section className="relative flex min-h-[72vh] w-full items-end overflow-hidden bg-[#141414] pb-24 pt-28 sm:min-h-[82vh] sm:pb-32">
      {/* Backdrop visual or stylized fallback canvas */}
      {backdropUrl ? (
        <Image
          src={backdropUrl}
          alt={item.title}
          fill
          priority
          sizes="100vw"
          onError={() => setImageFailed(true)}
          className="object-cover object-center"
        />
      ) : (
        <div
          className={`absolute inset-0 bg-gradient-to-br ${item.accentGradient}`}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.12),transparent_50%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px]"
          />
        </div>
      )}

      {/* Netflix cinematic readability vignettes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/65 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/35 to-black/40"
      />

      {/* Foreground metadata & actions */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-8">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-neutral-200">
            <span className="flex h-5 w-5 items-center justify-center rounded-sm bg-[#e50914] text-[11px] font-black text-white">
              N
            </span>
            <span>{item.mediaType === "tv" ? "Series" : "Film"}</span>
            {item.trailerYoutubeKey && (
              <span className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] font-medium tracking-normal text-neutral-100 backdrop-blur-sm">
                <Sparkles className="h-3 w-3 text-amber-300" />
                Trailer Ready
              </span>
            )}
          </div>

          <h1 className="text-4xl font-black tracking-tight text-white drop-shadow-lg sm:text-6xl">
            {item.title}
          </h1>

          {item.tagline && (
            <p className="text-sm font-medium italic text-neutral-200/90">
              &ldquo;{item.tagline}&rdquo;
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-neutral-200 sm:text-sm">
            <span className="font-bold text-emerald-400">{matchPercent}% Match</span>
            <span className="text-neutral-400">•</span>
            <span>{item.releaseYear}</span>
            <span className="rounded border border-white/40 px-1.5 py-0.5 text-[11px] font-semibold">
              {item.maturityRating}
            </span>
            {item.seasonsCount ? (
              <span>
                {item.seasonsCount} {item.seasonsCount === 1 ? "Season" : "Seasons"}
              </span>
            ) : item.runtimeMinutes ? (
              <span>
                {Math.floor(item.runtimeMinutes / 60)}h {item.runtimeMinutes % 60}m
              </span>
            ) : null}
            {item.genres.length > 0 && (
              <>
                <span className="text-neutral-400">•</span>
                <span className="text-neutral-300">
                  {item.genres.slice(0, 3).join(" · ")}
                </span>
              </>
            )}
          </div>

          <p className="line-clamp-3 max-w-xl text-sm leading-relaxed text-neutral-200 sm:text-base">
            {item.overview}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onPlay(item)}
              className="inline-flex items-center gap-2 rounded-md bg-white px-6 py-2.5 text-sm font-bold text-black transition hover:bg-white/85 sm:px-7 sm:py-3 sm:text-base"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>Play</span>
            </button>

            <button
              type="button"
              onClick={() => onSelect(item)}
              className="inline-flex items-center gap-2 rounded-md bg-neutral-500/50 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-neutral-500/70 sm:px-6 sm:py-3 sm:text-base"
            >
              <Info className="h-5 w-5" />
              <span>More Info</span>
            </button>

            {watchlist && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void watchlist.toggleWatchlist(item)}
                className={`inline-flex items-center gap-2 rounded-md border px-4 py-2.5 text-sm font-semibold backdrop-blur-md transition sm:px-5 sm:py-3 sm:text-base ${
                  inWatchlist
                    ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30"
                    : "border-white/35 bg-black/45 text-white hover:border-white hover:bg-black/65"
                }`}
              >
                {inWatchlist ? (
                  <>
                    <Check className="h-5 w-5" />
                    <span>In My List</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-5 w-5" />
                    <span>My List</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
