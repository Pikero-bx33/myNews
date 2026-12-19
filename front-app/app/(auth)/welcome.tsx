import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandLogo } from '@/components/branding/brand-logo';
import { LanguageSwitch } from '@/components/preferences/language-switch';
import { useLocale } from '@/components/preferences/locale-context';
import { PrimaryButton } from '@/components/ui/primary-button';
import { WebContentContainer } from '@/components/ui/web-content-container';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { copy, locale, setLocale } = useLocale();
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.xl },
      ]}>
      <WebContentContainer maxWidth={520} style={styles.content}>
        <View style={styles.language}>
          <LanguageSwitch locale={locale} onChange={setLocale} />
        </View>
        <View style={styles.hero}>
          <BrandLogo width={Math.min(300, width - spacing.xxl * 2)} />
          <View style={styles.rule} />
          <Text accessibilityRole="header" style={styles.title}>
            {copy.auth.welcomeTitle}
          </Text>
          <Text style={styles.subtitle}>{copy.auth.welcomeSubtitle}</Text>
        </View>
        <View style={styles.actions}>
          <PrimaryButton label={copy.auth.signIn} onPress={() => router.push('/login')} />
          <PrimaryButton
            variant="outline"
            label={copy.auth.signUp}
            onPress={() => router.push('/register')}
          />
        </View>
      </WebContentContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.xl },
  content: { flex: 1, gap: spacing.xl },
  language: { flexDirection: 'row', justifyContent: 'flex-end' },
  hero: {
    flex: 1,
    minHeight: 300,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  rule: {
    width: 48,
    height: 4,
    backgroundColor: colors.brandRed,
    borderRadius: radius.pill,
    marginTop: spacing.xl,
  },
  title: { ...typography.display, fontSize: 27, lineHeight: 34, textAlign: 'center' },
  subtitle: { ...typography.bodySecondary, textAlign: 'center' },
  actions: { gap: spacing.md },
});
