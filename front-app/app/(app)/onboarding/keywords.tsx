import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { useLocale } from '@/components/preferences/locale-context';
import { getErrorKey } from '@/lib/api/errors';
import type { ErrorKey } from '@/data/ui';
import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { KeywordEditor } from '@/components/preferences/keyword-editor';
import { InlineNotice } from '@/components/ui/inline-notice';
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
      setErrorMessage(getErrorKey(error, 'preferencesSave'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <OnboardingScreen
      description={copy.onboarding.keywordsDescription}
      step={3}
      title={copy.onboarding.keywordsTitle}
      onBack={isSaving ? undefined : () => router.dismissTo('/onboarding/topics')}
      footer={
        <>
          <PrimaryButton
            label={copy.common.finish}
            loading={isSaving}
            onPress={() => void finishOnboarding()}
          />
          <TextButton
            disabled={isSaving}
            label={copy.common.back}
            onPress={() => router.dismissTo('/onboarding/topics')}
          />
        </>
      }>
      <View style={styles.panel}>
        <KeywordEditor keywords={keywords} onChangeKeywords={setKeywords} />
      </View>
      <Text style={styles.hint}>{copy.preferences.keywordHint}</Text>
      {errorMessage ? <InlineNotice error message={copy.errors[errorMessage]} /> : null}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  panel: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  hint: { ...typography.bodySecondary },
});
