# Let'sWatch — Phase 1 Delivery Report: Independent Data Ownership & Backend Foundation

## 1. Investigation Summary

Before making changes, the following files and configurations were inspected:
- `app/api/data/route.ts`
- `app/page.tsx`
- `components/RegionProvider.tsx`
- `types/directory.ts`
- `lib/storage.ts`
- `lib/url.ts`
- `next.config.ts`
- `package.json` and `tsconfig.json`
- Existing `data/` contents (`data/featured.ts`, legacy `data/links.json`) and environment files (none present)

Key findings from pre-implementation inspection:
- `app/api/data/route.ts` previously fetched all 16 region datasets at runtime from `https://raw.githubusercontent.com/N3rdmade/TBCPL/main/public` (`links.json` for `us` and `Region-Links/<filename>` for the remaining 15 regions, including `kr -> links.SOUTHKOREA.json`), with an `8000ms` timeout and `revalidate: 300`.
- `data/links.json` was an incomplete legacy file (50 lines) and was not used by `/api/data`.
- Upstream datasets use relative logo paths (e.g., `logos/...`) for most entries and `https://` URLs for a small subset; `app/api/data/route.ts` rewrites relative paths to `https://tbcpl.lol/<path>`.
- Upstream datasets also contain `status` (`"new"`, `"trusted"`, `"ok"`) on some entries and `enabled: false` on 1 entry in Germany (`de`), which `parseSite` filtered out while preserving `name`, `url`, `logo`, `featured`, and `addedAt`.
- All pre-existing uncommitted and untracked changes in the Git working tree were identified and preserved untouched.

---

## 2. Original Data Architecture

- **Source of Truth:** External GitHub repository (`N3rdmade/TBCPL/main/public`).
- **Runtime Path:** Client (`app/page.tsx`) -> `GET /api/data?region=<id>` -> outbound `fetch` to `raw.githubusercontent.com` -> JSON parsing/filtering -> `200 { categories }` with `Cache-Control: public, s-maxage=300, stale-while-revalidate=600`.
- **Weaknesses:** Hard runtime dependency on an external repository for all directory data, external network latency/timeout risk (`502`/`504`), and inability for Let'sWatch to independently curate or edit directory datasets.

---

## 3. New Data Architecture

- **Source of Truth:** Repository-owned JSON datasets stored at `data/regions/<region>.json` for all 16 supported regions.
- **Server-Side Data Layer (`lib/regions-data.ts`):**
  - Statically imports all 16 JSON files from `@/data/regions/*.json` and maps them via an explicit `REGION_DATASETS` allowlist (`SupportedRegionId`).
  - Uses static ES module imports rather than dynamic `fs.readFile` path construction, ensuring zero filesystem path-traversal risk and guaranteed bundling on Vercel serverless functions.
  - Validates and normalizes `categories` and `sites` (filtering `enabled === false`, validating `http:`/`https:` URLs, blocking `javascript:`/`data:`/`vbscript:`, preserving `featured` and `addedAt`, and preserving existing logo URL behavior).
  - Kept strictly server-side (`app/api/data/route.ts`) so the 16 JSON datasets are never bundled into client JavaScript (`components/RegionProvider.tsx` remains lightweight).
- **API Route (`app/api/data/route.ts`):**
  - Reads exclusively from `lib/regions-data.ts` with zero runtime network requests to `N3rdmade/TBCPL` or `tbcpl.lol` for directory JSON.
  - Preserves the exact `GET /api/data?region=<id>` contract, default `"us"` fallback, `400` (`no-store`) for invalid regions, `500` (`no-store`) on malformed data, and `200` (`public, s-maxage=300, stale-while-revalidate=600`) caching headers.

---

## 4. Dataset Migration Details for All 16 Regions

All 16 upstream datasets were retrieved (`HTTP 200`), validated for JSON syntax and `categories` structure, and written verbatim (preserving all original fields including `enabled`, `status`, and relative/absolute `logo` paths) to `data/regions/<region>.json`:

