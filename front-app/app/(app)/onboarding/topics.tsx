import { router } from 'expo-router';

import { useLocale } from '@/components/preferences/locale-context';
import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { TopicGrid } from '@/components/preferences/topic-grid';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { useOnboarding } from './_layout';

export default function TopicsScreen() {
  const { copy } = useLocale();
  const { setTopics, topics: selectedTopics } = useOnboarding();
  const goBack = () => router.dismissTo('/onboarding/languages');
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
      title={copy.onboarding.topicsTitle}
      onBack={goBack}
      footer={
        <>
          <PrimaryButton
            disabled={selectedTopics.length === 0}
            onPress={() => router.push('/onboarding/keywords')}
            label={copy.common.continue}
          />
          <TextButton label={copy.common.back} onPress={goBack} />
        </>
      }>
      <TopicGrid selected={selectedTopics} onToggle={toggleTopic} />
    </OnboardingScreen>
  );
}
