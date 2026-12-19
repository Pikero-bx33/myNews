import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useLocale } from '@/components/preferences/locale-context';
import { FormField } from '@/components/ui/form-field';
import { PrimaryButton } from '@/components/ui/primary-button';
import { colors, radius, spacing, typography } from '@/theme/tokens';

type KeywordEditorProps = {
  keywords: string[];
  onChangeKeywords: (keywords: string[]) => void;
};

export function KeywordEditor({ keywords, onChangeKeywords }: KeywordEditorProps) {
  const { copy } = useLocale();
  const [keyword, setKeyword] = useState('');

  const addKeyword = () => {
    const normalizedKeyword = keyword.trim();

    if (
      !normalizedKeyword ||
      keywords.some((item) => item.toLocaleLowerCase() === normalizedKeyword.toLocaleLowerCase())
    ) {
      return;
    }

    onChangeKeywords([...keywords, normalizedKeyword]);
    setKeyword('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <View style={styles.input}>
          <FormField
            autoCapitalize="sentences"
            label={copy.preferences.addKeyword}
            onChangeText={setKeyword}
            onSubmitEditing={addKeyword}
            placeholder={copy.preferences.keywordPlaceholder}
            returnKeyType="done"
            value={keyword}
          />
        </View>
        <PrimaryButton
          disabled={!keyword.trim()}
          label={copy.preferences.add}
          onPress={addKeyword}
        />
      </View>
      {keywords.length > 0 ? (
        <View style={styles.keywords}>
          {keywords.map((item) => (
            <Pressable
              accessibilityLabel={copy.preferences.removeKeyword(item)}
              accessibilityRole="button"
              key={item}
              onPress={() =>
                onChangeKeywords(keywords.filter((keywordItem) => keywordItem !== item))
              }
              style={({ pressed }) => [styles.keyword, pressed && styles.keywordPressed]}>
              <Text style={styles.keywordLabel}>
                {item} <Text style={styles.remove}>×</Text>
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  input: { flex: 1 },
  inputRow: { alignItems: 'flex-end', flexDirection: 'row', gap: spacing.sm },
  keyword: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  keywordLabel: { ...typography.body, fontFamily: 'Inter_600SemiBold', color: colors.textPrimary },
  remove: { color: colors.brandRed },
  keywordPressed: { opacity: 0.7 },
  keywords: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
