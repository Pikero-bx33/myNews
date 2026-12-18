import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandLogo } from '@/components/branding/brand-logo';
import { ArticleCard } from '@/components/feed/article-card';
import { useFeedRefresh } from '@/components/preferences/feed-refresh-context';
import { EmptyState } from '@/components/ui/empty-state';
import { TextButton } from '@/components/ui/text-button';
import { getWebContentContainerStyle } from '@/components/ui/web-content-container';
import { updateArticleState, type ArticleUserState } from '@/lib/api/articles';
import { FeedRequestError, getFeed, getFeedUnavailableMessage, type FeedArticle, type FeedFreshness, type FeedUnavailableReason } from '@/lib/api/feed';
import { formatFeedUpdatedAt } from '@/lib/feed-freshness';
import { hydrateArticleStates, setArticleState, toArticleStatesById } from '@/store/article-states-slice';
import type { AppDispatch, RootState } from '@/store/store';
import { colors, radius, spacing, typography } from '@/theme/tokens';

const appendUniqueArticles = (currentArticles: FeedArticle[], nextArticles: FeedArticle[]) => {
  const articlesById = new Map<string, FeedArticle>();

  for (const article of [...currentArticles, ...nextArticles]) {
    if (!articlesById.has(article.id)) {
      articlesById.set(article.id, article);
    }
  }

  return [...articlesById.values()];
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const { getPreferencesVersion } = useFeedRefresh();
  const loadedPreferencesVersion = useRef<number | null>(null);
  const feedRequestVersion = useRef(0);
  const articleStatesById = useSelector((state: RootState) => state.articleStates.byId);
  const [articles, setArticles] = useState<FeedArticle[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorReason, setErrorReason] = useState<FeedUnavailableReason>();
  const [hasMore, setHasMore] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [freshness, setFreshness] = useState<FeedFreshness | undefined>();
  const [staleReason, setStaleReason] = useState<FeedUnavailableReason>();
  const [page, setPage] = useState(1);

  const handleFeedError = useCallback((error: unknown) => {
    if (error instanceof FeedRequestError && error.status === 409) {
      router.replace('/onboarding/languages');
      return;
    }

    setErrorMessage(
      error instanceof Error ? error.message : 'Impossible de charger vos actualités. Réessayez.',
    );
    setErrorReason(error instanceof FeedRequestError ? error.reason : undefined);
  }, []);

  const loadFirstPage = useCallback(
    async (isRefresh = false) => {
      const requestVersion = ++feedRequestVersion.current;
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setArticles([]);
        setHasMore(false);
        setPage(1);
        setFreshness(undefined);
        setStaleReason(undefined);
        setIsRefreshing(false);
        setIsInitialLoading(true);
      }
      setIsLoadingMore(false);
      setErrorMessage(null);
      setErrorReason(undefined);
      setRefreshError(null);
      setLoadMoreError(null);

      try {
        const feed = await getFeed(1);
        if (requestVersion !== feedRequestVersion.current) return;
        setArticles(feed.articles);
        setPage(feed.pagination.page);
        setHasMore(feed.pagination.hasMore);
        setFreshness(feed.freshness);
        setStaleReason(feed.freshness?.isStale ? feed.freshness.unavailableReason ?? 'provider_unavailable' : undefined);
        dispatch(hydrateArticleStates(toArticleStatesById(feed.articles)));
      } catch (error) {
        if (requestVersion === feedRequestVersion.current) {
          if (isRefresh && !(error instanceof FeedRequestError && error.status === 409)) {
            setRefreshError(error instanceof Error ? error.message : 'Impossible d’actualiser vos actualités.');
          } else {
            handleFeedError(error);
          }
        }
      } finally {
        if (requestVersion !== feedRequestVersion.current) return;
        if (isRefresh) {
          setIsRefreshing(false);
        } else {
          setIsInitialLoading(false);
        }
      }
    },
    [dispatch, handleFeedError],
  );

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore || isRefreshing) {
      return;
    }

    const nextPage = page + 1;
    const requestVersion = feedRequestVersion.current;

    setIsLoadingMore(true);
    setLoadMoreError(null);

    try {
      const feed = await getFeed(nextPage);
      if (requestVersion !== feedRequestVersion.current) return;
      setArticles((currentArticles) => appendUniqueArticles(currentArticles, feed.articles));
      setPage(feed.pagination.page);
      setHasMore(feed.pagination.hasMore);
      if (feed.freshness?.isStale) setStaleReason(feed.freshness.unavailableReason ?? 'provider_unavailable');
      dispatch(hydrateArticleStates(toArticleStatesById(feed.articles)));
    } catch (error) {
      if (requestVersion !== feedRequestVersion.current) return;
      if (error instanceof FeedRequestError && error.status === 409) {
        router.replace('/onboarding/languages');
        return;
      }

      setLoadMoreError(
        error instanceof Error ? error.message : 'Impossible de charger plus d’actualités. Réessayez.',
      );
    } finally {
      if (requestVersion === feedRequestVersion.current) setIsLoadingMore(false);
    }
  }, [dispatch, hasMore, isLoadingMore, isRefreshing, page]);

  const updateLocalArticleState = useCallback(
    async (article: FeedArticle, update: { isFavorite?: boolean; isRead?: boolean }) => {
      setActionError(null);

      try {
        const userState = await updateArticleState(article.id, update);
        dispatch(setArticleState({ articleId: article.id, userState }));
      } catch (error) {
        setActionError(
          error instanceof Error ? error.message : 'Impossible de mettre à jour cet article.',
        );
      }
    },
    [dispatch],
  );

  useFocusEffect(
    useCallback(() => {
      const preferencesVersion = getPreferencesVersion();
      if (loadedPreferencesVersion.current !== preferencesVersion) {
        loadedPreferencesVersion.current = preferencesVersion;
        void loadFirstPage();
      }
    }, [getPreferencesVersion, loadFirstPage]),
  );

  if (isInitialLoading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.loadingText}>Chargement de vos actualités…</Text>
      </View>
    );
  }

  if (errorMessage) {
    const quotaExhausted = errorReason === 'quota_exhausted';
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.error}>{errorMessage}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => quotaExhausted ? router.navigate('/saved') : void loadFirstPage()}
          style={({ pressed }) => [styles.retryButton, pressed && styles.retryButtonPressed]}>
          <Text style={styles.retryButtonText}>{quotaExhausted ? 'Voir mes articles enregistrés' : 'Réessayer'}</Text>
        </Pressable>
        {quotaExhausted ? <TextButton label="Réessayer" onPress={() => void loadFirstPage()} /> : null}
      </View>
    );
  }

  const updatedAtLabel = freshness ? formatFeedUpdatedAt(freshness.updatedAt) : null;
  const staleMessage = staleReason ? getFeedUnavailableMessage(staleReason) : null;

  return (
    <FlatList
      alwaysBounceVertical
      contentContainerStyle={[
        styles.listContent,
        getWebContentContainerStyle(620),
        { paddingBottom: insets.bottom + 24, paddingTop: insets.top + 24 },
      ]}
      data={articles}
      keyExtractor={(article) => article.id}
      ListEmptyComponent={
        <EmptyState
          iconName="newspaper-outline"
          message="Aucun article ne correspond à vos préférences actuelles."
          title="Aucun article trouvé"
        />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <BrandLogo width={144} />
          </View>
          <Text style={styles.title}>Vos actualités</Text>
          <Text style={styles.subtitle}>Votre sélection, selon vos centres d’intérêt.</Text>
          <Text style={styles.freshness}>Actualités des 7 derniers jours{updatedAtLabel ? ` · ${updatedAtLabel}` : ''}</Text>
          {staleMessage || refreshError ? (
            <View style={styles.feedNotice} accessibilityLiveRegion="polite">
              {articles.length > 0 ? <Text style={styles.noticeTitle}>Actualités déjà chargées</Text> : null}
              <Text style={styles.subtitle}>{refreshError ?? staleMessage}</Text>
            </View>
          ) : null}
          {actionError ? <Text style={styles.error}>{actionError}</Text> : null}
        </View>
      }
      ListFooterComponent={
        hasMore ? (
          <View style={styles.loadMoreContainer}>
            {loadMoreError ? <Text style={styles.loadMoreError}>{loadMoreError}</Text> : null}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ busy: isLoadingMore, disabled: isLoadingMore || isRefreshing }}
              disabled={isLoadingMore || isRefreshing}
              onPress={() => void loadMore()}
              style={({ pressed }) => [
                styles.loadMoreButton,
                (isLoadingMore || isRefreshing) && styles.loadMoreButtonDisabled,
                pressed && !isLoadingMore && !isRefreshing && styles.loadMoreButtonPressed,
              ]}>
              {isLoadingMore ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <Text style={styles.loadMoreButtonText}>
                  {loadMoreError ? 'Réessayer' : 'Voir plus d’articles'}
                </Text>
              )}
            </Pressable>
          </View>
        ) : undefined
      }
      refreshControl={
        <RefreshControl
          onRefresh={() => void loadFirstPage(true)}
          refreshing={isRefreshing}
          tintColor={colors.primary}
        />
      }
      renderItem={({ item }) => {
        const userState: ArticleUserState = articleStatesById[item.id] ?? item.userState;
        const article = { ...item, userState };

        return (
          <ArticleCard
            article={article}
            onToggleFavorite={(currentArticle) =>
              updateLocalArticleState(currentArticle, {
                isFavorite: !currentArticle.userState.isFavorite,
              })
            }
            onToggleRead={(currentArticle) =>
              updateLocalArticleState(currentArticle, { isRead: !currentArticle.userState.isRead })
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
  feedNotice: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    gap: spacing.xs,
    padding: spacing.md,
  },
  freshness: { ...typography.caption },
  header: { gap: spacing.sm, marginBottom: spacing.xl },
  list: { flex: 1 },
  listContent: {
    backgroundColor: colors.background,
    flexGrow: 1,
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  loadingText: { ...typography.bodySecondary, textAlign: 'center' },
  loadMoreButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.lg,
  },
  loadMoreButtonDisabled: { opacity: 0.6 },
  loadMoreButtonPressed: { backgroundColor: colors.primarySoft },
  loadMoreButtonText: { ...typography.button, color: colors.primary },
  loadMoreContainer: { gap: spacing.sm, paddingTop: spacing.sm },
  loadMoreError: { ...typography.bodySecondary, color: colors.error, textAlign: 'center' },
  logoContainer: { alignItems: 'center', marginBottom: spacing.xl },
  noticeTitle: { ...typography.body, fontFamily: 'Inter_600SemiBold' },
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
  title: { ...typography.display },
});
