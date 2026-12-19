# Deployment

## Deployment goals

myNews exposes one public HTTPS Express API used by both clients:

- Expo Web for the portfolio Live Demo;
- future iOS and Android native builds.

This document records the deployment architecture and the first public backend deployment. It does not replace local development instructions.

## Production architecture

```text
Portfolio
   │
   ▼
Expo Web
   │ HTTPS
   ▼
Express HTTPS API
   ├── MongoDB Atlas
   └── TheNewsAPI

Native app
   │ HTTPS
   └──────────────► same Express HTTPS API
```

The mobile and web clients never call TheNewsAPI directly. Better Auth remains the only authentication system, and MongoDB Atlas remains the durable source for business data.

## Environments

### Development

- Expo Go / local Metro.
- Local Express API on the Mac LAN or localhost.
- `EXPO_PUBLIC_API_URL` points to a reachable local API URL.
- `EXPO_PUBLIC_LOCAL_WEB_API_URL` optionally selects the localhost backend for Expo Web development at `http://localhost:8081`, while native and LAN Web use `EXPO_PUBLIC_API_URL`.
- The local Web origin must be listed exactly in both `CORS_ORIGINS` and `BETTER_AUTH_TRUSTED_ORIGINS`. HTTP development uses `SameSite=Lax` session cookies for same-host Web requests across the two local ports. Production retains secure HTTPS cookies.
- Local environment files are not committed.

### Preview

- Future internal native build or preview web deployment.
- Public HTTPS backend with preview-specific origins and environment variables.
- Pending Sprint 7B/7E.

### Production

- Public Expo Web deployment.
- Public HTTPS API.
- Production-only secrets and exact public origins.

Development and production secrets, URLs, cookies, and origins must not be shared implicitly between environments.

## Backend deployment

### Recommended provider

**Render Web Service** is the recommended initial host for the existing Express API. It provides a conventional persistent Node HTTP service, HTTPS, environment variables, GitHub deployments, logs, and a root-directory setting for this repository layout. No serverless conversion is needed.

### Service settings

| Setting | Value for the current repository |
| --- | --- |
| Service type | Web Service |
| Root directory | `back-api` |
| Public API URL | `https://api.mynewsfeed.fyi` (Render origin `https://mynews-api-3gx9.onrender.com`) |
| Node.js | `22.23.1` |
| Build command | `yarn install --frozen-lockfile --production=false && yarn build` |
| Start command | `yarn start` |
| Branch | `main` |
| Health check | `/health` |

The current backend scripts are:

```text
yarn build → yarn clean && tsc
yarn start → yarn build && node dist/index.js
```

`yarn start` starts the compiled server only. Render installs the locked dependencies, builds once, then starts the compiled server without a redundant compilation.

### Port

`env.port` already reads `process.env.PORT` and falls back to `3001` for local development. A Render Web Service must bind its public HTTP listener to the assigned `PORT` on `0.0.0.0`.

The server listens explicitly on `0.0.0.0:${PORT}`. `PORT` remains optional locally and defaults to `3001`; an invalid supplied port fails startup validation rather than silently using the fallback.

### Health check

`GET /health` is a public minimal endpoint returning `{ "status": "ok" }`. It does not require a session and does not query MongoDB or TheNewsAPI.

## Backend environment variables

| Variable | Current use | Production status |
| --- | --- | --- |
| `PORT` | Express listener port, local fallback `3001` | Platform-provided; do not hardcode |
| `MONGO_URI` | Mongoose and Better Auth MongoDB client | Required secret |
| `BETTER_AUTH_SECRET` | Better Auth signing/encryption secret | Required secret |
| `BETTER_AUTH_URL` | Better Auth public API base URL | Required public HTTPS API URL |
| `THE_NEWS_API_KEY` | Server-only TheNewsAPI request token | Required secret |
| `NODE_ENV` | Disables the development request logger and changes current Expo origin handling | Set to `production` in production |
| `CORS_ORIGINS` | Comma-separated browser origins allowed by Express CORS | Exact public Web origin |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Comma-separated additional Better Auth origins | Exact public Web origin |

