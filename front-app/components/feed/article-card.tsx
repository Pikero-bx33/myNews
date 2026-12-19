import { Image } from 'expo-image';
import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  type GestureResponderEvent,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useLocale } from '@/components/preferences/locale-context';
import { uiText, type Locale, type Topic } from '@/data/ui';
import type { FeedArticle } from '@/lib/api/feed';
import { colors, radius, spacing, typography } from '@/theme/tokens';

type ArticleCardProps = {
  article: FeedArticle;
  variant?: 'lead' | 'compact';
  onToggleFavorite: (article: FeedArticle) => Promise<void>;
  onToggleRead: (article: FeedArticle) => Promise<void>;
};

const actionSize = 44;
const actionIconSize = Math.round(actionSize * 0.7);

const formatPublishedAt = (publishedAt: string, locale: Locale) => {
  const date = new Date(publishedAt);
  if (Number.isNaN(date.getTime())) return uiText[locale].article.unknownDate;
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export function ArticleCard({
  article,
  variant = 'compact',
  onToggleFavorite,
  onToggleRead,
}: ArticleCardProps) {
  const { locale, copy } = useLocale();
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<'favorite' | 'read' | null>(null);
  const imageSource =
    article.imageUrl && failedImageUrl !== article.imageUrl ? { uri: article.imageUrl } : null;
  const lead = variant === 'lead';
  const publishedAtLabel = formatPublishedAt(article.publishedAt, locale);
  const topicLabel = article.topics
    .map((topic) => copy.topics[topic as Topic] ?? topic)
    .join(' · ');

  const openArticle = () => {
    void Linking.openURL(article.articleUrl).catch(() => undefined);
  };
  const toggleAction = async (
    event: GestureResponderEvent,
    action: 'favorite' | 'read',
    handler: (article: FeedArticle) => Promise<void>,
  ) => {
    event.stopPropagation();
    if (pendingAction) return;
    setPendingAction(action);
    try {
      await handler(article);
    } finally {
      setPendingAction(null);
    }
  };

  const photo = (
    <View style={[styles.photo, lead ? styles.leadPhoto : styles.compactPhoto]}>
      {imageSource ? (
        <Image
          accessible={false}
          contentFit="cover"
          onError={() => setFailedImageUrl(article.imageUrl)}
          source={imageSource}
          style={styles.image}
          transition={150}
        />
      ) : (
        <View accessibilityLabel={copy.article.unknownImage} style={styles.imageFallback}>
          <Ionicons accessible={false} color={colors.brandRed} name="newspaper-outline" size={28} />
        </View>
      )}
    </View>
  );
  const meta = (
    <View style={[styles.meta, !lead && styles.compactMeta]}>
      {topicLabel ? (
        <Text
          numberOfLines={lead ? undefined : 1}
          style={[styles.topics, !lead && styles.compactTopics]}>
          {topicLabel}
        </Text>
      ) : null}
      <Text
        numberOfLines={lead ? undefined : 1}
        style={[styles.source, !lead && styles.compactSource]}>
        {topicLabel ? '· ' : ''}
        {article.sourceName}
      </Text>
      <Text style={styles.date}>· {publishedAtLabel}</Text>
    </View>
  );
  const title = (
    <Text
      numberOfLines={lead ? undefined : 3}
      ellipsizeMode="tail"
      style={[
        lead ? styles.leadTitle : styles.title,
        !lead && article.title.length > 65 && styles.longTitle,
        article.userState.isRead && styles.readTitle,
      ]}>
      {article.title}
    </Text>
  );
  const actions = (
    <View style={[styles.actions, !lead && styles.compactActions]}>
      <Pressable
        accessibilityLabel={
          article.userState.isFavorite ? copy.article.removeFavorite : copy.article.addFavorite
        }
        accessibilityRole="button"
        accessibilityState={{
          disabled: pendingAction !== null,
          selected: article.userState.isFavorite,
        }}
        disabled={pendingAction !== null}
        onPress={(event) => void toggleAction(event, 'favorite', onToggleFavorite)}
        style={({ pressed }) => [
          styles.actionButton,
          pressed && styles.pressed,
          pendingAction !== null && styles.pending,
        ]}>
        <View style={[styles.actionIcon, article.userState.isFavorite && styles.favoriteActive]}>
          <Ionicons
            accessible={false}
            color={article.userState.isFavorite ? colors.surface : colors.textPrimary}
            name={article.userState.isFavorite ? 'bookmark' : 'bookmark-outline'}
            size={13}
          />
        </View>
      </Pressable>
      <Pressable
        accessibilityLabel={
          article.userState.isRead ? copy.article.markUnread : copy.article.markRead
        }
        accessibilityRole="button"
        accessibilityState={{
          disabled: pendingAction !== null,
          selected: article.userState.isRead,
        }}
        disabled={pendingAction !== null}
        onPress={(event) => void toggleAction(event, 'read', onToggleRead)}
        style={({ pressed }) => [
          styles.actionButton,
          pressed && styles.pressed,
          pendingAction !== null && styles.pending,
        ]}>
        <View style={[styles.actionIcon, article.userState.isRead && styles.readActive]}>
          <Ionicons
            accessible={false}
            color={article.userState.isRead ? colors.surface : colors.textSecondary}
            name="checkmark"
            size={16}
          />
        </View>
      </Pressable>
    </View>
  );

  return (
    <View style={[styles.card, !lead && styles.compactCard]}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${article.title}. ${article.sourceName}. ${publishedAtLabel}`}
        accessibilityHint={copy.article.openHint}
        onPress={openArticle}
        style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
        {lead ? (
          <>
            {photo}
            <View style={styles.leadContent}>
              {meta}
              {title}
              {article.description ? (
                <Text numberOfLines={3} style={styles.description}>
                  {article.description}
                </Text>
              ) : null}
            </View>
          </>
        ) : (
          <>
            {meta}
            <View style={styles.compactRow}>
              <View style={styles.compactText}>{title}</View>
              {photo}
            </View>
          </>
        )}
      </Pressable>
      {actions}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'relative',
    gap: spacing.sm,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  compactCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    paddingBottom: spacing.md,
  },
  link: { gap: spacing.sm },
  pressed: { opacity: 0.75 },
  leadContent: { gap: spacing.xs },
  compactRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  compactText: { flex: 1, minWidth: 0, paddingBottom: actionSize + spacing.sm },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.xs,
    rowGap: 2,
  },
  compactMeta: { flexWrap: 'nowrap' },
  compactTopics: { maxWidth: '40%', flexShrink: 1 },
  compactSource: { flexShrink: 1, minWidth: 0 },
  topics: {
    ...typography.caption,
    color: colors.brandRed,
    fontFamily: 'Inter_700Bold',
    textTransform: 'uppercase',
  },
  source: { ...typography.caption, color: colors.textSecondary, flexShrink: 1 },
  date: { ...typography.caption },
  photo: { overflow: 'hidden', borderRadius: radius.md, backgroundColor: colors.primarySoft },
  leadPhoto: { width: '100%', aspectRatio: 2.5 },
  compactPhoto: { width: '39%', aspectRatio: 1.3, maxWidth: 200 },
  image: { width: '100%', height: '100%' },
  imageFallback: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  leadTitle: { ...typography.screenTitle },
  title: { ...typography.cardTitle, lineHeight: 22 },
  longTitle: { fontSize: 16, lineHeight: 20 },
  readTitle: { color: colors.textSecondary },
  description: { ...typography.bodySecondary },
  actions: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  compactActions: { position: 'absolute', left: spacing.md, bottom: spacing.md },
  actionButton: {
    width: actionSize,
    height: actionSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    width: actionIconSize,
    height: actionIconSize,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteActive: { backgroundColor: colors.favoriteActive, borderColor: colors.favoriteActive },
  readActive: { backgroundColor: colors.readActive, borderColor: colors.readActive },
  pending: { opacity: 0.55 },
});
