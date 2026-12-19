import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import { DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import { authClient } from '@/lib/auth-client';
import { BrandLogo } from '@/components/branding/brand-logo';
import { LocaleProvider, useLocale } from '@/components/preferences/locale-context';
import { AppViewport } from '@/components/ui/app-viewport';
import { store } from '@/store/store';
import { colors } from '@/theme/tokens';

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    border: colors.border,
    card: colors.surface,
    notification: colors.error,
    primary: colors.primary,
    text: colors.textPrimary,
  },
};

export default function RootLayout() {
  return (
    <LocaleProvider>
      <AppViewport>
        <RootNavigator />
      </AppViewport>
    </LocaleProvider>
  );
}

function RootNavigator() {
  const { isReady } = useLocale();
  const [fontsLoaded, fontsError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const { data: session, isPending } = authClient.useSession();

  if (fontsError) {
    throw fontsError;
  }

  if (!fontsLoaded || isPending || !isReady) {
    return (
      <SafeAreaProvider>
        <View style={styles.loadingContainer}>
          <BrandLogo width={180} />
          <ActivityIndicator color={colors.brandRed} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <ThemeProvider value={navigationTheme}>
          <Stack>
            <Stack.Protected guard={!session}>
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            </Stack.Protected>
            <Stack.Protected guard={Boolean(session)} redirectTo="/welcome">
              <Stack.Screen name="(app)" options={{ headerShown: false }} />
            </Stack.Protected>
          </Stack>
          <StatusBar style="dark" />
        </ThemeProvider>
      </Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    gap: 24,
  },
});
