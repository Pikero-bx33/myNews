import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useLocale } from './locale-context';
import { topicOptions } from './options';
import { colors, radius, spacing, typography } from '@/theme/tokens';

const photos = {
  sport: require('@/assets/topics/sport.jpg'),
  technology: require('@/assets/topics/technology.jpg'),
  science: require('@/assets/topics/science.jpg'),
  politics: require('@/assets/topics/politics.jpg'),
  business: require('@/assets/topics/business.jpg'),
  cinema: require('@/assets/topics/cinema.jpg'),
  culture: require('@/assets/topics/culture.jpg'),
  food: require('@/assets/topics/food.jpg'),
  health: require('@/assets/topics/health.jpg'),
};

export function TopicGrid({
  selected,
  onToggle,
  compact = false,
}: {
  selected: string[];
  onToggle: (topic: string) => void;
  compact?: boolean;
}) {
  const { copy } = useLocale();
  const rows = [topicOptions.slice(0, 3), topicOptions.slice(3, 6), topicOptions.slice(6, 9)];
  return (
    <View style={styles.grid}>
      {rows.map((row) => (
        <View key={row[0].slug} style={styles.row}>
          {row.map(({ slug }) => {
            const active = selected.includes(slug);
            return (
              <Pressable
                key={slug}
                accessibilityRole="checkbox"
                accessibilityLabel={copy.topics[slug]}
                accessibilityState={{ checked: active }}
                onPress={() => onToggle(slug)}
                style={({ pressed }) => [
                  styles.card,
                  active && styles.activeCard,
                  pressed && styles.pressed,
                ]}>
                <View style={styles.photoWrap}>
                  <Image
                    accessible={false}
                    contentFit="cover"
                    source={photos[slug]}
                    style={[styles.image, compact && styles.compactImage]}
                  />
                  <View style={[styles.checkbox, active && styles.checked]}>
                    {active ? (
                      <Ionicons
                        accessible={false}
                        name="checkmark"
                        size={17}
                        color={colors.surface}
                      />
                    ) : null}
                  </View>
                </View>
                <Text style={styles.label}>{copy.topics[slug]}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  card: {
    flex: 1,
    minWidth: 0,
    borderColor: colors.border,
    borderWidth: 1.5,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  activeCard: { borderColor: colors.brandRed },
  pressed: { opacity: 0.8 },
  photoWrap: { position: 'relative' },
  image: { width: '100%', aspectRatio: 1.15 },
  compactImage: { aspectRatio: 1.8 },
  checkbox: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    height: 24,
    width: 24,
    borderRadius: 6,
    backgroundColor: colors.surface,
    borderColor: colors.textMuted,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: colors.brandRed, borderColor: colors.surface },
  label: {
    ...typography.caption,
    color: colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
    paddingHorizontal: 2,
    paddingVertical: spacing.sm,
    minHeight: 34,
  },
});
