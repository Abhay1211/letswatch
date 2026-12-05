import { createHmac } from "node:crypto";
import { getDb } from "@/lib/db";

const MAX_ATTEMPTS_PER_WINDOW = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const CLEANUP_PROBABILITY = 0.02;

export class RateLimitConfigError extends Error {
  constructor(message = "RATE_LIMIT_HMAC_SECRET is not configured") {
    super(message);
    this.name = "RateLimitConfigError";
  }
}

export type RateLimitResult =
  | { allowed: true; remaining: number }
  | { allowed: false; retryAfterSeconds: number };

/**
 * Extracts client IP using only Vercel-trusted forwarding headers.
 * Arbitrary client-supplied x-forwarded-for chains are never trusted.
 */
export function extractTrustedClientIp(request: Request): string {
  const vercelForwardedFor = request.headers.get("x-vercel-forwarded-for");
  if (vercelForwardedFor) {
    const first = vercelForwardedFor.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }

  if (process.env.NODE_ENV !== "production") {
    return "127.0.0.1";
  }

  return "unidentified-client";
}

export function hashClientIp(ip: string): string {
  const secret = process.env.RATE_LIMIT_HMAC_SECRET?.trim();
  if (!secret) {
    throw new RateLimitConfigError();
  }
  return createHmac("sha256", secret).update(ip).digest("hex");
}

async function runBoundedCleanup(): Promise<void> {
  try {
    const sql = getDb();
    await sql`
      DELETE FROM request_rate_limits
      WHERE ctid IN (
        SELECT ctid FROM request_rate_limits
        WHERE window_start < NOW() - INTERVAL '24 hours'
        LIMIT 100
      )
    `;
  } catch {
    // Cleanup is best-effort and must never fail user submissions
  }
}

/**
 * Atomically enforces a fixed-window submission rate limit in Neon PostgreSQL.
 */
export async function enforceRequestRateLimit(
  request: Request
): Promise<RateLimitResult> {
  const clientIp = extractTrustedClientIp(request);
  const ipHash = hashClientIp(clientIp);

  const now = Date.now();
  const windowStartMs = Math.floor(now / WINDOW_MS) * WINDOW_MS;
  const windowStartIso = new Date(windowStartMs).toISOString();
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((windowStartMs + WINDOW_MS - now) / 1000)
  );

  const sql = getDb();
  const rows = await sql`
    INSERT INTO request_rate_limits (ip_hash, window_start, attempt_count)
    VALUES (${ipHash}, ${windowStartIso}::timestamptz, 1)
    ON CONFLICT (ip_hash, window_start)
    DO UPDATE SET attempt_count = request_rate_limits.attempt_count + 1
    WHERE request_rate_limits.attempt_count < ${MAX_ATTEMPTS_PER_WINDOW}
    RETURNING attempt_count
  `;

  if (rows.length === 0) {
    return { allowed: false, retryAfterSeconds };
  }

  if (Math.random() < CLEANUP_PROBABILITY) {
    await runBoundedCleanup();
  }

  const attemptCount = Number(rows[0].attempt_count);
  return {
    allowed: true,
    remaining: Math.max(0, MAX_ATTEMPTS_PER_WINDOW - attemptCount),
  };
}
