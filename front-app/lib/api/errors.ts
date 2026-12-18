import type { ErrorKey } from '@/data/ui';

export class ApiError extends Error {
  constructor(public readonly key: ErrorKey) {
    super(key);
    this.name = 'ApiError';
  }
}

export const getErrorKey = (error: unknown, fallback: ErrorKey): ErrorKey =>
  error instanceof ApiError ? error.key : fallback;

export function getAuthErrorKey(code: string | undefined, fallback: ErrorKey): ErrorKey {
  switch (code) {
    case 'INVALID_EMAIL_OR_PASSWORD':
    case 'INVALID_PASSWORD': return 'invalidCredentials';
    case 'INVALID_EMAIL': return 'invalidEmail';
    case 'USER_ALREADY_EXISTS':
    case 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL': return 'accountExists';
    case 'PASSWORD_TOO_SHORT': return 'passwordLength';
    default: return fallback;
  }
}
