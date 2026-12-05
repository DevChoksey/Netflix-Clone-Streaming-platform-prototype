import type {
  BrowseCatalog,
  CatalogFilterType,
  CatalogRow,
  EpisodeItem,
  MediaDetails,
  MediaItem,
  MediaType,
} from "@/types/media";

interface FallbackEntry extends MediaItem {
  status: string;
  castNames: Array<{ name: string; role: string }>;
  creators: Array<{ name: string; job: string }>;
  similarIds: number[];
  episodes?: Array<{
    seasonNumber: number;
    episodeNumber: number;
    name: string;
    overview: string;
    runtime: number;
  }>;
}

const SAMPLE_STREAMS = [
  "https://media.w3.org/2010/05/bunny/trailer.mp4",
  "https://media.w3.org/2010/05/sintel/trailer.mp4",
  "/videos/sample.mp4",
  "/videos/sample.mp4",
];

const FALLBACK_ENTRIES: FallbackEntry[] = [
  {
    id: 90101,
    mediaType: "tv",
    title: "Crimson Meridian",
    tagline: "Every signal carries a memory.",
    overview:
      "When a deep-ocean telemetry station intercepts an encrypted broadcast from 1994, an oceanic systems engineer races against a tightening geopolitical blockade to decode who sent it.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2025-10-17",
    releaseYear: "2025",
    voteAverage: 8.7,
    voteCount: 4120,
    popularity: 98.4,
    genreIds: [18, 9648, 10765],
    genres: ["Drama", "Mystery", "Sci-Fi & Fantasy"],
    maturityRating: "TV-MA",
    adult: false,
    originalLanguage: "en",
    accentGradient: "from-[#991b1b] via-[#27090c] to-[#0d0d0d]",
    sampleVideoUrl: SAMPLE_STREAMS[2],
    seasonsCount: 2,
    status: "Returning Series",
    castNames: [
      { name: "Elena Vance", role: "Dr. Maya Lin" },
      { name: "Marcus Thorne", role: "Capt. Henrik Sol" },
      { name: "Priya Nair", role: "Ananya Rao" },
      { name: "Jonah Mercer", role: "Director Kael" },
    ],
    creators: [{ name: "S. K. Aravind", job: "Creator" }],
    similarIds: [90102, 90104, 90107, 90110],
    episodes: [
      {
        seasonNumber: 1,
        episodeNumber: 1,
        name: "Acoustic Shadow",
        overview:
          "A routine abyssal sensor sweep picks up a repeating mathematical chime beneath the Mariana trench.",
        runtime: 54,
      },
      {
        seasonNumber: 1,
        episodeNumber: 2,
        name: "Cold Thermocline",
        overview:
          "Maya isolates a voice signature inside the noise floor while naval helicopters arrive above Station 4.",
        runtime: 49,
      },
      {
        seasonNumber: 1,
        episodeNumber: 3,
        name: "Zero Buoyancy",
        overview:
          "An emergency dive uncovers an undocumented cable junction older than the facility itself.",
        runtime: 52,
      },
    ],
  },
  {
    id: 90102,
    mediaType: "movie",
    title: "Glass Horizon",
    tagline: "One heist. Zero margin for gravity.",
    overview:
      "A retired orbital salvage pilot agrees to one last recovery aboard a decommissioned solar array before it burns up in the upper atmosphere.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2025-07-11",
    releaseYear: "2025",
    voteAverage: 8.4,
    voteCount: 3180,
    popularity: 92.1,
    genreIds: [28, 878, 53],
    genres: ["Action", "Sci-Fi", "Thriller"],
    maturityRating: "PG-13",
    adult: false,
    originalLanguage: "en",
    accentGradient: "from-[#1d4ed8] via-[#0f172a] to-[#090d16]",
    sampleVideoUrl: SAMPLE_STREAMS[2],
    runtimeMinutes: 128,
    status: "Released",
    castNames: [
      { name: "Liam O'Connor", role: "Cole Reyes" },
      { name: "Sora Takahashi", role: "Commander Sato" },
      { name: "Nadia Al-Mansoor", role: "Flight Director" },
    ],
    creators: [{ name: "Claire Beaumont", job: "Director" }],
    similarIds: [90101, 90105, 90108, 90112],
  },
  {
    id: 90103,
    mediaType: "movie",
    title: "Lumi & The Paper Moon",
    tagline: "A storybook adventure stitched from starlight.",
    overview:
      "When the village lantern maker loses his brightest spark, young Lumi and a clockwork fox climb a floating staircase to borrow light from the paper moon.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2024-11-22",
    releaseYear: "2024",
    voteAverage: 8.6,
    voteCount: 2890,
    popularity: 88.5,
    genreIds: [16, 10751, 14],
    genres: ["Animation", "Family", "Fantasy"],
    maturityRating: "G",
    adult: false,
    originalLanguage: "en",
    accentGradient: "from-[#d97706] via-[#451a03] to-[#110b05]",
    sampleVideoUrl: SAMPLE_STREAMS[0],
    runtimeMinutes: 96,
    status: "Released",
    castNames: [
      { name: "Maya Patel", role: "Lumi (Voice)" },
      { name: "Oliver Reed", role: "Pip the Fox (Voice)" },
      { name: "Hannah Brooks", role: "Grandma Noor (Voice)" },
    ],
    creators: [{ name: "Kenji Mori", job: "Director" }],
    similarIds: [90106, 90109, 90111, 90114],
  },
  {
    id: 90104,
    mediaType: "tv",
    title: "Night Shift in Mumbai",
    tagline: "The city never sleeps, and neither do its secrets.",
    overview:
      "A sharp-witted emergency dispatcher and an investigative podcaster cross paths over a string of mysteriously rerouted midnight trains.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2025-02-14",
    releaseYear: "2025",
    voteAverage: 8.5,
    voteCount: 2450,
    popularity: 86.2,
    genreIds: [80, 18, 9648],
    genres: ["Crime", "Drama", "Mystery"],
    maturityRating: "TV-14",
    adult: false,
    originalLanguage: "hi",
    accentGradient: "from-[#be123c] via-[#310a18] to-[#0f0a0c]",
    sampleVideoUrl: SAMPLE_STREAMS[1],
    seasonsCount: 1,
    status: "Returning Series",
    castNames: [
      { name: "Rohan Verma", role: "Kabir Sen" },
      { name: "Aisha Kulkarni", role: "Meera Joshi" },
      { name: "Vikram Sethi", role: "Inspector Rao" },
    ],
    creators: [{ name: "Zoya Deshmukh", job: "Showrunner" }],
    similarIds: [90101, 90107, 90110, 90113],
    episodes: [
      {
        seasonNumber: 1,
        episodeNumber: 1,
        name: "Platform Zero",
        overview:
          "A ghost timetable appears on the central control board at 2:14 AM.",
        runtime: 46,
      },
      {
        seasonNumber: 1,
        episodeNumber: 2,
        name: "Red Signal",
        overview:
          "Meera tracks an anonymous tip to a shuttered signal tower in Dadar.",
        runtime: 44,
      },
    ],
  },
  {
    id: 90105,
    mediaType: "movie",
    title: "The Velvet Alibi",
    tagline: "Everyone in the room rehearsed the truth.",
    overview:
      "Inside an art deco hotel locked down by a winter storm, a forensic sound engineer detects an impossible discrepancy in the main suspect's voicemail.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2024-09-05",
    releaseYear: "2024",
    voteAverage: 8.1,
    voteCount: 1940,
    popularity: 81.9,
    genreIds: [9648, 53, 80],
    genres: ["Mystery", "Thriller", "Crime"],
    maturityRating: "R",
    adult: false,
    originalLanguage: "en",
    accentGradient: "from-[#6d28d9] via-[#1e1035] to-[#0b0912]",
    sampleVideoUrl: SAMPLE_STREAMS[1],
    runtimeMinutes: 114,
    status: "Released",
    castNames: [
      { name: "Claire Donovan", role: "Nora Hale" },
      { name: "Julian Cross", role: "Arthur Sterling" },
    ],
    creators: [{ name: "David Mercer", job: "Director" }],
    similarIds: [90102, 90104, 90108, 90113],
  },
  {
    id: 90106,
    mediaType: "tv",
    title: "Cloudhopper Academy",
    tagline: "First rule of flight school: never drop your snacks.",
    overview:
      "Four curious rookies learn weather-surfing, sky-map reading, and teamwork atop giant floating islands.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2025-03-21",
    releaseYear: "2025",
    voteAverage: 8.3,
    voteCount: 1620,
    popularity: 80.4,
    genreIds: [16, 10762, 10751],
    genres: ["Animation", "Kids", "Family"],
    maturityRating: "TV-Y",
    adult: false,
    originalLanguage: "en",
    accentGradient: "from-[#0284c7] via-[#0c2d48] to-[#08121b]",
    sampleVideoUrl: SAMPLE_STREAMS[0],
    seasonsCount: 2,
    status: "Returning Series",
    castNames: [
      { name: "Leo Kim", role: "Kai (Voice)" },
      { name: "Tessa Bloom", role: "Pippa (Voice)" },
    ],
    creators: [{ name: "Samira Bell", job: "Creator" }],
    similarIds: [90103, 90109, 90111, 90114],
    episodes: [
      {
        seasonNumber: 1,
        episodeNumber: 1,
        name: "Cumulus Cup",
        overview:
          "Kai tries to pass the hover-kite trial without waking the sleeping cloud whale.",
        runtime: 24,
      },
      {
        seasonNumber: 1,
        episodeNumber: 2,
        name: "Rainbow Tailwind",
        overview:
          "A storm front blows the class glider off course onto a forgotten island.",
        runtime: 24,
      },
    ],
  },
  {
    id: 90107,
    mediaType: "tv",
    title: "Silicon Ghosts",
    tagline: "You can delete a repository, not its consequences.",
    overview:
      "An open-source maintainer discovers a hidden kernel patch running inside global hospital routers and traces it back to her college roommate.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2025-05-02",
    releaseYear: "2025",
    voteAverage: 8.8,
    voteCount: 5100,
    popularity: 95.3,
    genreIds: [18, 10765, 53],
    genres: ["Drama", "Sci-Fi & Fantasy", "Thriller"],
    maturityRating: "TV-MA",
    adult: false,
    originalLanguage: "en",
    accentGradient: "from-[#047857] via-[#0a2920] to-[#08100e]",
    sampleVideoUrl: SAMPLE_STREAMS[2],
    seasonsCount: 3,
    status: "Returning Series",
    castNames: [
      { name: "Ava Chen", role: "Linnea Park" },
      { name: "Theo Brooks", role: "Devon Shaw" },
    ],
    creators: [{ name: "Hannah Sterling", job: "Creator" }],
    similarIds: [90101, 90104, 90110, 90112],
    episodes: [
      {
        seasonNumber: 1,
        episodeNumber: 1,
        name: "Checksum Zero",
        overview:
          "A two-line diff triggers alerts across three continents within six minutes.",
        runtime: 48,
      },
    ],
  },
  {
    id: 90108,
    mediaType: "movie",
    title: "Monsoon Express",
    tagline: "48 hours across flooded rails.",
    overview:
      "A veteran locomotive engineer and a rookie paramedic improvise every bridge crossing to deliver emergency medicine before the coastal dam overflows.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2024-08-15",
    releaseYear: "2024",
    voteAverage: 7.9,
    voteCount: 1850,
    popularity: 77.6,
    genreIds: [28, 12, 18],
    genres: ["Action", "Adventure", "Drama"],
    maturityRating: "PG-13",
    adult: false,
    originalLanguage: "en",
    accentGradient: "from-[#0f766e] via-[#132a29] to-[#0a1111]",
    sampleVideoUrl: SAMPLE_STREAMS[3],
    runtimeMinutes: 121,
    status: "Released",
    castNames: [
      { name: "Arjun Mehta", role: "Kabir Nair" },
      { name: "Sofia Morales", role: "Dr. Elena Cruz" },
    ],
    creators: [{ name: "R. Menon", job: "Director" }],
    similarIds: [90102, 90105, 90112, 90113],
  },
  {
    id: 90109,
    mediaType: "movie",
    title: "Biscuit & The Bakery Bandits",
    tagline: "Small paws. Big appetites.",
    overview:
      "A clumsy golden retriever teams up with three kitchen mice to save their neighborhood pastry shop from a snooty robotics inspector.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2024-06-07",
    releaseYear: "2024",
    voteAverage: 8.0,
    voteCount: 1420,
    popularity: 75.8,
    genreIds: [16, 35, 10751],
    genres: ["Animation", "Comedy", "Family"],
    maturityRating: "PG",
    adult: false,
    originalLanguage: "en",
    accentGradient: "from-[#db2777] via-[#4a102b] to-[#12090d]",
    sampleVideoUrl: SAMPLE_STREAMS[0],
    runtimeMinutes: 91,
    status: "Released",
    castNames: [
      { name: "Benny Grant", role: "Biscuit (Voice)" },
      { name: "Chloe Lin", role: "Chef Rosa (Voice)" },
    ],
    creators: [{ name: "Laura Vance", job: "Director" }],
    similarIds: [90103, 90106, 90111, 90114],
  },
  {
    id: 90110,
    mediaType: "tv",
    title: "Atlas of Lost Cities",
    tagline: "History is written beneath the canopy.",
    overview:
      "Combining lidar drone scans with local oral traditions, archaeologists uncover forgotten trade networks across rainforests, deserts, and sunken coastlines.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2024-04-22",
    releaseYear: "2024",
    voteAverage: 8.4,
    voteCount: 1320,
    popularity: 74.1,
    genreIds: [99, 36],
    genres: ["Documentary", "History"],
    maturityRating: "TV-PG",
    adult: false,
    originalLanguage: "en",
    accentGradient: "from-[#b45309] via-[#2e1a08] to-[#0f0b07]",
    sampleVideoUrl: SAMPLE_STREAMS[3],
    seasonsCount: 1,
    status: "Released",
    castNames: [{ name: "Dr. Samuel Osei", role: "Host" }],
    creators: [{ name: "National Archive Unit", job: "Producer" }],
    similarIds: [90101, 90103, 90106, 90114],
    episodes: [
      {
        seasonNumber: 1,
        episodeNumber: 1,
        name: "Canopy Grid",
        overview:
          "Laser pulses pierce dense jungle foliage to reveal 1,200 stone causeways.",
        runtime: 51,
      },
    ],
  },
  {
    id: 90111,
    mediaType: "tv",
    title: "Starlight Kitchen",
    tagline: "Midnight recipes with a dash of chaos.",
    overview:
      "Three mismatched roommates convert an old neon diner into a pop-up supper club where every dish helps guests reconcile a turning point in life.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2025-01-19",
    releaseYear: "2025",
    voteAverage: 8.2,
    voteCount: 1790,
    popularity: 79.3,
    genreIds: [35, 18],
    genres: ["Comedy", "Drama"],
    maturityRating: "TV-PG",
    adult: false,
    originalLanguage: "en",
    accentGradient: "from-[#ea580c] via-[#3b1507] to-[#110a07]",
    sampleVideoUrl: SAMPLE_STREAMS[0],
    seasonsCount: 2,
    status: "Returning Series",
    castNames: [
      { name: "Mina Cho", role: "Chef Yuna" },
      { name: "Daniel Hart", role: "Leo" },
    ],
    creators: [{ name: "Grace Park", job: "Creator" }],
    similarIds: [90103, 90106, 90109, 90114],
    episodes: [
      {
        seasonNumber: 1,
        episodeNumber: 1,
        name: "Soft-Boiled Truce",
        overview:
          "Opening night runs out of bowls twenty minutes before a food critic arrives.",
        runtime: 33,
      },
    ],
  },
  {
    id: 90112,
    mediaType: "movie",
    title: "Echo Protocol",
    tagline: "Trust nothing you hear twice.",
    overview:
      "An audio forensic analyst catches a synthetic voice double during a live diplomatic summit and has ninety minutes to verify who is actually in the room.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2025-04-04",
    releaseYear: "2025",
    voteAverage: 8.0,
    voteCount: 2050,
    popularity: 83.2,
    genreIds: [53, 878, 28],
    genres: ["Thriller", "Sci-Fi", "Action"],
    maturityRating: "PG-13",
    adult: false,
    originalLanguage: "en",
    accentGradient: "from-[#4338ca] via-[#17153b] to-[#0a0914]",
    sampleVideoUrl: SAMPLE_STREAMS[2],
    runtimeMinutes: 117,
    status: "Released",
    castNames: [
      { name: "Nora Lindqvist", role: "Dr. Clara Lind" },
      { name: "Devon Brooks", role: "Agent Reyes" },
    ],
    creators: [{ name: "Victor Hale", job: "Director" }],
    similarIds: [90102, 90105, 90107, 90108],
  },
  {
    id: 90113,
    mediaType: "movie",
    title: "Dead Reckoning Harbor",
    tagline: "The fog rolls in at high tide.",
    overview:
      "A coastal lighthouse keeper discovers an abandoned cargo vessel drifting without a crew—its logbook dated tomorrow.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2024-10-31",
    releaseYear: "2024",
    voteAverage: 7.8,
    voteCount: 1580,
    popularity: 73.4,
    genreIds: [27, 9648, 53],
    genres: ["Horror", "Mystery", "Thriller"],
    maturityRating: "R",
    adult: false,
    originalLanguage: "en",
    accentGradient: "from-[#7f1d1d] via-[#1f0a0a] to-[#0a0808]",
    sampleVideoUrl: SAMPLE_STREAMS[1],
    runtimeMinutes: 109,
    status: "Released",
    castNames: [
      { name: "Evan Cole", role: "Thomas Ward" },
      { name: "Iris Bennett", role: "Dr. Mara Stone" },
    ],
    creators: [{ name: "Gideon Vance", job: "Director" }],
    similarIds: [90104, 90105, 90108, 90112],
  },
  {
    id: 90114,
    mediaType: "movie",
    title: "Origami Robotics",
    tagline: "Fold your imagination.",
    overview:
      "Middle-school makers from around the world enter an engineering tournament where paper-thin robots must navigate an obstacle city.",
    posterPath: null,
    backdropPath: null,
    releaseDate: "2024-03-15",
    releaseYear: "2024",
    voteAverage: 8.2,
    voteCount: 1120,
    popularity: 71.5,
    genreIds: [99, 10751],
    genres: ["Documentary", "Family"],
    maturityRating: "G",
    adult: false,
    originalLanguage: "en",
    accentGradient: "from-[#0d9488] via-[#0e2a28] to-[#091111]",
    sampleVideoUrl: SAMPLE_STREAMS[0],
    runtimeMinutes: 88,
    status: "Released",
    castNames: [{ name: "Team Origami", role: "Themselves" }],
    creators: [{ name: "Anika Bose", job: "Director" }],
    similarIds: [90103, 90106, 90109, 90110],
  },
];

