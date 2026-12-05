# Let'sWatch — Phase 2 Delivery Report: Security Foundation & Admin Authentication

## 1. Executive Summary

Phase 2 establishes GitHub OAuth admin authentication, stateless encrypted JWT session handling, defense-in-depth route/API authorization, and security headers (including a compatible Content Security Policy) for Let'sWatch on Vercel.

- **Authentication Library:** `next-auth@5.0.0-beta.32` (Auth.js v5), compatible with Next.js `16.5.0` and React `19.2.4`.
- **Admin Allowlist:** Server-side verification against `ADMIN_GITHUB_USERNAME` (defaulting to fail-closed if unset; configured for `Abhay1211`).
- **Defense in Depth:** Admin routes and APIs are protected at both the Next.js 16 `proxy.ts` layer and independently inside Server Components (`getAdminAccessState()`) and API route handlers (`requireAdmin(request)`).
- **Vercel Compatibility:** 100% stateless (encrypted JWE cookie sessions, no SQLite, no local filesystem persistence, no Redis, and no in-memory session store).

---

## 2. Authentication Architecture

1. **OAuth Flow (`auth.ts`, `app/api/auth/[...nextauth]/route.ts`):**
   - Uses Auth.js v5's GitHub OAuth provider with automatic signed-cookie `state`/CSRF validation during OAuth sign-in and callback.
   - During the verified OAuth callback (`jwt` callback when `account?.provider === "github"` and `profile` are present), extracts `profile.login` (`githubUsername`) and `profile.id` (`githubId`) and stores them inside the server-encrypted JWT cookie.
   - Client components never supply or mutate `githubUsername`, `githubId`, or `isAdmin`.
2. **Allowlist Evaluation (`lib/admin-auth.ts`):**
   - `isAuthorizedAdminIdentity()` normalizes usernames (trimmed, lowercase) and performs a constant-time `timingSafeEqual` check against `process.env.ADMIN_GITHUB_USERNAME`.
   - Missing `ADMIN_GITHUB_USERNAME`, missing `githubUsername`, or missing `githubId` fails closed (`false`).
3. **Protected Admin Pages (`app/admin/login/page.tsx`, `app/admin/page.tsx`):**
   - `/admin/login`: Minimal sign-in card matching Let'sWatch's design system with a Server Action calling `signIn("github", { redirectTo })` and safe relative redirect validation (`sanitizeRedirectPath`).
   - `/admin`: Independently calls `getAdminAccessState()`. Redirects unauthenticated visitors to `/admin/login?callbackUrl=/admin`, renders an explicit `Access Denied (403)` view with a sign-out button for authenticated non-admin GitHub users, and displays the authenticated administrator's GitHub username, user ID, and sign-out action for `Abhay1211`.

---

## 3. Files Created and Modified

### Created in Phase 2
- `auth.ts` — Auth.js v5 configuration (GitHub OAuth provider, JWT session strategy, identity extraction, safe redirect callback).
- `app/api/auth/[...nextauth]/route.ts` — Auth.js `GET` and `POST` route handlers.
- `lib/admin-auth.ts` — Pure server-side allowlist normalization, `timingSafeEqual` check, same-origin CSRF helper, open-redirect sanitizer, and `401`/`403` `no-store` responses.
- `lib/admin-session.ts` — Reusable `requireAdmin(request)` guard for admin API routes and `getAdminAccessState()` for admin Server Components.
- `proxy.ts` — Next.js 16 Proxy (`matcher: ["/admin/:path*", "/api/admin/:path*"]`) enforcing early redirects/rejections.
- `app/admin/login/page.tsx` — GitHub OAuth login page.
- `app/admin/page.tsx` — Minimal authenticated admin status page.
- `app/api/admin/me/route.ts` — Minimal protected admin test endpoint (`GET` & `POST`) demonstrating `requireAdmin(request)`.
- `.env.example` — Placeholder-only server environment template.
- `LETSWATCH_PHASE_2_DELIVERY_REPORT.md` — This delivery report.

