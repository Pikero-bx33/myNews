import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLocale } from '@/components/preferences/locale-context';
import { LanguageSwitch } from '@/components/preferences/language-switch';
import { isLocale, type Locale, type ErrorKey } from '@/data/ui';
import { getErrorKey } from '@/lib/api/errors';
import { SelectableChip } from '@/components/onboarding/selectable-chip';
import { KeywordEditor } from '@/components/preferences/keyword-editor';
import { useFeedRefresh } from '@/components/preferences/feed-refresh-context';
import { contentLanguageOptions, topicOptions } from '@/components/preferences/options';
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
        if (isLocale(nextPreferences.interfaceLanguage)) setInterfaceLanguage(nextPreferences.interfaceLanguage);
        setContentLanguages(nextPreferences.contentLanguages);
        setTopics(nextPreferences.topics);
        setKeywords(nextPreferences.keywords);
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            getErrorKey(error, 'preferencesLoad'),
          );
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
      router.back();
    } catch (error) {
      setErrorMessage(
        getErrorKey(error, 'preferencesSave'),
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.statusText}>{copy.preferences.loading}</Text>
      </View>
    );
  }

  if (errorMessage && !preferences) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.error}>{copy.errors[errorMessage]}</Text>
        <PrimaryButton label={copy.common.retry} onPress={() => setRetryCount((count) => count + 1)} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.keyboardView}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + spacing.xxl }]}
        keyboardShouldPersistTaps="handled">
        <WebContentContainer maxWidth={480} style={styles.content}>
          <View style={styles.heading}>
            <Text style={styles.title}>{copy.preferences.title}</Text>
            <Text style={styles.description}>{copy.preferences.description}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{copy.common.interfaceLanguage}</Text>
            <Text style={styles.description}>{copy.preferences.interfaceHint}</Text>
            <LanguageSwitch locale={interfaceLanguage} onChange={setInterfaceLanguage} />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{copy.preferences.languages}</Text>
            <View style={styles.choices}>
              {contentLanguageOptions.map((language) => (
                <SelectableChip
                  key={language.value}
                  label={copy.contentLanguages[language.value]}
                  onPress={() => toggleLanguage(language.value)}
                  selected={contentLanguages.includes(language.value)}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{copy.preferences.topics}</Text>
            <View style={styles.choices}>
              {topicOptions.map((topic) => (
                <SelectableChip
                  key={topic.slug}
                  label={copy.topics[topic.slug]}
                  onPress={() => toggleTopic(topic.slug)}
                  selected={topics.includes(topic.slug)}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{copy.preferences.keywords}</Text>
            <Text style={styles.description}>{copy.preferences.optionalKeywords}</Text>
            <KeywordEditor keywords={keywords} onChangeKeywords={setKeywords} />
          </View>

          {errorMessage ? <Text style={styles.error}>{copy.errors[errorMessage]}</Text> : null}
          <PrimaryButton
            disabled={contentLanguages.length === 0 || topics.length === 0}
            label={copy.common.savePreferences}
            loading={isSaving}
            onPress={() => void saveEditedPreferences()}
          />
          <TextButton disabled={isSaving} label={copy.common.cancel} onPress={() => router.back()} />
        </WebContentContainer>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  centeredContainer: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    gap: spacing.lg,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  container: { backgroundColor: colors.background, gap: spacing.xxl, padding: spacing.xl },
  content: { gap: spacing.xxl },
  description: { ...typography.bodySecondary },
  error: { ...typography.bodySecondary, color: colors.error, textAlign: 'center' },
  heading: { gap: spacing.sm },
  keyboardView: { flex: 1 },
  section: { gap: spacing.md },
  sectionTitle: { ...typography.sectionTitle },
  statusText: { ...typography.bodySecondary },
  title: { ...typography.screenTitle },
});
