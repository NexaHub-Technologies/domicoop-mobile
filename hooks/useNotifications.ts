import { useCallback, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "@/lib/api/notifications.api";
import { Notification, NotificationListPage } from "@/lib/types/notifications";
import { usePersistedQuery } from "./usePersistedQuery";
import { ApiError } from "@/lib/http";

export const NOTIFICATIONS_QUERY_KEY = ["notifications", "page1"] as const;
export const NOTIFICATIONS_CACHE_KEY = "cached_notifications_page1";
export const NOTIFICATIONS_PAGE_SIZE = 20;

const isNotDeployed = (err: unknown) => err instanceof ApiError && err.status === 404;

export const fetchNotificationsPage1 = () => notificationsApi.list(1, NOTIFICATIONS_PAGE_SIZE);

export function useNotifications() {
  const queryClient = useQueryClient();
  const [extraPages, setExtraPages] = useState<Notification[][]>([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const query = usePersistedQuery<NotificationListPage>({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    cacheKey: NOTIFICATIONS_CACHE_KEY,
    queryFn: fetchNotificationsPage1,
  });

  const page1 = query.data;
  const notifications = useMemo(
    () => [...(page1?.notifications ?? []), ...extraPages.flat()],
    [page1?.notifications, extraPages],
  );
  const pagesLoaded = 1 + extraPages.length;
  const hasMore = (page1?.totalPages ?? 1) > pagesLoaded;
  const unreadCount = page1?.unreadCount ?? 0;

  const setPage1 = useCallback(
    (updater: (old: NotificationListPage) => NotificationListPage) => {
      queryClient.setQueryData<NotificationListPage>(NOTIFICATIONS_QUERY_KEY, (old) =>
        old ? updater(old) : old,
      );
    },
    [queryClient],
  );

  const persistPage1 = useCallback(() => {
    const current = queryClient.getQueryData<NotificationListPage>(NOTIFICATIONS_QUERY_KEY);
    if (current) {
      AsyncStorage.setItem(NOTIFICATIONS_CACHE_KEY, JSON.stringify(current)).catch(() => {});
    }
  }, [queryClient]);

  const { refresh: refreshQuery } = query;
  const refresh = useCallback(async () => {
    setExtraPages([]);
    await refreshQuery();
  }, [refreshQuery]);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore) return;
    setIsLoadingMore(true);
    try {
      const next = await notificationsApi.list(pagesLoaded + 1, NOTIFICATIONS_PAGE_SIZE);
      setExtraPages((pages) => [...pages, next.notifications]);
    } catch {
      // silent — button stays available
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, pagesLoaded]);

  const runOptimistic = useCallback(
    async <R>(
      apply: () => void,
      request: () => Promise<R>,
      onSuccess?: (res: R) => void,
      ignoreError?: (err: unknown) => boolean,
    ) => {
      const prevPage1 = queryClient.getQueryData<NotificationListPage>(NOTIFICATIONS_QUERY_KEY);
      let prevExtra: Notification[][] = [];
      setExtraPages((curr) => {
        prevExtra = curr;
        return curr;
      });
      apply();
      try {
        const res = await request();
        onSuccess?.(res);
        persistPage1();
      } catch (err) {
        if (ignoreError?.(err)) return;
        if (prevPage1) queryClient.setQueryData(NOTIFICATIONS_QUERY_KEY, prevPage1);
        setExtraPages(prevExtra);
        if (!ignoreError) throw err;
      }
    },
    [queryClient, persistPage1],
  );

  const markRead = useCallback(
    async (id: string) => {
      const target = notifications.find((n) => n.id === id);
      if (!target || target.isRead) return;
      await runOptimistic(
        () => {
          setPage1((old) => ({
            ...old,
            notifications: old.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
            unreadCount: Math.max(0, old.unreadCount - 1),
          }));
          setExtraPages((pages) =>
            pages.map((p) => p.map((n) => (n.id === id ? { ...n, isRead: true } : n))),
          );
        },
        () => notificationsApi.markRead(id),
        (res) => setPage1((old) => ({ ...old, unreadCount: res.unread_count })),
      );
    },
    [notifications, runOptimistic, setPage1],
  );

  const markAllRead = useCallback(
    () =>
      runOptimistic(
        () => {
          setPage1((old) => ({
            ...old,
            notifications: old.notifications.map((n) => ({ ...n, isRead: true })),
            unreadCount: 0,
          }));
          setExtraPages((pages) => pages.map((p) => p.map((n) => ({ ...n, isRead: true }))));
        },
        () => notificationsApi.markAllRead(),
      ),
    [runOptimistic, setPage1],
  );

  const clearAll = useCallback(
    () =>
      runOptimistic(
        () => {
          setPage1((old) => ({
            ...old,
            notifications: [],
            unreadCount: 0,
            total: 0,
            totalPages: 1,
          }));
          setExtraPages([]);
        },
        () => notificationsApi.clearAll(),
        undefined,
        isNotDeployed,
      ),
    [runOptimistic, setPage1],
  );

  return {
    notifications,
    total: page1?.total ?? 0,
    unreadCount,
    isLoading: query.isLoading,
    isRefreshing: query.isRefreshing,
    error: query.error,
    isOffline: query.isOffline,
    refresh,
    loadMore,
    isLoadingMore,
    hasMore,
    markRead,
    markAllRead,
    clearAll,
  };
}
