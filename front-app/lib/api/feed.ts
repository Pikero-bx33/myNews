import { getAuthenticatedRequestOptions } from '@/lib/api/authenticated-request';
import { apiBaseUrl } from '@/lib/auth-client';
import type { ArticleUserState } from '@/lib/api/articles';
import type { ErrorKey } from '@/data/ui';
import { ApiError } from './errors';

export type FeedArticle = {
  id: string;
  externalId: string;
  provider: 'thenewsapi';
  title: string;
  description: string | null;
  articleUrl: string;
  imageUrl: string | null;
  sourceName: string;
  sourceDomain: string;
  publishedAt: string;
  language: string;
  topics: string[];
  userState: ArticleUserState;
};

export type FeedResponse = {
  articles: FeedArticle[];
  pagination: {
    page: number;
    hasMore: boolean;
  };
  freshness?: FeedFreshness;
};

export type FeedUnavailableReason = 'quota_exhausted' | 'rate_limited' | 'provider_unavailable';

export type FeedFreshness = {
  updatedAt: string;
  isStale: boolean;
  unavailableReason?: FeedUnavailableReason;
};

export class FeedRequestError extends ApiError {
  constructor(key: ErrorKey, public readonly status: number, public readonly reason?: FeedUnavailableReason) {
    super(key);
    this.name = 'FeedRequestError';
  }
}

const getErrorKey = (status: number, reason?: FeedUnavailableReason): ErrorKey => {
  if (status === 401) {
    return 'sessionExpired';
  }

  if (reason) return reason;

  if (status === 503 || status === 502) {
    return 'provider_unavailable';
  }

  return 'feedLoad';
};

export async function getFeed(page = 1): Promise<FeedResponse> {
  const response = await fetch(
    `${apiBaseUrl}/api/v1/feed?page=${page}`,
    await getAuthenticatedRequestOptions(),
  );

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    let reason: FeedUnavailableReason | undefined;
    if (typeof body === 'object' && body !== null && 'code' in body) {
      if (body.code === 'quota_exhausted' || body.code === 'rate_limited' || body.code === 'provider_unavailable') {
        reason = body.code;
      }
    }
    throw new FeedRequestError(getErrorKey(response.status, reason), response.status, reason);
  }

  return response.json() as Promise<FeedResponse>;
}
