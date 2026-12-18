import { createHash } from "node:crypto";
import { Types } from "mongoose";

import { ArticleModel } from "../models/article.js";
import { FeedCacheModel, type FeedCache } from "../models/feedCache.js";
import {
  buildTheNewsApiFeedUrl,
  getTheNewsApiFeed,
  getTheNewsApiPublishedAfter,
  getFeedUnavailableReason,
  TheNewsApiError,
  type FeedPreferences,
} from "../providers/thenewsapi.js";
import type { FeedArticle, FeedUnavailableReason } from "../types/article.js";
import { persistFeedArticles, serializeArticle } from "./articlePersistence.js";

export const FEED_CACHE_FRESH_MS = 10 * 60 * 1000;
export const FEED_CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const QUOTA_COOLDOWN_MS = 30 * 60 * 1000;
const PROVIDER_COOLDOWN_MS = 60 * 1000;

type SharedFeedPage = {
  articles: FeedArticle[];
  pagination: { page: number; hasMore: boolean };
  freshness: { updatedAt: string; isStale: boolean; unavailableReason?: FeedUnavailableReason };
};

// Share only editorial data. User states are read separately by the route.
const pendingPages = new Map<string, Promise<SharedFeedPage>>();
let providerCooldown: { until: number; error: TheNewsApiError } | undefined;

export function getFeedCacheKey(preferences: FeedPreferences, page: number) {
  const url = buildTheNewsApiFeedUrl(preferences, page);
  url.searchParams.delete("api_token");
  // Keep the last matching page across midnight, then enforce the date window on read.
  url.searchParams.delete("published_after");
  return createHash("sha256").update(url.toString()).digest("hex");
}

async function readCachedPage(cache: FeedCache, unavailableReason?: FeedUnavailableReason): Promise<SharedFeedPage | null> {
  const articles = await ArticleModel.find({
    _id: { $in: cache.articleIds },
    publishedAt: { $gte: new Date(getTheNewsApiPublishedAfter()) },
  }).lean();
  const articlesById = new Map(articles.map((article) => [article._id.toString(), article]));
  const orderedArticles = cache.articleIds.flatMap((id) => {
    const article = articlesById.get(id.toString());
    return article ? [serializeArticle(article)] : [];
  });

  // An expired or missing article must not masquerade as an empty provider result.
  if (orderedArticles.length === 0 && cache.articleIds.length > 0) return null;
  if (unavailableReason && orderedArticles.length === 0) return null;

  return {
    articles: orderedArticles,
    pagination: { page: cache.page, hasMore: cache.hasMore },
    freshness: {
      updatedAt: cache.fetchedAt.toISOString(),
      isStale: Boolean(unavailableReason),
      ...(unavailableReason ? { unavailableReason } : {}),
    },
  };
}

async function loadSharedPage(key: string, preferences: FeedPreferences, page: number): Promise<SharedFeedPage> {
  const cached = await FeedCacheModel.findById(key).lean();
  const usableCache = cached && cached.expiresAt.getTime() > Date.now() ? cached : null;

  if (usableCache && Date.now() - usableCache.fetchedAt.getTime() < FEED_CACHE_FRESH_MS) {
    const freshPage = await readCachedPage(usableCache);
    if (freshPage) return freshPage;
  }

  let providerFeed;
  try {
    if (providerCooldown && providerCooldown.until > Date.now()) {
      throw providerCooldown.error;
    }
    providerFeed = await getTheNewsApiFeed(preferences, page);
  } catch (error) {
    if (!(error instanceof TheNewsApiError)) throw error;
    if (!providerCooldown || providerCooldown.until <= Date.now()) {
      const delay = error.status === 402 || error.status === 429 ? QUOTA_COOLDOWN_MS : PROVIDER_COOLDOWN_MS;
      providerCooldown = { until: Date.now() + delay, error };
    }
    if (usableCache && usableCache.expiresAt.getTime() > Date.now()) {
      const stalePage = await readCachedPage(usableCache, getFeedUnavailableReason(error));
      if (stalePage) return stalePage;
    }
    throw error;
  }

  const articles = await persistFeedArticles(providerFeed.articles);
  const { meta } = providerFeed;
  const hasMore = meta.returned === meta.limit &&
    (meta.page - 1) * meta.limit + meta.returned < meta.found;
  const fetchedAt = new Date();

  await FeedCacheModel.findByIdAndUpdate(key, {
    $set: {
      articleIds: articles.map((article) => new Types.ObjectId(article.id)),
      page: meta.page,
      hasMore,
      fetchedAt,
      expiresAt: new Date(fetchedAt.getTime() + FEED_CACHE_MAX_AGE_MS),
    },
  }, { upsert: true, runValidators: true });

  return {
    articles,
    pagination: { page: meta.page, hasMore },
    freshness: { updatedAt: fetchedAt.toISOString(), isStale: false },
  };
}

export async function getSharedFeedPage(preferences: FeedPreferences, page: number): Promise<SharedFeedPage> {
  const key = getFeedCacheKey(preferences, page);
  const pending = pendingPages.get(key);
  if (pending) return pending;

  const request = loadSharedPage(key, preferences, page);
  pendingPages.set(key, request);
  try {
    return await request;
  } finally {
    pendingPages.delete(key);
  }
}
