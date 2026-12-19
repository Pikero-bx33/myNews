import type { ReactNode } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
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
import { LanguageSwitch } from '@/components/preferences/language-switch';
import { useLocale } from '@/components/preferences/locale-context';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export function AuthFrame({ mode, children }: { mode: 'login' | 'register'; children: ReactNode }) {
  const { copy, locale, setLocale } = useLocale();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}>
      <ScrollView
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xl },
        ]}>
        <View style={styles.content}>
          <View style={styles.toolbar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={copy.auth.welcomeBack}
              onPress={() => router.dismissTo('/welcome')}
              style={styles.back}>
              <Ionicons name="chevron-back" color={colors.textPrimary} size={26} />
            </Pressable>
            <LanguageSwitch locale={locale} onChange={setLocale} />
          </View>
          <View style={styles.main}>
            <View style={styles.brand}>
              <BrandLogo width={230} />
            </View>
            <View style={styles.panel}>
              <View style={styles.tabs}>
                {(['login', 'register'] as const).map((tab) => (
                  <Pressable
                    key={tab}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: mode === tab }}
                    onPress={() => {
                      if (mode !== tab) router.replace(tab === 'login' ? '/login' : '/register');
                    }}
                    style={[styles.tab, mode === tab && styles.activeTab]}>
                    <Text style={[styles.tabText, mode === tab && styles.activeText]}>
                      {tab === 'login' ? copy.auth.loginTab : copy.auth.registerTab}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.form}>{children}</View>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.lg },
  content: { alignSelf: 'center', width: '100%', maxWidth: 480, flexGrow: 1 },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { height: 44, width: 44, alignItems: 'center', justifyContent: 'center' },
  main: { gap: spacing.xl, flexGrow: 1 },
  brand: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.md },
  panel: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  tab: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: { borderBottomColor: colors.brandRed },
  tabText: { ...typography.button, color: colors.textMuted },
  activeText: { color: colors.textPrimary },
  form: { padding: spacing.lg, gap: spacing.lg },
});
