import { NextRequest } from "next/server";

const REGION_FILES: Record<string, string> = {
  us: "links.json",
  in: "links.INDIA.json",
  de: "links.GERMANY.json",
  fr: "links.FRANCE.json",
  jp: "links.JAPAN.json",
  kr: "links.SOUTH KOREA.json",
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

export async function GET(request: NextRequest) {
  try {
    const region =
      request.nextUrl.searchParams.get("region") || "us";

    const fileName = REGION_FILES[region];

    if (!fileName) {
      return Response.json(
        { error: "Unsupported region" },
        { status: 400 }
      );
    }

    const url =
      fileName === "links.json"
        ? `${GITHUB_BASE}/links.json`
        : `${GITHUB_BASE}/Region-Links/${fileName}`;

    const res = await fetch(url, {
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(
        `Failed to fetch region data: ${res.status}`
      );
    }

    const data = await res.json();

    // Convert TBCPL's relative logo paths into usable URLs.
    const categories = (data.categories || []).map(
      (category: any) => ({
        ...category,
        sites: (category.sites || [])
          .filter((site: any) => site.enabled !== false)
          .map((site: any) => ({
            name: site.name,
            url: site.url,
            logo: site.logo
              ? `${LOGO_BASE}/${site.logo.replace(/^\.\//, "")}`
              : undefined,
          })),
      })
    );

    return Response.json({
      categories,
    });
  } catch (error) {
    console.error("Region data error:", error);

    return Response.json(
      { error: "Failed to fetch region data" },
      { status: 500 }
    );
  }
}