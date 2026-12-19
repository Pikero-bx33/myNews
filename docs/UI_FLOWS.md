# UI Flows

## Interface language

Welcome, Sign In and Sign Up expose a French/English selector before authentication. The first onboarding step also exposes it, independently of the article languages. The device retains its current selection; when account preferences exist, the stored `interfaceLanguage` is restored. Edit Preferences displays both interface and content language controls. Saving a different interface language updates all existing screens and navigation without reloading the news provider. Dates and interface feedback follow the selected UI language, while article titles and descriptions retain their original language.

## Signed-out entry

Signed-out users arrive at Welcome, which links to Sign In and Sign Up. Both forms share authentication tabs and a return action. The existing Better Auth session guard still controls access to the authenticated app.

## Onboarding preferences

```text
Authenticated user
→ GET /api/v1/preferences
├── preferences: null → Languages (at least one required)
│                        → Topics (at least one required)
│                        → Keywords (optional)
│                        → PUT /api/v1/preferences
│                        → Home
└── preferences exists → Home tab
```

The onboarding state is local to the onboarding route group. The first step introduces the gradually updated selection of recent articles. Protected API calls retrieve the Better Auth cookie with `authClient.getCookie()` and send it in the `Cookie` header. A saved preference document marks onboarding as complete for the current user.

## Personalized feed

```text
Home
→ GET /api/v1/feed?page=1 (with userState already included)
├── articles → Display article cards; tapping a card opens its URL in the system browser
│              → Voir plus d’articles → GET /api/v1/feed?page=n → append new article IDs only
├── [] → Empty-feed state
├── 409 Preferences required → Onboarding
├── quota exhausted without cached articles → explanation, Saved action and manual retry
└── network/provider error → Retry state
```

The Home list supports native pull-to-refresh and a refresh button on Web. A refresh requests page 1 and replaces the loaded list on success; a failed refresh retains the currently displayed list and shows an error. An explicit Load More failure keeps the existing cards and retries the same next page. The backend may reuse a shared page, so an action requires at most one provider request. Home displays the seven-day window and the last successful page-one retrieval in local time, including the calendar date if it was earlier than today. If a valid retained page is served during an outage, Home keeps that timestamp and displays the reason, distinguishing a daily quota, rate limit or technical error. Saved articles remain available independently of TheNewsAPI. There is no infinite scroll, prefetch or polling. TheNewsAPI's free plan still returns at most three articles per request.

Each card exposes separate Favorite and Read / Unread controls. A successful toggle updates the shared in-memory `userState` for that article; Home and Saved therefore display the same current state without reloading the provider feed. Opening an article only opens the publisher URL and does **not** mark it as read.

## Article state API

```text
Authenticated user
→ GET /api/v1/articles/:articleId/state
├── persisted state → return Favorite and Read values with timestamps
└── no persisted state → return false / false without creating a document

Authenticated user
→ PUT /api/v1/articles/:articleId/state
→ explicit Favorite and/or Read update
→ persist UserArticleState

Authenticated user
→ GET /api/v1/favorites
→ favorite articles, ordered by savedAt descending
```

Favorite and Read are independent. The feed receives each article's `userState` in its existing response, avoiding one state request per article.

## Main navigation

```text
Authenticated application
├── Accueil → personalized feed
├── Enregistrés → GET /api/v1/favorites
└── Profil → account email, preference editing, About myNews and logout
```

The three tabs appear at the bottom on every platform. Narrow browser windows fill the available viewport; desktop Web places the same mobile layouts inside a centered phone frame, with independent scrolling inside each screen.

The Saved tab loads persisted favorites on screen focus and never calls TheNewsAPI. Removing a favorite removes it locally from Saved after the backend confirms the change; the shared state immediately updates the Home card too. Changing Read keeps the article in Saved and updates the shared state. Profile displays the authenticated email, an Edit Preferences action, About myNews and logout.

## About myNews

Profile → À propos de myNews (`/about`) → Profile. The screen is part of the authenticated stack, uses local explanatory content and displays the configured app version when available. It describes personalization, favorite/read controls, original publisher links, the seven-day feed, three-article pages and the shared daily provider quota. It makes no business API or provider calls. Both Profile and About support vertical scrolling.

## Edit preferences

```text
Profile
→ Edit preferences
→ GET /api/v1/preferences
├── loading → hydrated languages, topics and keywords form
├── error → Retry
└── preferences: null → configuration-not-found error

Save preferences
→ PUT /api/v1/preferences (complete resource)
→ Profile
→ next visit to Home: reload page 1 only when feed preferences changed
```

Edit Preferences keeps its form state local. It hydrates the existing document
before rendering controls and retains the loaded `preferredSources` and
`blockedSources` values when saving, even though source settings have no UI
yet. Saving changes to feed preferences marks the existing feed as needing a refresh. The next visit to
Home clears the old selection and requests page 1 once; changing tabs without another save does not request
the feed API again. Saving only the interface language preserves the feed. A failed save does not mark the feed for refresh.
