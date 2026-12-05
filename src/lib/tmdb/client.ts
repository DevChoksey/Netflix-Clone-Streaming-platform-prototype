import {
  buildFallbackCatalog,
  getFallbackMediaDetails,
  searchFallbackItems,
} from "@/lib/tmdb/fallback";
import {
  MATURE_GENRE_IDS,
  mapGenreIds,
  pickAccentGradient,
} from "@/lib/tmdb/genres";
import type {
  BrowseCatalog,
  CastMember,
  CatalogFilterType,
  CatalogRow,
  CrewMember,
  EpisodeItem,
  MediaDetails,
  MediaItem,
  MediaType,
  SeasonSummary,
  VideoClip,
} from "@/types/media";

const TMDB_API_BASE = "https://api.themoviedb.org/3";

interface TmdbListResponse {
  results?: TmdbRawItem[];
}

interface TmdbRawItem {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  genre_ids?: number[];
  adult?: boolean;
  original_language?: string;
}

interface TmdbVideosResponse {
  results?: Array<{
    id?: string;
    key: string;
    name?: string;
    site: string;
    type: string;
    official?: boolean;
  }>;
}

interface TmdbDetailResponse extends TmdbRawItem {
  tagline?: string;
  status?: string;
  runtime?: number;
  number_of_seasons?: number;
  genres?: Array<{ id: number; name: string }>;
  created_by?: Array<{ id: number; name: string }>;
  seasons?: Array<{
    id: number;
    season_number: number;
    name: string;
    overview?: string;
    episode_count: number;
    air_date?: string | null;
    poster_path?: string | null;
  }>;
  videos?: TmdbVideosResponse;
  credits?: {
    cast?: Array<{
      id: number;
      name: string;
      character?: string;
      profile_path?: string | null;
    }>;
    crew?: Array<{
      id: number;
      name: string;
      job?: string;
    }>;
  };
  similar?: TmdbListResponse;
  release_dates?: {
    results?: Array<{
      iso_3166_1: string;
      release_dates?: Array<{ certification?: string }>;
    }>;
  };
  content_ratings?: {
    results?: Array<{
      iso_3166_1: string;
      rating?: string;
    }>;
  };
}

interface TmdbSeasonResponse {
  episodes?: Array<{
    id: number;
    episode_number: number;
    season_number: number;
    name: string;
    overview?: string;
    still_path?: string | null;
    runtime?: number | null;
    air_date?: string | null;
    vote_average?: number;
  }>;
}

const DEFAULT_SAMPLE_STREAM =
  "https://media.w3.org/2010/05/sintel/trailer.mp4";

function getTmdbCredential(): string | null {
  if (typeof window !== "undefined") {
    throw new Error("TMDB client must only be executed on the server.");
  }
  const raw = process.env.TMDB_API_KEY?.trim();
  return raw && raw.length > 0 ? raw : null;
}