### Modified in Phase 2
- `next.config.ts` — Added `Content-Security-Policy` (including `form-action 'self' https://github.com`, `'unsafe-inline'` for Next.js/theme-init script, `img-src 'self' data: https:`) and production `Strict-Transport-Security`.
- `package.json` & `package-lock.json` — Added `next-auth@5.0.0-beta.32` (preserving all pre-existing package changes).

---

## 4. GitHub OAuth Configuration Instructions

In your GitHub OAuth App settings (**GitHub -> Settings -> Developer settings -> OAuth Apps**):
1. **Local Development:**
   - **Homepage URL:** `http://localhost:3000`
   - **Authorization callback URL:** `http://localhost:3000/api/auth/callback/github`
2. **Vercel Production:**
   - **Homepage URL:** `https://<your-production-domain>`
   - **Authorization callback URL:** `https://<your-production-domain>/api/auth/callback/github`

*(Note: GitHub OAuth Apps allow one callback URL per OAuth App, so use either a separate OAuth App for local dev or update the callback URL for your target environment.)*

---

## 5. Environment Variables Required

All variables are **server-only** (never prefixed with `NEXT_PUBLIC_`). See `.env.example`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `GITHUB_CLIENT_ID` | Yes | Client ID from your GitHub OAuth App |
| `GITHUB_CLIENT_SECRET` | Yes | Client Secret from your GitHub OAuth App |
| `AUTH_SECRET` | Yes | Random 32+ byte secret used by Auth.js v5 to sign/encrypt session cookies (`npx auth secret`) |
| `ADMIN_GITHUB_USERNAME` | Yes | Authorized GitHub username (`Abhay1211`). Fails closed if omitted |
| `AUTH_URL` | Recommended | Canonical base URL (`http://localhost:3000` locally, `https://<your-domain>` in production) |

---

## 6. Admin Authorization Implementation

