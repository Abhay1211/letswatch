import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

export const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
} as const;

export type AuthenticatedAdmin = {
  githubUsername: string;
  githubId: string;
  name?: string | null;
  image?: string | null;
};

export function normalizeGitHubUsername(
  username: string | null | undefined
): string | null {
  if (typeof username !== "string") {
    return null;
  }
  const normalized = username.trim().toLowerCase();
  return normalized.length > 0 ? normalized : null;
}

export function getAllowedAdminUsername(): string | null {
  return normalizeGitHubUsername(process.env.ADMIN_GITHUB_USERNAME);
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

/**
 * Verifies that an authenticated GitHub identity matches the server-configured admin allowlist.
 * Fails closed if ADMIN_GITHUB_USERNAME is missing or if identity fields are absent.
 */
export function isAuthorizedAdminIdentity(
  githubUsername?: string | null,
  githubId?: string | null
): boolean {
  const allowedUsername = getAllowedAdminUsername();
  const normalizedUser = normalizeGitHubUsername(githubUsername);
  const normalizedId =
    typeof githubId === "string" && githubId.trim().length > 0
      ? githubId.trim()
      : null;

  if (!allowedUsername || !normalizedUser || !normalizedId) {
    return false;
  }

  return safeEqualStrings(normalizedUser, allowedUsername);
}

/**
 * Validates same-origin headers for state-changing admin requests as defense-in-depth CSRF protection.
 */
export function isSameOriginRequest(request: Request): boolean {
  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim();

  if (!host) {
    return false;
  }

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  return false;
}

export function sanitizeRedirectPath(
  rawPath: string | null | undefined,
  fallback = "/admin"
): string {
  if (typeof rawPath !== "string") {
    return fallback;
  }
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  return trimmed;
}

export function unauthorizedResponse() {
  return NextResponse.json(
    { error: "Unauthorized" },
    { status: 401, headers: NO_STORE_HEADERS }
  );
}

export function forbiddenResponse() {
  return NextResponse.json(
    { error: "Forbidden" },
    { status: 403, headers: NO_STORE_HEADERS }
  );
}
