"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { MediaItem, MediaType } from "@/types/media";

interface WatchlistContextValue {
  items: MediaItem[];
  isInWatchlist: (id: number, mediaType: MediaType) => boolean;
  isSaving: (id: number, mediaType: MediaType) => boolean;
  toggleWatchlist: (item: MediaItem) => Promise<void>;
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

function makeKey(id: number, mediaType: MediaType): string {
  return `${mediaType}:${id}`;
}

export function WatchlistProvider({
  initialItems,
  children,
}: {
  initialItems: MediaItem[];
  children: ReactNode;
}) {
  const [items, setItems] = useState<MediaItem[]>(initialItems);
  const [pendingKeys, setPendingKeys] = useState<Record<string, boolean>>({});

  const keySet = useMemo(
    () => new Set(items.map((item) => makeKey(item.id, item.mediaType))),
    [items]
  );

  const isInWatchlist = useCallback(
    (id: number, mediaType: MediaType) => keySet.has(makeKey(id, mediaType)),
    [keySet]
  );

  const isSaving = useCallback(
    (id: number, mediaType: MediaType) => Boolean(pendingKeys[makeKey(id, mediaType)]),
    [pendingKeys]
  );

  const toggleWatchlist = useCallback(
    async (item: MediaItem) => {
      const key = makeKey(item.id, item.mediaType);
      if (pendingKeys[key]) return;

      const currentlySaved = keySet.has(key);
      const previousItems = items;

      setPendingKeys((prev) => ({ ...prev, [key]: true }));

      // Optimistic update
      if (currentlySaved) {
        setItems((prev) =>
          prev.filter(
            (entry) => !(entry.id === item.id && entry.mediaType === item.mediaType)
          )
        );
      } else {
        setItems((prev) => [item, ...prev]);
      }

      try {
        const res = currentlySaved
          ? await fetch(
              `/api/watchlist?tmdbId=${item.id}&mediaType=${item.mediaType}`,
              { method: "DELETE" }
            )
          : await fetch("/api/watchlist", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                tmdbId: item.id,
                mediaType: item.mediaType,
                title: item.title,
                posterPath: item.posterPath,
                backdropPath: item.backdropPath,
                releaseYear: item.releaseYear,
                voteAverage: item.voteAverage,
              }),
            });

        if (!res.ok) {
          setItems(previousItems);
        }
      } catch {
        setItems(previousItems);
      } finally {
        setPendingKeys((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }
    },
    [items, keySet, pendingKeys]
  );

  const value = useMemo(
    () => ({
      items,
      isInWatchlist,
      isSaving,
      toggleWatchlist,
    }),
    [items, isInWatchlist, isSaving, toggleWatchlist]
  );

  return (
    <WatchlistContext.Provider value={value}>
      {children}
    </WatchlistContext.Provider>
  );
}

export function useOptionalWatchlist() {
  return useContext(WatchlistContext);
}
