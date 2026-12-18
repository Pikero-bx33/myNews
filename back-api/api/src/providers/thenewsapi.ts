import { env } from "../config/env.js";
import {
  theNewsApiErrorResponseSchema,
  theNewsApiResponseSchema,
} from "../schemas/thenewsapi.js";
import type { ContentLanguage } from "../models/userPreferences.js";
import type { FeedUnavailableReason, NormalizedArticle } from "../types/article.js";

export const myNewsTopicToTheNewsApiCategory = {
  business: "business",
  cinema: "entertainment",
  culture: "entertainment",
  food: "food",
  health: "health",
  politics: "politics",
  science: "science",
  sport: "sports",
  technology: "tech",
} as const;

const theNewsApiCategoryToMyNewsTopics = {
  business: ["business"],
  entertainment: ["cinema", "culture"],
  food: ["food"],
  health: ["health"],
  politics: ["politics"],
  science: ["science"],
  sports: ["sport"],
  tech: ["technology"],
} as const;

const THE_NEWS_API_ALL_NEWS_URL = "https://api.thenewsapi.com/v1/news/all";
export const FEED_LIMIT = 3;
export const FEED_FRESHNESS_DAYS = 7;

export const toTheNewsApiLanguageParameter = (languages: ("fr" | "en")[]) =>
  [...new Set(languages)].sort().join(",");

export const getTheNewsApiPublishedAfter = (now = new Date()) => {
  const publishedAfter = new Date(now);
  publishedAfter.setUTCDate(publishedAfter.getUTCDate() - FEED_FRESHNESS_DAYS);

  return publishedAfter.toISOString().slice(0, 10);
};

export type TheNewsApiFeed = {
  articles: NormalizedArticle[];
  meta: {
    found: number;
    returned: number;
    limit: number;
    page: number;
  };
};

export type FeedPreferences = {
  blockedSources: string[];
  contentLanguages: ContentLanguage[];
  keywords: string[];
  preferredSources: string[];
  topics: string[];
};

export class TheNewsApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code = "unknown",
  ) {
    super("TheNewsAPI request failed");
  }
}

export function getFeedUnavailableReason(error: TheNewsApiError): FeedUnavailableReason {
  if (error.status === 402) return "quota_exhausted";
  if (error.status === 429) return "rate_limited";
  return "provider_unavailable";
}

const uniqueValues = (values: string[]) => [...new Set(values)];
const sortedValues = (values: string[]) => uniqueValues(values).sort();

// Keywords are literal user terms, not provider search operators.
const literalSearchTerm = (keyword: string) =>
  `"${keyword.replace(/[\\"+|*()\-]/g, "\\$&")}"`;

const toTheNewsApiCategories = (topics: string[]) =>
  uniqueValues(
    topics.flatMap((topic) => {
      const category = myNewsTopicToTheNewsApiCategory[
        topic as keyof typeof myNewsTopicToTheNewsApiCategory
      ];

      return category ? [category] : [];
    }),
  );

export const buildTheNewsApiFeedUrl = (
  preferences: FeedPreferences,
  page: number,
): URL => {
  const url = new URL(THE_NEWS_API_ALL_NEWS_URL);
  const categories = sortedValues(toTheNewsApiCategories(preferences.topics));

  url.searchParams.set("api_token", env.theNewsApiKey);
  url.searchParams.set("limit", String(FEED_LIMIT));
  url.searchParams.set("page", String(page));
  url.searchParams.set("published_after", getTheNewsApiPublishedAfter());
  url.searchParams.set("sort", "published_at");

  if (preferences.contentLanguages.length > 0) {
    url.searchParams.set(
      "language",
      toTheNewsApiLanguageParameter(preferences.contentLanguages),
    );
  }

  if (categories.length > 0) {
    url.searchParams.set("categories", categories.join(","));
  }

  if (preferences.keywords.length > 0) {
    url.searchParams.set("search", sortedValues(preferences.keywords).map(literalSearchTerm).join(" | "));
    url.searchParams.set("search_fields", "title,description");
    url.searchParams.set("sort", "relevance_score");
  }

  if (preferences.preferredSources.length > 0) {
    url.searchParams.set("domains", sortedValues(preferences.preferredSources).join(","));
  }

  if (preferences.blockedSources.length > 0) {
    url.searchParams.set(
      "exclude_domains",
      sortedValues(preferences.blockedSources).join(","),
    );
  }

  return url;
};

const normalizeTheNewsApiCategories = (categories: string[]): string[] =>
  uniqueValues(
    categories.flatMap(
      (category) =>
        theNewsApiCategoryToMyNewsTopics[
          category as keyof typeof theNewsApiCategoryToMyNewsTopics
        ] ?? [],
    ),
  );

const deduplicateArticles = (articles: NormalizedArticle[]) => {
  const articlesByKey = new Map<string, NormalizedArticle>();

  for (const article of articles) {
    const key = `${article.provider}:${article.externalId}`;

    if (!articlesByKey.has(key)) {
      articlesByKey.set(key, article);
    }
  }

  return [...articlesByKey.values()];
};

export const normalizeTheNewsApiArticle = (
  article: typeof theNewsApiResponseSchema.shape.data.element._output,
): NormalizedArticle => ({
  externalId: article.uuid,
  provider: "thenewsapi",
  title: article.title,
  description: article.description,
  articleUrl: article.url,
  imageUrl: article.image_url,
  sourceName: article.source,
  sourceDomain: article.source,
  publishedAt: article.published_at,
  language: article.language,
  topics: normalizeTheNewsApiCategories(article.categories),
});

export const getTheNewsApiFeed = async (
  preferences: FeedPreferences,
  page: number,
): Promise<TheNewsApiFeed> => {
  let response: Response;
  try {
    response = await fetch(buildTheNewsApiFeedUrl(preferences, page), {
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new TheNewsApiError(502, "network_error");
  }
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const providerError = theNewsApiErrorResponseSchema.safeParse(body);
    const errorCode = providerError.success ? providerError.data.error.code : "unknown";
    console.error(`TheNewsAPI request failed: status ${response.status}, code ${errorCode}`);
    throw new TheNewsApiError(response.status, errorCode);
  }

  const parsedResponse = theNewsApiResponseSchema.safeParse(body);

  if (!parsedResponse.success) {
    console.error("TheNewsAPI returned an invalid success response");
    throw new TheNewsApiError(502);
  }

  return {
    articles: deduplicateArticles(
      parsedResponse.data.data.map(normalizeTheNewsApiArticle),
    ),
    meta: parsedResponse.data.meta,
  };
};
