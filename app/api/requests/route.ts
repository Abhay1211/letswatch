import { NextResponse } from "next/server";
import { isSameOriginRequest, NO_STORE_HEADERS } from "@/lib/admin-auth";
import { DatabaseConfigError, getDb } from "@/lib/db";
import { enforceRequestRateLimit, RateLimitConfigError } from "@/lib/rate-limit";
import { getRegionCategories, isSupportedRegion } from "@/lib/regions-data";
import {
  isValidRequestCategory,
  normalizeSubmittedUrl,
  REQUEST_LIMITS,
  sanitizeRequestName,
  sanitizeRequestNotes,
  type RequestFieldErrors,
} from "@/lib/request-validation";

function errorResponse(
  status: number,
  message: string,
  extraHeaders?: Record<string, string>,
  fieldErrors?: RequestFieldErrors
) {
  return NextResponse.json(
    fieldErrors ? { error: message, fieldErrors } : { error: message },
    {
      status,
      headers: {
        ...NO_STORE_HEADERS,
        ...extraHeaders,
      },
    }
  );
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) {
      return errorResponse(403, "Cross-origin requests are not allowed.");
    }

    const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
    if (!contentType.includes("application/json")) {
      return errorResponse(415, "Content-Type must be application/json.");
    }

    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const declaredLength = Number(contentLengthHeader);
      if (
        Number.isFinite(declaredLength) &&
        declaredLength > REQUEST_LIMITS.PAYLOAD_MAX_BYTES
      ) {
        return errorResponse(413, "Request payload is too large.");
      }
    }

    const rawBody = await request.text();
    if (
      Buffer.byteLength(rawBody, "utf8") > REQUEST_LIMITS.PAYLOAD_MAX_BYTES
    ) {
      return errorResponse(413, "Request payload is too large.");
    }

    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(rawBody);
    } catch {
      return errorResponse(400, "Invalid JSON payload.");
    }

    if (!isPlainObject(parsedBody)) {
      return errorResponse(400, "Invalid request payload.");
    }

    // Silent honeypot: bots filling hidden field get 201 without DB insertion
    if (
      typeof parsedBody.websiteConfirm === "string" &&
      parsedBody.websiteConfirm.trim().length > 0
    ) {
      return NextResponse.json(
        { ok: true, accepted: true },
        { status: 201, headers: NO_STORE_HEADERS }
      );
    }

    const fieldErrors: RequestFieldErrors = {};

    const rawName = typeof parsedBody.name === "string" ? parsedBody.name : "";
    const name = sanitizeRequestName(rawName);
    if (
      name.length < REQUEST_LIMITS.NAME_MIN ||
      name.length > REQUEST_LIMITS.NAME_MAX
    ) {
      fieldErrors.name = `Website name must be between ${REQUEST_LIMITS.NAME_MIN} and ${REQUEST_LIMITS.NAME_MAX} characters.`;
    }

    const rawUrl = typeof parsedBody.url === "string" ? parsedBody.url : "";
    const urlResult = normalizeSubmittedUrl(rawUrl);
    if (!urlResult.ok) {
      fieldErrors.url = urlResult.error;
    }

    const category =
      typeof parsedBody.category === "string" ? parsedBody.category.trim() : "";
    if (!isValidRequestCategory(category)) {
      fieldErrors.category = "Please select a valid category.";
    }

    const region =
      typeof parsedBody.region === "string"
        ? parsedBody.region.trim().toLowerCase()
        : "";
    if (!isSupportedRegion(region)) {
      fieldErrors.region = "Please select a valid region.";
    }

    const rawNotes =
      typeof parsedBody.notes === "string" ? parsedBody.notes : "";
    const notes = sanitizeRequestNotes(rawNotes);
    if (notes.length > REQUEST_LIMITS.NOTES_MAX) {
      fieldErrors.notes = `Notes must be ${REQUEST_LIMITS.NOTES_MAX} characters or fewer.`;
    }

    if (Object.keys(fieldErrors).length > 0 || !urlResult.ok || !isSupportedRegion(region)) {
      return errorResponse(
        400,
        "Please fix the highlighted fields and try again.",
        undefined,
        fieldErrors
      );
    }

    // Enforce atomic database-backed rate limit after basic structural validation
    const rateLimit = await enforceRequestRateLimit(request);
    if (!rateLimit.allowed) {
      return errorResponse(
        429,
        "Too many requests submitted. Please wait before submitting again.",
        { "Retry-After": String(rateLimit.retryAfterSeconds) }
      );
    }

    // Check for duplicate against the owned directory for the selected region
    const existingCategories = getRegionCategories(region) ?? [];
    for (const existingCategory of existingCategories) {
      for (const existingSite of existingCategory.sites) {
        const normalizedExisting = normalizeSubmittedUrl(existingSite.url);
        if (
          normalizedExisting.ok &&
          normalizedExisting.normalizedHost === urlResult.normalizedHost
        ) {
          return errorResponse(
            409,
            "This website is already listed in the selected region."
          );
        }
      }
    }

    const sql = getDb();

    const existingPending = await sql`
      SELECT id
      FROM site_requests
      WHERE normalized_host = ${urlResult.normalizedHost}
        AND region = ${region}
        AND status IN ('pending', 'approved')
      LIMIT 1
    `;

    if (existingPending.length > 0) {
      return errorResponse(
        409,
        "A request for this website in the selected region is already pending or approved."
      );
    }

    const inserted = await sql`
      INSERT INTO site_requests (
        name,
        url,
        normalized_url,
        normalized_host,
        category,
        region,
        notes,
        status
      )
      VALUES (
        ${name},
        ${urlResult.url},
        ${urlResult.normalizedUrl},
        ${urlResult.normalizedHost},
        ${category},
        ${region},
        ${notes},
        'pending'
      )
      RETURNING id, name, url, category, region, status, created_at
    `;

    const row = inserted[0];
    return NextResponse.json(
      {
        ok: true,
        request: {
          id: row.id,
          name: row.name,
          url: row.url,
          category: row.category,
          region: row.region,
          status: row.status,
          createdAt: row.created_at,
        },
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "23505"
    ) {
      return errorResponse(
        409,
        "A request for this website in the selected region is already pending or approved."
      );
    }

    if (
      error instanceof DatabaseConfigError ||
      error instanceof RateLimitConfigError
    ) {
      return errorResponse(
        503,
        "Request submissions are temporarily unavailable."
      );
    }

    return errorResponse(
      500,
      "Unable to submit request right now. Please try again later."
    );
  }
}
