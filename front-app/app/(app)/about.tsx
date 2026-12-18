import Constants from 'expo-constants';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLocale } from '@/components/preferences/locale-context';
import { BrandLogo } from '@/components/branding/brand-logo';
import { TextButton } from '@/components/ui/text-button';
import { WebContentContainer } from '@/components/ui/web-content-container';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const { copy } = useLocale();
  const version = Constants.expoConfig?.version;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + spacing.xxl }]}>
      <WebContentContainer maxWidth={560} style={styles.content}>
        <View style={styles.intro}>
          <BrandLogo width={160} />
          {version ? <Text style={styles.version}>{copy.about.version(version)}</Text> : null}
          <Text style={styles.description}>
            {copy.about.intro}
          </Text>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>{copy.about.experienceTitle}</Text>
          <Text style={styles.body}>
            {copy.about.experiencePreferences}
          </Text>
          <Text style={styles.body}>
            {copy.about.experienceArticles}
          </Text>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>{copy.about.feedTitle}</Text>
          <Text style={styles.body}>
            {copy.about.feedWindow}
          </Text>
          <Text style={styles.body}>
            {copy.about.feedRefresh}
          </Text>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>{copy.about.limitsTitle}</Text>
          <Text style={styles.body}>
            {copy.about.quota}
          </Text>
          <Text style={styles.body}>
            {copy.about.fallback}
          </Text>
        </View>

        {!router.canGoBack() ? <TextButton label={copy.common.backToProfile} onPress={() => router.replace('/profile')} /> : null}
      </WebContentContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { ...typography.body },
  container: { flexGrow: 1, padding: spacing.xl },
  content: { gap: spacing.lg },
  description: { ...typography.bodySecondary, textAlign: 'center' },
  intro: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg },
  scroll: { backgroundColor: colors.background, flex: 1 },
  section: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
  },
  sectionTitle: { ...typography.sectionTitle },
  version: { ...typography.caption },
});
