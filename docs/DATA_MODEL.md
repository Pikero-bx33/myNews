# Data Model

## Principles

- Authentication data is managed by Better Auth.
- Application preferences are stored separately from authentication data.
- Topics are reusable application entities.
- Articles are shared across users.
- User-specific article states are stored separately.
- Avoid duplicating article documents per user.

---

## UserPreferences

Purpose:
Store the personalization settings for one user.

Implemented fields:

| Field | Type | Notes |
| ---- | ---- | ---- |
| `userId` | `string` | Unique Better Auth `authUsers.id` UUID. It is not a MongoDB ObjectId. |
| `topics` | `string[]` | Empty by default. |
| `keywords` | `string[]` | Empty by default. |
| `contentLanguages` | `("fr" \| "en")[]` | Empty by default; only `fr` and `en` are accepted. |
| `interfaceLanguage` | `"fr" \| "en"` (optional) | User's selected UI language; independent of content filtering. Existing accounts without this field use the device's current interface selection. |
| `preferredSources` | `string[]` | Empty by default; already preserved and mapped to provider domains, but has no user-facing UI yet. |
| `blockedSources` | `string[]` | Empty by default; already preserved and mapped to provider exclusions, but has no user-facing UI yet. |
| `createdAt` | `Date` | Managed by Mongoose timestamps. |
| `updatedAt` | `Date` | Managed by Mongoose timestamps. |

The collection name is `userPreferences`. A user can update these values at any time.

One user should have one preferences document.

The API never accepts a client-provided `userId`: it obtains the ID from the validated Better Auth session.

### Preferences API behaviour

`GET /api/v1/preferences` returns `{ "preferences": null }` when the authenticated user has no persisted document. When a document exists, it returns `{ "preferences": { ... } }`. This allows the mobile app to distinguish first login from an onboarding already completed without creating data during a GET.

`PUT` accepts the optional `interfaceLanguage` field. Older clients that omit the field preserve a previously stored selection. UI language is not used in provider requests or shared feed cache keys. Translations are shipped with the frontend; MongoDB stores only the language code and the existing user preferences.

---

## Topic

Purpose:
Represent a predefined high-level interest.

Fields:

- slug
- labels.fr
- labels.en
- icon
- isActive

Example:

{
  "slug": "technology",
  "labels": {
    "fr": "Technologie",
    "en": "Technology"
  },
  "icon": "laptop",
  "isActive": true
}

---

## Article

Purpose:
Store the normalized metadata needed to display a provider article and associate it with user state. The collection name is `articles`.

| Field | Type | Notes |
| ---- | ---- | ---- |
| `provider` | `"thenewsapi"` | The provider that supplied the article. |
| `externalId` | `string` | The provider article UUID. |
| `title` | `string` | Article headline. |
| `description` | `string \| null` | Optional provider description. |
| `articleUrl` | `string` | Original publisher URL. |
| `imageUrl` | `string \| null` | Optional image URL. |
| `sourceName` | `string` | Current provider source value. |
| `sourceDomain` | `string` | Current provider source domain. |
| `publishedAt` | `Date` | Provider publication date. |
| `language` | `string` | Article language. |
| `topics` | `string[]` | Normalized myNews topic slugs. |
| `fetchedAt` | `Date` | Last time myNews retrieved this article. |
| `createdAt` / `updatedAt` | `Date` | Managed by Mongoose timestamps. |

The compound index `provider + externalId` is unique, so repeated feed requests update the same article rather than inserting duplicates. Full article content is never stored.

---

## FeedCache

Collection `feedCache` stores shared pages of article references, independent of user identity.

| Field | Type | Notes |
| ---- | ---- | ---- |
| `_id` | `string` | SHA-256 hash of canonical provider request parameters, excluding the token and rolling date cutoff. Includes the page. |
| `articleIds` | `ObjectId[]` | Ordered references to `articles._id`. |
| `page` | `number` | Requested result page. |
| `hasMore` | `boolean` | Provider pagination result. |
| `fetchedAt` | `Date` | Last successful provider retrieval for this page. |
| `expiresAt` | `Date` | 24 hours after retrieval. TTL index with `expireAfterSeconds: 0`. |

Pages are fresh for ten minutes. Older pages are eligible for fallback within their retention period, with article dates checked against the current seven-day window. Expiry is also checked in application code because TTL deletion is asynchronous. Neither user IDs nor favorite/read states are stored in the cache.

---

## UserArticleState

Purpose:
Store a user's independent favorite and reading status for one persisted article. The collection name is `userArticleStates`.

| Field | Type | Notes |
| ---- | ---- | ---- |
| `userId` | `string` | Better Auth `authUsers.id` UUID. |
| `articleId` | `ObjectId` | Reference to `articles._id`. |
| `isFavorite` | `boolean` | Defaults to `false`. |
| `isRead` | `boolean` | Defaults to `false`. |
| `savedAt` | `Date \| null` | Defaults to `null`; set when the user explicitly favorites an article. |
| `readAt` | `Date \| null` | Defaults to `null`; set when the user explicitly marks an article as read. |
| `createdAt` / `updatedAt` | `Date` | Managed by Mongoose timestamps. |

The compound index `userId + articleId` is unique. `isFavorite` and `isRead` have no dependency: either can be true while the other is false. Opening an article does **not** automatically mark it as read.

`GET` requests never create a state document. `PUT /api/v1/articles/:articleId/state` creates it only when the user explicitly changes Favorite or Read. A document is retained even when both flags are `false`, so its lifecycle stays explicit and does not depend on automatic deletion.
