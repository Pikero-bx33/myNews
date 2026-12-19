import { type ReactNode } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandLogo } from '@/components/branding/brand-logo';
import { useLocale } from '@/components/preferences/locale-context';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { WebContentContainer } from '@/components/ui/web-content-container';

type OnboardingScreenProps = {
  children: ReactNode;
  footer: ReactNode;
  description: string;
  step: number;
  title: string;
  onBack?: () => void;
};

export function OnboardingScreen({
  children,
  footer,
  description,
  step,
  title,
  onBack,
}: OnboardingScreenProps) {
  const insets = useSafeAreaInsets();
  const { copy } = useLocale();
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: insets.top + spacing.md }]}
        keyboardShouldPersistTaps="handled">
        <WebContentContainer maxWidth={650} style={styles.content}>
          <View style={styles.masthead}>
            {onBack ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={copy.common.back}
                onPress={onBack}
                style={styles.back}>
                <Ionicons name="chevron-back" color={colors.brandRed} size={26} />
              </Pressable>
            ) : null}
            <BrandLogo width={144} />
          </View>
          <View style={styles.progress} accessible accessibilityLabel={copy.onboarding.step(step)}>
            {[1, 2, 3].map((number) => (
              <View key={number} style={[styles.stepGroup, number === 1 && { flexGrow: 0 }]}>
                {number > 1 ? (
                  <View style={[styles.connector, number <= step && styles.completedConnector]} />
                ) : null}
                <View
                  style={[
                    styles.circle,
                    number < step && styles.completed,
                    number === step && styles.active,
                  ]}>
                  {number < step ? (
                    <Ionicons
                      name="checkmark"
                      color={colors.surface}
                      size={20}
                      accessible={false}
                    />
                  ) : (
                    <Text style={[styles.stepText, number === step && styles.activeText]}>
                      {number}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
          <View style={styles.heading}>
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            <Text style={styles.description}>{description}</Text>
          </View>
          {children}
        </WebContentContainer>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <WebContentContainer maxWidth={650} style={styles.footerContent}>
          {footer}
        </WebContentContainer>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  content: { gap: spacing.lg },
  masthead: { alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  back: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    width: '76%',
    maxWidth: 300,
    paddingVertical: spacing.sm,
  },
  stepGroup: { flexDirection: 'row', alignItems: 'center', flexGrow: 1 },
  connector: { flex: 1, height: 2, backgroundColor: colors.border },
  completedConnector: { backgroundColor: colors.primary },
  circle: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  completed: { backgroundColor: colors.primary, borderColor: colors.primary },
  active: { backgroundColor: colors.brandRed, borderColor: colors.brandRed },
  stepText: { ...typography.button, color: colors.textSecondary },
  activeText: { color: colors.surface },
  heading: { gap: spacing.sm },
  title: { ...typography.display, fontSize: 28, lineHeight: 34, textAlign: 'center' },
  description: { ...typography.bodySecondary, textAlign: 'center' },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerContent: { gap: spacing.xs },
});
