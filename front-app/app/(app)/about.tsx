import Constants from 'expo-constants';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ComponentProps } from 'react';

import { BrandLogo } from '@/components/branding/brand-logo';
import { useLocale } from '@/components/preferences/locale-context';
import { ScreenHeading } from '@/components/ui/screen-heading';
import { WebContentContainer } from '@/components/ui/web-content-container';
import { colors, radius, spacing, typography } from '@/theme/tokens';

function AboutSection({
  icon,
  title,
  paragraphs,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  paragraphs: string[];
}) {
  return (
    <View style={styles.section}>
      <View style={styles.icon}>
        <Ionicons name={icon} accessible={false} color={colors.brandRed} size={27} />
      </View>
      <View style={styles.sectionCopy}>
        <View style={styles.rule} />
        <Text accessibilityRole="header" style={styles.sectionTitle}>
          {title}
        </Text>
        {paragraphs.map((paragraph) => (
          <Text key={paragraph} style={styles.body}>
            {paragraph}
          </Text>
        ))}
      </View>
    </View>
  );
}

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const { copy } = useLocale();
  const version = Constants.expoConfig?.version;
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + spacing.xxl }]}>
      <WebContentContainer maxWidth={680} style={styles.content}>
        <ScreenHeading title={copy.common.about} />
        <View style={styles.intro}>
          <BrandLogo width={220} />
          {version ? <Text style={styles.version}>{copy.about.version(version)}</Text> : null}
          <Text style={styles.description}>{copy.about.intro}</Text>
        </View>
        <AboutSection
          icon="options-outline"
          title={copy.about.experienceTitle}
          paragraphs={[copy.about.experiencePreferences, copy.about.experienceArticles]}
        />
        <AboutSection
          icon="newspaper-outline"
          title={copy.about.feedTitle}
          paragraphs={[copy.about.feedWindow, copy.about.feedRefresh]}
        />
        <AboutSection
          icon="information-circle-outline"
          title={copy.about.limitsTitle}
          paragraphs={[copy.about.quota, copy.about.fallback]}
        />
      </WebContentContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, padding: spacing.lg },
  content: { gap: spacing.xl },
  intro: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg },
  version: { ...typography.caption },
  description: { ...typography.bodySecondary, textAlign: 'center' },
  section: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  icon: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionCopy: { flex: 1, gap: spacing.sm },
  rule: { width: 32, height: 3, borderRadius: radius.pill, backgroundColor: colors.brandRed },
  sectionTitle: { ...typography.sectionTitle },
  body: { ...typography.bodySecondary },
});
