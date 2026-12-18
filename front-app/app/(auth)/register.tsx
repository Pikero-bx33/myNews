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

const validatePassword = (password: string): ErrorKey | null => {
  if (password.length < 8) {
    return 'passwordLength';
  }

  if (!/[A-Z]/.test(password)) {
    return 'passwordUppercase';
  }

  if (!/\d/.test(password)) {
    return 'passwordNumber';
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'passwordSpecial';
  }

  return null;
};

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { locale, copy, setLocale } = useLocale();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [errorMessage, setErrorMessage] = useState<ErrorKey | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isPasswordConfirmationVisible, setIsPasswordConfirmationVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignUp = async () => {
    setErrorMessage(null);

    const passwordError = validatePassword(password);

    if (passwordError) {
      setErrorMessage(passwordError);
      return;
    }

    if (password !== passwordConfirmation) {
      setErrorMessage('passwordMismatch');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await authClient.signUp.email({ name, email, password });
      if (error) setErrorMessage(getAuthErrorKey(error.code, 'signUp'));
    } catch {
      setErrorMessage('signUp');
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
          <Text style={styles.title}>{copy.auth.registerTitle}</Text>
          <Text style={styles.subtitle}>{copy.auth.registerSubtitle}</Text>
          </View>
          <View style={styles.form}>
          <View style={styles.fields}>
            <FormField autoCapitalize="words" label={copy.auth.name} onChangeText={setName} placeholder={copy.auth.namePlaceholder} value={name} />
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
              placeholder={copy.auth.choosePassword}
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
            <Text style={styles.passwordHelper}>
              {copy.auth.passwordHelper}
            </Text>
            <FormField
              autoCapitalize="none"
              autoCorrect={false}
              label={copy.auth.confirmPassword}
              onChangeText={setPasswordConfirmation}
              placeholder={copy.auth.confirmPlaceholder}
              rightAccessory={
                <Pressable
                  accessibilityLabel={
                    isPasswordConfirmationVisible ? copy.auth.hideConfirmation : copy.auth.showConfirmation
                  }
                  accessibilityRole="button"
                  hitSlop={spacing.sm}
                  onPress={() => setIsPasswordConfirmationVisible((isVisible) => !isVisible)}>
                  <Ionicons
                    accessible={false}
                    color={colors.iconDefault}
                    name={isPasswordConfirmationVisible ? 'eye-off-outline' : 'eye-outline'}
                    size={22}
                  />
                </Pressable>
              }
              secureTextEntry={!isPasswordConfirmationVisible}
              value={passwordConfirmation}
            />
            {errorMessage ? <Text style={styles.error}>{copy.errors[errorMessage]}</Text> : null}
          </View>
          <View style={styles.primaryAction}>
            <PrimaryButton label={copy.auth.signUp} loading={isSubmitting} onPress={() => void handleSignUp()} />
          </View>
          </View>
          <View style={styles.footer}>
            <Text style={styles.footerText}>{copy.auth.hasAccount}</Text>
            <TextButton label={copy.auth.signIn} onPress={() => router.push('/login')} />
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
  fields: { gap: spacing.lg, marginBottom: 50 },
  footer: { alignItems: 'center', gap: spacing.xs, marginTop: spacing.xxl },
  footerText: { ...typography.bodySecondary, textAlign: 'center' },
  form: { marginTop: spacing.xxl },
  keyboardView: { flex: 1 },
  logoContainer: { alignItems: 'center', marginBottom: 50 },
  passwordHelper: { ...typography.caption, marginTop: -spacing.sm },
  primaryAction: { marginTop: spacing.xxl },
  subtitle: { ...typography.bodySecondary, marginBottom: 30 },
  title: { ...typography.display, fontSize: 26, lineHeight: 32 },
});
