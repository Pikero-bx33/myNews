import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { useLocale } from '@/components/preferences/locale-context';
import { LanguageSwitch } from '@/components/preferences/language-switch';
import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { ContentLanguageChoices } from '@/components/preferences/content-language-choices';
import { PrimaryButton } from '@/components/ui/primary-button';
import type { ContentLanguage } from '@/lib/api/preferences';
import { colors, radius, spacing, typography } from '@/theme/tokens';

import { useOnboarding } from './_layout';

export default function LanguagesScreen() {
  const { locale, copy, setLocale } = useLocale();
  const { contentLanguages, setContentLanguages } = useOnboarding();
  const toggleLanguage = (language: ContentLanguage) => {
    setContentLanguages((current) =>
      current.includes(language)
        ? current.filter((item) => item !== language)
        : [...current, language],
    );
  };

  return (
    <OnboardingScreen
      description={copy.onboarding.languageDescription}
      step={1}
      title={copy.onboarding.languageTitle}
      footer={
        <PrimaryButton
          disabled={contentLanguages.length === 0}
          onPress={() => router.push('/onboarding/topics')}
          label={copy.common.continue}
        />
      }>
      <View style={styles.intro}>
        <View style={styles.introCopy}>
          <View style={styles.rule} />
          <Text style={styles.introText}>{copy.onboarding.intro}</Text>
        </View>
        <Image
          accessible={false}
          contentFit="cover"
          source={require('@/assets/topics/newspapers.jpg')}
          style={styles.photo}
        />
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{copy.common.interfaceLanguage}</Text>
        <LanguageSwitch locale={locale} onChange={setLocale} />
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{copy.preferences.languages}</Text>
        <Text style={styles.hint}>{copy.preferences.contentHint}</Text>
        <ContentLanguageChoices selected={contentLanguages} onToggle={toggleLanguage} />
        <Text style={styles.hint}>{copy.preferences.interfaceHint}</Text>
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  intro: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    flexDirection: 'row',
    overflow: 'hidden',
    alignItems: 'stretch',
  },
  introCopy: { flex: 1, padding: spacing.md, gap: spacing.sm, justifyContent: 'center' },
  rule: { width: 36, height: 3, backgroundColor: colors.brandRed, borderRadius: radius.pill },
  introText: {
    ...typography.bodySecondary,
    fontFamily: 'Inter_600SemiBold',
    color: colors.textPrimary,
  },
  photo: { width: '36%', minHeight: 120 },
  section: { gap: spacing.sm },
  sectionTitle: { ...typography.sectionTitle },
  hint: { ...typography.caption },
});
