# Project Log

Sprints 8–11 are tracked in the [project roadmap](../README.md#roadmap). Record implementation decisions and validation results here as each sprint or meaningful block is completed.

## 2026-12-19 — Sprint 11: production release approval and checks

**User validation:** The user approved the completed redesign for production. Final polish includes localized bottom navigation labels, shared white compact article cards, blue Favorite and green Read controls with smaller visible icons, a centered Sign out label, consistent language toggles and Profile back controls.

**Release checks:** Backend TypeScript, build and all six regression tests passed; frontend TypeScript, lint and Web export passed using the public API URL. The export contains the expected Web device frame and Welcome route, and the JavaScript bundles contain the public API address with no development API addresses or backend secrets. The existing Render production API responds to health and session requests; the protected preferences endpoint returns 401 without a session. The exact deployed Web origin is authorized by production CORS, while localhost and an unrelated origin receive no authorization. Local development environments remain separate and ignored by Git.

**Production targets:** [Web](https://app.mynewsfeed.fyi) and [API](https://api.mynewsfeed.fyi). Release includes the Sprint 8–10B commits and Sprint 11. Full authenticated production feed testing remains subject to provider quota and user validation.

## 2026-12-18 — Sprint 11: Web smartphone presentation (follow-up)

**Goal:** Keep the approved mobile interface consistent across native and mobile Web and present it in a simulated smartphone on desktop.

**Changes:** The user confirmed the overall native design and refined the Sign out button (centered label, red icon on the left). The Web-specific root viewport now fills narrow browser windows and displays the same mobile app in a centered phone frame from 640 px. The previous desktop-only sidebar, grids and split authentication forms were replaced by the shared mobile layouts. Home has an explicit refresh button on Web, reusing the existing cached feed request.

**Verification:** Frontend TypeScript, lint, Web static export, iOS bundle export and six existing regression tests passed. The exported HTML for the major routes references the generated responsive CSS and contains the device wrapper. Browser visual validation was blocked by the unavailable browser access host.

**Pending:** Visually validate the framed desktop app and full-width mobile Web, including scrolling at laptop heights and the Web refresh button.

**Local Web follow-up:** Diagnosed a missing CORS allowlist for the Expo dev server. Configured the exact localhost and LAN origins in the ignored local environment, added an optional localhost-only Web API URL and selected same-site session cookies for HTTP development. HTTPS production keeps secure cookies. Replaced the deprecated Expo Router initial-route setting with an anchor. Live local session GET and sign-in preflight returned credentialed CORS headers; an unlisted origin received no permission headers. Backend build, frontend checks and all six regression tests passed.

## 2026-12-18 — Sprint 11: editorial redesign and responsive Web (implementation block)

**Goal:** Implement the eleven user-approved native concepts and extend the same visual identity to Web.

**Changes:** Added Welcome and shared authentication tabs, renewed the black/red/warm-white design tokens and components, introduced photographic topic tiles with bundled assets, and restyled all three onboarding steps, Home, Saved, Profile, Preferences and About. Home uses a lead story and compact follow-up articles. Loading, empty, quota and error states use the shared branded feedback components in both interface languages. Web uses constrained content and form widths, desktop authentication columns, a left navigation rail from 980 px and two-column article lists from 1050 px. The existing Better Auth, interface locale, preference, feed-cache and article-state mechanisms remain in use.

**Verification:** Frontend TypeScript and lint, Web static export and six existing backend regression tests passed. No live news-provider requests were required. Browser visual validation was blocked by the unavailable browser access host.

**Pending:** Validate the implemented screens and navigation on iPhone, Android and Web at mobile, tablet and desktop widths, including the quota state, saved/read controls, language changes and preference-triggered refresh. The approved visual references are in [docs/screens/sprint-11](screens/sprint-11/).

## 2026-12-18 — Sprint 10B: French and English interface (implementation block)

**Goal:** Add a bilingual interface before the broader visual redesign, following the portfolio's typed frontend content architecture.

**Changes:** Centralized UI text in typed `uiText[locale]` dictionaries and added a root locale context. Language selection is available before authentication, during onboarding and in Edit Preferences. Device storage remembers the pre-authentication choice; authenticated preferences persist an optional `interfaceLanguage` code in MongoDB. Existing preferences remain valid without it. Account language restoration and translated errors, accessibility, navigation, topics and date labels apply across the existing screens. Changing only the interface language leaves feed preferences and cache keys unchanged.

**Verification:** Backend and frontend TypeScript checks, backend build, frontend lint and Web static export passed. Six regression tests passed, including validation of old and new preference shapes, unchanged cache keys and feed selection when only the interface locale changes, and translated quota/date feedback.

**User validation:** The user confirmed the bilingual implementation appears to work and approved committing the sprint.

**Pending:** Complete dedicated cross-device account restoration and Web/browser validation. Sprint 11 will redesign the bilingual screens together.

## 2026-12-18 — Sprint 10: About myNews (implementation block)

**Goal:** Give users a concise explanation of the application and its first-version limitations from Profile.

**Changes:** Added the authenticated `/about` route and Profile entry. The screen explains personalization, article opening and saved/read controls, the recent feed, the three-article page size and shared daily provider quota, and displays the configured app version. It uses existing design tokens and a constrained Web content layout. Profile and About scroll on smaller displays. The informational content requires no provider or business API calls.

**Verification:** Frontend TypeScript, lint and Web static export passed. The export includes `/about`. The user confirmed that the new About section is available on iPhone.

**Pending:** Validate scrolling, return navigation and Web rendering. The About screen will adopt the broader visual redesign in Sprint 11.

## 2026-12-18 — Sprint 9: feed transparency (implementation block)

**Goal:** Explain how the feed is updated and distinguish provider quota exhaustion from temporary failures.

**Changes:** Added introductory copy to the first onboarding step, displayed the seven-day news window and actual page-one retrieval time in Home, and exposed application-level provider failure reasons in error and stale cache responses. Cached articles retain the original date. A quota error without articles links to Saved and keeps an explicit retry action available.

**Verification:** Backend provider/cache regression tests include quota, rate limit and technical error classification and stale response reasons. Local timestamp formatting checks cover today, older dates and invalid values. The user confirmed that Saved is accessible on iPhone against the local API while the provider quota is exhausted. Full device visual validation and live provider validation from Sprint 8 remain pending. The more extensive visual redesign of loading, empty and error states is tracked in Sprint 11.

## 2026-12-18 — Sprint 8: feed cache and quota protection (implementation block)

**Goal:** Improve feed availability and quota efficiency while retaining TheNewsAPI and the current product scope.

**Changes:** Added a MongoDB page cache using canonical provider parameters and ordered article references, with a ten-minute fresh period and 24-hour retention. Matching cached pages are available during provider failures subject to the seven-day date window. Shared in-flight requests and process-wide error cooldowns reduce repeated calls. Favorite and read states are still queried separately per user. Home retains its list on refresh failure and clears the previous selection when preferences invalidate the feed. Keyword searches use literal terms, title/description fields and relevance sorting.

**Verification:** Simulated provider/database tests cover equivalent preferences, pagination, concurrent requests, state isolation, refresh after cache expiry, quota cooldown, stale fallback, and retention/date limits. Static checks completed for the implementation block. A live provider request returned `402 usage_limit_reached`.

**Pending:** Compare French politics search strategies and validate keyword relevance with live data after quota reset. Validate the new collection and full flow on the real device. Sprint 8 remains in progress.

## 2026-11-18 — Sprint 7C: first public Render backend deployment

**Goal:** Deploy and validate the first public HTTPS backend without expanding the mobile or browser product scope.

**Changes:** Deployed the Express API on Render at `https://mynews-api-3gx9.onrender.com`, using `back-api` as the Root Directory, Node `22.23.1`, `yarn install --frozen-lockfile --production=false && yarn build`, `yarn start`, and `/health` as the health check. `BETTER_AUTH_URL` is configured with the Render URL.

**Verification:** Public `GET /health` returns `200`; unauthenticated `GET /api/v1/preferences` returns `401`. On an iPhone over 4G with the local backend stopped, login/session, feed, pagination, favorite, Read / Unread, Saved, preference editing, logout/login, and session persistence after relaunch were validated. An initial Expo tunnel `ETIMEDOUT` resolved on retry and was not a Render issue.

**Next steps:** Expo Web browser authentication, exact browser origins, portfolio Live Demo, custom-domain decisions, and native build preparation remain separate later work.

## 2026-11-17 — Sprint 7B: backend deployment readiness

**Goal:** Prepare the existing Express API for a first manual Render deployment without deploying a service.

**Changes:** Added startup validation for production-critical environment variables, comma-separated CORS and Better Auth origin configuration, a public minimal `GET /health` endpoint, explicit `0.0.0.0` host binding, and separate build/start scripts for Render. Deployment and Better Auth documentation now distinguish browser CORS from Better Auth trusted origins.

**Decisions:** Native `frontapp://` and development Expo origins remain supported; requests without a browser `Origin` remain accessible for native clients. Cookie attributes remain unchanged. No service, secret, domain, DNS setting, Atlas setting, frontend Web auth code, or deployment was created.

**Next steps:** Sprint 7C can configure a Render Web Service manually and validate the health endpoint. Browser-compatible authentication and Safari session validation remain Sprint 7D.

## 2026-11-16 — Sprint 7A: production audit and deployment architecture

**Goal:** Audit production deployment requirements and document the target architecture without deploying a service.

**Changes:** Added the deployment reference, evaluated Render, Railway and Vercel for the separate Express API, verified static Expo Web export, and recorded the backend, Better Auth, CORS, browser-session, Atlas, EAS and native-asset prerequisites.

**Decisions:** Render Web Service is the initial backend recommendation with `back-api` as root directory. Expo Web remains a static deployment target. No service, account, domain, DNS record, EAS project, native build or secret was created or changed.

**Next steps:** Sprint 7B will add the minimal backend production hardening and browser-compatible authentication/API handling before a first public deployment.

## 2026-11-15 — Sprint 6B: MVP QA and production cleanup

**Goal:** Prepare the completed MVP for the next production-focused sprint without adding product features.

**Changes:** Removed unused Expo starter components, hooks, assets and dependencies; hardened backend keyword normalization against case-insensitive duplicates; aligned the installed Expo SDK 58 packages to their recommended patch versions; and replaced empty or obsolete project documentation with a concise MVP reference.

**Decisions:** Better Auth, routing, provider integration, feed behavior, Redux boundaries and durable MongoDB state remain unchanged. `expo-network`, `expo-system-ui` and backend observability dependencies remain because they are still required or not proven unnecessary. The final native app icons and deployment remain deliberately deferred.

**Verification:** Backend and frontend static checks, Expo dependency validation, Expo Doctor, Metro startup, backend startup, and a web bundle smoke test passed. Physical-device interactions remain a final manual validation step.

## 2026-11-12 — Sprint 6A: explicit feed pagination

**Goal:** Let an authenticated user explicitly load the next small page of their personalized feed without changing the provider quota strategy or durable-state architecture.

**Changes:** Added strict positive-integer `page` validation to `GET /api/v1/feed`, forwarded the page to TheNewsAPI, retained provider metadata internally to return `{ articles, pagination: { page, hasMore } }`, and removed duplicate normalized provider articles before MongoDB persistence. The provider request now restricts results to the preceding seven UTC calendar days and explicitly sorts by publication date, including for keyword searches. Home now requests page 1 initially and on refresh, provides an explicit **Voir plus d’articles** action, appends by persisted article ID, and retains already loaded cards if loading another page fails.

**Decisions:** `FEED_LIMIT = 3` remains backend-only. An empty seven-day result stays empty rather than silently widening the freshness window. Each initial load, refresh, or Load More action performs one request; no infinite scroll, prefetch, polling, cache, Redux feed list, or business-logic change was introduced. Redux remains limited to the shared in-memory article-state map.

**Verification:** Static checks and development-server startup are recorded after the implementation checks complete. Authenticated end-to-end pagination requires a physical device with valid preferences and consumes provider quota, so it is intentionally left for manual validation.

## 2026-11-11 — Sprint 5D: final branding

**Goal:** Integrate the approved myNews branding assets without changing product behavior.

**Changes:** Added the shared horizontal logo to Login, Register and the compact Home header; configured the branded splash and web favicon; and documented the brand black/red distinction from the interaction blue.

**Decisions:** Product blue remains the interaction color. The inverse logo is deferred because no dark surface needs it, Android keeps its existing adaptive assets, and the supplied app icon is not configured as the final iOS icon because it contains transparent pixels.

**Verification:** Frontend static checks and physical-device validation remain required. No authentication, preferences, feed, Redux or backend logic changed.

## 2026-10-06 — Sprint 5C: account and preferences experience

**Goal:** Complete the Sprint 5 visual redesign for authentication, onboarding and Profile, while adding the first hydrated Edit Preferences journey.

**Changes:** Redesigned Login, Register, onboarding and Profile with shared tokens and Inter; added lightweight shared buttons and form field primitives; added an Edit Preferences route with loading, retry, hydration and save states; and reused shared preference chips, options and keyword editing UI.

**Decisions:** Better Auth, Secure Store, routing guards and Redux remain unchanged. First onboarding retains its local Context; Edit Preferences uses separate local state after `GET /api/v1/preferences`. Its complete PUT preserves loaded `preferredSources` and `blockedSources` although their UI remains deferred. Saving does not refresh the news feed.

**Verification:** Frontend TypeScript, ESLint and scoped diff validation passed. Expo Doctor remains at 20/21 because of the known duplicate `expo-constants` versions (57.0.20 and transitive 57.0.19); no dependency change was made. Metro starts in offline mode. Physical-device validation remains required before committing.

**Next steps:** Validate authentication, onboarding, hydrated preference editing, persistence, safe areas and keyboard behavior on iPhone; Sprint 5 UI redesign is complete once those checks pass.

## 2026-10-06 — Sprint 5B: consultation screens redesign

**Goal:** Apply the Sprint 5A visual foundation to Home, Saved, the shared article card and bottom tabs without changing news, state or navigation behavior.

**Changes:** Redesigned Home and Saved around the shared tokens and Inter typography; refined the shared article card with a stable image treatment, compact metadata, accessible 44 pt icon actions and clearer Read/Favorite states; added the shared empty state used by both lists; and polished the three bottom tabs with active/inactive Ionicons and tokenized styles.

**Decisions:** Home and Saved preserve their local article lists and existing API calls. Redux remains limited to the shared article-state map; toggles still update it only after the existing API success. No backend, dependency, provider, cache, pagination or automatic feed refresh was added.

**Verification:** Frontend TypeScript, ESLint and scoped diff validation passed. Expo Doctor remains at 20/21 because of the known duplicate `expo-constants` versions (57.0.20 and transitive 57.0.19); no dependency change was made. Metro starts in offline mode. Physical-device validation remains required before committing.

**Next steps:** Validate visual rendering, safe areas, feed refresh, article opening and cross-tab Favorite/Read synchronization on iPhone; Profile, auth and onboarding redesign remain Sprint 5C scope.

## 2026-10-06 — Sprint 5A: visual identity and design-system foundation

**Goal:** Define a coherent, light, editorial visual foundation without changing MVP behavior or redesigning the existing product screens.

**Changes:** Added shared frontend color, spacing, radius and typography tokens; aligned the root navigation theme and status bar with the light myNews palette; and expanded the design-system reference with hierarchy, component-family rules, feedback states, navigation, accessibility and brand-asset guidance.

**Decisions:** Existing Home, Saved, onboarding, Profile and article-card layouts remain untouched and will adopt tokens progressively in later visual work. No unused component library, dependency, backend change or generated image was introduced. Inter (400, 500, 600 and 700) is loaded in the root layout before the app renders, while screen-level `fontFamily` adoption remains a later visual migration. Current Expo icon, splash and favicon assets are documented as temporary generic assets pending an approved logo direction.

**Verification:** Frontend TypeScript, ESLint and scoped diff validation passed. Expo Doctor passed 20/21 checks and retained the pre-existing duplicate `expo-constants` versions (57.0.20 and transitive 57.0.19); no dependency change was made. Metro starts successfully in offline mode. Device visual validation remains the next step because Sprint 5A changes the shared navigation foundation only.

**Next steps:** Validate the light root navigation on iOS and Android, approve the logo direction, then migrate one bounded screen group to the tokens and introduce a shared primitive only where that migration needs it.

## 2026-10-05 — Backend maintenance: Mongoose and development logs

Migrated the two deprecated Mongoose `new: true` options to `returnDocument: "after"` without changing update behavior. Added a development-only HTTP logger that records method, path, status, and duration only.

## 2026-10-05 — Sprint 4C: mobile article-state integration

**Goal:** Connect the persisted article states to the mobile app and provide the MVP authenticated navigation.

**Changes:** Added Home, Saved, and Profile bottom tabs; frontend helpers for explicit article-state updates and persisted favorites; Favorite and Read / Unread controls on reusable article cards; local post-success card updates; a Saved screen with loading, error, empty, and list states; and a minimal Profile with email and logout.

**Decisions:** Home and Saved retain their local article lists, loading states, and errors. Redux is used only for their shared in-memory `ArticleUserState` map, which is hydrated from API responses and updated after a successful toggle; it is never persisted. Home never reloads the provider feed for a state toggle; Saved reloads only its MongoDB-backed favorites endpoint on focus. Opening an article remains independent of Read. Preference editing is deferred because the onboarding screens do not yet preload existing preferences.

**Verification:** TypeScript, ESLint, and scoped diff validation passed. Expo Doctor completed 20/21 checks and reported the pre-existing duplicate `expo-constants` versions (57.0.20 and transitive 57.0.19); no forced dependency change was made. End-to-end iPhone validation against an authenticated session and persisted articles remains required before committing.

**Next steps:** Validate tabs, toggles, Saved updates, logout, and MongoDB state changes on iPhone; then decide whether preference editing belongs in Sprint 5.

## 2026-10-05 — Sprint 4B: user article state API

**Goal:** Add protected backend APIs for explicit Favorite and Read / Unread state, favorites retrieval, and feed state enrichment.

**Changes:** Added protected article-state GET/PUT routes with strict Zod validation and ObjectId validation; added the favorites endpoint ordered by `savedAt` descending; and enriched the feed response with a provider-independent `userState` through one MongoDB lookup for all returned articles.

**Decisions:** Favorite and Read remain independent. Toggling either updates only its matching timestamp (`savedAt` or `readAt`); opening an article never marks it read. GET endpoints never create a state document, while an explicit PUT upserts one and retains it even when both flags are false. No frontend controls were added.

**Verification:** Backend TypeScript, production build, development-server startup, and scoped diff validation were run. Runtime route validation remains required with a real Better Auth session and already-persisted articles, without unnecessary provider requests.

**Next steps:** Sprint 4C can connect Favorite and Read controls to these APIs, add the Saved screen, and introduce the planned bottom navigation.

## 2026-10-05 — Sprint 4A: article persistence foundation

**Goal:** Persist the normalized articles returned by the feed and create the data model required for future independent Favorite and Read / Unread actions.

**Changes:** Added `articles` with the normalized metadata needed by myNews and a unique `provider + externalId` index; added `userArticleStates` with the unique `userId + articleId` index; and updated `GET /api/v1/feed` to upsert normalized provider articles, refresh `fetchedAt`, and return their MongoDB ID as a string `id`.

**Decisions:** The feed remains real-time and stores no full article content. The MongoDB `id` supplements rather than replaces the provider `externalId`. No state endpoints or frontend changes were added. Opening an article does not mark it as read; `isFavorite` and `isRead` are explicit, independent flags.

**Verification:** Backend TypeScript validation and scoped diff validation were run. Persisted feed behavior requires runtime validation against MongoDB with an authenticated session and a provider key.

**Next steps:** Sprint 4B can add protected backend endpoints for explicit favorite and read-status updates.

## 2026-10-02 — Sprint 3C: first personalized mobile feed

**Goal:** Connect the React Native Home screen to the protected feed endpoint and display the first real personalized articles.

**Changes:** Added the frontend `getFeed()` API helper and normalized article type; reused the Better Auth cookie-header helper already used by preferences; replaced the Home placeholder with a pull-to-refresh `FlatList`; and added reusable article cards with remote-image fallback, publication date, source, title, optional description/topics, and system-browser opening.

**Decisions:** The frontend keeps its own provider-independent article contract instead of importing backend code. A `409 Preferences required` sends the user back to onboarding, while provider/network failures retain a Retry state. No frontend cache or pagination was added because the current free plan returns only three articles per request.

**Verification:** TypeScript, ESLint, and scoped diff validation were run. Runtime device validation remains required with a valid Better Auth session and provider key.

**Next steps:** Validate loading, refresh, error, empty, image fallback, and article opening on a device or simulator; then add article state features only when approved.

## 2026-10-02 — Sprint 3B: first personalized backend feed

**Goal:** Deliver the first protected real-time feed from persisted preferences through TheNewsAPI, while keeping the mobile app independent from provider data.

**Changes:** Added runtime validation for `THE_NEWS_API_KEY`; a TheNewsAPI client that builds one URL-safe request; raw success and error Zod schemas; article normalization; and `GET /api/v1/feed`. The request maps languages, de-duplicated categories, simple keyword OR search, and optional included/excluded source domains. Documentation now records the live endpoint and its constraints.

**Decisions:** A user without persisted preferences receives `409 Preferences required` and no provider call. The free-plan limit is the explicit `FEED_LIMIT = 3`. Provider failures return a generic 502, except rate limiting which returns 503; no token, signed URL, or provider message is sent to the client. TheNewsAPI's domain-valued `source` is used for both source fields, and `entertainment` maps back to both `cinema` and `culture`.

**Verification:** `yarn tsc --noEmit`, `yarn build`, and scoped `git diff --check` passed. One real provider request returned HTTP 200, passed Zod validation, returned three articles, and successfully normalized its first article. `yarn dev` connected and served port 3001; the unauthenticated feed route returned 401. Authenticated and missing-preferences route cases require an available Better Auth session and were not fabricated.

**Next steps:** Sprint 3C can connect the mobile feed UI, then consider cache/pagination/ranking only when product needs justify them.

## 2026-09-29 — Sprint 3A: news provider decision and contract

**Goal:** Select the MVP news provider and define a provider-independent normalized article contract before feed implementation.

**Changes:** Selected TheNewsAPI for the MVP; documented its free-plan limit, language/category/search/domain strategy, topic mapping, GNews fallback, and the `NormalizedArticle` contract. Added backend-only provider constants, the normalized type, and `THE_NEWS_API_KEY` to the environment example.

**Decisions:** TheNewsAPI is the sole MVP provider despite its current 3-article free-plan limit. `cinema` and `culture` both map to `entertainment`. The provider raw response, Zod parsing, network calls, feed route, cache, and frontend feed remain deferred to Sprint 3B.

**Verification:** TypeScript validation and diff validation were run. No external news request or frontend change was made.

## 2026-09-28 — Sprint 2C: persisted onboarding

**Goal:** Connect preference onboarding to the protected preferences API and route authenticated users according to persisted preferences.

**Changes:** Updated GET preferences to return an explicit nullable response; added the mobile preferences API helper with the Better Auth cookie; persisted the completed onboarding payload through PUT; and routed first-login users to onboarding while returning users go directly to Home.

**Decisions:** The root layout remains responsible only for authentication. `(app)/index` owns the preference lookup and shows a loading or retry state while it resolves. Onboarding is marked complete only after the backend PUT succeeds.

**Verification:** Backend and Expo checks, TypeScript, ESLint, and diff validation were run. Manual physical-device validation remains the next step.

## 2026-09-28 — Sprint 2B: preferences onboarding UI

**Goal:** Build the authenticated three-step preference onboarding flow without connecting it to the backend yet.

**Changes:** Added Languages, Topics, and optional Keywords screens, with simple progress feedback, Back navigation, and minimum selection validation for languages and topics. A route-group-local React Context shares the temporary state during the flow.

**Decisions:** Redux is not used because this state only exists during onboarding. Finish navigates to an authenticated placeholder; no preferences API call or onboarding-completion persistence is made until Sprint 2C.

**Verification:** Expo checks, TypeScript, ESLint, and diff validation were run. No backend or authentication routing changes were made.

## 2026-09-28 — Sprint 2A: user preferences backend

**Goal:** Create the authenticated backend foundation for persisted user preferences, without onboarding UI.

**Changes:** Added the `userPreferences` Mongoose collection and protected `GET`/`PUT /api/v1/preferences` routes. Preferences use the Better Auth UUID through `userId: string`; Zod validates and normalizes the preference arrays before an upsert.

**Decisions:** GET returns a non-persisted default preference object when no document exists, keeping reads side-effect free and simplifying future onboarding. PUT replaces the complete preference resource and uses a simple upsert. The user ID always comes from the Better Auth session, never from the request body.

**Verification:** TypeScript build and route-level checks were run. No frontend or onboarding UI was added.

## 2026-09-13 — Sprint 1: Better Auth email/password avec Expo

**Goal:** Deliver and validate the email/password authentication foundation on a physical iPhone.

**Changes:** Migrated the frontend from Expo SDK 54 to SDK 57; integrated Better Auth Expo with Secure Store; configured the API through `EXPO_PUBLIC_API_URL`; added protected `(auth)` and `(app)` route groups with minimal Login, Register, and authenticated screens.

**Decisions:** Better Auth remains the sole source of truth for mobile authentication. Secure Store persists the session; Redux remains reserved for future business state. Google OAuth was studied and intentionally deferred to post-MVP: it requires a Development Build, Apple provisioning, and a public HTTPS backend for correct iPhone testing.

**Verification:** Expo Doctor passed 21/21. On a physical iPhone 14 Pro, signup, signin, signout, protected routing, and session restoration after fully closing and reopening the app were validated against Express and MongoDB Atlas.

## 2026-09-12 — Sprint 0 frontend: cleanup and Expo SDK alignment

**Goal:** Simplify the initial frontend setup and align its Expo dependencies with SDK 54, while preserving Expo Router and the current application behavior.

**Changes:** Removed the unused root `front-app/App.tsx` and `front-app/index.ts`; removed Axios and its unused transitive dependencies; aligned `expo-font` from 55.0.6 to 14.0.12; aligned `expo`, `expo-constants`, `expo-linking`, `expo-router`, and `expo-web-browser` with the recommended Expo SDK 54 patch versions. Expo also added the `expo-web-browser` config plugin to `front-app/app.json`.

**Decisions:** Keep `expo-router/entry` as the entry point. Retain Redux Toolkit and React Redux for future shared state when needed. Retain Inter as the chosen design font, although it is not loaded yet. Leave Better Auth unchanged. Keep the `expo-web-browser` plugin added automatically by Expo for native configuration. Record sprint summaries at closure, before the final commit, rather than after each intermediate step.

**Verification:** `yarn tsc --noEmit --incremental false`, `yarn eslint . --no-cache`, `yarn expo install --check`, and `git diff --check` passed after the final alignment. Expo reports that dependencies are up to date. Reviewed the diff to confirm the approved scope. No device or simulator runtime test was performed.

**Issues and next steps:** Sandbox network restrictions required an online retry for the Expo alignment. Yarn peer-dependency warnings for `@babel/core`, `@opentelemetry/api`, and `@expo/metro-runtime` remain unresolved and were intentionally not addressed in this sprint. Verify rendering and navigation on a device or simulator in a later approved block. The next project phase is the backend foundation.

## 2026-09-12 — Sprint 0 backend: technical cleanup

**Goal:** Remove backend learning artifacts and make the build reproducible, while preserving Better Auth as the sole owner of identity and authentication.

**Changes:** Declared `zod` and `mongodb` as direct dependencies; removed the nested `back-api/api/node_modules`; added `scripts/clean-dist.mjs` and updated the build scripts so `dist/` is cleaned before compilation and `start` rebuilds before execution. Removed the unused root `back-api/auth.ts`; `api/src/lib/auth.ts` is now the unique Better Auth configuration. Removed the legacy User test domain (model, type, Zod schema, service, controller, routes) and its `/api/v1/users` mounting.

**Decisions:** Better Auth remains unchanged and uses `authUsers`, `authSessions`, and `authAccounts`. Future business collections will reference `authUsers.id` through `userId: string`; no application `Profile` collection is created until a concrete business need exists.

**Verification:** `yarn tsc --noEmit`, `yarn build`, and `git diff --check` passed after the cleanup. The generated build still mounts Better Auth on `/api/v1/auth/*splat`.
