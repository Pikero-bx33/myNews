import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { useLocale } from '@/components/preferences/locale-context';
import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { SelectableChip } from '@/components/onboarding/selectable-chip';
import { topicOptions } from '@/components/preferences/options';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { spacing } from '@/theme/tokens';

import { useOnboarding } from './_layout';

export default function TopicsScreen() {
  const { copy } = useLocale();
  const { setTopics, topics: selectedTopics } = useOnboarding();

  const toggleTopic = (topic: string) => {
    setTopics(
      selectedTopics.includes(topic)
        ? selectedTopics.filter((item) => item !== topic)
        : [...selectedTopics, topic],
    );
  };

  return (
    <OnboardingScreen
      description={copy.onboarding.topicsDescription}
      step={2}
      title={copy.onboarding.topicsTitle}>
      <View style={styles.choices}>
        {topicOptions.map((topic) => (
          <SelectableChip
            key={topic.slug}
            label={copy.topics[topic.slug]}
            onPress={() => toggleTopic(topic.slug)}
            selected={selectedTopics.includes(topic.slug)}
          />
        ))}
      </View>
      <View style={styles.actions}>
        <TextButton label={copy.common.back} onPress={() => router.replace('/onboarding/languages')} />
        <PrimaryButton
          disabled={selectedTopics.length === 0}
          onPress={() => router.push('/onboarding/keywords')}
          label={copy.common.continue}
        />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  actions: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
});
