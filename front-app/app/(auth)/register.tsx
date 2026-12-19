import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { AuthFrame } from '@/components/auth/auth-frame';
import { useLocale } from '@/components/preferences/locale-context';
import { FormField } from '@/components/ui/form-field';
import { InlineNotice } from '@/components/ui/inline-notice';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { authClient } from '@/lib/auth-client';
import { getAuthErrorKey } from '@/lib/api/errors';
import type { ErrorKey } from '@/data/ui';
import { colors, spacing, typography } from '@/theme/tokens';

const validatePassword = (password: string): ErrorKey | null => {
  if (password.length < 8) return 'passwordLength';
  if (!/[A-Z]/.test(password)) return 'passwordUppercase';
  if (!/\d/.test(password)) return 'passwordNumber';
  if (!/[^A-Za-z0-9]/.test(password)) return 'passwordSpecial';
  return null;
};

export default function RegisterScreen() {
  const { copy } = useLocale();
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

  const passwordEye = (visible: boolean, toggle: () => void, label: string) => (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      hitSlop={spacing.sm}
      onPress={toggle}>
      <Ionicons
        accessible={false}
        color={colors.textPrimary}
        name={visible ? 'eye-off-outline' : 'eye-outline'}
        size={22}
      />
    </Pressable>
  );

  return (
    <AuthFrame mode="register">
      <Text accessibilityRole="header" style={styles.title}>
        {copy.auth.registerTitle}
      </Text>
      <FormField
        iconName="person-outline"
        autoCapitalize="words"
        label={copy.auth.name}
        onChangeText={setName}
        placeholder={copy.auth.namePlaceholder}
        value={name}
      />
      <FormField
        iconName="mail-outline"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        label={copy.auth.email}
        onChangeText={setEmail}
        placeholder={copy.auth.emailPlaceholder}
        value={email}
      />
      <View style={styles.passwordGroup}>
        <FormField
          iconName="lock-closed-outline"
          autoCapitalize="none"
          autoCorrect={false}
          label={copy.auth.password}
          onChangeText={setPassword}
          placeholder={copy.auth.choosePassword}
          secureTextEntry={!isPasswordVisible}
          value={password}
          rightAccessory={passwordEye(
            isPasswordVisible,
            () => setIsPasswordVisible((visible) => !visible),
            isPasswordVisible ? copy.auth.hidePassword : copy.auth.showPassword,
          )}
        />
        <Text style={styles.passwordHelper}>{copy.auth.passwordHelper}</Text>
      </View>
      <FormField
        iconName="lock-closed-outline"
        autoCapitalize="none"
        autoCorrect={false}
        label={copy.auth.confirmPassword}
        onChangeText={setPasswordConfirmation}
        placeholder={copy.auth.confirmPlaceholder}
        secureTextEntry={!isPasswordConfirmationVisible}
        value={passwordConfirmation}
        rightAccessory={passwordEye(
          isPasswordConfirmationVisible,
          () => setIsPasswordConfirmationVisible((visible) => !visible),
          isPasswordConfirmationVisible ? copy.auth.hideConfirmation : copy.auth.showConfirmation,
        )}
      />
      {errorMessage ? <InlineNotice error message={copy.errors[errorMessage]} /> : null}
      <View style={styles.actions}>
        <PrimaryButton
          label={copy.auth.signUp}
          loading={isSubmitting}
          onPress={() => void handleSignUp()}
        />
        <TextButton
          disabled={isSubmitting}
          label={copy.auth.signIn}
          onPress={() => router.replace('/login')}
        />
      </View>
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.screenTitle },
  passwordGroup: { gap: spacing.xs },
  passwordHelper: { ...typography.caption },
  actions: { gap: spacing.xs, marginTop: spacing.sm },
});
