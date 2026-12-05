"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MovieCard } from "@/components/browse/MovieCard";
import type { CatalogRow, MediaItem } from "@/types/media";

interface MovieRowProps {
  row: CatalogRow;
  onSelect: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
}

export function MovieRow({ row, onSelect, onPlay }: MovieRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollRow = (direction: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.round(el.clientWidth * 0.78);
    el.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  return (
    <section className="group/row relative space-y-2.5">
      <div className="mx-auto flex max-w-7xl items-baseline justify-between px-4 sm:px-8">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="text-base font-bold tracking-tight text-white sm:text-xl">
            {row.title}
          </h2>
          {row.subtitle && (
            <span className="text-xs text-neutral-400">{row.subtitle}</span>
          )}
        </div>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => scrollRow("left")}
          aria-label={`Scroll ${row.title} left`}
          className="absolute bottom-2 left-0 top-2 z-30 hidden w-11 items-center justify-center bg-black/55 text-white opacity-0 backdrop-blur-sm transition hover:bg-black/80 group-hover/row:opacity-100 md:flex"
        >
          <ChevronLeft className="h-7 w-7" />
        </button>

        <div
          ref={scrollerRef}
          className="no-scrollbar flex gap-3 overflow-x-auto scroll-smooth px-4 py-3 sm:gap-3.5 sm:px-8"
        >
          {row.items.map((item, idx) => (
            <MovieCard
              key={`${row.id}-${item.mediaType}-${item.id}`}
              item={item}
              layout={row.layout}
              rank={row.layout === "ranked" ? idx + 1 : undefined}
              onSelect={onSelect}
              onPlay={onPlay}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollRow("right")}
          aria-label={`Scroll ${row.title} right`}
          className="absolute bottom-2 right-0 top-2 z-30 hidden w-11 items-center justify-center bg-black/55 text-white opacity-0 backdrop-blur-sm transition hover:bg-black/80 group-hover/row:opacity-100 md:flex"
        >
          <ChevronRight className="h-7 w-7" />
        </button>
      </div>
    </section>
  );
}
