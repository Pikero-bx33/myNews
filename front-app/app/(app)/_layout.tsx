import { useEffect, useRef } from 'react';
import { Stack, usePathname } from 'expo-router';

import { useLocale } from '@/components/preferences/locale-context';
import { FeedRefreshProvider } from '@/components/preferences/feed-refresh-context';
import { isLocale } from '@/data/ui';
import { getPreferences } from '@/lib/api/preferences';
import { colors, typography } from '@/theme/tokens';

export default function AppLayout() {
  const { copy, setLocale, getLocaleVersion } = useLocale();
  const pathname = usePathname();
  const initialPath = useRef(pathname);

  useEffect(() => {
    // AppIndex already restores the account locale on the normal entry route.
    // Direct authenticated URLs (for example a browser reload on /home) skip it.
    if (initialPath.current === '/') return;
    let active = true;
    const version = getLocaleVersion();
    void getPreferences().then((preferences) => {
      if (active && getLocaleVersion() === version && isLocale(preferences?.interfaceLanguage)) {
        setLocale(preferences.interfaceLanguage);
      }
    }).catch(() => undefined);
    return () => { active = false; };
  }, [getLocaleVersion, setLocale]);
  return (
    <FeedRefreshProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen
          name="preferences/edit"
          options={{
            headerBackTitle: copy.common.profile,
            headerShown: true,
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.primary,
            headerTitle: copy.common.preferences,
            headerTitleStyle: { ...typography.sectionTitle },
          }}
        />
        <Stack.Screen
          name="about"
          options={{
            headerBackTitle: copy.common.profile,
            headerShown: true,
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.primary,
            headerTitle: copy.common.about,
            headerTitleStyle: { ...typography.sectionTitle },
          }}
        />
      </Stack>
    </FeedRefreshProvider>
  );
}