const KIDS_ALLOWED_RATINGS = new Set(["G", "TV-Y", "PG", "TV-PG"]);

function filterByProfileAndType(
  items: FallbackEntry[],
  filterType: CatalogFilterType,
  isKids: boolean
): FallbackEntry[] {
  return items.filter((item) => {
    if (filterType !== "all" && item.mediaType !== filterType) {
      return false;
    }
    if (isKids && !KIDS_ALLOWED_RATINGS.has(item.maturityRating)) {
      return false;
    }
    return true;
  });
}

function toPublicMediaItem(entry: FallbackEntry): MediaItem {
  return {
    id: entry.id,
    mediaType: entry.mediaType,
    title: entry.title,
    overview: entry.overview,
    tagline: entry.tagline,
    posterPath: entry.posterPath,
    backdropPath: entry.backdropPath,
    releaseDate: entry.releaseDate,
    releaseYear: entry.releaseYear,
    voteAverage: entry.voteAverage,
    voteCount: entry.voteCount,
    popularity: entry.popularity,
    genreIds: entry.genreIds,
    genres: entry.genres,
    maturityRating: entry.maturityRating,
    adult: entry.adult,
    originalLanguage: entry.originalLanguage,
    accentGradient: entry.accentGradient,
    trailerYoutubeKey: entry.trailerYoutubeKey,
    sampleVideoUrl: entry.sampleVideoUrl,
    runtimeMinutes: entry.runtimeMinutes,
    seasonsCount: entry.seasonsCount,
  };
}

