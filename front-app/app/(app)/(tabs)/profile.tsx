import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLocale } from '@/components/preferences/locale-context';
import { getAuthErrorKey } from '@/lib/api/errors';
import type { ErrorKey } from '@/data/ui';
import { ScreenHeading } from '@/components/ui/screen-heading';
import { InlineNotice } from '@/components/ui/inline-notice';
import { PrimaryButton } from '@/components/ui/primary-button';
import { WebContentContainer } from '@/components/ui/web-content-container';
import { authClient } from '@/lib/auth-client';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { copy } = useLocale();
  const { data: session } = authClient.useSession();
  const [errorMessage, setErrorMessage] = useState<ErrorKey | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const userName = session?.user.name?.trim();

  const signOut = async () => {
    setErrorMessage(null);
    setIsSigningOut(true);

    try {
      const { error } = await authClient.signOut();
      if (error) setErrorMessage(getAuthErrorKey(error.code, 'signOut'));
    } catch {
      setErrorMessage('signOut');
    } finally {
      setIsSigningOut(false);
    }
  };

  const initials = userName
    ?.split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + spacing.lg, paddingBottom: spacing.xxl },
      ]}>
      <WebContentContainer maxWidth={650} style={styles.content}>
        <ScreenHeading branded title={copy.common.profile} />
        <View style={[styles.section, styles.account]}>
          <View style={styles.avatar}>
            {initials ? (
              <Text style={styles.initials}>{initials}</Text>
            ) : (
              <Ionicons
                name="person-outline"
                size={28}
                color={colors.textPrimary}
                accessible={false}
              />
            )}
          </View>
          <View style={styles.accountCopy}>
            <Text style={styles.accountName}>{userName || copy.profile.account}</Text>
            <Text style={styles.email}>{session?.user.email ?? copy.profile.unavailableEmail}</Text>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{copy.common.preferences}</Text>
          <View style={styles.divider} />
          <Pressable
            accessibilityRole="button"
            accessibilityHint={copy.profile.editHint}
            onPress={() => router.push('/preferences/edit')}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <Ionicons
              name="options-outline"
              size={26}
              color={colors.textPrimary}
              accessible={false}
            />
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>{copy.profile.editPreferences}</Text>
              <Text style={styles.description}>{copy.profile.preferencesDescription}</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.iconDefault}
              accessible={false}
            />
          </Pressable>
          <View style={styles.divider} />
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/about')}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <Ionicons
              name="information-circle-outline"
              size={26}
              color={colors.textPrimary}
              accessible={false}
            />
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>{copy.common.about}</Text>
              <Text style={styles.description}>{copy.profile.aboutDescription}</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.iconDefault}
              accessible={false}
            />
          </Pressable>
        </View>
        <PrimaryButton
          iconName="log-out-outline"
          variant="outline"
          loading={isSigningOut}
          label={isSigningOut ? copy.profile.signingOut : copy.profile.signOut}
          onPress={() => void signOut()}
        />
        {errorMessage ? <InlineNotice error message={copy.errors[errorMessage]} /> : null}
      </WebContentContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, paddingHorizontal: spacing.lg },
  content: { gap: spacing.xl },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  account: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.textPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { ...typography.sectionTitle },
  accountCopy: { flex: 1, gap: spacing.xs },
  accountName: { ...typography.sectionTitle },
  email: { ...typography.bodySecondary },
  sectionTitle: { ...typography.sectionTitle, paddingBottom: spacing.md },
  divider: { height: 1, backgroundColor: colors.border },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    minHeight: 64,
  },
  rowCopy: { flex: 1, gap: spacing.xs },
  rowTitle: { ...typography.body, fontFamily: 'Inter_700Bold' },
  description: { ...typography.bodySecondary },
  pressed: { opacity: 0.65 },
});
