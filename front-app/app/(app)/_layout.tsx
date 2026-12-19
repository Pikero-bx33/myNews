import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef } from 'react';
import { router, Stack, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useLocale } from '@/components/preferences/locale-context';
import { FeedRefreshProvider } from '@/components/preferences/feed-refresh-context';
import { isLocale } from '@/data/ui';
import { getPreferences } from '@/lib/api/preferences';
import { colors, spacing, typography } from '@/theme/tokens';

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
    void getPreferences()
      .then((preferences) => {
        if (active && getLocaleVersion() === version && isLocale(preferences?.interfaceLanguage)) {
          setLocale(preferences.interfaceLanguage);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [getLocaleVersion, setLocale]);

  const profileScreenOptions = {
    headerShown: true,
    headerBackVisible: false,
    headerStyle: { backgroundColor: colors.surface },
    headerTintColor: colors.brandRed,
    headerTitle: '',
    headerLeft: () => (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={copy.common.backToProfile}
        onPress={() => router.dismissTo('/profile')}
        style={styles.backButton}>
        <Ionicons accessible={false} color={colors.brandRed} name="chevron-back" size={24} />
        <Text style={styles.backLabel}>{copy.common.profile}</Text>
      </Pressable>
    ),
  };

  return (
    <FeedRefreshProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="preferences/edit" options={profileScreenOptions} />
        <Stack.Screen name="about" options={profileScreenOptions} />
      </Stack>
    </FeedRefreshProvider>
  );
}

const styles = StyleSheet.create({
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    gap: spacing.xs,
  },
  backLabel: { ...typography.button, color: colors.brandRed },
});