export function buildFallbackCatalog({
  filterType,
  isKids,
}: {
  filterType: CatalogFilterType;
  isKids: boolean;
}): BrowseCatalog {
  const pool = filterByProfileAndType(FALLBACK_ENTRIES, filterType, isKids);
  const effectivePool = pool.length > 0 ? pool : FALLBACK_ENTRIES;
  const sortedByPopularity = [...effectivePool].sort(
    (a, b) => b.popularity - a.popularity
  );
  const sortedByRating = [...effectivePool].sort(
    (a, b) => b.voteAverage - a.voteAverage
  );

  const hero = toPublicMediaItem(sortedByPopularity[0]);

  const candidateRows: CatalogRow[] = [
    {
      id: "trending",
      title: isKids ? "Popular in Kids & Family" : "Trending Now",
      subtitle: "Fallback showcase catalog — add TMDB_API_KEY for live titles",
      layout: "backdrop",
      items: sortedByPopularity.slice(0, 10).map(toPublicMediaItem),
    },
    {
      id: "top-10",
      title: filterType === "tv" ? "Top 10 Series Today" : "Top 10 Titles Today",
      layout: "ranked",
      items: sortedByRating.slice(0, 10).map(toPublicMediaItem),
    },
    {
      id: "originals",
      title: filterType === "movie" ? "Featured Originals" : "Series & Originals",
      layout: "poster",
      items: effectivePool
        .filter((item) =>
          filterType === "movie" ? item.mediaType === "movie" : item.mediaType === "tv"
        )
        .concat(effectivePool)
        .filter(
          (item, index, arr) => arr.findIndex((x) => x.id === item.id) === index
        )
        .slice(0, 10)
        .map(toPublicMediaItem),
    },
    {
      id: "genre-spotlight",
      title: isKids ? "Animation & Discovery" : "Action, Mystery & Sci-Fi",
      layout: "backdrop",
      items: effectivePool
        .filter((item) =>
          isKids
            ? item.genreIds.some((g) => [16, 10751, 99].includes(g))
            : item.genreIds.some((g) => [28, 878, 9648, 53].includes(g))
        )
        .slice(0, 10)
        .map(toPublicMediaItem),
    },
    {
      id: "documentaries-comedy",
      title: "Documentaries & Feel-Good Picks",
      layout: "poster",
      items: effectivePool
        .filter((item) =>
          item.genreIds.some((g) => [99, 35, 10751].includes(g))
        )
        .slice(0, 10)
        .map(toPublicMediaItem),
    },
  ];
  const rows = candidateRows.filter((row) => row.items.length > 0);

  return {
    source: "fallback",
    filterType,
    hero,
    rows,
  };
}

