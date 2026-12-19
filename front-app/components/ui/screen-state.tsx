import Ionicons from '@expo/vector-icons/Ionicons';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from './primary-button';
import { ScreenHeading } from './screen-heading';
import { TextButton } from './text-button';
import { WebContentContainer } from './web-content-container';
import { colors, radius, spacing, typography } from '@/theme/tokens';

type ScreenStateProps = {
  title: string;
  heading?: string;
  message: string;
  loading?: boolean;
  branded?: boolean;
  icon?: 'newspaper-outline' | 'bookmark-outline' | 'alert-circle-outline' | 'time-outline';
  action?: { label: string; onPress: () => void };
  secondaryAction?: { label: string; onPress: () => void };
};

export function ScreenState({
  title,
  heading,
  message,
  loading,
  branded = true,
  icon = 'alert-circle-outline',
  action,
  secondaryAction,
}: ScreenStateProps) {
  const insets = useSafeAreaInsets();
  const padding: ViewStyle = {
    paddingTop: branded ? insets.top + spacing.lg : spacing.lg,
    paddingBottom: insets.bottom + spacing.lg,
  };
  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.container, padding]}>
      <WebContentContainer maxWidth={680} style={styles.content}>
        <ScreenHeading title={title} branded={branded} />
        <View style={styles.card} accessibilityLiveRegion="polite">
          <View style={styles.icon}>
            {loading ? (
              <ActivityIndicator color={colors.brandRed} size="large" />
            ) : (
              <Ionicons accessible={false} color={colors.brandRed} name={icon} size={30} />
            )}
          </View>
          {heading ? <Text style={styles.title}>{heading}</Text> : null}
          <Text style={styles.message}>{message}</Text>
          {action ? (
            <View style={styles.action}>
              <PrimaryButton {...action} />
            </View>
          ) : null}
          {secondaryAction ? <TextButton {...secondaryAction} /> : null}
        </View>
      </WebContentContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, paddingHorizontal: spacing.xl },
  content: { flex: 1, gap: spacing.xxl },
  card: {
    alignItems: 'center',
    alignSelf: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderColor: colors.border,
    borderWidth: 1,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 520,
  },
  icon: {
    backgroundColor: colors.primarySoft,
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...typography.sectionTitle, textAlign: 'center' },
  message: { ...typography.bodySecondary, textAlign: 'center' },
  action: { width: '100%', marginTop: spacing.sm },
});
