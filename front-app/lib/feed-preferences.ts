import type { UserPreferencesPayload } from './api/preferences';

const feedFields = ['contentLanguages', 'topics', 'keywords', 'preferredSources', 'blockedSources'] as const;

export function feedPreferencesChanged(previous: UserPreferencesPayload, next: UserPreferencesPayload): boolean {
  return feedFields.some((field) => {
    const before = new Set(previous[field]);
    const after = new Set(next[field]);
    return before.size !== after.size || [...before].some((value) => !after.has(value));
  });
}
