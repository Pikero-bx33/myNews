import { Platform } from 'react-native';

import { authClient } from '@/lib/auth-client';
import { ApiError } from './errors';

export const getAuthenticatedRequestOptions = async () => {
  const headers = {
    Accept: 'application/json',
  };

  if (Platform.OS === 'web') {
    return {
      credentials: 'include' as const,
      headers,
    };
  }

  const cookie = await authClient.getCookie();

  if (!cookie) {
    throw new ApiError('sessionUnavailable');
  }

  return {
    headers: {
      ...headers,
      Cookie: cookie,
    },
  };
};
