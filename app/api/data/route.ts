import { NextRequest } from "next/server";
import { getRegionCategories, isSupportedRegion } from "@/lib/regions-data";

const REVALIDATE_SECONDS = 300;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

const CACHE_HEADERS = {
  "Cache-Control": `public, s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=${REVALIDATE_SECONDS * 2}`,
};

export async function GET(request: NextRequest) {
  try {
    const rawRegion =
      request.nextUrl.searchParams.get("region")?.trim().toLowerCase() || "us";

    if (!isSupportedRegion(rawRegion)) {
      return Response.json(
        { error: "Unsupported region" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const categories = getRegionCategories(rawRegion);
    if (!categories) {
      return Response.json(
        { error: "Malformed region data" },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    return Response.json(
      { categories },
      { status: 200, headers: CACHE_HEADERS }
    );
  } catch {
    return Response.json(
      { error: "Failed to load region data" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
