import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { useLocale } from '@/components/preferences/locale-context';
import { isLocale, type ErrorKey } from '@/data/ui';
import { getErrorKey } from '@/lib/api/errors';
import { PrimaryButton } from '@/components/ui/primary-button';
import { getPreferences } from '@/lib/api/preferences';
import { colors, spacing, typography } from '@/theme/tokens';

export default function AppIndex() {
  const { copy, setLocale } = useLocale();
  const [errorMessage, setErrorMessage] = useState<ErrorKey | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadPreferences = async () => {
      setErrorMessage(null);
      setIsLoading(true);

      try {
        const preferences = await getPreferences();

        if (!isMounted) {
          return;
        }

        if (isLocale(preferences?.interfaceLanguage)) setLocale(preferences.interfaceLanguage);
        router.replace(preferences ? '/home' : '/onboarding/languages');
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            getErrorKey(error, 'preferencesCheck'),
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadPreferences();

    return () => {
      isMounted = false;
    };
  }, [retryCount, setLocale]);

  if (isLoading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.centeredContainer}>
      <Text style={styles.error}>{errorMessage ? copy.errors[errorMessage] : null}</Text>
      <PrimaryButton label={copy.common.retry} onPress={() => setRetryCount((count) => count + 1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  centeredContainer: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    gap: spacing.lg,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  error: {
    ...typography.bodySecondary,
    color: colors.error,
    textAlign: 'center',
  },
});
