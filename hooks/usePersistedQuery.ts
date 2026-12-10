import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { useFocusEffect } from "expo-router";
import { useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { ApiError } from "@/lib/http";

/**
 * useQuery with AsyncStorage persistence: hydrates immediately from disk on
 * cold start, writes fresh responses back to disk, serves the cached copy when
 * offline, and refreshes on screen focus only when the cached data is stale.
 */
export function usePersistedQuery<T>(options: {
  queryKey: QueryKey;
  cacheKey: string;
  queryFn: () => Promise<T>;
}) {
  const { queryKey, cacheKey, queryFn } = options;
  const queryClient = useQueryClient();
  const [cached, setCached] = useState<T | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const data = await queryFn();
      AsyncStorage.setItem(cacheKey, JSON.stringify(data)).catch(() => {});
      return data;
    },
  });

  // Hydrate from AsyncStorage once on mount for instant cold-start paint.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(cacheKey)
      .then((raw) => {
        if (!cancelled && raw) setCached(JSON.parse(raw) as T);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [cacheKey]);

  const isForbidden = query.error instanceof ApiError && query.error.status === 403;

  useEffect(() => {
    if (!query.isError || isForbidden) return;
    let cancelled = false;
    NetInfo.fetch()
      .then((net) => {
        if (!cancelled) setIsOffline(!net.isConnected);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [query.isError, isForbidden]);

  // Refetch on navigation focus only if stale — avoids focus-refetch storms.
  useFocusEffect(
    useCallback(() => {
      void queryClient.refetchQueries({ queryKey, stale: true, exact: true });
    }, [queryClient, queryKey]),
  );

  const { refetch } = query;
  const refresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const fallback = isForbidden ? null : cached;
  const offline = query.isError && !isForbidden && isOffline;
  const data = query.data ?? fallback;
  const error =
    query.isError && !(offline && fallback) ? (query.error as Error).message : null;

  return {
    data,
    isLoading: query.isPending && !data,
    isRefreshing: query.isRefetching,
    error,
    isOffline: offline,
    refresh,
  };
}
