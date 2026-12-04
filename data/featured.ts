export type FeaturedEntry = {
  /** Normalized hostname (without protocol or www.) matched against live region sites */
  host: string;
  order: number;
};

/**
 * Explicitly curated featured website identifiers across categories.
 * Sites are only displayed when they actually exist in the active region's data.
 */
export const FEATURED_ENTRIES: FeaturedEntry[] = [
  { host: "1waves.gd", order: 1 },
  { host: "animepahe.pw", order: 2 },
  { host: "mangaball.net", order: 3 },
  { host: "streamed.pk", order: 4 },
  { host: "disneyplus.com", order: 5 },
  { host: "netflix.com", order: 6 },
];
