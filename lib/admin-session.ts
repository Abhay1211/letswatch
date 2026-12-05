import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  forbiddenResponse,
  isAuthorizedAdminIdentity,
  isSameOriginRequest,
  unauthorizedResponse,
  type AuthenticatedAdmin,
} from "@/lib/admin-auth";

export type RequireAdminResult =
  | { ok: true; admin: AuthenticatedAdmin }
  | { ok: false; response: NextResponse };

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Reusable server-side authorization guard for all admin API routes.
 * Validates the Auth.js session, verifies the allowlisted GitHub identity,
 * and enforces same-origin checks on state-changing requests.
 */
export async function requireAdmin(
  request?: Request
): Promise<RequireAdminResult> {
  const session = await auth();

  if (!session?.user) {
    return { ok: false, response: unauthorizedResponse() };
  }

  const { githubUsername, githubId, name, image } = session.user;
  if (!isAuthorizedAdminIdentity(githubUsername, githubId)) {
    return { ok: false, response: forbiddenResponse() };
  }

  if (
    request &&
    !SAFE_METHODS.has(request.method.toUpperCase()) &&
    !isSameOriginRequest(request)
  ) {
    return { ok: false, response: forbiddenResponse() };
  }

  return {
    ok: true,
    admin: {
      githubUsername: githubUsername!,
      githubId: githubId!,
      name,
      image,
    },
  };
}

export type AdminAccessState =
  | { status: "unauthenticated" }
  | { status: "forbidden"; githubUsername: string | null }
  | { status: "authorized"; admin: AuthenticatedAdmin };

/**
 * Server Component helper to independently verify admin access on /admin pages.
 */
export async function getAdminAccessState(): Promise<AdminAccessState> {
  const session = await auth();

  if (!session?.user) {
    return { status: "unauthenticated" };
  }

  const { githubUsername, githubId, name, image } = session.user;
  if (!isAuthorizedAdminIdentity(githubUsername, githubId)) {
    return {
      status: "forbidden",
      githubUsername: githubUsername ?? null,
    };
  }

  return {
    status: "authorized",
    admin: {
      githubUsername: githubUsername!,
      githubId: githubId!,
      name,
      image,
    },
  };
}