export function searchFallbackItems(
  query: string,
  isKids: boolean
): MediaItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return filterByProfileAndType(FALLBACK_ENTRIES, "all", isKids)
    .filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.overview.toLowerCase().includes(q) ||
        item.genres.some((g) => g.toLowerCase().includes(q))
    )
    .map(toPublicMediaItem);
}

export function getFallbackMediaDetails(
  id: number,
  mediaType?: MediaType
): MediaDetails | null {
  const entry = FALLBACK_ENTRIES.find(
    (item) => item.id === id && (!mediaType || item.mediaType === mediaType)
  );
  if (!entry) return null;

  const seasonsMap = new Map<number, EpisodeItem[]>();
  for (const ep of entry.episodes ?? []) {
    const existing = seasonsMap.get(ep.seasonNumber) ?? [];
    existing.push({
      id: entry.id * 100 + ep.episodeNumber,
      episodeNumber: ep.episodeNumber,
      seasonNumber: ep.seasonNumber,
      name: ep.name,
      overview: ep.overview,
      stillPath: null,
      runtime: ep.runtime,
      airDate: entry.releaseDate,
      voteAverage: entry.voteAverage,
    });
    seasonsMap.set(ep.seasonNumber, existing);
  }

  const seasons = Array.from(seasonsMap.entries()).map(([seasonNum, eps]) => ({
    id: entry.id * 10 + seasonNum,
    seasonNumber: seasonNum,
    name: `Season ${seasonNum}`,
    overview: entry.overview,
    episodeCount: eps.length,
    airDate: entry.releaseDate,
    posterPath: null,
  }));

  const similar = entry.similarIds
    .map((simId) => FALLBACK_ENTRIES.find((x) => x.id === simId))
    .filter((x): x is FallbackEntry => Boolean(x))
    .map(toPublicMediaItem);

  return {
    ...toPublicMediaItem(entry),
    status: entry.status,
    cast: entry.castNames.map((member, index) => ({
      id: entry.id + index + 1,
      name: member.name,
      character: member.role,
      profilePath: null,
    })),
    creatorsOrDirectors: entry.creators.map((creator, index) => ({
      id: entry.id + 50 + index,
      name: creator.name,
      job: creator.job,
    })),
    videos: [],
    similar,
    seasons,
    initialEpisodes: seasonsMap.get(1) ?? [],
  };
}
