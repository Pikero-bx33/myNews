import { apiBaseUrl } from '@/lib/auth-client';
import { getAuthenticatedRequestOptions } from '@/lib/api/authenticated-request';
import { ApiError } from './errors';

import type { FeedArticle } from './feed';

type FavoritesResponse = {
  articles: FeedArticle[];
};

export async function getFavorites(): Promise<FeedArticle[]> {
  const response = await fetch(
    `${apiBaseUrl}/api/v1/favorites`,
    await getAuthenticatedRequestOptions(),
  );

  if (!response.ok) {
    throw new ApiError(
      response.status === 401
        ? 'sessionExpired'
        : 'savedLoad',
    );
  }

  const body: FavoritesResponse = await response.json();
  return body.articles;
}
