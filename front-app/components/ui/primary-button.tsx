import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme/tokens';

type PrimaryButtonProps = {
  disabled?: boolean;
  iconName?: ComponentProps<typeof Ionicons>['name'];
  label: string;
  loading?: boolean;
  onPress: () => void;
  variant?: 'solid' | 'outline';
};

export function PrimaryButton({
  disabled = false,
  iconName,
  label,
  loading = false,
  onPress,
  variant = 'solid',
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;
  const contentColor = variant === 'outline' ? colors.brandRed : colors.surface;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        iconName && !loading && styles.withIcon,
        variant === 'outline' && styles.outline,
        isDisabled && styles.disabled,
        pressed && !isDisabled && (variant === 'outline' ? styles.outlinePressed : styles.pressed),
      ]}>
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <>
          {iconName ? (
            <Ionicons accessible={false} color={contentColor} name={iconName} size={22} style={styles.iconSlot} />
          ) : null}
          <Text style={[styles.label, iconName && styles.iconLabel, { color: contentColor }]}>{label}</Text>
          {iconName ? <View style={styles.iconSlot} /> : null}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.lg,
  },
  disabled: { opacity: 0.5 },
  withIcon: { paddingHorizontal: spacing.xl },
  iconSlot: { width: 22 },
  iconLabel: { flex: 1 },
  label: { ...typography.button, flexShrink: 1, textAlign: 'center' },
  outline: { backgroundColor: 'transparent', borderColor: colors.brandRed, borderWidth: 1.5 },
  outlinePressed: { backgroundColor: colors.primarySoft },
  pressed: { backgroundColor: colors.primaryLight },
});
