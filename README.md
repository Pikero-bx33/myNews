# myNews

myNews is a mobile-first personalized news application. Users choose their interests, content languages and optional keywords, then receive recent articles tailored to those preferences.

## Features

- Email/password authentication with Better Auth
- Preference onboarding for languages, topics and keywords
- Recent personalized news, restricted to the last seven days
- Manual Load More pagination, Favorite and Read / Unread states
- Saved articles, preference editing and persistent sessions
- Clean responsive React Native interface for iOS and Android

## Tech Stack

**Mobile:** React Native, Expo SDK 58, Expo Router, TypeScript, Redux Toolkit, Better Auth Expo, Expo Secure Store and Expo Image.

**Backend:** Node.js, Express, TypeScript, MongoDB, Mongoose, Zod, Better Auth and TheNewsAPI.

## Architecture

```text
React Native / Expo
        ↓
Express REST API
   ↓             ↓
MongoDB      TheNewsAPI
```

Better Auth owns authentication and sessions. MongoDB is the durable source of business state. Redux stores only the shared in-memory `ArticleUserState` map. TheNewsAPI remains isolated behind the backend provider layer.

## Project Structure

```text
front-app/  Expo mobile application
back-api/   Express API
docs/       Product, architecture and technical references
```

## Local Setup

```bash
cd back-api && yarn
cd ../front-app && yarn
```

Create local `.env` files from the matching `.env.example` files. On a physical iPhone, `EXPO_PUBLIC_API_URL` must point to an address reachable from the device, for example `http://<local-machine-ip>:3001`.

For Expo Web on the backend's Mac, set `EXPO_PUBLIC_LOCAL_WEB_API_URL=http://localhost:3001` in the frontend `.env`. Add `http://localhost:8081` and `http://<local-machine-ip>:8081` to both `CORS_ORIGINS` and `BETTER_AUTH_TRUSTED_ORIGINS` in the backend `.env`. Use the same hostname for the Web frontend and API during local HTTP development, so the browser can retain the session cookie. Mobile Web on the LAN uses `EXPO_PUBLIC_API_URL`.

## Environment Variables

Backend: `PORT`, `MONGO_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `THE_NEWS_API_KEY`, `CORS_ORIGINS`, `BETTER_AUTH_TRUSTED_ORIGINS`.

Frontend: `EXPO_PUBLIC_API_URL`, optional `EXPO_PUBLIC_LOCAL_WEB_API_URL` for localhost development.

Do not commit real values.

## Running the Backend

```bash
cd back-api
yarn dev
```

## Running the Frontend

```bash
cd front-app
npx expo start
```

Run `yarn web` from `front-app` to test the browser interface at `http://localhost:8081`.

## Main User Flow

```text
Register or Login
→ choose preferences when needed
→ recent personalized feed
→ Load More / open / save / mark read
→ edit preferences or logout
```

Returning users with saved preferences go directly to Home.

## API Overview

- `GET` / `PUT /api/v1/preferences`
- `GET /api/v1/feed?page=n`
- `GET` / `PUT /api/v1/articles/:articleId/state`
- `GET /api/v1/favorites`

All business routes derive the user from the Better Auth session.

## Data Model

`authUsers` is managed by Better Auth. myNews persists `userPreferences`, shared `articles`, and per-user `userArticleStates`. See [docs/DATA_MODEL.md](docs/DATA_MODEL.md).

## Design & Branding

The interface uses a light editorial system with Inter and the myNews brand assets. The Sprint 11 palette uses warm white, black primary actions and red interactive accents. The supplied iOS app icon still has transparency and must be replaced by an opaque production asset before a native release.

## MVP Limitations

- TheNewsAPI quota depends on the selected plan; each provider page currently contains at most three articles.
- Load More is manual; there is no search, notification, social feature, AI ranking or provider fallback.
- The feed is restricted to the last seven days and ordered by recent publication, or by relevance for keyword searches. Equivalent feed pages share a ten-minute cache with a limited outage fallback.
- Production deployment and final native iOS/Android icon assets remain future work.

## Roadmap

### Sprint 8 — Personalized feed quality and quota management (in progress)

