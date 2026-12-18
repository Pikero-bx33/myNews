import type { ContentLanguage } from '@/lib/api/preferences';

export const contentLanguageOptions: { value: ContentLanguage }[] = [
  { value: 'fr' },
  { value: 'en' },
];

export const topicOptions = [
  { slug: 'sport' },
  { slug: 'technology' },
  { slug: 'science' },
  { slug: 'politics' },
  { slug: 'business' },
  { slug: 'cinema' },
  { slug: 'culture' },
  { slug: 'food' },
  { slug: 'health' },
] as const;
