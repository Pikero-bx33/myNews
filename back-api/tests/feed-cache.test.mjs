import assert from "node:assert/strict";
import { test } from "node:test";
import { Types } from "mongoose";

// Test-only settings: the provider and all database operations are mocked.
Object.assign(process.env, {
  MONGO_URI: "mongodb://localhost:27017/mynews-test",
  BETTER_AUTH_SECRET: "unused-test-secret",
  BETTER_AUTH_URL: "http://localhost:3001",
  THE_NEWS_API_KEY: "unused-test-key",
});

const { ArticleModel } = await import("../api/src/models/article.ts");
const { FeedCacheModel } = await import("../api/src/models/feedCache.ts");
const { UserArticleStateModel } = await import("../api/src/models/userArticleState.ts");
const { addUserStatesToFeed } = await import("../api/src/services/articleUserState.ts");
const { buildTheNewsApiFeedUrl, getFeedUnavailableReason, TheNewsApiError } = await import("../api/src/providers/thenewsapi.ts");
const { getFeedCacheKey, getSharedFeedPage, FEED_CACHE_FRESH_MS } = await import("../api/src/services/feedCache.ts");

const preferences = {
  contentLanguages: ["fr", "en"], topics: ["sport", "technology"], keywords: [],
  preferredSources: [], blockedSources: [],
};

test("provider query and cache keys respect preferences and pagination", () => {
  const reordered = { ...preferences, contentLanguages: ["en", "fr"], topics: ["technology", "sport"] };
  const key = getFeedCacheKey(preferences, 1);
  assert.equal(key, getFeedCacheKey(reordered, 1));
  assert.notEqual(key, getFeedCacheKey(preferences, 2));
  assert.notEqual(key, getFeedCacheKey({ ...preferences, topics: ["politics"] }, 1));
  assert.notEqual(key, getFeedCacheKey({ ...preferences, contentLanguages: ["fr"] }, 1));
  assert.notEqual(key, getFeedCacheKey({ ...preferences, keywords: ["IA"] }, 1));
  assert.notEqual(key, getFeedCacheKey({ ...preferences, preferredSources: ["example.com"] }, 1));
  assert.notEqual(key, getFeedCacheKey({ ...preferences, blockedSources: ["example.com"] }, 1));
  assert.equal(getFeedCacheKey({ ...preferences, interfaceLanguage: "fr" }, 1), getFeedCacheKey({ ...preferences, interfaceLanguage: "en" }, 1));
  const url = buildTheNewsApiFeedUrl({ ...preferences, keywords: ["C++", "élections"] }, 2);
  assert.equal(url.searchParams.get("categories"), "sports,tech");
  assert.equal(url.searchParams.get("language"), "en,fr");
  assert.equal(url.searchParams.get("search_fields"), "title,description");
  assert.equal(url.searchParams.get("sort"), "relevance_score");
  assert.equal(url.searchParams.get("search"), '"C\\+\\+" | "élections"');
  assert.equal(url.searchParams.get("page"), "2");
});

test("provider failures expose distinct app-level reasons", () => {
  assert.equal(getFeedUnavailableReason(new TheNewsApiError(402, "usage_limit_reached")), "quota_exhausted");
  assert.equal(getFeedUnavailableReason(new TheNewsApiError(429, "rate_limit_reached")), "rate_limited");
  assert.equal(getFeedUnavailableReason(new TheNewsApiError(502, "network_error")), "provider_unavailable");
  assert.equal(getFeedUnavailableReason(new TheNewsApiError(503)), "provider_unavailable");
});

