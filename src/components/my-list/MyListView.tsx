"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bookmark, Film } from "lucide-react";
import { MediaDetailModal } from "@/components/browse/MediaDetailModal";
import { MovieCard } from "@/components/browse/MovieCard";
import { useOptionalWatchlist } from "@/components/browse/WatchlistContext";
import type { MediaItem } from "@/types/media";

interface MyListViewProps {
  profileName: string;
}

export function MyListView({ profileName }: MyListViewProps) {
  const router = useRouter();
  const watchlist = useOptionalWatchlist();
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);

  const items = watchlist?.items ?? [];

  const handlePlay = (item: MediaItem) => {
    const target =
      item.mediaType === "tv"
        ? `/watch/tv/${item.id}?season=1&episode=1`
        : `/watch/movie/${item.id}`;
    router.push(target);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pb-20 pt-28 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#e50914]">
            <Bookmark className="h-3.5 w-3.5" />
            <span>Personal Watchlist</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            My List — {profileName}
          </h1>
        </div>
        <span className="text-xs text-neutral-400">
          {items.length} {items.length === 1 ? "title" : "titles"} saved
        </span>
      </div>

      {items.length === 0 ? (
        <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-white/10 bg-[#181818] p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-neutral-400">
            <Film className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-white">
            Your My List is empty
          </h2>
          <p className="text-sm text-neutral-400">
            Click the <strong className="text-white">+</strong> button on any
            movie, series, or hero banner to save it to {profileName}&apos;s
            list.
          </p>
          <Link
            href="/browse"
            className="inline-block rounded-md bg-[#e50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#f40612]"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="flex flex-wrap gap-4 sm:gap-5">
          {items.map((item) => (
            <MovieCard
              key={`${item.mediaType}-${item.id}`}
              item={item}
              layout="poster"
              onSelect={setSelectedItem}
              onPlay={handlePlay}
            />
          ))}
        </div>
      )}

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
