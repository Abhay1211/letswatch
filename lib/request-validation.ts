export const REQUEST_CATEGORIES = [
  "Movies & Shows",
  "Anime",
  "Manga",
  "Live TV & Sports",
  "Paid",
  "Apps",
  "Other",
] as const;

export type RequestCategory = (typeof REQUEST_CATEGORIES)[number];

export const REQUEST_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 80,
  URL_MAX: 500,
  NOTES_MAX: 500,
  PAYLOAD_MAX_BYTES: 4096,
} as const;

export type NormalizedUrlResult =
  | {
      ok: true;
      url: string;
      normalizedUrl: string;
      normalizedHost: string;
    }
  | {
      ok: false;
      error: string;
    };

export type RequestFieldErrors = {
  name?: string;
  url?: string;
  category?: string;
  region?: string;
  notes?: string;
};

function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, " ");
}

function isDisallowedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, "");

  if (
    lower === "localhost" ||
    lower.endsWith(".localhost") ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }

  // IPv6 loopback, link-local, or unique-local addresses
  if (
    lower === "::1" ||
    lower === "::" ||
    lower.startsWith("fe80:") ||
    lower.startsWith("fc") ||
    lower.startsWith("fd")
  ) {
    return true;
  }

  // IPv4 private, loopback, link-local, or unspecified ranges
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Validates and canonically normalizes an HTTP(S) website URL.
 * Handles scheme stripping, lowercase IDN Punycode conversion, www. stripping,
 * default port removal, trailing slash normalization, fragment removal, and sorted query params.
 */
export function normalizeSubmittedUrl(rawUrl: string): NormalizedUrlResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, error: "Website URL is required." };
  }

  if (trimmed.length > REQUEST_LIMITS.URL_MAX) {
    return {
      ok: false,
      error: `Website URL must be ${REQUEST_LIMITS.URL_MAX} characters or fewer.`,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false,
      error: "Enter a valid URL starting with http:// or https://.",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      ok: false,
      error: "Only http:// and https:// URLs are allowed.",
    };
  }

  const rawHost = parsed.hostname.toLowerCase();
  if (!rawHost || !rawHost.includes(".")) {
    return {
      ok: false,
      error: "Enter a valid domain name (for example, https://example.com).",
    };
  }

  if (isDisallowedHost(rawHost)) {
    return {
      ok: false,
      error: "Local or private network addresses are not allowed.",
    };
  }

  const normalizedHost = rawHost.replace(/^www\./, "");
  if (!normalizedHost || !normalizedHost.includes(".")) {
    return {
      ok: false,
      error: "Enter a valid domain name (for example, https://example.com).",
    };
  }

  const isDefaultPort =
    !parsed.port ||
    (parsed.protocol === "http:" && parsed.port === "80") ||
    (parsed.protocol === "https:" && parsed.port === "443");
  const portSuffix = isDefaultPort ? "" : `:${parsed.port}`;

  const cleanPath = parsed.pathname.replace(/\/+$/, "");

  const sortedParams = [...parsed.searchParams.entries()].sort(
    ([keyA, valA], [keyB, valB]) =>
      keyA === keyB ? valA.localeCompare(valB) : keyA.localeCompare(keyB)
  );
  const queryString =
    sortedParams.length > 0
      ? `?${new URLSearchParams(sortedParams).toString()}`
      : "";

  const normalizedUrl = `${normalizedHost}${portSuffix}${cleanPath}${queryString}`;

  return {
    ok: true,
    url: parsed.toString(),
    normalizedUrl: normalizedUrl.slice(0, REQUEST_LIMITS.URL_MAX),
    normalizedHost,
  };
}

export function isValidRequestCategory(
  category: string
): category is RequestCategory {
  return (REQUEST_CATEGORIES as readonly string[]).includes(category);
}

export function sanitizeRequestName(rawName: string): string {
  return stripControlChars(rawName).trim().replace(/\s+/g, " ");
}

export function sanitizeRequestNotes(rawNotes: string): string {
  return stripControlChars(rawNotes).trim();
}
