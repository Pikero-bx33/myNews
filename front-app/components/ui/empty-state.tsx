import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme/tokens';
import { PrimaryButton } from './primary-button';

type EmptyStateProps = {
  iconName?: 'bookmark-outline' | 'newspaper-outline';
  message: string;
  title: string;
  action?: { label: string; onPress: () => void };
};

export function EmptyState({ iconName, message, title, action }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      {iconName ? (
        <View style={styles.icon}>
          <Ionicons accessible={false} color={colors.brandRed} name={iconName} size={30} />
        </View>
      ) : null}
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {action ? (
        <View style={styles.action}>
          <PrimaryButton {...action} variant="outline" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 16,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  icon: {
    backgroundColor: colors.primarySoft,
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  action: { width: '100%', marginTop: spacing.sm },
  message: {
    ...typography.bodySecondary,
    textAlign: 'center',
  },
  title: {
    ...typography.sectionTitle,
    textAlign: 'center',
  },
});
