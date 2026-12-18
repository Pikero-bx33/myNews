import { uiText, type Locale } from '../data/ui';

export function formatFeedUpdatedAt(value: string, locale: Locale = 'fr', now = new Date()): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const time = new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
  const localTime = locale === 'fr' ? time.replace(':', ' h ') : time;

  if (date.toDateString() === now.toDateString()) return uiText[locale].feed.updatedToday(localTime);

  const day = new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    ...(date.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}),
  }).format(date);
  return uiText[locale].feed.updatedEarlier(day, localTime);
}