Every future admin API route should call `requireAdmin(request)` from `lib/admin-session.ts`:
1. Calls `auth()` to decrypt and validate the Auth.js JWT session cookie.
2. Returns `401 Unauthorized` (`Cache-Control: no-store`) if no authenticated session exists.
3. Calls `isAuthorizedAdminIdentity(githubUsername, githubId)` to verify both fields are present and match `ADMIN_GITHUB_USERNAME` using `timingSafeEqual`.
4. Returns `403 Forbidden` (`Cache-Control: no-store`) if the user is not the allowlisted administrator.
5. For non-safe HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`), verifies `isSameOriginRequest(request)` against `Origin`/`Referer` and `Host`/`X-Forwarded-Host` and returns `403 Forbidden` on mismatch.

---

## 7. Session Security Details

- **Cookie Storage:** Auth.js v5 JWE-encrypted JWT session cookie (`__Secure-authjs.session-token` over HTTPS in production, `authjs.session-token` on HTTP localhost).
- **Flags:** `HttpOnly`, `SameSite=Lax`, `Secure` in production, `Path=/`.
- **Expiration:** Explicit `maxAge: 60 * 60 * 24 * 7` (7 days).
- **Logout:** Server Action `signOut({ redirectTo: "/admin/login" })` and `POST /api/auth/signout` expire the session cookie.
- **No Secret Leakage:** `session` callback exposes only `githubUsername`, `githubId`, `isAdmin`, `name`, and `image` (no OAuth access tokens or secrets).

---

## 8. Security Protections Implemented

- **OAuth CSRF:** Auth.js v5 signed `state` cookie verification.
- **Admin Mutation CSRF:** `SameSite=Lax` cookies + Auth.js CSRF tokens on auth routes + `isSameOriginRequest()` origin/host verification in `requireAdmin(request)` for state-changing admin requests.
- **Open-Redirect Prevention:** `sanitizeRedirectPath()` in `lib/admin-auth.ts` and `callbacks.redirect` in `auth.ts` restrict redirects to relative `/` paths (rejecting `//`) or same-origin URLs.
- **Security Headers (`next.config.ts`):** `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `Strict-Transport-Security` (in production).
- **Caching Safety:** All auth/admin error and identity responses return `Cache-Control: no-store`.

---

## 9. Verification Results

1. **`npm run lint`:** Passed (`exit 0`, 0 errors, 6 pre-existing `no-img-element` warnings).
2. **`npx tsc --noEmit`:** Passed (`exit 0`).
3. **`npm run build`:** Passed (`exit 0`; generated `/admin`, `/admin/login`, `/api/admin/me`, `/api/auth/[...nextauth]`, `/api/data`, and `ƒ Proxy (Middleware)`).
4. **Runtime Verification (`next start -p 3098` with ephemeral test `AUTH_SECRET` & `ADMIN_GITHUB_USERNAME=Abhay1211`):**
   - `GET /api/auth/providers`: `200` with `github` provider configured.
   - `GET /api/auth/csrf`: `200` returning CSRF token.
   - `GET /admin/login`: `200` with GitHub sign-in form and `Content-Security-Policy` header (`form-action 'self' https://github.com`).
   - Unauthenticated `GET /admin`: `307` redirect to `/admin/login?callbackUrl=%2Fadmin`.
   - Unauthenticated `GET` & `POST /api/admin/me`: `401` with `Cache-Control: no-store`.
   - Authenticated non-admin (`githubUsername: "otheruser"` via signed JWE cookie): `GET /api/admin/me` returned `403`; `GET /admin` rendered `Access Denied (403)` for `@otheruser`.
   - Authenticated admin (`githubUsername: "Abhay1211"` via signed JWE cookie): `GET /api/admin/me` returned `200`; `POST /api/admin/me` with mismatched `Origin` returned `403`; `POST /api/admin/me` with matching `Origin` returned `200`; `GET /admin` rendered `Authenticated Administrator` for `@Abhay1211`.
   - Logout (`POST /api/auth/signout`): Returned `Set-Cookie` clearing `authjs.session-token`.
   - Public regression (`GET /api/data?region=us` and `GET /`): Both returned `200` without authentication.
5. **Live GitHub OAuth End-to-End Flow:** **Not executed**, because real `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` are not present in local `.env.local`.

---

## 10. Known Limitations

- Live end-to-end GitHub OAuth round-trip in a browser has not yet been exercised against GitHub.com until `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `AUTH_SECRET`, and `ADMIN_GITHUB_USERNAME` are configured in `.env.local` / Vercel.
- `next-auth` v5 is currently published as a beta release (`5.0.0-beta.32`), though it explicitly declares peer support for Next.js `^16.0.0` and React `^19.0.0`.
- `Content-Security-Policy` retains `'unsafe-inline'` in `script-src` to preserve the synchronous inline `THEME_INIT_SCRIPT` in `app/layout.tsx`.

---

## 11. Exact Steps Required Before Production Deployment

1. In **Vercel -> Project Settings -> Environment Variables**, add:
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET`
   - `AUTH_SECRET` (generate locally with `npx auth secret` or `openssl rand -base64 32`)
   - `ADMIN_GITHUB_USERNAME=Abhay1211`
   - `AUTH_URL=https://<your-vercel-domain>`
2. In your **GitHub OAuth App**, set the **Authorization callback URL** to `https://<your-vercel-domain>/api/auth/callback/github`.
3. Redeploy on Vercel, visit `https://<your-vercel-domain>/admin`, sign in with `Abhay1211`, and verify `/api/admin/me` returns `200` while a secondary GitHub account receives `Access Denied (403)`.

---

## 12. Recommended Next Phase

- **Phase 3: Managed Database Evaluation & Request Persistence (`/request` -> `/api/requests`)**, evaluating a Vercel-compatible managed database (e.g., Turso/LibSQL or Neon Postgres) before implementing request storage and moderation.
