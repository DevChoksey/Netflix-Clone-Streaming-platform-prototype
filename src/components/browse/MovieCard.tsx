"use client";

import Image from "next/image";
import { useState } from "react";
import { Check, Info, Play, Plus, X } from "lucide-react";
import { useOptionalWatchlist } from "@/components/browse/WatchlistContext";
import { getTmdbImageUrl } from "@/lib/tmdb/genres";
import type { CarouselLayout, MediaItem } from "@/types/media";

interface MovieCardProps {
  item: MediaItem;
  layout: CarouselLayout;
  rank?: number;
  progressPercent?: number;
  resumeTag?: string;
  onSelect: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onRemoveHistory?: (item: MediaItem) => void;
}

export function MovieCard({
  item,
  layout,
  rank,
  progressPercent,
  resumeTag,
  onSelect,
  onPlay,
  onRemoveHistory,
}: MovieCardProps) {
  const [imageError, setImageError] = useState(false);
  const watchlist = useOptionalWatchlist();
  const inWatchlist = watchlist?.isInWatchlist(item.id, item.mediaType) ?? false;

  const isLandscape = layout === "backdrop";
  const isRanked = layout === "ranked" && typeof rank === "number";
  const rawImagePath = isLandscape
    ? item.backdropPath ?? item.posterPath
    : item.posterPath ?? item.backdropPath;
  const imageUrl = !imageError
    ? getTmdbImageUrl(rawImagePath, isLandscape ? "w780" : "w500")
    : null;

  const matchPercent =
    item.voteAverage > 0 ? Math.min(99, Math.max(68, Math.round(item.voteAverage * 10 + 9))) : 92;

  const cardSurface = (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(item);
        }
      }}
      className={`group relative cursor-pointer overflow-hidden rounded-md border border-white/10 bg-[#181818] transition duration-300 ease-out hover:z-20 hover:scale-105 hover:border-white/40 hover:shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
        isLandscape
          ? "aspect-video w-[240px] sm:w-[275px]"
          : isRanked
            ? "aspect-[2/3] w-[132px] sm:w-[152px]"
            : "aspect-[2/3] w-[150px] sm:w-[175px]"
      }`}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={item.title}
          fill
          sizes={
            isLandscape
              ? "(max-width: 640px) 240px, 275px"
              : "(max-width: 640px) 150px, 175px"
          }
          onError={() => setImageError(true)}
          className="object-cover transition duration-300 group-hover:brightness-75"
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col justify-between bg-gradient-to-br ${item.accentGradient} p-3.5`}
        >
          <div className="flex items-center justify-between">
            <span className="flex h-5 w-5 items-center justify-center rounded-sm bg-[#e50914] text-[10px] font-black text-white">
              N
            </span>
            <span className="rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-medium text-neutral-200">
              {item.maturityRating}
            </span>
          </div>

          <div className="space-y-1">
            <p className="line-clamp-2 text-sm font-bold leading-snug text-white">
              {item.title}
            </p>
            <p className="text-[11px] text-neutral-300">
              {item.releaseYear} · {item.genres[0] ?? item.mediaType.toUpperCase()}
            </p>
          </div>
        </div>
      )}

      {/* Hover Overlay Controls */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/95 via-black/40 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        {onRemoveHistory && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemoveHistory(item);
            }}
            aria-label={`Remove ${item.title} from Continue Watching`}
            title="Remove from Continue Watching"
            className="pointer-events-auto absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-neutral-300 transition hover:bg-black hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        <div className="pointer-events-auto mb-2 flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPlay(item);
            }}
            aria-label={`Play ${item.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition hover:bg-neutral-200"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
          </button>

          {watchlist && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                void watchlist.toggleWatchlist(item);
              }}
              aria-label={
                inWatchlist
                  ? `Remove ${item.title} from My List`
                  : `Add ${item.title} to My List`
              }
              title={inWatchlist ? "Remove from My List" : "Add to My List"}
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                inWatchlist
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                  : "border-white/50 bg-black/60 text-white hover:border-white"
              }`}
            >
              {inWatchlist ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(item);
            }}
            aria-label={`More info about ${item.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/50 bg-black/60 text-white transition hover:border-white"
          >
            <Info className="h-3.5 w-3.5" />
          </button>
        </div>

        <p className="truncate text-xs font-bold text-white">{item.title}</p>
        <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-neutral-300">
          {resumeTag ? (
            <span className="font-semibold text-[#ff6b72]">{resumeTag}</span>
          ) : (
            <span className="font-semibold text-emerald-400">
              {matchPercent}%
            </span>
          )}
          <span>•</span>
          <span>{item.maturityRating}</span>
          {item.genres[0] && (
            <>
              <span>•</span>
              <span className="truncate">{item.genres[0]}</span>
            </>
          )}
        </div>
      </div>

      {/* Continue Watching Red Progress Bar */}
      {typeof progressPercent === "number" && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/25">
          <div
            className="h-full bg-[#e50914]"
            style={{ width: `${Math.min(100, Math.max(4, progressPercent))}%` }}
          />
        </div>
      )}
    </div>
  );

  if (!isRanked) {
    return cardSurface;
  }

  return (
    <div className="flex shrink-0 items-end">
      <svg
        viewBox="0 0 110 150"
        className="-mr-4 h-[135px] w-[76px] shrink-0 select-none sm:-mr-5 sm:h-[168px] sm:w-[95px]"
        aria-hidden="true"
      >
        <text
          x="50%"
          y="132"
          textAnchor="middle"
          fill="#141414"
          stroke="#595959"
          strokeWidth="4.5"
          fontSize="136"
          fontWeight="900"
          fontFamily="system-ui, sans-serif"
        >
          {rank}
        </text>
      </svg>
      {cardSurface}
    </div>
  );
}
