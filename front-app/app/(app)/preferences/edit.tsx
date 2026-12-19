import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLocale } from '@/components/preferences/locale-context';
import { LanguageSwitch } from '@/components/preferences/language-switch';
import { isLocale, type Locale, type ErrorKey } from '@/data/ui';
import { getErrorKey } from '@/lib/api/errors';
import { TopicGrid } from '@/components/preferences/topic-grid';
import { ContentLanguageChoices } from '@/components/preferences/content-language-choices';
import { ScreenHeading } from '@/components/ui/screen-heading';
import { ScreenState } from '@/components/ui/screen-state';
import { InlineNotice } from '@/components/ui/inline-notice';
import { KeywordEditor } from '@/components/preferences/keyword-editor';
import { useFeedRefresh } from '@/components/preferences/feed-refresh-context';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { WebContentContainer } from '@/components/ui/web-content-container';
import {
  feedPreferencesChanged,
  getPreferences,
  savePreferences,
  type ContentLanguage,
  type UserPreferences,
} from '@/lib/api/preferences';
import { colors, spacing, typography } from '@/theme/tokens';

export default function EditPreferencesScreen() {
  const insets = useSafeAreaInsets();
  const { locale, copy, setLocale } = useLocale();
  const [interfaceLanguage, setInterfaceLanguage] = useState<Locale>(locale);
  const { markPreferencesSaved } = useFeedRefresh();
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [contentLanguages, setContentLanguages] = useState<ContentLanguage[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<ErrorKey | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadPreferences = async () => {
      setErrorMessage(null);
      setIsLoading(true);

      try {
        const nextPreferences = await getPreferences();

        if (!isMounted) {
          return;
        }

        if (!nextPreferences) {
          setErrorMessage('preferencesMissing');
          return;
        }

        setPreferences(nextPreferences);
        if (isLocale(nextPreferences.interfaceLanguage))
          setInterfaceLanguage(nextPreferences.interfaceLanguage);
        setContentLanguages(nextPreferences.contentLanguages);
        setTopics(nextPreferences.topics);
        setKeywords(nextPreferences.keywords);
      } catch (error) {
        if (isMounted) {
          setErrorMessage(getErrorKey(error, 'preferencesLoad'));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadPreferences();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  const toggleLanguage = (language: ContentLanguage) => {
    setContentLanguages((currentLanguages) =>
      currentLanguages.includes(language)
        ? currentLanguages.filter((item) => item !== language)
        : [...currentLanguages, language],
    );
  };

  const toggleTopic = (topic: string) => {
    setTopics((currentTopics) =>
      currentTopics.includes(topic)
        ? currentTopics.filter((item) => item !== topic)
        : [...currentTopics, topic],
    );
  };

  const saveEditedPreferences = async () => {
    if (!preferences) {
      return;
    }

    setErrorMessage(null);
    setIsSaving(true);

    try {
      const saved = await savePreferences({
        blockedSources: preferences.blockedSources,
        contentLanguages,
        interfaceLanguage,
        keywords,
        preferredSources: preferences.preferredSources,
        topics,
      });
      setLocale(interfaceLanguage);
      if (feedPreferencesChanged(preferences, saved)) markPreferencesSaved();
      router.dismissTo('/profile');
    } catch (error) {
      setErrorMessage(getErrorKey(error, 'preferencesSave'));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading)
    return (
      <ScreenState
        title={copy.preferences.title}
        message={copy.preferences.loading}
        loading
        branded={false}
      />
    );
  if (errorMessage && !preferences)
    return (
      <ScreenState
        title={copy.preferences.title}
        heading={copy.common.unavailable}
        message={copy.errors[errorMessage]}
        branded={false}
        action={{ label: copy.common.retry, onPress: () => setRetryCount((count) => count + 1) }}
      />
    );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboardView}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <WebContentContainer maxWidth={680} style={styles.content}>
          <ScreenHeading title={copy.preferences.title} />
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{copy.common.interfaceLanguage}</Text>
            <LanguageSwitch expanded locale={interfaceLanguage} onChange={setInterfaceLanguage} />
            <Text style={styles.description}>{copy.preferences.interfaceHint}</Text>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{copy.preferences.languages}</Text>
            <ContentLanguageChoices compact selected={contentLanguages} onToggle={toggleLanguage} />
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{copy.preferences.topics}</Text>
            <Text style={styles.description}>{copy.preferences.topicsHint}</Text>
            <TopicGrid compact selected={topics} onToggle={toggleTopic} />
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{copy.preferences.keywords}</Text>
            <Text style={styles.description}>{copy.preferences.keywordHint}</Text>
            <KeywordEditor keywords={keywords} onChangeKeywords={setKeywords} />
          </View>
          {errorMessage ? <InlineNotice error message={copy.errors[errorMessage]} /> : null}
        </WebContentContainer>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.sm }]}>
        <WebContentContainer maxWidth={680} style={styles.footerContent}>
          <PrimaryButton
            disabled={contentLanguages.length === 0 || topics.length === 0}
            label={copy.common.savePreferences}
            loading={isSaving}
            onPress={() => void saveEditedPreferences()}
          />
          <TextButton
            disabled={isSaving}
            label={copy.common.cancel}
            onPress={() => router.dismissTo('/profile')}
          />
        </WebContentContainer>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, padding: spacing.lg },
  content: { gap: spacing.xl },
  section: {
    gap: spacing.sm,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitle: { ...typography.sectionTitle },
  description: { ...typography.bodySecondary },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    backgroundColor: colors.background,
  },
  footerContent: { gap: spacing.xs },
});
