import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { useLocale } from '@/components/preferences/locale-context';
import { LanguageSwitch } from '@/components/preferences/language-switch';
import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { SelectableChip } from '@/components/onboarding/selectable-chip';
import { contentLanguageOptions } from '@/components/preferences/options';
import { PrimaryButton } from '@/components/ui/primary-button';
import type { ContentLanguage } from '@/lib/api/preferences';
import { colors, radius, spacing, typography } from '@/theme/tokens';

import { useOnboarding } from './_layout';

export default function LanguagesScreen() {
  const { locale, copy, setLocale } = useLocale();
  const { contentLanguages, setContentLanguages } = useOnboarding();

  const toggleLanguage = (language: ContentLanguage) => {
    setContentLanguages((currentLanguages) =>
      currentLanguages.includes(language)
        ? currentLanguages.filter((item) => item !== language)
        : [...currentLanguages, language],
    );
  };

  return (
    <OnboardingScreen
      description={copy.onboarding.languageDescription}
      step={1}
      title={copy.onboarding.languageTitle}>
      <View style={styles.intro}>
        <Text style={styles.introText}>{copy.onboarding.intro}</Text>
      </View>
      <View>
        <Text style={styles.introText}>{copy.common.interfaceLanguage}</Text>
        <LanguageSwitch locale={locale} onChange={setLocale} />
      </View>
      <View style={styles.choices}>
        {contentLanguageOptions.map((language) => (
          <SelectableChip
            key={language.value}
            label={copy.contentLanguages[language.value]}
            onPress={() => toggleLanguage(language.value)}
            selected={contentLanguages.includes(language.value)}
          />
        ))}
      </View>
      <PrimaryButton
        disabled={contentLanguages.length === 0}
        onPress={() => router.push('/onboarding/topics')}
        label={copy.common.continue}
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  intro: { backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: spacing.lg },
  introText: { ...typography.body },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
});
