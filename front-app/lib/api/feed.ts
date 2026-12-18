import { getAuthenticatedRequestOptions } from '@/lib/api/authenticated-request';
import { apiBaseUrl } from '@/lib/auth-client';
import type { ArticleUserState } from '@/lib/api/articles';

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

export class FeedRequestError extends Error {
  constructor(message: string, public readonly status: number, public readonly reason?: FeedUnavailableReason) {
    super(message);
    this.name = 'FeedRequestError';
  }
}

export function getFeedUnavailableMessage(reason: FeedUnavailableReason) {
  if (reason === 'quota_exhausted') {
    return 'La limite quotidienne d’actualisation des actualités a été atteinte. Revenez plus tard. Vos articles enregistrés restent disponibles.';
  }

  if (reason === 'rate_limited') {
    return 'Le service reçoit trop de demandes. Réessayez plus tard.';
  }

  return 'Impossible de charger vos actualités pour le moment. Réessayez plus tard.';
}

const getErrorMessage = (status: number, reason?: FeedUnavailableReason) => {
  if (status === 401) {
    return 'Votre session a expiré. Veuillez vous reconnecter.';
  }

  if (reason) return getFeedUnavailableMessage(reason);

  if (status === 503 || status === 502) {
    return getFeedUnavailableMessage('provider_unavailable');
  }

  return 'Impossible de charger vos actualités. Réessayez.';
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
    throw new FeedRequestError(getErrorMessage(response.status, reason), response.status, reason);
  }

  return response.json() as Promise<FeedResponse>;
}
