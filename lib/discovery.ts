import type { Category, Site } from "@/types/directory";
import { FEATURED_ENTRIES } from "@/data/featured";
import { getExternalSiteUrl } from "@/lib/url";

export type DiscoverySite = Site & {
  categoryName: string;
};

function normalizeHost(rawUrl: string): string {
  try {
    const parsed = new URL(getExternalSiteUrl(rawUrl));
    return parsed.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return rawUrl
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split("/")[0];
  }
}

export function getFeaturedSites(
  categories: Category[],
  maxItems = 6
): DiscoverySite[] {
  if (categories.length === 0) {
    return [];
  }

  const orderByHost = new Map<string, number>();
  for (const entry of FEATURED_ENTRIES) {
    orderByHost.set(entry.host.toLowerCase(), entry.order);
  }

  const matched = new Map<string, DiscoverySite>();

  for (const category of categories) {
    for (const site of category.sites) {
      const host = normalizeHost(site.url);
      if (orderByHost.has(host) && !matched.has(host)) {
        matched.set(host, {
          ...site,
          featured: true,
          categoryName: category.name,
        });
      }
    }
  }

  return Array.from(matched.entries())
    .sort(
      ([hostA], [hostB]) =>
        (orderByHost.get(hostA) ?? Number.MAX_SAFE_INTEGER) -
        (orderByHost.get(hostB) ?? Number.MAX_SAFE_INTEGER)
    )
    .slice(0, maxItems)
    .map(([, site]) => site);
}

export function getRecentlyAddedSites(
  categories: Category[],
  maxItems = 6
): DiscoverySite[] {
  if (categories.length === 0) {
    return [];
  }

  const seenHosts = new Set<string>();
  const datedSites: Array<{ site: DiscoverySite; timestamp: number }> = [];

  for (const category of categories) {
    for (const site of category.sites) {
      if (!site.addedAt) {
        continue;
      }

      const timestamp = Date.parse(site.addedAt);
      if (Number.isNaN(timestamp)) {
        continue;
      }

      const host = normalizeHost(site.url);
      if (seenHosts.has(host)) {
        continue;
      }

      seenHosts.add(host);
      datedSites.push({
        site: {
          ...site,
          categoryName: category.name,
        },
        timestamp,
      });
    }
  }

  return datedSites
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, maxItems)
    .map((entry) => entry.site);
}
