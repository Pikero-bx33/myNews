import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLocale } from '@/components/preferences/locale-context';
import { LanguageSwitch } from '@/components/preferences/language-switch';
import { getAuthErrorKey } from '@/lib/api/errors';
import type { ErrorKey } from '@/data/ui';

import { BrandLogo } from '@/components/branding/brand-logo';
import { FormField } from '@/components/ui/form-field';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { WebContentContainer } from '@/components/ui/web-content-container';
import { authClient } from '@/lib/auth-client';
import { colors, spacing, typography } from '@/theme/tokens';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { locale, copy, setLocale } = useLocale();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<ErrorKey | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = async () => {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const { error } = await authClient.signIn.email({ email, password });
      if (error) setErrorMessage(getAuthErrorKey(error.code, 'signIn'));
    } catch {
      setErrorMessage('signIn');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.keyboardView}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + spacing.xxl, paddingTop: insets.top + spacing.xl }]}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled">
        <WebContentContainer maxWidth={480}>
          <View style={styles.branding}>
            <LanguageSwitch locale={locale} onChange={setLocale} />
            <View style={styles.logoContainer}>
              <BrandLogo width={144} />
            </View>
            <Text adjustsFontSizeToFit minimumFontScale={0.8} numberOfLines={1} style={styles.title}>
              {copy.auth.tagline}
            </Text>
          </View>
          <View style={styles.form}>
            <View style={styles.fields}>
              <FormField
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                label={copy.auth.email}
                onChangeText={setEmail}
                placeholder={copy.auth.emailPlaceholder}
                value={email}
              />
              <FormField
                autoCapitalize="none"
                autoCorrect={false}
                label={copy.auth.password}
                onChangeText={setPassword}
                placeholder={copy.auth.passwordPlaceholder}
                rightAccessory={
                  <Pressable
                    accessibilityLabel={isPasswordVisible ? copy.auth.hidePassword : copy.auth.showPassword}
                    accessibilityRole="button"
                    hitSlop={spacing.sm}
                    onPress={() => setIsPasswordVisible((isVisible) => !isVisible)}>
                    <Ionicons
                      accessible={false}
                      color={colors.iconDefault}
                      name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                      size={22}
                    />
                  </Pressable>
                }
                secureTextEntry={!isPasswordVisible}
                value={password}
              />
              {errorMessage ? <Text style={styles.error}>{copy.errors[errorMessage]}</Text> : null}
            </View>
            <View style={styles.primaryAction}>
              <PrimaryButton label={copy.auth.signIn} loading={isSubmitting} onPress={() => void handleSignIn()} />
            </View>
          </View>
          <View style={styles.footer}>
            <Text style={styles.footerText}>{copy.auth.noAccount}</Text>
            <TextButton label={copy.auth.signUp} onPress={() => router.push('/register')} />
          </View>
        </WebContentContainer>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  branding: { gap: spacing.md },
  container: {
    backgroundColor: colors.background,
    flexGrow: 1,
    justifyContent: 'flex-start',
    paddingHorizontal: spacing.xl,
  },
  error: { ...typography.bodySecondary, color: colors.error },
  fields: { gap: spacing.lg, marginBottom: 60 },
  footer: { alignItems: 'center', gap: spacing.xs, marginTop: spacing.xxl },
  footerText: { ...typography.bodySecondary, textAlign: 'center' },
  form: { marginTop: spacing.xxl },
  keyboardView: { flex: 1 },
  logoContainer: { alignItems: 'center', marginBottom: 50 },
  primaryAction: { marginTop: spacing.xxl },
  title: { ...typography.display, fontSize: 24, lineHeight: 30, marginBottom: 30 },
});
