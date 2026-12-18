import { Stack } from 'expo-router';

import { FeedRefreshProvider } from '@/components/preferences/feed-refresh-context';
import { colors, typography } from '@/theme/tokens';

export default function AppLayout() {
  return (
    <FeedRefreshProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen
          name="preferences/edit"
          options={{
            headerBackTitle: 'Profil',
            headerShown: true,
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.primary,
            headerTitle: 'Préférences',
            headerTitleStyle: { ...typography.sectionTitle },
          }}
        />
        <Stack.Screen
          name="about"
          options={{
            headerBackTitle: 'Profil',
            headerShown: true,
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.primary,
            headerTitle: 'À propos de myNews',
            headerTitleStyle: { ...typography.sectionTitle },
          }}
        />
      </Stack>
    </FeedRefreshProvider>
  );
}
