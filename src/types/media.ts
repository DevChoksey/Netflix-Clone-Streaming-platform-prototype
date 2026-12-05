export type MediaType = "movie" | "tv";

export type CatalogFilterType = "all" | "tv" | "movie";

export interface MediaItem {
  id: number;
  mediaType: MediaType;
  title: string;
  originalTitle?: string;
  overview: string;
  tagline?: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  releaseYear: string;
  voteAverage: number;
  voteCount: number;
  popularity: number;
  genreIds: number[];
  genres: string[];
  maturityRating: string;
  adult: boolean;
  originalLanguage: string;
  accentGradient: string;
  trailerYoutubeKey?: string;
  sampleVideoUrl?: string;
  runtimeMinutes?: number;
  seasonsCount?: number;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
}

export interface VideoClip {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface EpisodeItem {
  id: number;
  episodeNumber: number;
  seasonNumber: number;
  name: string;
  overview: string;
  stillPath: string | null;
  runtime: number | null;
  airDate: string | null;
  voteAverage: number;
}

export interface SeasonSummary {
  id: number;
  seasonNumber: number;
  name: string;
  overview: string;
  episodeCount: number;
  airDate: string | null;
  posterPath: string | null;
}

export interface MediaDetails extends MediaItem {
  status: string;
  cast: CastMember[];
  creatorsOrDirectors: CrewMember[];
  videos: VideoClip[];
  similar: MediaItem[];
  seasons: SeasonSummary[];
  initialEpisodes: EpisodeItem[];
}

export type CarouselLayout = "poster" | "backdrop" | "ranked";

export interface CatalogRow {
  id: string;
  title: string;
  subtitle?: string;
  layout: CarouselLayout;
  items: MediaItem[];
}

export interface BrowseCatalog {
  source: "tmdb" | "fallback";
  filterType: CatalogFilterType;
  hero: MediaItem;
  rows: CatalogRow[];
}

export interface ContinueWatchingItem extends MediaItem {
  seasonNumber: number;
  episodeNumber: number;
  progressSeconds: number;
  durationSeconds: number;
  progressPercent: number;
  lastWatchedAt: string;
}
