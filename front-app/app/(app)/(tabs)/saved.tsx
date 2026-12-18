import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLocale } from '@/components/preferences/locale-context';
import { getErrorKey } from '@/lib/api/errors';
import type { ErrorKey } from '@/data/ui';
import { ArticleCard } from '@/components/feed/article-card';
import { BrandLogo } from '@/components/branding/brand-logo';
import { EmptyState } from '@/components/ui/empty-state';
import { getWebContentContainerStyle } from '@/components/ui/web-content-container';
import { updateArticleState, type ArticleUserState } from '@/lib/api/articles';
import { getFavorites } from '@/lib/api/favorites';
import type { FeedArticle } from '@/lib/api/feed';
import { hydrateArticleStates, setArticleState, toArticleStatesById } from '@/store/article-states-slice';
import type { AppDispatch, RootState } from '@/store/store';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const { copy } = useLocale();
  const dispatch = useDispatch<AppDispatch>();
  const articleStatesById = useSelector((state: RootState) => state.articleStates.byId);
  const [articles, setArticles] = useState<FeedArticle[]>([]);
  const [actionError, setActionError] = useState<ErrorKey | null>(null);
  const [errorMessage, setErrorMessage] = useState<ErrorKey | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadFavorites = useCallback(async () => {
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const nextArticles = await getFavorites();
      setArticles(nextArticles);
      dispatch(hydrateArticleStates(toArticleStatesById(nextArticles)));
    } catch (error) {
      setErrorMessage(
        getErrorKey(error, 'savedLoad'),
      );
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      void loadFavorites();
    }, [loadFavorites]),
  );

  const updateSavedArticle = useCallback(
    async (article: FeedArticle, update: { isFavorite?: boolean; isRead?: boolean }) => {
      setActionError(null);

      try {
        const userState = await updateArticleState(article.id, update);
        dispatch(setArticleState({ articleId: article.id, userState }));

        if (!userState.isFavorite) {
          setArticles((currentArticles) =>
            currentArticles.filter((currentArticle) => currentArticle.id !== article.id),
          );
        }
      } catch (error) {
        setActionError(
          getErrorKey(error, 'articleUpdate'),
        );
      }
    },
    [dispatch],
  );

  if (isLoading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.loadingText}>{copy.saved.loading}</Text>
      </View>
    );
  }

  if (errorMessage) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.error}>{copy.errors[errorMessage]}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => void loadFavorites()}
          style={({ pressed }) => [styles.retryButton, pressed && styles.retryButtonPressed]}>
          <Text style={styles.retryButtonText}>{copy.common.retry}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      contentContainerStyle={[
        styles.listContent,
        getWebContentContainerStyle(620),
        { paddingBottom: insets.bottom + 24, paddingTop: insets.top + 24 },
      ]}
      data={articles}
      keyExtractor={(article) => article.id}
      ListEmptyComponent={
        <EmptyState
          iconName="bookmark-outline"
          message={copy.saved.emptyMessage}
          title={copy.saved.emptyTitle}
        />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <Pressable
            accessibilityLabel={copy.common.home}
            accessibilityRole="button"
            onPress={() => router.replace('/home')}
            style={({ pressed }) => [styles.logoButton, pressed && styles.logoButtonPressed]}>
            <BrandLogo width={144} />
          </Pressable>
          <Text style={styles.title}>{copy.saved.title}</Text>
          <Text style={styles.subtitle}>{copy.saved.subtitle}</Text>
          {actionError ? <Text style={styles.error}>{copy.errors[actionError]}</Text> : null}
        </View>
      }
      renderItem={({ item }) => {
        const userState: ArticleUserState = articleStatesById[item.id] ?? item.userState;
        const article = { ...item, userState };

        return (
          <ArticleCard
            article={article}
            onToggleFavorite={(currentArticle) =>
              updateSavedArticle(currentArticle, {
                isFavorite: !currentArticle.userState.isFavorite,
              })
            }
            onToggleRead={(currentArticle) =>
              updateSavedArticle(currentArticle, { isRead: !currentArticle.userState.isRead })
            }
          />
        );
      }}
      showsVerticalScrollIndicator={false}
      style={styles.list}
    />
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
  error: { ...typography.bodySecondary, color: colors.error, textAlign: 'center' },
  header: { gap: spacing.sm, marginBottom: spacing.xl },
  list: { flex: 1 },
  listContent: {
    backgroundColor: colors.background,
    flexGrow: 1,
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  loadingText: { ...typography.bodySecondary, textAlign: 'center' },
  logoButton: { alignSelf: 'center', marginBottom: spacing.xl },
  logoButtonPressed: { opacity: 0.7 },
  retryButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.lg,
  },
  retryButtonPressed: { backgroundColor: colors.primaryLight },
  retryButtonText: { ...typography.button, color: colors.surface },
  subtitle: { ...typography.bodySecondary },
  title: { ...typography.screenTitle },
});