- `us` (`links.json`) -> `data/regions/us.json`
- `in` (`links.INDIA.json`) -> `data/regions/in.json`
- `de` (`links.GERMANY.json`) -> `data/regions/de.json`
- `fr` (`links.FRANCE.json`) -> `data/regions/fr.json`
- `jp` (`links.JAPAN.json`) -> `data/regions/jp.json`
- `kr` (`links.SOUTHKOREA.json`) -> `data/regions/kr.json`
- `es` (`links.SPAIN.json`) -> `data/regions/es.json`
- `it` (`links.ITALY.json`) -> `data/regions/it.json`
- `br` (`links.BRAZIL.json`) -> `data/regions/br.json`
- `ru` (`links.RUSSIA.json`) -> `data/regions/ru.json`
- `pl` (`links.POLAND.json`) -> `data/regions/pl.json`
- `nl` (`links.NETHERLANDS.json`) -> `data/regions/nl.json`
- `pt` (`links.PORTUGAL.json`) -> `data/regions/pt.json`
- `fi` (`links.FINLAND.json`) -> `data/regions/fi.json`
- `eg` (`links.EGYPT.json`) -> `data/regions/eg.json`
- `ku` (`links.KURDISTAN.json`) -> `data/regions/ku.json`

---

## 5. Category / Site Count Comparison

Every migrated dataset matches the upstream source 1:1 (including `de` having 39 raw sites and 38 enabled sites after filtering `enabled: false`):

| Region | Upstream File | Raw Categories | Raw Sites | Enabled Sites (API) | Logo Paths (Relative / HTTPS / Missing) | Normalized Parity |
| --- | --- | ---: | ---: | ---: | --- | --- |
| `us` | `links.json` | 6 | 112 | 112 | 108 / 4 / 0 | Exact Match |
| `in` | `links.INDIA.json` | 6 | 65 | 65 | 62 / 3 / 0 | Exact Match |
| `de` | `links.GERMANY.json` | 6 | 39 | 38 | 36 / 3 / 0 | Exact Match |
| `fr` | `links.FRANCE.json` | 6 | 43 | 43 | 40 / 3 / 0 | Exact Match |
| `jp` | `links.JAPAN.json` | 6 | 26 | 26 | 23 / 3 / 0 | Exact Match |
| `kr` | `links.SOUTHKOREA.json` | 6 | 32 | 32 | 28 / 3 / 1 | Exact Match |
| `es` | `links.SPAIN.json` | 6 | 34 | 34 | 31 / 3 / 0 | Exact Match |
| `it` | `links.ITALY.json` | 6 | 29 | 29 | 26 / 3 / 0 | Exact Match |
| `br` | `links.BRAZIL.json` | 6 | 25 | 25 | 22 / 3 / 0 | Exact Match |
| `ru` | `links.RUSSIA.json` | 6 | 25 | 25 | 19 / 3 / 3 | Exact Match |
| `pl` | `links.POLAND.json` | 6 | 35 | 35 | 32 / 3 / 0 | Exact Match |
| `nl` | `links.NETHERLANDS.json` | 6 | 24 | 24 | 18 / 3 / 3 | Exact Match |
| `pt` | `links.PORTUGAL.json` | 6 | 24 | 24 | 18 / 3 / 3 | Exact Match |
| `fi` | `links.FINLAND.json` | 6 | 21 | 21 | 18 / 3 / 0 | Exact Match |
| `eg` | `links.EGYPT.json` | 6 | 42 | 42 | 39 / 3 / 0 | Exact Match |
| `ku` | `links.KURDISTAN.json` | 6 | 6 | 6 | 6 / 0 / 0 | Exact Match |

---

## 6. Files Created and Modified

### Created in Phase 1
- `data/regions/*.json` (16 region dataset files: `br.json`, `de.json`, `eg.json`, `es.json`, `fi.json`, `fr.json`, `in.json`, `it.json`, `jp.json`, `kr.json`, `ku.json`, `nl.json`, `pl.json`, `pt.json`, `ru.json`, `us.json`)
- `lib/regions-data.ts` (server-side region registry, validation, and normalization helper)
- `LETSWATCH_PHASE_1_DELIVERY_REPORT.md` (this report)

### Modified in Phase 1
- `app/api/data/route.ts` (switched from upstream `fetch` to `lib/regions-data.ts`)

