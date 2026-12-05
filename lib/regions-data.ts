import type { Category, Site, SiteStatus } from "@/types/directory";
import brData from "@/data/regions/br.json";
import deData from "@/data/regions/de.json";
import egData from "@/data/regions/eg.json";
import esData from "@/data/regions/es.json";
import fiData from "@/data/regions/fi.json";
import frData from "@/data/regions/fr.json";
import inData from "@/data/regions/in.json";
import itData from "@/data/regions/it.json";
import jpData from "@/data/regions/jp.json";
import krData from "@/data/regions/kr.json";
import kuData from "@/data/regions/ku.json";
import nlData from "@/data/regions/nl.json";
import plData from "@/data/regions/pl.json";
import ptData from "@/data/regions/pt.json";
import ruData from "@/data/regions/ru.json";
import usData from "@/data/regions/us.json";

export const SUPPORTED_REGION_IDS = [
  "us",
  "in",
  "de",
  "fr",
  "jp",
  "kr",
  "es",
  "it",
  "br",
  "ru",
  "pl",
  "nl",
  "pt",
  "fi",
  "eg",
  "ku",
] as const;

export type SupportedRegionId = (typeof SUPPORTED_REGION_IDS)[number];

const REGION_DATASETS: Record<SupportedRegionId, unknown> = {
  us: usData,
  in: inData,
  de: deData,
  fr: frData,
  jp: jpData,
  kr: krData,
  es: esData,
  it: itData,
  br: brData,
  ru: ruData,
  pl: plData,
  nl: nlData,
  pt: ptData,
  fi: fiData,
  eg: egData,
  ku: kuData,
};

// Relative logo paths in migrated datasets still resolve against tbcpl.lol until Phase 7 logo migration.
const LOGO_BASE = "https://tbcpl.lol";

type RawSite = {
  name?: unknown;
  url?: unknown;
  logo?: unknown;
  enabled?: unknown;
  featured?: unknown;
  addedAt?: unknown;
  status?: unknown;
};

type RawCategory = {
  name?: unknown;
  sites?: unknown;
};

type RawPayload = {
  categories?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeSiteUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== "string") {
    return null;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return null;
  }

  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed);
  if (hasScheme && !/^https?:\/\//i.test(trimmed)) {
    return null;
  }

  try {
    const parsed = new URL(hasScheme ? trimmed : `https://${trimmed}`);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

function normalizeLogoUrl(rawLogo: unknown): string | undefined {
  if (typeof rawLogo !== "string") {
    return undefined;
  }

  const trimmed = rawLogo.trim();
  if (!trimmed) {
    return undefined;
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return undefined;
  }

  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed);
  const candidate = hasScheme
    ? trimmed
    : `${LOGO_BASE}/${trimmed.replace(/^\.?\//, "")}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function parseSiteStatus(rawStatus: unknown): SiteStatus | undefined {
  if (rawStatus === "trusted" || rawStatus === "new" || rawStatus === "down") {
    return rawStatus;
  }
  return undefined;
}

export function parseSite(rawSite: unknown): Site | null {
  if (!isRecord(rawSite)) {
    return null;
  }

  const candidate = rawSite as RawSite;
  if (candidate.enabled === false) {
    return null;
  }

  if (typeof candidate.name !== "string" || !candidate.name.trim()) {
    return null;
  }

  const safeUrl = normalizeSiteUrl(candidate.url);
  if (!safeUrl) {
    return null;
  }

  const site: Site = {
    name: candidate.name.trim(),
    url: safeUrl,
  };

  const safeLogo = normalizeLogoUrl(candidate.logo);
  if (safeLogo) {
    site.logo = safeLogo;
  }

  if (typeof candidate.featured === "boolean") {
    site.featured = candidate.featured;
  }

  if (typeof candidate.addedAt === "string" && candidate.addedAt.trim()) {
    site.addedAt = candidate.addedAt.trim();
  }

  const safeStatus = parseSiteStatus(candidate.status);
  if (safeStatus) {
    site.status = safeStatus;
  }

  return site;
}

function parseCategories(payload: unknown): Category[] | null {
  if (!isRecord(payload)) {
    return null;
  }

  const { categories } = payload as RawPayload;
  if (!Array.isArray(categories)) {
    return null;
  }

  const result: Category[] = [];

  for (const rawCategory of categories) {
    if (!isRecord(rawCategory)) {
      continue;
    }

    const categoryObj = rawCategory as RawCategory;
    if (typeof categoryObj.name !== "string" || !categoryObj.name.trim()) {
      continue;
    }

    if (!Array.isArray(categoryObj.sites)) {
      continue;
    }

    const sites: Site[] = [];
    for (const rawSite of categoryObj.sites) {
      const parsed = parseSite(rawSite);
      if (parsed) {
        sites.push(parsed);
      }
    }

    result.push({
      name: categoryObj.name.trim(),
      sites,
    });
  }

  return result;
}

export function isSupportedRegion(
  regionId: string
): regionId is SupportedRegionId {
  return Object.prototype.hasOwnProperty.call(REGION_DATASETS, regionId);
}

/**
 * Loads, validates, and normalizes the repository-owned dataset for a supported region.
 */
export function getRegionCategories(
  regionId: SupportedRegionId
): Category[] | null {
  return parseCategories(REGION_DATASETS[regionId]);
}
