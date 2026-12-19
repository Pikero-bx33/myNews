import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLocale } from '@/components/preferences/locale-context';
import { colors, spacing } from '@/theme/tokens';

const tabIcons = {
  home: { active: 'home', inactive: 'home-outline' },
  profile: { active: 'person', inactive: 'person-outline' },
  saved: { active: 'bookmark', inactive: 'bookmark-outline' },
} as const;

export default function TabsLayout() {
  const { copy } = useLocale();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarPosition: 'bottom',
        tabBarLabelPosition: 'below-icon',
        tabBarShowLabel: true,
        tabBarActiveTintColor: colors.brandRed,
        tabBarInactiveTintColor: colors.iconDefault,
        tabBarLabelStyle: {
          fontFamily: 'Inter_500Medium',
          fontSize: 12,
          lineHeight: 16,
          marginTop: spacing.xs,
        },
        tabBarStyle: {
          height: 66 + insets.bottom,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: spacing.xs,
        },
        tabBarIcon: ({ color, focused, size }) => {
          const iconColor =
            color === null || typeof color === 'number' ? colors.iconDefault : color;

          return (
            <Ionicons
              color={iconColor}
              name={tabIcons[route.name as keyof typeof tabIcons][focused ? 'active' : 'inactive']}
              size={size}
            />
          );
        },
      })}>
      <Tabs.Screen
        name="home"
        options={{ title: copy.common.home, tabBarLabel: copy.common.home }}
      />
      <Tabs.Screen
        name="saved"
        options={{ title: copy.common.saved, tabBarLabel: copy.common.saved }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: copy.common.profile, tabBarLabel: copy.common.profile }}
      />
    </Tabs>
  );
}
