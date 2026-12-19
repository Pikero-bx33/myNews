import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLocale } from '@/components/preferences/locale-context';
import { getErrorKey } from '@/lib/api/errors';
import type { ErrorKey } from '@/data/ui';
import { ArticleCard } from '@/components/feed/article-card';
import { ScreenHeading } from '@/components/ui/screen-heading';
import { ScreenState } from '@/components/ui/screen-state';
import { InlineNotice } from '@/components/ui/inline-notice';
import { EmptyState } from '@/components/ui/empty-state';
import { getWebContentContainerStyle } from '@/components/ui/web-content-container';
import { updateArticleState, type ArticleUserState } from '@/lib/api/articles';
import { getFavorites } from '@/lib/api/favorites';
import type { FeedArticle } from '@/lib/api/feed';
import {
  hydrateArticleStates,
  setArticleState,
  toArticleStatesById,
} from '@/store/article-states-slice';
import type { AppDispatch, RootState } from '@/store/store';
import { colors, spacing } from '@/theme/tokens';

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
      setErrorMessage(getErrorKey(error, 'savedLoad'));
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
        setActionError(getErrorKey(error, 'articleUpdate'));
      }
    },
    [dispatch],
  );

  if (isLoading)
    return <ScreenState title={copy.saved.title} message={copy.saved.loading} loading />;
  if (errorMessage)
    return (
      <ScreenState
        title={copy.saved.title}
        heading={copy.common.unavailable}
        message={copy.errors[errorMessage]}
        action={{ label: copy.common.retry, onPress: () => void loadFavorites() }}
      />
    );

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={[
        styles.listContent,
        getWebContentContainerStyle(680),
        { paddingBottom: spacing.xxl, paddingTop: insets.top + spacing.lg },
      ]}
      data={articles}
      keyExtractor={(article) => article.id}
      ListEmptyComponent={
        <EmptyState
          iconName="bookmark-outline"
          message={copy.saved.emptyMessage}
          title={copy.saved.emptyTitle}
          action={{ label: copy.common.home, onPress: () => router.navigate('/home') }}
        />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <ScreenHeading branded title={copy.saved.title} subtitle={copy.saved.subtitle} />
          {actionError ? <InlineNotice error message={copy.errors[actionError]} /> : null}
        </View>
      }
      renderItem={({ item }) => {
        const userState: ArticleUserState = articleStatesById[item.id] ?? item.userState;
        return (
          <ArticleCard
            article={{ ...item, userState }}
            variant="compact"
            onToggleFavorite={(article) =>
              updateSavedArticle(article, { isFavorite: !article.userState.isFavorite })
            }
            onToggleRead={(article) =>
              updateSavedArticle(article, { isRead: !article.userState.isRead })
            }
          />
        );
      }}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
  listContent: { flexGrow: 1, gap: spacing.lg, paddingHorizontal: spacing.lg },
  header: { gap: spacing.lg },
});
