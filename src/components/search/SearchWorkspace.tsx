"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, Search, Sparkles, X } from "lucide-react";
import { MediaDetailModal } from "@/components/browse/MediaDetailModal";
import { MovieCard } from "@/components/browse/MovieCard";
import type { MediaItem } from "@/types/media";

interface SearchWorkspaceProps {
  initialQuery: string;
  initialResults: MediaItem[];
  initialSource: "tmdb" | "fallback";
  isKids: boolean;
}

const STANDARD_SUGGESTIONS = [
  "Sci-Fi",
  "Mystery",
  "Action",
  "Comedy",
  "Documentary",
  "Thriller",
];

const KIDS_SUGGESTIONS = [
  "Animation",
  "Family",
  "Adventure",
  "Comedy",
  "Documentary",
];

export function SearchWorkspace({
  initialQuery,
  initialResults,
  initialSource,
  isKids,
}: SearchWorkspaceProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<MediaItem[]>(initialResults);
  const [source, setSource] = useState<"tmdb" | "fallback">(initialSource);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);

  const handleQueryChange = (nextValue: string) => {
    setQuery(nextValue);
    if (!nextValue.trim()) {
      setResults([]);
      setLoading(false);
    }
  };

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/movies/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            source: "tmdb" | "fallback";
            results: MediaItem[];
          };
          setResults(data.results);
          setSource(data.source);
        }
      } catch {
        // Request aborted or failed cleanly
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 320);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handlePlay = (item: MediaItem) => {
    const target =
      item.mediaType === "tv"
        ? `/watch/tv/${item.id}?season=1&episode=1`
        : `/watch/movie/${item.id}`;
    router.push(target);
  };

  const suggestions = isKids ? KIDS_SUGGESTIONS : STANDARD_SUGGESTIONS;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pb-20 pt-28 sm:px-8">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Search Catalog
          </h1>
          <span className="text-xs text-neutral-400">
            Source:{" "}
            <strong className="text-neutral-200">
              {source === "tmdb" ? "TMDB Live" : "Fallback Showcase"}
            </strong>
            {isKids ? " · Kids Filter Active" : ""}
          </span>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            autoFocus
            placeholder="Search movies, series, genres, or keywords..."
            aria-label="Search movies and TV shows"
            className="w-full rounded-xl border border-white/15 bg-[#1b1b1b] py-3.5 pl-12 pr-12 text-sm text-white placeholder-neutral-500 outline-none transition focus:border-white/50 focus:bg-[#222222] sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => handleQueryChange("")}
              aria-label="Clear search query"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-neutral-400">
            <Sparkles className="h-3.5 w-3.5 text-[#e50914]" />
            <span>Try:</span>
          </span>
          {suggestions.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => handleQueryChange(tag)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                query.toLowerCase() === tag.toLowerCase()
                  ? "border-white bg-white font-semibold text-black"
                  : "border-white/15 bg-white/5 text-neutral-300 hover:border-white/40 hover:text-white"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2.5 text-sm text-neutral-300">
          <Loader2 className="h-4 w-4 animate-spin text-[#e50914]" />
          <span>Searching titles...</span>
        </div>
      ) : !query.trim() ? (
        <div className="rounded-xl border border-white/10 bg-[#181818] p-10 text-center">
          <p className="text-sm text-neutral-300">
            Start typing above or pick a quick genre chip to explore titles.
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#181818] p-10 text-center">
          <p className="text-sm font-medium text-white">
            No matching titles found for &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-xs text-neutral-400">
            Try another keyword, title name, or genre.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs font-medium text-neutral-400">
            Showing {results.length}{" "}
            {results.length === 1 ? "result" : "results"} for &ldquo;
            {query.trim()}&rdquo;
          </p>
          <div className="flex flex-wrap gap-4 sm:gap-5">
            {results.map((item) => (
              <MovieCard
                key={`${item.mediaType}-${item.id}`}
                item={item}
                layout="poster"
                onSelect={setSelectedItem}
                onPlay={handlePlay}
              />
            ))}
          </div>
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
