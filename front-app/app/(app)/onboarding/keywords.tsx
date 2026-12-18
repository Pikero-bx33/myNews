import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { useLocale } from '@/components/preferences/locale-context';
import { getErrorKey } from '@/lib/api/errors';
import type { ErrorKey } from '@/data/ui';
import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { KeywordEditor } from '@/components/preferences/keyword-editor';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { savePreferences } from '@/lib/api/preferences';
import { colors, typography } from '@/theme/tokens';

import { useOnboarding } from './_layout';

export default function KeywordsScreen() {
  const { locale, copy } = useLocale();
  const { contentLanguages, keywords, setKeywords, topics } = useOnboarding();
  const [errorMessage, setErrorMessage] = useState<ErrorKey | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const finishOnboarding = async () => {
    setErrorMessage(null);
    setIsSaving(true);

    try {
      await savePreferences({
        blockedSources: [],
        contentLanguages,
        interfaceLanguage: locale,
        keywords,
        preferredSources: [],
        topics,
      });
      router.replace('/home');
    } catch (error) {
      setErrorMessage(
        getErrorKey(error, 'preferencesSave'),
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <OnboardingScreen
      description={copy.onboarding.keywordsDescription}
      step={3}
      title={copy.onboarding.keywordsTitle}>
      <KeywordEditor keywords={keywords} onChangeKeywords={setKeywords} />
      {errorMessage ? <Text style={styles.error}>{copy.errors[errorMessage]}</Text> : null}
      <View style={styles.actions}>
        <TextButton disabled={isSaving} label={copy.common.back} onPress={() => router.replace('/onboarding/topics')} />
        <PrimaryButton label={copy.common.finish} loading={isSaving} onPress={() => void finishOnboarding()} />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  actions: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  error: { ...typography.bodySecondary, color: colors.error },
});
