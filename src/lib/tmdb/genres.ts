import type { MediaType } from "@/types/media";

export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export type TmdbImageSize =
  | "w185"
  | "w342"
  | "w500"
  | "w780"
  | "w1280"
  | "original";

export function getTmdbImageUrl(
  path: string | null | undefined,
  size: TmdbImageSize = "w500"
): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${TMDB_IMAGE_BASE}/${size}${normalized}`;
}

const MOVIE_GENRES: Record<number, string> = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
};

const TV_GENRES: Record<number, string> = {
  10759: "Action & Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  10762: "Kids",
  9648: "Mystery",
  10763: "News",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
  37: "Western",
};

export const MATURE_GENRE_IDS = new Set([27, 80, 53, 10752, 10768]);
export const KIDS_FRIENDLY_GENRE_IDS = new Set([16, 10751, 10762, 12, 35, 14]);

export function mapGenreIds(
  genreIds: number[],
  mediaType: MediaType
): string[] {
  const dict = mediaType === "tv" ? TV_GENRES : MOVIE_GENRES;
  return genreIds
    .map((id) => dict[id] ?? MOVIE_GENRES[id] ?? TV_GENRES[id])
    .filter((label): label is string => Boolean(label));
}

const ACCENT_PALETTES = [
  "from-[#8f060d] via-[#2a080c] to-[#111111]",
  "from-[#1e3a8a] via-[#111827] to-[#0b0f19]",
  "from-[#065f46] via-[#0f1f1c] to-[#0d1110]",
  "from-[#7c2d12] via-[#27140d] to-[#120d0b]",
  "from-[#581c87] via-[#1e1033] to-[#0f0b17]",
  "from-[#9f1239] via-[#2d0c19] to-[#120b0e]",
];

export function pickAccentGradient(tmdbId: number): string {
  return ACCENT_PALETTES[Math.abs(tmdbId) % ACCENT_PALETTES.length];
}
