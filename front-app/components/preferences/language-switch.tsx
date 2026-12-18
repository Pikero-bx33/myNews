import { StyleSheet, View } from 'react-native';

import { SelectableChip } from '@/components/onboarding/selectable-chip';
import type { Locale } from '@/data/ui';
import { spacing } from '@/theme/tokens';

export function LanguageSwitch({ locale, onChange }: { locale: Locale; onChange: (locale: Locale) => void }) {
  return (
    <View style={styles.choices}>
      <SelectableChip label="Français" selected={locale === 'fr'} onPress={() => onChange('fr')} />
      <SelectableChip label="English" selected={locale === 'en'} onPress={() => onChange('en')} />
    </View>
  );
}

const styles = StyleSheet.create({ choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm } });
