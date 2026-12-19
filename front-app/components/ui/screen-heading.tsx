import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BrandLogo } from '@/components/branding/brand-logo';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export function ScreenHeading({
  title,
  subtitle,
  branded = false,
  action,
}: {
  title: string;
  subtitle?: string;
  branded?: boolean;
  action?: ReactNode;
}) {
  return (
    <View style={styles.container}>
      {branded ? (
        <View style={styles.masthead}>
          <BrandLogo width={144} />
        </View>
      ) : null}
      <View style={styles.titleRow}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {action}
      </View>
      <View style={styles.rule} />
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  masthead: { alignItems: 'center', paddingBottom: spacing.lg },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: { ...typography.display, flexShrink: 1 },
  rule: { width: 34, height: 3, borderRadius: radius.pill, backgroundColor: colors.brandRed },
  subtitle: { ...typography.bodySecondary },
});