test("shared page cache, separate user state, stale fallback and quota cooldown", async (t) => {
  const caches = new Map();
  const articles = new Map();
  let calls = 0;
  let providerStatus = 200;

  t.mock.method(FeedCacheModel, "findById", (key) => ({ lean: async () => caches.get(key) ?? null }));
  t.mock.method(FeedCacheModel, "findByIdAndUpdate", async (key, update) => {
    caches.set(key, { _id: key, ...update.$set });
  });
  t.mock.method(ArticleModel, "bulkWrite", async (operations) => {
    for (const { updateOne } of operations) {
      const article = updateOne.update.$set;
      const old = articles.get(article.externalId);
      articles.set(article.externalId, { ...article, _id: old?._id ?? new Types.ObjectId() });
    }
  });
  t.mock.method(ArticleModel, "find", (query) => ({
    lean: async () => [...articles.values()].filter((article) => query.$or
      ? query.$or.some((entry) => entry.externalId === article.externalId)
      : query._id.$in.some((id) => id.equals(article._id)) && article.publishedAt >= query.publishedAt.$gte),
  }));
  t.mock.method(UserArticleStateModel, "find", (query) => ({
    lean: async () => query.userId === "user-a" ? [{
      articleId: query.articleId.$in[0], isFavorite: true, isRead: false,
      savedAt: new Date(), readAt: null,
    }] : [],
  }));
  t.mock.method(globalThis, "fetch", async (url) => {
    calls += 1;
    if (providerStatus !== 200) {
      return Response.json({ error: { code: "usage_limit_reached", message: "quota" } }, { status: providerStatus });
    }
    const page = Number(url.searchParams.get("page"));
    return Response.json({
      meta: { found: 6, returned: 3, limit: 3, page },
      data: [1, 2, 3].map((number) => ({
        uuid: `${url.searchParams.get("categories")}-${page}-${number}`,
        title: `Article ${number}`, description: null, url: "https://example.com/article",
        image_url: null, language: "fr", published_at: new Date().toISOString(),
        source: "example.com", categories: ["sports"],
      })),
    });
  });

  const [first, concurrent] = await Promise.all([
    getSharedFeedPage(preferences, 1), getSharedFeedPage(preferences, 1),
  ]);
  assert.equal(calls, 1);
  assert.deepEqual(first, concurrent);
  assert.equal(first.articles.length, 3);
  assert.equal(first.pagination.hasMore, true);
  assert.equal(first.freshness.isStale, false);

  const cached = await getSharedFeedPage(preferences, 1);
  assert.equal(calls, 1);
  assert.deepEqual(cached, first);
  const userA = await addUserStatesToFeed("user-a", cached.articles);
  const userB = await addUserStatesToFeed("user-b", cached.articles);
  assert.equal(userA[0].userState.isFavorite, true);
  assert.equal(userB[0].userState.isFavorite, false);
  assert.equal("userState" in cached.articles[0], false);

  const second = await getSharedFeedPage(preferences, 2);
  assert.equal(calls, 2);
  assert.equal(second.pagination.page, 2);
  assert.equal(second.pagination.hasMore, false);
  assert.notEqual(second.articles[0].id, first.articles[0].id);

  const key = getFeedCacheKey(preferences, 1);
  caches.get(key).fetchedAt = new Date(Date.now() - FEED_CACHE_FRESH_MS - 1);
  const refreshed = await getSharedFeedPage(preferences, 1);
  assert.equal(calls, 3);
  assert.equal(refreshed.freshness.isStale, false);
  assert.equal(refreshed.articles[0].id, first.articles[0].id);

  caches.get(key).fetchedAt = new Date(Date.now() - FEED_CACHE_FRESH_MS - 1);
  const oldTimestamp = caches.get(key).fetchedAt.toISOString();
  providerStatus = 402;
  const stale = await getSharedFeedPage(preferences, 1);
  assert.equal(calls, 4);
  assert.equal(stale.freshness.isStale, true);
  assert.equal(stale.freshness.unavailableReason, "quota_exhausted");
  assert.equal(stale.freshness.updatedAt, oldTimestamp);
  assert.equal(stale.articles.length, 3);
  await getSharedFeedPage(preferences, 1);
  assert.equal(calls, 4);

  await assert.rejects(getSharedFeedPage({ ...preferences, topics: ["politics"] }, 1), TheNewsApiError);
  assert.equal(calls, 4, "different preferences cannot inherit another cached page or retry during cooldown");

  const oldArticle = articles.get(first.articles[0].externalId);
  oldArticle.publishedAt = new Date(Date.now() - 9 * 24 * 60 * 60 * 1000);
  assert.equal((await getSharedFeedPage(preferences, 1)).articles.length, 2);
  caches.get(key).expiresAt = new Date(Date.now() - 1);
  await assert.rejects(getSharedFeedPage(preferences, 1), TheNewsApiError);
  assert.equal(calls, 4);
});