- [ ] Audit and optimize TheNewsAPI search parameters for relevance, especially for French-language topics. Keep the existing provider for this sprint.
- [x] Add a shared backend feed cache for equivalent preferences, including pagination. Keep favorite and read states specific to each user.
- [x] Serve the last available feed matching the current preferences when the provider is unavailable.
- [x] Limit excessively frequent refreshes to protect the shared provider quota.
- [ ] Validate relevance, cache reuse, quota exhaustion and preference changes.

Cache and quota behavior pass simulated provider/database tests. Keyword queries now search titles and descriptions using literal terms and relevance ordering. Live relevance comparison and device validation remain pending because the provider quota is exhausted.

### Sprint 9 — User-facing feed transparency (implemented, device validation pending)

- [x] Introduce the feed in onboarding: « Découvrez une sélection d’actualités récentes adaptée à vos centres d’intérêt, mise à jour progressivement. »
- [x] Show the freshness window and actual last successful update on Home, for example « Actualités des 7 derniers jours · Mis à jour à 14 h 30 ».
- [x] Distinguish quota exhaustion from a temporary technical failure. Display « La limite quotidienne d’actualisation des actualités a été atteinte. Revenez plus tard. Vos articles enregistrés restent disponibles. » when the daily quota is exhausted.
- [ ] Validate onboarding, freshness and the quota state visually on a real device.

### Sprint 10 — About myNews (implemented, iPhone entry validated)

- [x] Add an « À propos de myNews » section accessible from Profile, explaining the app, its features and the limitations of this first version, including the shared provider quota.
- [x] Confirm the About section is accessible in Profile on iPhone.
- [ ] Validate scrolling, return navigation and the Web rendering.

### Sprint 10B — French and English interface (implemented, user validation recorded)

- [x] Use typed frontend `data/ui.ts` dictionaries indexed by `fr` and `en`, following the portfolio's content separation.
- [x] Add an interface language selector to Sign In, Sign Up, onboarding and Edit Preferences.
- [x] Persist the pre-authentication selection on the device and the authenticated account's `interfaceLanguage` in MongoDB, independently of article languages.
- [x] Translate all existing screens, navigation, labels, dates, validation and API error feedback. Changing only the interface language preserves the active feed.
- [x] User confirmed the bilingual implementation appears to work.
- [ ] Complete dedicated cross-device account restoration and Web/browser validation.

### Sprint 11 — Visual redesign and responsive Web (approved for production)

- [x] Define a modern editorial visual direction and validate the mockups before integration.
- [x] Refresh the design system and navigation.
- [x] Redesign Welcome, Sign Up, Sign In, Onboarding, Home, Saved, Profile and Preferences with consistent components and typography.
- [x] Apply the same visual direction to the About myNews screen.
- [x] Redesign loading, empty and error states across screens, including quota exhaustion and the retry action; preserve the branded screen layout and provide clear recovery actions.
- [x] Use the shared mobile layout on Web, with a centered smartphone frame for desktop and wider browser windows.
- [ ] Validate the interface on iOS, Android and Web across mobile, tablet and desktop screen sizes.

Initial native authentication concepts: [Sign In PNG](docs/screens/sprint-11/signin-native-v1.png) and [Sign Up PNG](docs/screens/sprint-11/signup-native-v1.png). The [visual brief](docs/screens/sprint-11/auth-mockups.md) records the proposed direction and generation prompts.

Revised native proposal after user-supplied visual references: [six-screen welcome, authentication and onboarding flow](docs/screens/sprint-11/native-flow-v2.md), approved by the user. The complementary [five authenticated screen concepts](docs/screens/sprint-11/native-app-v2.md) were also approved and implemented. The user approved the final design and production release on 2026-12-19. Production-targeted Web export, frontend checks, backend build and regression tests passed. Dedicated cross-platform tests remain tracked.

The weekly Notion user export is deferred. Native assets, deployment and release preparation remain tracked in the deployment document. Product extensions such as search, notifications, advanced ranking and social features remain post-MVP.

Completed sprints and their verification results are recorded in [docs/PROJECT_LOG.md](docs/PROJECT_LOG.md).

The public Web app is [app.mynewsfeed.fyi](https://app.mynewsfeed.fyi); the production API is [api.mynewsfeed.fyi](https://api.mynewsfeed.fyi). See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for hosting and environment configuration.
