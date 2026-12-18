import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLocale } from '@/components/preferences/locale-context';
import { getAuthErrorKey } from '@/lib/api/errors';
import type { ErrorKey } from '@/data/ui';
import { BrandLogo } from '@/components/branding/brand-logo';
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

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + spacing.xl, paddingTop: insets.top + spacing.xl }]}>
      <WebContentContainer maxWidth={560} style={styles.content}>
        <View style={styles.header}>
          <Pressable
            accessibilityLabel={copy.common.home}
            accessibilityRole="button"
            onPress={() => router.replace('/home')}
            style={({ pressed }) => [styles.logoButton, pressed && styles.logoButtonPressed]}>
            <BrandLogo width={144} />
          </Pressable>
          <Text style={styles.title}>{userName ? copy.profile.title(userName) : copy.common.profile}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.label}>{copy.profile.account}</Text>
          <Text style={styles.email}>{session?.user.email ?? copy.profile.unavailableEmail}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.label}>{copy.common.preferences}</Text>
          <Pressable
            accessibilityHint={copy.profile.editHint}
            accessibilityRole="button"
            onPress={() => router.push('/preferences/edit')}
            style={({ pressed }) => [styles.preferenceRow, pressed && styles.preferenceRowPressed]}>
            <View style={styles.preferenceCopy}>
              <Text style={styles.preferenceTitle}>{copy.profile.editPreferences}</Text>
              <Text style={styles.preferenceDescription}>{copy.profile.preferencesDescription}</Text>
            </View>
            <Ionicons accessible={false} color={colors.iconDefault} name="chevron-forward" size={20} />
          </Pressable>
        </View>
        <View style={styles.section}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/about')}
            style={({ pressed }) => [styles.preferenceRow, pressed && styles.preferenceRowPressed]}>
            <View style={styles.preferenceCopy}>
              <Text style={styles.preferenceTitle}>{copy.common.about}</Text>
              <Text style={styles.preferenceDescription}>{copy.profile.aboutDescription}</Text>
            </View>
            <Ionicons accessible={false} color={colors.iconDefault} name="chevron-forward" size={20} />
          </Pressable>
        </View>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ busy: isSigningOut, disabled: isSigningOut }}
            disabled={isSigningOut}
            onPress={() => void signOut()}
            style={({ pressed }) => [styles.signOutButton, isSigningOut && styles.signOutButtonDisabled, pressed && !isSigningOut && styles.signOutButtonPressed]}>
            <Text style={styles.signOutButtonText}>{isSigningOut ? copy.profile.signingOut : copy.profile.signOut}</Text>
          </Pressable>
        </View>
        {errorMessage ? <Text style={styles.error}>{copy.errors[errorMessage]}</Text> : null}
      </WebContentContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  actions: { width: '100%' },
  container: { flexGrow: 1, paddingHorizontal: spacing.xl },
  content: { gap: spacing.xl },
  email: { ...typography.body },
  error: { ...typography.bodySecondary, color: colors.error },
  header: { gap: spacing.sm },
  label: { ...typography.caption },
  logoButton: { alignSelf: 'center', marginBottom: spacing.xl },
  logoButtonPressed: { opacity: 0.7 },
  preferenceCopy: { flex: 1, gap: spacing.xs },
  preferenceDescription: { ...typography.bodySecondary },
  preferenceRow: { alignItems: 'center', flexDirection: 'row', gap: spacing.md, minHeight: 56 },
  preferenceRowPressed: { opacity: 0.7 },
  preferenceTitle: { ...typography.body, fontFamily: 'Inter_600SemiBold' },
  scroll: { backgroundColor: colors.background, flex: 1 },
  section: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  signOutButton: {
    alignItems: 'center',
    backgroundColor: colors.error,
    borderRadius: radius.md,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    marginTop: 20
  },
  signOutButtonDisabled: { opacity: 0.6 },
  signOutButtonPressed: { opacity: 0.8 },
  signOutButtonText: { ...typography.button, color: colors.surface },
  title: { ...typography.screenTitle },
});