### Pre-Existing Working Tree Changes Preserved Untouched
- Modified (pre-existing): `app/about/page.tsx`, `app/dmca/page.tsx`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `app/request/page.tsx`, `components/Navbar.tsx`, `components/Sidebar.tsx`, `components/SiteCard.tsx`, `components/ThemeProvider.tsx`, `lib/storage.ts`, `package-lock.json`, `package.json`, `types/directory.ts`
- Untracked (pre-existing): `LET'SWATCH_ABOUT_LAYOUT_FIX_REPORT.md`, `TBCPL_LETSWATCH_GAP_ANALYSIS.md`, `app/not-found.tsx`, `components/CommandPalette.tsx`, `components/Footer.tsx`, `components/ShaderBackground.tsx`, `components/WavyBackground.tsx`

---

## 7. API Changes

- **`GET /api/data?region=<id>` (`app/api/data/route.ts`):**
  - Removed runtime `fetch` to `https://raw.githubusercontent.com/N3rdmade/TBCPL/main/public`.
  - Uses `isSupportedRegion(rawRegion)` and `getRegionCategories(rawRegion)` from `lib/regions-data.ts`.
  - Preserves exact response schema (`{ categories }`), default `"us"` region, `400` (`Cache-Control: no-store`) on unsupported regions, `500` (`no-store`) on malformed data, and `200` (`public, s-maxage=300, stale-while-revalidate=600`).

---

## 8. Environment Configuration Changes

- **No environment variables or `env` validation module were added.** Because all 16 datasets are statically owned inside `data/regions/` and no external secrets or API tokens are required in Phase 1, introducing environment variables or `DATA_SOURCE_MODE` would add unnecessary complexity.

---

## 9. Verification Results

1. **`npm run lint`:** Passed (`exit 0`, 0 errors, 6 pre-existing `@next/next/no-img-element` warnings in `app/about/page.tsx`, `app/page.tsx`, `components/CommandPalette.tsx`, and `components/SiteCard.tsx`).
2. **`npx tsc --noEmit`:** Passed (`exit 0`, 0 errors).
3. **`npm run build`:** Passed (`exit 0`, `next build` compiled and generated all routes including dynamic `ƒ /api/data`).
4. **Live `/api/data` Verification (`next start -p 3099`):**
   - All 16 regions (`us`, `in`, `de`, `fr`, `jp`, `kr`, `es`, `it`, `br`, `ru`, `pl`, `nl`, `pt`, `fi`, `eg`, `ku`) returned `HTTP 200`, `Cache-Control: public, s-maxage=300, stale-while-revalidate=600`, and **exact JSON deep-equality** against normalized upstream TBCPL responses.
   - Default `GET /api/data` (no `region` parameter) returned `200` matching `region=us`.
   - Invalid region (`?region=xx`) and path-traversal attempt (`?region=../../etc/passwd`) both returned `HTTP 400` with `Cache-Control: no-store`.
5. **Browser Verification:** Not run in this phase (API/build/type/lint verification only).

---

## 10. Vercel Compatibility Assessment

- **Fully Compatible:** Because `lib/regions-data.ts` uses static ES JSON imports (`resolveJsonModule: true` in `tsconfig.json`), Next.js bundles the datasets directly into the `/api/data` serverless function. There are no persistent local filesystem writes, no SQLite/Redis dependencies, no dynamic `fs` path lookups that could break Vercel Output File Tracing, and no new environment variables required.

---

## 11. Known Limitations

- Directory edits currently require editing `data/regions/<region>.json` and redeploying until the Admin Dashboard and GitHub publishing phases are implemented.
- Legacy `data/links.json` (unused) remains in `data/` as part of avoiding unrelated cleanup in Phase 1.
- Automated browser UI verification was not executed in this phase.

---

## 12. Remaining TBCPL Dependencies

- **Logo Assets Only:** Relative `logo` paths in `data/regions/*.json` (e.g., `logos/...`) still resolve to `https://tbcpl.lol/<path>` in `lib/regions-data.ts`, as intentionally scoped for Phase 1. Logo migration and self-hosting belong to Phase 7.
- **Zero Directory JSON Dependency:** Let'sWatch no longer depends on `N3rdmade/TBCPL` for directory JSON data at runtime.

---

## 13. Recommended Next Phase

- **Phase 2: Security Foundation & Admin Authentication** (and evaluating a Vercel-compatible managed database such as Turso/LibSQL or Postgres prior to Phase 3 request persistence).
