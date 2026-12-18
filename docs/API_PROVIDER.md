# News Provider

## MVP decision

TheNewsAPI is the single MVP provider. Its code is isolated in the backend so a later provider can be added without exposing a provider-specific format to the mobile app.

## Feed endpoint and provider request

`GET /api/v1/feed?page=n` is protected by Better Auth. An absent `page` means page 1; positive integers within the provider result limit are accepted. It obtains the user ID from the server-validated session, loads that user's `userPreferences` document and checks the shared page cache. On a cache miss or expiry, it makes at most one request to:

```text
GET https://api.thenewsapi.com/v1/news/all
```

The provider request is created with `URL` and `URLSearchParams`. `api_token` is read only from `THE_NEWS_API_KEY`; the runtime configuration fails at startup when it is absent. The provider's free-plan limit is centralized as `FEED_LIMIT = 3`.

| Preference | Provider parameter | Transformation |
| --- | --- | --- |
| `contentLanguages` | `language` | `fr`, `en`, or `fr,en` |
| `topics` | `categories` | myNews topics map to provider categories and duplicates are removed |
| `keywords` | `search` | Literal terms or phrases combined with OR, e.g. `"AI" \| "surfing" \| "Tesla"`; provider operators within terms are escaped |
| keyword fields | `search_fields` | `title,description` to prioritize visible editorial content |
| `preferredSources` | `domains` | Comma-separated domains when non-empty |
| `blockedSources` | `exclude_domains` | Comma-separated domains when non-empty |
| requested page | `page` | Positive integer forwarded unchanged |
| feed freshness | `published_after` | UTC date for seven days before the request |
| feed order | `sort` | `published_at` without keywords, `relevance_score` with keywords |

Topic mapping: `sport → sports`, `technology → tech`, `science → science`, `politics → politics`, `business → business`, `cinema → entertainment`, `culture → entertainment`, `food → food`, `health → health`.

No request is made when an authenticated user has no persisted preferences: the backend returns `409 { "error": "Preferences required" }`. This explicitly distinguishes incomplete onboarding from an empty provider result.

## Validation and normalization

`api/src/schemas/thenewsapi.ts` validates the successful raw response with Zod before it is normalized. It validates only the response metadata and article fields used by myNews: `uuid`, `title`, `description`, `url`, `image_url`, `language`, `published_at`, `source`, and `categories`. The provider error payload `{ error: { code, message } }` has its own Zod schema.

The normalizer returns `NormalizedArticle[]`. Duplicate normalized provider articles are removed by `provider + externalId` before persistence, preserving their first-provider order. Each remaining article is then upserted in `articles` by the same unique index, with `fetchedAt` refreshed on a successful provider retrieval. The API returns a provider-independent `FeedArticle` with the persisted MongoDB `_id` serialized as `id`, alongside `externalId`, and the current user's persisted `userState`; the mobile app never receives an ObjectId structure. This state is retrieved in one MongoDB query for all feed articles and is not created by a feed GET. `source` is currently a domain from TheNewsAPI, not an editorial display name, so it is deliberately used for both `sourceName` and `sourceDomain`. Provider categories are converted back to myNews topic slugs; `entertainment` maps to both `cinema` and `culture` because the provider cannot distinguish them.

## Failure handling and scope

Provider quota exhaustion (402) and rate limiting (429) trigger a 30-minute process-wide cooldown. Other provider failures, including a ten-second request timeout, trigger a one-minute cooldown. A matching cached page can be returned during an outage. Without a usable page, 402/429 become `503 News provider unavailable`, and other provider failures become `502 News provider unavailable`. These responses include the application-level `code` (`quota_exhausted`, `rate_limited`, or `provider_unavailable`). A successful stale response carries the same reason in `freshness.unavailableReason`, with `isStale: true` and the original `updatedAt`. The mobile app uses these values to present the appropriate message. Server logs contain only status and provider error code, never the token, signed URL, or provider message. Cooldowns and simultaneous-request coalescing are process-local, while the page cache survives restarts in MongoDB.

`FEED_LIMIT = 3` remains backend-owned. The provider metadata stays internal. The public response is:

```json
{
  "articles": [],
  "pagination": { "page": 1, "hasMore": false },
  "freshness": { "updatedAt": "2026-12-18T14:00:00.000Z", "isStale": false }
}
```

`hasMore` is calculated without exposing provider metadata: the current page must be full and `(page - 1) * limit + returned` must remain below `found`. Home uses an explicit **Voir plus d’articles** action to request the next page, appends only new persisted IDs, and refreshes by replacing the list with page 1. There is no prefetch, automatic pagination or polling.

Every provider request, including keyword searches, is restricted to the seven preceding UTC calendar days. Equivalent request parameters and page share a cache entry for ten minutes. Cache entries retain ordered article IDs for 24 hours and stale fallback filters articles against the current date window. Empty successful pages are cached for ten minutes but are not used as stale fallback. User states are read separately on every response. An empty result remains empty; myNews does not silently widen the date window.

The December 18 audit found two French `politics` results from an automotive source, consistent with the provider's source-level classification. A candidate comparison uses French political vocabulary in `title,description` with relevance sorting and without the source category restriction. The live comparison is blocked by the provider's `402 usage_limit_reached` response. Category-only requests therefore retain their existing mapping pending evidence from live results. The keyword query change is verified by local tests, but its editorial quality also needs live validation. See [provider documentation](https://www.thenewsapi.com/documentation).

Run the cache and provider query regression tests from `back-api` with `node --import tsx --test tests/feed-cache.test.mjs`. They simulate both provider and database operations and consume no live provider quota.
