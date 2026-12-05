"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, KeyRound, Sparkles, X } from "lucide-react";
import { HeroBanner } from "@/components/browse/HeroBanner";
import { MediaDetailModal } from "@/components/browse/MediaDetailModal";
import { MovieCard } from "@/components/browse/MovieCard";
import { MovieRow } from "@/components/browse/MovieRow";
import { useOptionalWatchlist } from "@/components/browse/WatchlistContext";
import type {
  BrowseCatalog,
  ContinueWatchingItem,
  MediaItem,
} from "@/types/media";

interface BrowseFeedProps {
  catalog: BrowseCatalog;
  initialContinueWatching: ContinueWatchingItem[];
  profileName: string;
  isKids: boolean;
}

export function BrowseFeed({
  catalog,
  initialContinueWatching,
  profileName,
  isKids,
}: BrowseFeedProps) {
  const router = useRouter();
  const watchlist = useOptionalWatchlist();
  const continueScrollerRef = useRef<HTMLDivElement>(null);

  const [continueWatching, setContinueWatching] = useState<
    ContinueWatchingItem[]
  >(initialContinueWatching);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const handlePlay = (item: MediaItem) => {
    const target =
      item.mediaType === "tv"
        ? `/watch/tv/${item.id}?season=1&episode=1`
        : `/watch/movie/${item.id}`;
    router.push(target);
  };

  const handleResumePlay = (item: ContinueWatchingItem) => {
    const target =
      item.mediaType === "tv"
        ? `/watch/tv/${item.id}?season=${Math.max(1, item.seasonNumber)}&episode=${Math.max(1, item.episodeNumber)}`
        : `/watch/movie/${item.id}`;
    router.push(target);
  };

  const handleRemoveHistory = async (item: MediaItem) => {
    const previous = continueWatching;
    setContinueWatching((prev) =>
      prev.filter(
        (entry) => !(entry.id === item.id && entry.mediaType === item.mediaType)
      )
    );

    try {
      const res = await fetch(
        `/api/history?tmdbId=${item.id}&mediaType=${item.mediaType}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        setContinueWatching(previous);
      }
    } catch {
      setContinueWatching(previous);
    }
  };

  const scrollContinueRow = (direction: "left" | "right") => {
    const el = continueScrollerRef.current;
    if (!el) return;
    const distance = Math.round(el.clientWidth * 0.78);
    el.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  const myListItems = watchlist?.items ?? [];

  return (
    <div className="pb-20">
      <HeroBanner
        item={catalog.hero}
        onSelect={setSelectedItem}
        onPlay={handlePlay}
      />

      <div className="relative z-20 -mt-14 space-y-8 sm:-mt-20">
        {catalog.source === "fallback" && !bannerDismissed && (
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-500/35 bg-[#181818]/90 px-4 py-3 text-xs text-neutral-200 shadow-lg backdrop-blur-md">
              <div className="flex items-start gap-2.5">
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <p className="leading-relaxed text-neutral-300">
                  <strong className="text-white">Fallback Catalog Mode:</strong>{" "}
                  Add <code className="text-amber-200">TMDB_API_KEY</code> in{" "}
                  <code className="text-neutral-100">.env.local</code> and restart{" "}
                  <code className="text-neutral-100">npm run dev</code> for live
                  TMDB posters, trailers, and full cast data.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Dismiss TMDB notice"
                className="rounded p-1 text-neutral-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {isKids && (
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-1 text-xs font-medium text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                Showing Kids &amp; Family catalog for{" "}
                <strong>{profileName}</strong>
              </span>
            </div>
          </div>
        )}

        {/* Continue Watching Row (synced from watch_history) */}
        {continueWatching.length > 0 && (
          <section className="group/row relative space-y-2.5">
            <div className="mx-auto flex max-w-7xl items-baseline justify-between px-4 sm:px-8">
              <h2 className="text-base font-bold tracking-tight text-white sm:text-xl">
                Continue Watching for {profileName}
              </h2>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => scrollContinueRow("left")}
                aria-label="Scroll Continue Watching left"
                className="absolute bottom-2 left-0 top-2 z-30 hidden w-11 items-center justify-center bg-black/55 text-white opacity-0 backdrop-blur-sm transition hover:bg-black/80 group-hover/row:opacity-100 md:flex"
              >
                <ChevronLeft className="h-7 w-7" />
              </button>

              <div
                ref={continueScrollerRef}
                className="no-scrollbar flex gap-3 overflow-x-auto scroll-smooth px-4 py-3 sm:gap-3.5 sm:px-8"
              >
                {continueWatching.map((item) => (
                  <MovieCard
                    key={`cw-${item.mediaType}-${item.id}`}
                    item={item}
                    layout="backdrop"
                    progressPercent={item.progressPercent}
                    resumeTag={
                      item.mediaType === "tv" && item.seasonNumber > 0
                        ? `S${item.seasonNumber}:E${item.episodeNumber}`
                        : `${item.progressPercent}% watched`
                    }
                    onSelect={setSelectedItem}
                    onPlay={() => handleResumePlay(item)}
                    onRemoveHistory={(target) => void handleRemoveHistory(target)}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => scrollContinueRow("right")}
                aria-label="Scroll Continue Watching right"
                className="absolute bottom-2 right-0 top-2 z-30 hidden w-11 items-center justify-center bg-black/55 text-white opacity-0 backdrop-blur-sm transition hover:bg-black/80 group-hover/row:opacity-100 md:flex"
              >
                <ChevronRight className="h-7 w-7" />
              </button>
            </div>
          </section>
        )}

        {/* My List Row (reactively updated via WatchlistContext) */}
        {myListItems.length > 0 && (
          <div id="my-list" className="space-y-1">
            <MovieRow
              row={{
                id: "my-list-row",
                title: "My List",
                layout: "poster",
                items: myListItems,
              }}
              onSelect={setSelectedItem}
              onPlay={handlePlay}
            />
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
              <Link
                href="/my-list"
                className="text-xs font-medium text-neutral-400 hover:text-white hover:underline"
              >
                View all {myListItems.length} saved titles →
              </Link>
            </div>
          </div>
        )}

        {catalog.rows.map((row) => (
          <MovieRow
            key={row.id}
            row={row}
            onSelect={setSelectedItem}
            onPlay={handlePlay}
          />
        ))}
      </div>

      {selectedItem && (
        <MediaDetailModal
          key={`${selectedItem.mediaType}-${selectedItem.id}`}
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onSelectSimilar={(sim) => setSelectedItem(sim)}
        />
      )}
    </div>
  );
}
