import { useCallback, useRef, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
  Platform,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLocale } from '@/components/preferences/locale-context';
import { getErrorKey } from '@/lib/api/errors';
import type { ErrorKey } from '@/data/ui';
import { ArticleCard } from '@/components/feed/article-card';
import { useFeedRefresh } from '@/components/preferences/feed-refresh-context';
import { EmptyState } from '@/components/ui/empty-state';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ScreenHeading } from '@/components/ui/screen-heading';
import { InlineNotice } from '@/components/ui/inline-notice';
import { ScreenState } from '@/components/ui/screen-state';
import { getWebContentContainerStyle } from '@/components/ui/web-content-container';
import { updateArticleState, type ArticleUserState } from '@/lib/api/articles';
import {
  FeedRequestError,
  getFeed,
  type FeedArticle,
  type FeedFreshness,
  type FeedUnavailableReason,
} from '@/lib/api/feed';
import { formatFeedUpdatedAt } from '@/lib/feed-freshness';
import {
  hydrateArticleStates,
  setArticleState,
  toArticleStatesById,
} from '@/store/article-states-slice';
import type { AppDispatch, RootState } from '@/store/store';
import { colors, radius, spacing } from '@/theme/tokens';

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
  const { locale, copy } = useLocale();
  const dispatch = useDispatch<AppDispatch>();
  const { getPreferencesVersion } = useFeedRefresh();
  const loadedPreferencesVersion = useRef<number | null>(null);
  const feedRequestVersion = useRef(0);
  const articleStatesById = useSelector((state: RootState) => state.articleStates.byId);
  const [articles, setArticles] = useState<FeedArticle[]>([]);
  const [actionError, setActionError] = useState<ErrorKey | null>(null);
  const [errorMessage, setErrorMessage] = useState<ErrorKey | null>(null);
  const [errorReason, setErrorReason] = useState<FeedUnavailableReason>();
  const [hasMore, setHasMore] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<ErrorKey | null>(null);
  const [refreshError, setRefreshError] = useState<ErrorKey | null>(null);
  const [freshness, setFreshness] = useState<FeedFreshness | undefined>();
  const [staleReason, setStaleReason] = useState<FeedUnavailableReason>();
  const [page, setPage] = useState(1);

  const handleFeedError = useCallback((error: unknown) => {
    if (error instanceof FeedRequestError && error.status === 409) {
      router.replace('/onboarding/languages');
      return;
    }

    setErrorMessage(getErrorKey(error, 'feedLoad'));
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
        setStaleReason(
          feed.freshness?.isStale
            ? (feed.freshness.unavailableReason ?? 'provider_unavailable')
            : undefined,
        );
        dispatch(hydrateArticleStates(toArticleStatesById(feed.articles)));
      } catch (error) {
        if (requestVersion === feedRequestVersion.current) {
          if (isRefresh && !(error instanceof FeedRequestError && error.status === 409)) {
            setRefreshError(getErrorKey(error, 'feedRefresh'));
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
      if (feed.freshness?.isStale)
        setStaleReason(feed.freshness.unavailableReason ?? 'provider_unavailable');
      dispatch(hydrateArticleStates(toArticleStatesById(feed.articles)));
    } catch (error) {
      if (requestVersion !== feedRequestVersion.current) return;
      if (error instanceof FeedRequestError && error.status === 409) {
        router.replace('/onboarding/languages');
        return;
      }

      setLoadMoreError(getErrorKey(error, 'feedMore'));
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
        setActionError(getErrorKey(error, 'articleUpdate'));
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

  if (isInitialLoading)
    return <ScreenState title={copy.feed.title} message={copy.feed.loading} loading />;

  if (errorMessage) {
    const quotaExhausted = errorReason === 'quota_exhausted';
    return (
      <ScreenState
        title={copy.feed.title}
        heading={quotaExhausted ? copy.feed.quotaTitle : copy.common.unavailable}
        message={copy.errors[errorMessage]}
        icon={quotaExhausted ? 'time-outline' : 'alert-circle-outline'}
        action={{
          label: quotaExhausted ? copy.feed.viewSaved : copy.common.retry,
          onPress: () => (quotaExhausted ? router.navigate('/saved') : void loadFirstPage()),
        }}
        secondaryAction={
          quotaExhausted
            ? { label: copy.common.retry, onPress: () => void loadFirstPage() }
            : undefined
        }
      />
    );
  }

  const updatedAtLabel = freshness ? formatFeedUpdatedAt(freshness.updatedAt, locale) : null;
  const noticeKey = refreshError ?? staleReason;
  const renderArticle = (item: FeedArticle, lead = false) => {
    const userState: ArticleUserState = articleStatesById[item.id] ?? item.userState;
    return (
      <ArticleCard
        article={{ ...item, userState }}
        variant={lead ? 'lead' : 'compact'}
        onToggleFavorite={(article) =>
          updateLocalArticleState(article, { isFavorite: !article.userState.isFavorite })
        }
        onToggleRead={(article) =>
          updateLocalArticleState(article, { isRead: !article.userState.isRead })
        }
      />
    );
  };

  return (
    <FlatList
      alwaysBounceVertical
      style={styles.list}
      contentContainerStyle={[
        styles.listContent,
        getWebContentContainerStyle(680),
        { paddingBottom: spacing.xxl, paddingTop: insets.top + spacing.lg },
      ]}
      data={articles.slice(1)}
      keyExtractor={(article) => article.id}
      ListHeaderComponent={
        <View style={styles.header}>
          <ScreenHeading
            branded
            title={copy.feed.title}
            subtitle={`${copy.feed.window}${updatedAtLabel ? ` · ${updatedAtLabel}` : ''}`}
            action={
              Platform.OS === 'web' ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={copy.feed.refresh}
                  accessibilityState={{
                    disabled: isRefreshing || isLoadingMore,
                    busy: isRefreshing,
                  }}
                  disabled={isRefreshing || isLoadingMore}
                  onPress={() => void loadFirstPage(true)}
                  style={styles.refreshButton}>
                  {isRefreshing ? (
                    <ActivityIndicator color={colors.brandRed} />
                  ) : (
                    <Ionicons
                      accessible={false}
                      color={colors.brandRed}
                      name="refresh-outline"
                      size={23}
                    />
                  )}
                </Pressable>
              ) : undefined
            }
          />
          {noticeKey ? (
            <InlineNotice
              title={articles.length > 0 ? copy.feed.previousArticles : undefined}
              message={copy.errors[noticeKey]}
            />
          ) : null}
          {actionError ? <InlineNotice error message={copy.errors[actionError]} /> : null}
          {articles[0] ? renderArticle(articles[0], true) : null}
        </View>
      }
      ListEmptyComponent={
        articles.length === 0 ? (
          <EmptyState
            iconName="newspaper-outline"
            message={copy.feed.emptyMessage}
            title={copy.feed.emptyTitle}
            action={{
              label: copy.profile.editPreferences,
              onPress: () => router.push('/preferences/edit'),
            }}
          />
        ) : undefined
      }
      ListFooterComponent={
        hasMore ? (
          <View style={styles.footer}>
            {loadMoreError ? <InlineNotice error message={copy.errors[loadMoreError]} /> : null}
            <PrimaryButton
              variant="outline"
              disabled={isRefreshing}
              loading={isLoadingMore}
              label={loadMoreError ? copy.common.retry : copy.feed.loadMore}
              onPress={() => void loadMore()}
            />
          </View>
        ) : undefined
      }
      refreshControl={
        Platform.OS !== 'web' ? (
          <RefreshControl
            onRefresh={() => void loadFirstPage(true)}
            refreshing={isRefreshing}
            tintColor={colors.brandRed}
            colors={[colors.brandRed]}
          />
        ) : undefined
      }
      renderItem={({ item }) => renderArticle(item)}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
  listContent: { flexGrow: 1, gap: spacing.lg, paddingHorizontal: spacing.lg },
  header: { gap: spacing.lg },
  refreshButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  footer: { gap: spacing.sm, paddingTop: spacing.sm },
});
