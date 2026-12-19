import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { AuthFrame } from '@/components/auth/auth-frame';
import { useLocale } from '@/components/preferences/locale-context';
import { FormField } from '@/components/ui/form-field';
import { InlineNotice } from '@/components/ui/inline-notice';
import { PrimaryButton } from '@/components/ui/primary-button';
import { authClient } from '@/lib/auth-client';
import { getAuthErrorKey } from '@/lib/api/errors';
import type { ErrorKey } from '@/data/ui';
import { colors, spacing, typography } from '@/theme/tokens';

export default function LoginScreen() {
  const { copy } = useLocale();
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
    <AuthFrame mode="login">
      <Text accessibilityRole="header" style={styles.title}>
        {copy.auth.welcomeAgain}
      </Text>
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
      <FormField
        iconName="lock-closed-outline"
        autoCapitalize="none"
        autoCorrect={false}
        label={copy.auth.password}
        onChangeText={setPassword}
        placeholder={copy.auth.passwordPlaceholder}
        secureTextEntry={!isPasswordVisible}
        value={password}
        rightAccessory={
          <Pressable
            accessibilityLabel={isPasswordVisible ? copy.auth.hidePassword : copy.auth.showPassword}
            accessibilityRole="button"
            hitSlop={spacing.sm}
            onPress={() => setIsPasswordVisible((visible) => !visible)}>
            <Ionicons
              accessible={false}
              color={colors.textPrimary}
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={22}
            />
          </Pressable>
        }
      />
      {errorMessage ? <InlineNotice error message={copy.errors[errorMessage]} /> : null}
      <View style={styles.actions}>
        <PrimaryButton
          label={copy.auth.signIn}
          loading={isSubmitting}
          onPress={() => void handleSignIn()}
        />
        <PrimaryButton
          variant="outline"
          label={copy.auth.signUp}
          onPress={() => router.replace('/register')}
        />
      </View>
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.screenTitle },
  actions: { gap: spacing.md, marginTop: spacing.sm },
});
