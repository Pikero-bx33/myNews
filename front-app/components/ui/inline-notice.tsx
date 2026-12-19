import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme/tokens';

export function InlineNotice({
  message,
  title,
  error = false,
}: {
  message: string;
  title?: string;
  error?: boolean;
}) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.notice}>
      <Ionicons
        accessible={false}
        name={error ? 'alert-circle-outline' : 'information-circle-outline'}
        size={22}
        color={colors.brandRed}
      />
      <View style={styles.copy}>
        {title ? <Text style={styles.title}>{title}</Text> : null}
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  copy: { flex: 1, gap: spacing.xs },
  title: { ...typography.body, fontFamily: 'Inter_600SemiBold' },
  message: { ...typography.bodySecondary, color: colors.textPrimary },
});
