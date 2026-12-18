import { getAuthenticatedRequestOptions } from '@/lib/api/authenticated-request';
import { apiBaseUrl } from '@/lib/auth-client';
import type { Locale, ErrorKey } from '@/data/ui';
import { ApiError } from './errors';

export type ContentLanguage = 'fr' | 'en';

export type UserPreferences = {
  blockedSources: string[];
  contentLanguages: ContentLanguage[];
  interfaceLanguage?: Locale;
  createdAt: string;
  keywords: string[];
  preferredSources: string[];
  topics: string[];
  updatedAt: string;
  userId: string;
};

export type UserPreferencesPayload = Pick<
  UserPreferences,
  'blockedSources' | 'contentLanguages' | 'interfaceLanguage' | 'keywords' | 'preferredSources' | 'topics'
>;

export { feedPreferencesChanged } from '@/lib/feed-preferences';

type PreferencesResponse = {
  preferences: UserPreferences | null;
};

const getErrorKey = (status: number): ErrorKey => {
  if (status === 401) {
    return 'sessionExpired';
  }

  if (status === 400) {
    return 'invalidPreferences';
  }

  return 'serviceUnavailable';
};

export async function getPreferences(): Promise<UserPreferences | null> {
  const response = await fetch(
    `${apiBaseUrl}/api/v1/preferences`,
    await getAuthenticatedRequestOptions(),
  );

  if (!response.ok) {
    throw new ApiError(getErrorKey(response.status));
  }

  const body: PreferencesResponse = await response.json();
  return body.preferences;
}

export async function savePreferences(payload: UserPreferencesPayload): Promise<UserPreferences> {
  const requestOptions = await getAuthenticatedRequestOptions();
  const response = await fetch(`${apiBaseUrl}/api/v1/preferences`, {
    ...requestOptions,
    body: JSON.stringify(payload),
    headers: {
      ...requestOptions.headers,
      'Content-Type': 'application/json',
    },
    method: 'PUT',
  });

  if (!response.ok) {
    throw new ApiError(getErrorKey(response.status));
  }

  return response.json();
}
