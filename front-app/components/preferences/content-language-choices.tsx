import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useLocale } from './locale-context';
import type { ContentLanguage } from '@/lib/api/preferences';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export function ContentLanguageChoices({
  selected,
  onToggle,
  compact = false,
}: {
  selected: ContentLanguage[];
  onToggle: (lang: ContentLanguage) => void;
  compact?: boolean;
}) {
  const { copy } = useLocale();
  return (
    <View style={[styles.choices, compact && styles.row]}>
      {(['fr', 'en'] as const).map((lang) => {
        const active = selected.includes(lang);
        return (
          <Pressable
            key={lang}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: active }}
            onPress={() => onToggle(lang)}
            style={[styles.choice, compact && styles.compact, active && styles.selected]}>
            {!compact ? (
              <View style={styles.badge}>
                <Text style={styles.code}>{lang.toUpperCase()}</Text>
              </View>
            ) : null}
            <Text style={styles.label}>{copy.contentLanguages[lang]}</Text>
            <View style={[styles.check, active && styles.checked]}>
              {active ? (
                <Ionicons name="checkmark" size={16} color={colors.surface} accessible={false} />
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  choices: { gap: spacing.sm },
  row: { flexDirection: 'row' },
  compact: { flex: 1, minWidth: 0 },
  choice: {
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1.5,
    minHeight: 54,
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  selected: { borderColor: colors.brandRed },
  label: { ...typography.body, fontFamily: 'Inter_600SemiBold', flex: 1 },
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
  },
  code: { ...typography.button, color: colors.brandRed },
  check: {
    borderWidth: 1.5,
    borderColor: colors.textMuted,
    borderRadius: radius.sm,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.brandRed, borderColor: colors.brandRed },
});