`back-api/.env.example` lists the backend variables and contains no real secret. Zod validates the required values (`MONGO_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `THE_NEWS_API_KEY`) at startup. `NODE_ENV` defaults to `development`; allowed values are `development`, `production`, and `test`.

Both origin variables are trimmed, split on commas, emptied values removed, and duplicates removed. `CORS_ORIGINS` never accepts wildcards; production also rejects wildcard entries in `BETTER_AUTH_TRUSTED_ORIGINS`.

## Better Auth production configuration

Current Better Auth configuration:

- backend `baseURL` is `BETTER_AUTH_URL`, with the production custom API domain `https://api.mynewsfeed.fyi`;
- backend `basePath` is `/api/v1/auth`;
- native client base URL is `${EXPO_PUBLIC_API_URL}/api/v1/auth`;
- the Expo plugin uses scheme `frontapp` and Secure Store on native;
- trusted origins are `frontapp://`, `exp://` / `exp://**` outside production, and any exact values configured through `BETTER_AUTH_TRUSTED_ORIGINS`.

Production Web runs at `https://app.mynewsfeed.fyi`. Configure this exact origin in both production origin variables. `frontapp://` remains supported for native builds; `exp://` patterns remain development-only. Do not retain localhost origins in a production Better Auth allowlist.

## CORS and trusted origins

Express CORS now uses `CORS_ORIGINS` and `credentials: true`. An exact configured browser origin receives CORS headers; an unlisted origin receives no permission headers. A request without an `Origin` header remains allowed so native Expo and non-browser requests are not artificially blocked.

For a future web deployment, configure a narrow environment-specific allowlist:

- local development origin(s);
- exact Expo Web preview/production origin(s);
- `credentials: true` only when browser cookies are required;
- only the methods and headers used by the API.

The same exact browser origins must be included in Better Auth `trustedOrigins`. CORS and `trustedOrigins` solve different checks and both are required.

## Cookies and web sessions

Native and Web cannot reuse the current data-request mechanism unchanged:

- Native uses `expoClient()` plus Expo Secure Store and manually forwards the stored session cookie to protected API routes.
- On Web, browsers manage cookies. JavaScript cannot reliably set the `Cookie` request header, and `expo-secure-store` has no browser storage implementation.
- A cross-origin browser client needs `credentials: 'include'`, exact credentialed CORS, and a cookie policy compatible with the two public origins.

The platform-specific authenticated-request behavior is implemented. Web uses credentialed browser requests, and native forwards the Better Auth session through its Expo integration.

For Safari compatibility, avoid treating the API as an unrelated third-party cookie domain. The target topology is a frontend and API under a shared custom parent domain, with the final Better Auth cookie policy validated on Safari. An unrelated Render Static Site and `onrender.com` API are acceptable only for the initial technical deployment.

## MongoDB Atlas

MongoDB is already selected through `MONGO_URI`; there is no localhost dependency in the production code path.

Sprint 7B must verify, without committing credentials:

- Atlas Network Access for the selected host;
- least-privilege database user;
- production connection string stored only in host secrets;
- successful Mongoose and Better Auth MongoDB startup.

## Sprint 7C deployment verification

The first Render backend deployment is live at:

```text
https://mynews-api-3gx9.onrender.com
```

The public `GET /health` endpoint returns HTTP `200`. The protected `GET /api/v1/preferences` endpoint returns HTTP `401` when called without a session.

Native validation was performed on an iPhone with the local backend stopped and the device on 4G. Login and session handling, feed loading, pagination, favorite, Read / Unread, Saved, preference editing, logout/login, and session persistence after relaunch all worked against the public backend.

The Expo tunnel returned `ETIMEDOUT` during its first connection attempt, then the application loaded correctly. This was a transient tunnel condition and not a Render backend issue.

## TheNewsAPI

`THE_NEWS_API_KEY` remains backend-only. The provider URL and token remain isolated in `back-api/api/src/providers/thenewsapi.ts`; no production frontend configuration is needed. Sprint 7A made no provider call.

## Expo Web

`front-app/app.json` explicitly sets `expo.web.output` to `static`. This is the simplest fit for the current client-rendered Expo Router application: no Expo Router server rendering or API routes are needed.

Sprint 7A verified that:

```bash
npx expo export --platform web
```

successfully creates `front-app/dist`. The directory is ignored by Git.

Static export and public CORS checks validate deployment prerequisites; authenticated browser interactions still require runtime testing. `EXPO_PUBLIC_API_URL` is read at bundle time with no localhost fallback, so each preview/production export must receive the intended public HTTPS API URL.

### Render Static Site (Sprint 7D.4)

**Render Static Site** is selected for the public Expo Web deployment. It serves the existing static `dist` export; no `render.yaml`, server runtime, or additional package is needed.

Create the static site from this repository with these dashboard settings:

| Setting | Value |
| --- | --- |
| Root directory | `front-app` |
| Build command | `yarn install --frozen-lockfile && npx expo export --platform web` |
| Publish directory | `dist` |
| Node.js version | `22.23.1` |
| Build environment | `EXPO_PUBLIC_API_URL=https://api.mynewsfeed.fyi` |
| Build environment | `SKIP_INSTALL_DEPS=true` |

`SKIP_INSTALL_DEPS=true` prevents Render from performing its automatic dependency installation before the explicit locked Yarn installation in the build command. `EXPO_PUBLIC_API_URL` is public build configuration embedded in the web bundle; do not add backend secrets, cookies, `CORS_ORIGINS`, or `BETTER_AUTH_TRUSTED_ORIGINS` to the static site.

In the Render dashboard, add this static-site rewrite rule after the first deploy:

| Source | Destination | Action |
| --- | --- | --- |
| `/*` | `/index.html` | Rewrite |

Render serves existing assets before it applies a rewrite, so this rule preserves the exported JavaScript, images, and fonts while allowing Expo Router to resolve direct requests such as `/login`, `/home`, and `/preferences/edit`.

The active production topology is:

```text
https://app.mynewsfeed.fyi → Render Static Site
https://api.mynewsfeed.fyi → Render Web Service
```

Both custom domains serve HTTPS. The production Web bundle uses `EXPO_PUBLIC_API_URL=https://api.mynewsfeed.fyi`. The intended API service configuration is:

```text
BETTER_AUTH_URL=https://api.mynewsfeed.fyi
CORS_ORIGINS=https://app.mynewsfeed.fyi
BETTER_AUTH_TRUSTED_ORIGINS=https://app.mynewsfeed.fyi
```

Production retains secure HTTPS cookies. The local HTTP development cookie exception is selected only when the backend runs in development with an HTTP base URL.

## Expo Build / EAS

There is no `eas.json`. The Expo Services project remains linked through `expo.extra.eas.projectId`; retain it for future native builds, EAS Build, and optional Expo previews. Render Static Site is the selected host for the production Web client.

Future build profiles should be considered only in Sprint 7E:

```text
development
preview
production
```

## Native builds

The current Expo scheme is `frontapp`. Neither `ios.bundleIdentifier` nor `android.package` is configured. They must be chosen intentionally before the first native build; Sprint 7A does not choose identifiers.

Native builds will use the same public HTTPS API as Expo Web through a build-specific `EXPO_PUBLIC_API_URL`.

## Production assets

Current branding assets are in `front-app/assets/branding/`. The configured iOS icon still points to `assets/images/icon.png`, not to `mynews-app-icon.png`.

- A final opaque iOS app icon is pending: `mynews-app-icon.png` contains transparency and is not production-ready.
- Dedicated Android adaptive production assets are pending; the current adaptive assets remain in use.
- Branded splash logo and web favicon are configured.

These asset decisions belong to Sprint 7E and are not changed by Sprint 7A.

## Portfolio integration

### Desktop

The portfolio case study will expose:

```text
Live Demo
GitHub
QR code
```

The Live Demo is the public Expo Web application. Until native store distribution is approved, the QR code targets the public mobile web URL.

### Mobile

The portfolio will expose:

```text
Try myNews
GitHub
```

### App Store and TestFlight

App Store / TestFlight distribution is deliberately deferred. This is a product and cost decision, not a technical limitation: Expo Web and a future native preview build are sufficient for the initial portfolio demonstration.

## Hosting comparison

| Platform | Fit for the current API | Conclusion |
| --- | --- | --- |
| Render | Conventional Node Web Service, HTTPS, logs, environment variables, GitHub and monorepo root directory support | **Recommended**: deploy Express almost unchanged after the small Sprint 7B production fixes |
| Railway | Supports isolated monorepos and conventional Node services | Alternative: straightforward, but the current free offering is credit/trial based, so cost predictability must be checked before choosing it |
| Vercel | Can run Express as a Vercel Function | Not preferred for this separate API: it changes the operating model to serverless/Fluid compute and requires validating Mongo connection lifecycle, function limits, cookies and the Express entrypoint |

## Deployment checklist

### Sprint 7B — backend readiness

- [x] Add and test an HTTP health endpoint.
- [x] Make Express bind explicitly to `0.0.0.0` and platform `PORT`.
- [x] Validate production-critical environment variables.
- [x] Add configurable CORS and Better Auth trusted-origin allowlists.
- [x] Add `NODE_ENV` to the backend example environment file.
- [x] Re-run backend checks.

### Sprint 7C — first public deployment

- [x] Create the Render Web Service manually from `back-api`.
- [x] Configure production environment variables in the Render dashboard, including `BETTER_AUTH_URL` with the public Render URL.
- [x] Verify Atlas access, `GET /health` (`200`), and unauthenticated `GET /api/v1/preferences` (`401`).
- [x] Validate the public backend on iPhone over 4G: login/session, feed, pagination, article state, Saved, preferences, logout/login, and relaunch persistence.
- [x] Create the Render Static Site from `front-app` and deploy the Expo Web export with the public HTTPS API URL.
- [ ] Add the Render static-site rewrite for direct Expo Router URLs.
- [x] Add exact deployed web origin to CORS and Better Auth. Production credentialed preflight and session requests were verified on 2026-12-19.
- [ ] Test registration, login, reload/session restoration, feed, favorites, preferences and logout in a browser.
- [ ] Add portfolio Live Demo, GitHub and QR links after validation.

### Sprint 7E — native delivery preparation

- [ ] Choose iOS and Android identifiers.
- [ ] Finalize opaque iOS and Android adaptive assets.
- [ ] Connect an Expo project and define future EAS profiles if native builds are approved.

## Known limitations

- Both the public Render backend and Static Site are accessible through the shared custom domains. Authenticated browser testing remains subject to user validation and feed quota.
- Browser authentication across unrelated public domains depends on cross-site cookies and is not Safari-ready; the shared-domain topology remains required before production validation.
- Native identifiers and production app icons are pending.

## Future App Store / TestFlight

Native App Store/TestFlight distribution remains an optional later step. It requires the deliberate identifier, asset, EAS profile and Apple Developer Program decisions recorded above; it is not required for the initial portfolio release.
