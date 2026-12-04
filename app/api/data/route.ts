import { NextRequest } from "next/server";
import type { Category, Site } from "@/types/directory";

const REGION_FILES: Record<string, string> = {
  us: "links.json",
  in: "links.INDIA.json",
  de: "links.GERMANY.json",
  fr: "links.FRANCE.json",
  jp: "links.JAPAN.json",
  kr: "links.SOUTHKOREA.json",
  es: "links.SPAIN.json",
  it: "links.ITALY.json",
  br: "links.BRAZIL.json",
  ru: "links.RUSSIA.json",
  pl: "links.POLAND.json",
  nl: "links.NETHERLANDS.json",
  pt: "links.PORTUGAL.json",
  fi: "links.FINLAND.json",
  eg: "links.EGYPT.json",
  ku: "links.KURDISTAN.json",
};

const GITHUB_BASE =
  "https://raw.githubusercontent.com/N3rdmade/TBCPL/main/public";

const LOGO_BASE = "https://tbcpl.lol";
const UPSTREAM_TIMEOUT_MS = 8000;
const REVALIDATE_SECONDS = 300;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

const CACHE_HEADERS = {
  "Cache-Control": `public, s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=${REVALIDATE_SECONDS * 2}`,
};

type UpstreamSite = {
  name?: unknown;
  url?: unknown;
  logo?: unknown;
  enabled?: unknown;
  featured?: unknown;
  addedAt?: unknown;
};

type UpstreamCategory = {
  name?: unknown;
  sites?: unknown;
};

type UpstreamPayload = {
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

function parseSite(rawSite: unknown): Site | null {
  if (!isRecord(rawSite)) {
    return null;
  }

  const candidate = rawSite as UpstreamSite;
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

  return site;
}

function parseCategories(payload: unknown): Category[] | null {
  if (!isRecord(payload)) {
    return null;
  }

  const { categories } = payload as UpstreamPayload;
  if (!Array.isArray(categories)) {
    return null;
  }

  const result: Category[] = [];

  for (const rawCategory of categories) {
    if (!isRecord(rawCategory)) {
      continue;
    }

    const categoryObj = rawCategory as UpstreamCategory;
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

export async function GET(request: NextRequest) {
  try {
    const rawRegion =
      request.nextUrl.searchParams.get("region")?.trim().toLowerCase() || "us";

    if (!Object.prototype.hasOwnProperty.call(REGION_FILES, rawRegion)) {
      return Response.json(
        { error: "Unsupported region" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const fileName = REGION_FILES[rawRegion];
    const url =
      fileName === "links.json"
        ? `${GITHUB_BASE}/links.json`
        : `${GITHUB_BASE}/Region-Links/${encodeURIComponent(fileName)}`;

    const res = await fetch(url, {
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });

    if (!res.ok) {
      return Response.json(
        { error: "Upstream region data unavailable" },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    let payload: unknown;
    try {
      payload = await res.json();
    } catch {
      return Response.json(
        { error: "Invalid upstream region data format" },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    const categories = parseCategories(payload);
    if (!categories) {
      return Response.json(
        { error: "Malformed upstream region data" },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    return Response.json(
      { categories },
      { status: 200, headers: CACHE_HEADERS }
    );
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
      return Response.json(
        { error: "Upstream region data request timed out" },
        { status: 504, headers: NO_STORE_HEADERS }
      );
    }

    return Response.json(
      { error: "Failed to fetch region data" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
