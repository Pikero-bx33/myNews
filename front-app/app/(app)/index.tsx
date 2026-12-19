import { useEffect, useState } from 'react';
import { router } from 'expo-router';

import { useLocale } from '@/components/preferences/locale-context';
import { isLocale, type ErrorKey } from '@/data/ui';
import { getErrorKey } from '@/lib/api/errors';
import { ScreenState } from '@/components/ui/screen-state';
import { getPreferences } from '@/lib/api/preferences';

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
          setErrorMessage(getErrorKey(error, 'preferencesCheck'));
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

  if (isLoading)
    return (
      <ScreenState title={copy.preferences.title} message={copy.preferences.loading} loading />
    );
  return (
    <ScreenState
      title={copy.preferences.title}
      heading={copy.common.unavailable}
      message={copy.errors[errorMessage ?? 'preferencesCheck']}
      action={{ label: copy.common.retry, onPress: () => setRetryCount((count) => count + 1) }}
    />
  );
}
