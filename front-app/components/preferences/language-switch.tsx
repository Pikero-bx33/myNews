import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Locale } from '@/data/ui';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export function LanguageSwitch({
  locale,
  onChange,
  expanded = false,
}: {
  locale: Locale;
  onChange: (locale: Locale) => void;
  expanded?: boolean;
}) {
  return (
    <View style={[styles.track, expanded && styles.expanded]}>
      {(['fr', 'en'] as const).map((value) => (
        <Pressable
          key={value}
          accessibilityRole="button"
          accessibilityLabel={value === 'fr' ? 'Français' : 'English'}
          accessibilityState={{ selected: locale === value }}
          onPress={() => onChange(value)}
          style={[styles.option, expanded && styles.flex, locale === value && styles.selected]}>
          <Text style={[styles.text, locale === value && styles.selectedText]}>
            {expanded ? (value === 'fr' ? 'Français (FR)' : 'English (EN)') : value.toUpperCase()}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    flexDirection: 'row',
    backgroundColor: colors.surface,
    alignSelf: 'flex-start',
    padding: 2,
  },
  expanded: { alignSelf: 'stretch' },
  flex: { flex: 1 },
  option: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40,
    minWidth: 50,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  selected: { backgroundColor: colors.brandRed },
  text: { ...typography.button, color: colors.textPrimary, textAlign: 'center', fontSize: 14 },
  selectedText: { color: colors.surface },
});
