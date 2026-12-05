export const MATURITY_RATINGS = [
  "G",
  "TV-Y",
  "PG",
  "TV-PG",
  "PG-13",
  "TV-14",
  "R",
  "TV-MA",
] as const;

export type MaturityRating = (typeof MATURITY_RATINGS)[number];

export const MATURITY_LABELS: Record<MaturityRating, string> = {
  G: "G — All Ages",
  "TV-Y": "TV-Y — Young Kids",
  PG: "PG — Parental Guidance",
  "TV-PG": "TV-PG — Family Guidance",
  "PG-13": "PG-13 — Teens 13+",
  "TV-14": "TV-14 — Teens 14+",
  R: "R — Mature 17+",
  "TV-MA": "TV-MA — All Maturity Levels",
};

export function isValidMaturityRating(value: string): value is MaturityRating {
  return (MATURITY_RATINGS as readonly string[]).includes(value);
}

export function normalizeMaturityForKids(
  requested: string,
  isKids: boolean
): MaturityRating {
  if (isKids) {
    return requested === "G" || requested === "TV-Y" || requested === "PG" || requested === "TV-PG"
      ? requested
      : "TV-PG";
  }
  return isValidMaturityRating(requested) ? requested : "TV-MA";
}