async function fetchTmdbJson<T>(
  endpoint: string,
  params: Record<string, string> = {}
): Promise<T | null> {
  const credential = getTmdbCredential();
  if (!credential) return null;

  const isBearerToken = credential.includes(".") && credential.length > 40;
  const url = new URL(`${TMDB_API_BASE}${endpoint}`);
  url.searchParams.set("language", "en-US");

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  if (!isBearerToken) {
    url.searchParams.set("api_key", credential);
  }

  try {
    const response = await fetch(url.toString(), {
      headers: isBearerToken
        ? {
            Authorization: `Bearer ${credential}`,
            Accept: "application/json",
          }
        : { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function inferMaturityRating(
  genreIds: number[],
  mediaType: MediaType,
  adult: boolean
): string {
  if (adult) return mediaType === "tv" ? "TV-MA" : "R";
  if (genreIds.some((id) => id === 10762)) return "TV-Y";
  if (genreIds.some((id) => id === 10751 || id === 16)) {
    return mediaType === "tv" ? "TV-PG" : "PG";
  }
  if (genreIds.some((id) => MATURE_GENRE_IDS.has(id))) {
    return mediaType === "tv" ? "TV-MA" : "R";
  }
  return mediaType === "tv" ? "TV-14" : "PG-13";
}

function normalizeTmdbItem(
  raw: TmdbRawItem,
  fallbackType: MediaType
): MediaItem | null {
  if (!raw || typeof raw.id !== "number") return null;
  if (raw.media_type === "person") return null;

  const mediaType: MediaType =
    raw.media_type === "tv" || raw.media_type === "movie"
      ? raw.media_type
      : fallbackType;

  const title = (raw.title ?? raw.name ?? "").trim();
  if (!title) return null;

  const releaseDate = raw.release_date ?? raw.first_air_date ?? "";
  const releaseYear = releaseDate ? releaseDate.slice(0, 4) : "TBA";
  const genreIds = Array.isArray(raw.genre_ids) ? raw.genre_ids : [];
  const adult = Boolean(raw.adult);

  return {
    id: raw.id,
    mediaType,
    title,
    originalTitle: raw.original_title ?? raw.original_name,
    overview:
      raw.overview?.trim() ||
      "Detailed synopsis is being updated for this title.",
    posterPath: raw.poster_path ?? null,
    backdropPath: raw.backdrop_path ?? null,
    releaseDate,
    releaseYear,
    voteAverage:
      typeof raw.vote_average === "number"
        ? Number(raw.vote_average.toFixed(1))
        : 0,
    voteCount: raw.vote_count ?? 0,
    popularity: raw.popularity ?? 0,
    genreIds,
    genres: mapGenreIds(genreIds, mediaType),
    maturityRating: inferMaturityRating(genreIds, mediaType, adult),
    adult,
    originalLanguage: raw.original_language ?? "en",
    accentGradient: pickAccentGradient(raw.id),
  };
}

function normalizeList(
  payload: TmdbListResponse | null,
  fallbackType: MediaType,
  isKids: boolean
): MediaItem[] {
  if (!payload?.results) return [];

  const seen = new Set<string>();
  const items: MediaItem[] = [];

  for (const raw of payload.results) {
    const item = normalizeTmdbItem(raw, fallbackType);
    if (!item) continue;

    if (isKids) {
      if (item.adult) continue;
      if (item.genreIds.some((id) => MATURE_GENRE_IDS.has(id))) continue;
    }

    const dedupeKey = `${item.mediaType}:${item.id}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    items.push(item);
  }

  return items;
}

async function fetchTrailerKey(
  id: number,
  mediaType: MediaType
): Promise<string | undefined> {
  const videos = await fetchTmdbJson<TmdbVideosResponse>(
    `/${mediaType}/${id}/videos`
  );
  const results = videos?.results ?? [];
  const preferred =
    results.find(
      (v) => v.site === "YouTube" && v.type === "Trailer" && v.official
    ) ??
    results.find((v) => v.site === "YouTube" && v.type === "Trailer") ??
    results.find((v) => v.site === "YouTube");

  return preferred?.key;
}

interface RowBlueprint {
  id: string;
  title: string;
  subtitle?: string;
  layout: CatalogRow["layout"];
  endpoint: string;
  params?: Record<string, string>;
  mediaType: MediaType;
}

function getRowBlueprints(
  filterType: CatalogFilterType,
  isKids: boolean
): RowBlueprint[] {
  if (isKids) {
    const kidsRows: RowBlueprint[] = [];

    if (filterType !== "movie") {
      kidsRows.push({
        id: "kids-series",
        title: "Kids & Family Series",
        layout: "backdrop",
        endpoint: "/discover/tv",
        params: {
          with_genres: "10762,16",
          sort_by: "popularity.desc",
          include_adult: "false",
        },
        mediaType: "tv",
      });
    }

    if (filterType !== "tv") {
      kidsRows.push({
        id: "kids-movies",
        title: "Family Movie Night",
        layout: "poster",
        endpoint: "/discover/movie",
        params: {
          with_genres: "10751,16",
          certification_country: "US",
          "certification.lte": "PG",
          sort_by: "popularity.desc",
          include_adult: "false",
        },
        mediaType: "movie",
      });
    }

    kidsRows.push({
      id: "kids-top-10",
      title: "Top 10 Animated Favorites",
      layout: "ranked",
      endpoint: filterType === "tv" ? "/discover/tv" : "/discover/movie",
      params: {
        with_genres: "16",
        sort_by: "vote_average.desc",
        "vote_count.gte": "200",
        include_adult: "false",
      },
      mediaType: filterType === "tv" ? "tv" : "movie",
    });

    kidsRows.push({
      id: "kids-comedy",
      title: "Family Comedy & Adventure",
      layout: "backdrop",
      endpoint: filterType === "tv" ? "/discover/tv" : "/discover/movie",
      params: {
        with_genres: "35,10751",
        sort_by: "popularity.desc",
        include_adult: "false",
      },
      mediaType: filterType === "tv" ? "tv" : "movie",
    });

    return kidsRows;
  }

  if (filterType === "tv") {
    return [
      {
        id: "trending-tv",
        title: "Trending Series Now",
        layout: "backdrop",
        endpoint: "/trending/tv/week",
        mediaType: "tv",
      },
      {
        id: "top-10-tv",
        title: "Top 10 Series Today",
        layout: "ranked",
        endpoint: "/tv/popular",
        mediaType: "tv",
      },
      {
        id: "netflix-originals-tv",
        title: "Netflix Original Series",
        layout: "poster",
        endpoint: "/discover/tv",
        params: { with_networks: "213", sort_by: "popularity.desc" },
        mediaType: "tv",
      },
      {
        id: "top-rated-tv",
        title: "Critically Acclaimed Series",
        layout: "backdrop",
        endpoint: "/tv/top_rated",
        mediaType: "tv",
      },
      {
        id: "scifi-tv",
        title: "Sci-Fi & Fantasy Worlds",
        layout: "poster",
        endpoint: "/discover/tv",
        params: { with_genres: "10765", sort_by: "popularity.desc" },
        mediaType: "tv",
      },
      {
        id: "crime-tv",
        title: "Crime & Mystery Dramas",
        layout: "backdrop",
        endpoint: "/discover/tv",
        params: { with_genres: "80,9648", sort_by: "popularity.desc" },
        mediaType: "tv",
      },
    ];
  }

  if (filterType === "movie") {
    return [
      {
        id: "trending-movies",
        title: "Trending Movies Now",
        layout: "backdrop",
        endpoint: "/trending/movie/week",
        mediaType: "movie",
      },
      {
        id: "top-10-movies",
        title: "Top 10 Movies Today",
        layout: "ranked",
        endpoint: "/movie/popular",
        mediaType: "movie",
      },
      {
        id: "top-rated-movies",
        title: "Critically Acclaimed Cinema",
        layout: "poster",
        endpoint: "/movie/top_rated",
        mediaType: "movie",
      },
      {
        id: "action-movies",
        title: "High-Octane Action",
        layout: "backdrop",
        endpoint: "/discover/movie",
        params: { with_genres: "28,12", sort_by: "popularity.desc" },
        mediaType: "movie",
      },
      {
        id: "scifi-thriller-movies",
        title: "Sci-Fi & Mind-Bending Thrillers",
        layout: "poster",
        endpoint: "/discover/movie",
        params: { with_genres: "878,53", sort_by: "popularity.desc" },
        mediaType: "movie",
      },
      {
        id: "comedy-movies",
        title: "Comedy Picks",
        layout: "backdrop",
        endpoint: "/discover/movie",
        params: { with_genres: "35", sort_by: "popularity.desc" },
        mediaType: "movie",
      },
    ];
  }

  return [
    {
      id: "trending-all",
      title: "Trending Now",
      layout: "backdrop",
      endpoint: "/trending/all/week",
      mediaType: "movie",
    },
    {
      id: "top-10",
      title: "Top 10 Titles Today",
      layout: "ranked",
      endpoint: "/trending/all/day",
      mediaType: "movie",
    },
    {
      id: "netflix-originals",
      title: "Netflix Originals",
      layout: "poster",
      endpoint: "/discover/tv",
      params: { with_networks: "213", sort_by: "popularity.desc" },
      mediaType: "tv",
    },
    {
      id: "top-rated-movies",
      title: "Acclaimed Feature Films",
      layout: "backdrop",
      endpoint: "/movie/top_rated",
      mediaType: "movie",
    },
    {
      id: "action-scifi",
      title: "Action & Sci-Fi",
      layout: "poster",
      endpoint: "/discover/movie",
      params: { with_genres: "28,878", sort_by: "popularity.desc" },
      mediaType: "movie",
    },
    {
      id: "crime-mystery",
      title: "Crime & Psychological Thrillers",
      layout: "backdrop",
      endpoint: "/discover/tv",
      params: { with_genres: "80,9648", sort_by: "popularity.desc" },
      mediaType: "tv",
    },
    {
      id: "comedy-docs",
      title: "Comedies & Documentaries",
      layout: "poster",
      endpoint: "/discover/movie",
      params: { with_genres: "35,99", sort_by: "popularity.desc" },
      mediaType: "movie",
    },
  ];
}

export async function getBrowseCatalog({
  filterType = "all",
  isKids = false,
}: {
  filterType?: CatalogFilterType;
  isKids?: boolean;
}): Promise<BrowseCatalog> {
  if (!getTmdbCredential()) {
    return buildFallbackCatalog({ filterType, isKids });
  }

  const blueprints = getRowBlueprints(filterType, isKids);
  const responses = await Promise.allSettled(
    blueprints.map((bp) => fetchTmdbJson<TmdbListResponse>(bp.endpoint, bp.params))
  );

  const rows: CatalogRow[] = [];
  for (let i = 0; i < blueprints.length; i++) {
    const bp = blueprints[i];
    const settled = responses[i];
    if (settled.status !== "fulfilled" || !settled.value) continue;

    const items = normalizeList(settled.value, bp.mediaType, isKids);
    if (items.length === 0) continue;

    rows.push({
      id: bp.id,
      title: bp.title,
      subtitle: bp.subtitle,
      layout: bp.layout,
      items: bp.layout === "ranked" ? items.slice(0, 10) : items.slice(0, 18),
    });
  }

  if (rows.length === 0) {
    return buildFallbackCatalog({ filterType, isKids });
  }

  const heroCandidate =
    rows[0].items.find((item) => Boolean(item.backdropPath) && item.overview.length > 40) ??
    rows[0].items[0];

  const trailerKey = await fetchTrailerKey(
    heroCandidate.id,
    heroCandidate.mediaType
  );

  return {
    source: "tmdb",
    filterType,
    hero: {
      ...heroCandidate,
      trailerYoutubeKey: trailerKey,
      sampleVideoUrl: DEFAULT_SAMPLE_STREAM,
    },
    rows,
  };
}

function extractCertification(
  detail: TmdbDetailResponse,
  mediaType: MediaType,
  genreIds: number[]
): string {
  const priorityCountries = ["US", "IN", "GB"];

  if (mediaType === "movie") {
    const groups = detail.release_dates?.results ?? [];
    for (const country of priorityCountries) {
      const match = groups.find((g) => g.iso_3166_1 === country);
      const cert = match?.release_dates?.find(
        (rd) => rd.certification && rd.certification.trim().length > 0
      )?.certification;
      if (cert) return cert.trim();
    }
  } else {
    const groups = detail.content_ratings?.results ?? [];
    for (const country of priorityCountries) {
      const cert = groups.find(
        (g) => g.iso_3166_1 === country && g.rating && g.rating.trim().length > 0
      )?.rating;
      if (cert) return cert.trim();
    }
  }

  return inferMaturityRating(genreIds, mediaType, Boolean(detail.adult));
}

function normalizeVideos(videos?: TmdbVideosResponse): VideoClip[] {
  const raw = videos?.results ?? [];
  const filtered = raw.filter((v) => v.site === "YouTube" && Boolean(v.key));
  const sorted = [...filtered].sort((a, b) => {
    const score = (v: typeof a) =>
      (v.type === "Trailer" ? 4 : v.type === "Teaser" ? 2 : 1) +
      (v.official ? 2 : 0);
    return score(b) - score(a);
  });

  return sorted.slice(0, 6).map((v, idx) => ({
    id: v.id ?? `${v.key}-${idx}`,
    key: v.key,
    name: v.name ?? v.type,
    site: v.site,
    type: v.type,
    official: Boolean(v.official),
  }));
}

export async function getTvSeasonEpisodes(
  tvId: number,
  seasonNumber: number
): Promise<EpisodeItem[]> {
  if (!Number.isInteger(tvId) || tvId <= 0 || !Number.isInteger(seasonNumber) || seasonNumber < 0) {
    return [];
  }

  const fallback = getFallbackMediaDetails(tvId, "tv");
  if (fallback) {
    return fallback.initialEpisodes.filter(
      (ep) => ep.seasonNumber === seasonNumber
    );
  }

  if (!getTmdbCredential()) {
    return [];
  }

  const data = await fetchTmdbJson<TmdbSeasonResponse>(
    `/tv/${tvId}/season/${seasonNumber}`
  );
  if (!data?.episodes) return [];

  return data.episodes.map((ep) => ({
    id: ep.id,
    episodeNumber: ep.episode_number,
    seasonNumber: ep.season_number,
    name: ep.name || `Episode ${ep.episode_number}`,
    overview: ep.overview?.trim() || "Episode synopsis coming soon.",
    stillPath: ep.still_path ?? null,
    runtime: ep.runtime ?? null,
    airDate: ep.air_date ?? null,
    voteAverage:
      typeof ep.vote_average === "number"
        ? Number(ep.vote_average.toFixed(1))
        : 0,
  }));
}

export async function getMediaDetails(
  id: number,
  mediaType: MediaType,
  isKids = false
): Promise<MediaDetails | null> {
  if (!Number.isInteger(id) || id <= 0) return null;

  const fallbackMatch = getFallbackMediaDetails(id, mediaType);
  if (fallbackMatch) {
    return fallbackMatch;
  }

  if (!getTmdbCredential()) {
    return null;
  }

  const appendField =
    mediaType === "movie"
      ? "videos,credits,similar,release_dates"
      : "videos,credits,similar,content_ratings";

  const detail = await fetchTmdbJson<TmdbDetailResponse>(
    `/${mediaType}/${id}`,
    { append_to_response: appendField }
  );

  if (!detail) {
    return null;
  }

  const genreObjs = Array.isArray(detail.genres) ? detail.genres : [];
  const genreIds =
    genreObjs.length > 0
      ? genreObjs.map((g) => g.id)
      : Array.isArray(detail.genre_ids)
        ? detail.genre_ids
        : [];
  const genres =
    genreObjs.length > 0
      ? genreObjs.map((g) => g.name)
      : mapGenreIds(genreIds, mediaType);

  const releaseDate = detail.release_date ?? detail.first_air_date ?? "";
  const releaseYear = releaseDate ? releaseDate.slice(0, 4) : "TBA";
  const title = (detail.title ?? detail.name ?? "").trim() || "Untitled";
  const videos = normalizeVideos(detail.videos);
  const trailerKey = videos[0]?.key;

  const cast: CastMember[] = (detail.credits?.cast ?? [])
    .slice(0, 12)
    .map((member) => ({
      id: member.id,
      name: member.name,
      character: member.character || "Cast",
      profilePath: member.profile_path ?? null,
    }));

  const creatorsOrDirectors: CrewMember[] =
    mediaType === "tv" && (detail.created_by?.length ?? 0) > 0
      ? (detail.created_by ?? []).slice(0, 4).map((creator) => ({
          id: creator.id,
          name: creator.name,
          job: "Creator",
        }))
      : (detail.credits?.crew ?? [])
          .filter((member) =>
            ["Director", "Screenplay", "Writer", "Executive Producer"].includes(
              member.job ?? ""
            )
          )
          .slice(0, 4)
          .map((member) => ({
            id: member.id,
            name: member.name,
            job: member.job ?? "Crew",
          }));

  const rawSeasons = (detail.seasons ?? []).filter(
    (s) => s.season_number >= 1 || (detail.seasons?.length ?? 0) === 1
  );
  const seasons: SeasonSummary[] = rawSeasons.map((s) => ({
    id: s.id,
    seasonNumber: s.season_number,
    name: s.name || `Season ${s.season_number}`,
    overview: s.overview?.trim() || "",
    episodeCount: s.episode_count ?? 0,
    airDate: s.air_date ?? null,
    posterPath: s.poster_path ?? null,
  }));

  const firstSeasonNumber = seasons[0]?.seasonNumber;
  const initialEpisodes =
    mediaType === "tv" && firstSeasonNumber !== undefined
      ? await getTvSeasonEpisodes(id, firstSeasonNumber)
      : [];

  return {
    id: detail.id,
    mediaType,
    title,
    originalTitle: detail.original_title ?? detail.original_name,
    tagline: detail.tagline?.trim() || undefined,
    overview:
      detail.overview?.trim() ||
      "Detailed synopsis is being updated for this title.",
    posterPath: detail.poster_path ?? null,
    backdropPath: detail.backdrop_path ?? null,
    releaseDate,
    releaseYear,
    voteAverage:
      typeof detail.vote_average === "number"
        ? Number(detail.vote_average.toFixed(1))
        : 0,
    voteCount: detail.vote_count ?? 0,
    popularity: detail.popularity ?? 0,
    genreIds,
    genres,
    maturityRating: extractCertification(detail, mediaType, genreIds),
    adult: Boolean(detail.adult),
    originalLanguage: detail.original_language ?? "en",
    accentGradient: pickAccentGradient(detail.id),
    trailerYoutubeKey: trailerKey,
    sampleVideoUrl: DEFAULT_SAMPLE_STREAM,
    runtimeMinutes: detail.runtime ?? undefined,
    seasonsCount: detail.number_of_seasons ?? (seasons.length || undefined),
    status: detail.status ?? "Released",
    cast,
    creatorsOrDirectors,
    videos,
    similar: normalizeList(detail.similar ?? null, mediaType, isKids).slice(
      0,
      12
    ),
    seasons,
    initialEpisodes,
  };
}

export async function searchMedia(
  query: string,
  isKids = false
): Promise<{ source: "tmdb" | "fallback"; results: MediaItem[] }> {
  const trimmed = query.trim();
  if (!trimmed) {
    return {
      source: getTmdbCredential() ? "tmdb" : "fallback",
      results: [],
    };
  }

  if (!getTmdbCredential()) {
    return {
      source: "fallback",
      results: searchFallbackItems(trimmed, isKids),
    };
  }

  const payload = await fetchTmdbJson<TmdbListResponse>("/search/multi", {
    query: trimmed,
    include_adult: "false",
    page: "1",
  });

  if (!payload) {
    return {
      source: "fallback",
      results: searchFallbackItems(trimmed, isKids),
    };
  }

  return {
    source: "tmdb",
    results: normalizeList(payload, "movie", isKids).slice(0, 24),
  };
}
