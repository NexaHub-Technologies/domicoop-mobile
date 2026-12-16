import { useCallback, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import { useFocusEffect, type Href } from "expo-router";
import { useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { contributionsApi, dashboard, loansApi, members, registration } from "@/lib/api";
import { ApiError } from "@/lib/http";
import type {
  ContributionListResponse,
  DashboardSummary,
  Loan,
  Notification,
  RegistrationWindowResponse,
} from "@/lib/types";
import { NOTIFICATIONS_QUERY_KEY, fetchNotificationsPage1 } from "./useNotifications";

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
  const error = query.isError && !(offline && fallback) ? (query.error as Error).message : null;

  return {
    data,
    isLoading: query.isPending && !data,
    isRefreshing: query.isRefetching,
    error,
    isOffline: offline,
    refresh,
  };
}

const SAVINGS_QUERY_KEY = ["dashboard-summary"] as const;

export function useSavingsSummary() {
  const query = usePersistedQuery<DashboardSummary>({
    queryKey: SAVINGS_QUERY_KEY,
    cacheKey: "cached_savings_summary",
    queryFn: () => dashboard.getSummary(),
  });

  const announcements = useMemo<Notification[]>(
    () =>
      (query.data?.announcements ?? []).map((a) => ({
        id: a.id,
        type: "announcement",
        title: a.title,
        message: a.body,
        timestamp: a.created_at,
        isRead: false,
      })),
    [query.data?.announcements],
  );

  return {
    summary: query.data ?? null,
    announcements,
    isLoading: query.isLoading,
    isRefreshing: query.isRefreshing,
    error: query.error,
    isOffline: query.isOffline,
    refresh: query.refresh,
  };
}

/** The page that shows one announcement. Its words travel with the link. */
export const announcementHref = ({ id, title, message, timestamp }: Notification): Href => ({
  pathname: "/notifications/announcement/[id]",
  params: { id, title, message, timestamp },
});

export function useAnnouncements() {
  const { announcements, isLoading, isRefreshing, error, isOffline, refresh } = useSavingsSummary();
  return { announcements, isLoading, isRefreshing, error, isOffline, refresh };
}

export function useContributions() {
  const year = new Date().getFullYear();

  const query = usePersistedQuery<ContributionListResponse>({
    queryKey: ["contributions", year],
    cacheKey: "cached_contributions_response",
    queryFn: () => contributionsApi.getMyContributions({ year }),
  });

  return {
    contributions: query.data?.data ?? [],
    totalBalance: query.data?.totalBalance ?? 0,
    yearBalance: query.data?.yearBalance ?? 0,
    // A copy saved by an older version of the app has no totals.
    allocationTotals: query.data?.allocationTotals ?? {
      shares: 0,
      social: 0,
      savings: 0,
      deposit: 0,
    },
    isLoading: query.isLoading,
    isRefreshing: query.isRefreshing,
    error: query.error,
    isOffline: query.isOffline,
    refresh: query.refresh,
  };
}

const EMPTY_LOANS: Loan[] = [];

export function useLoans() {
  const query = usePersistedQuery<Loan[]>({
    queryKey: ["loans"],
    cacheKey: "cached_loans_response",
    queryFn: () => loansApi.getMyLoans(),
  });

  const loans = query.data ?? EMPTY_LOANS;

  const { totalDebt, nextPayment } = useMemo(() => {
    const debt = loans.reduce((sum, loan) => sum + loan.remainingBalance, 0);
    const next =
      loans
        .filter((loan) => loan.status !== "completed" && loan.nextPayment.date)
        .map((loan) => loan.nextPayment)
        .sort((a, b) => a.daysLeft - b.daysLeft)[0] ?? null;
    return { totalDebt: debt, nextPayment: next };
  }, [loans]);

  return {
    loans,
    totalDebt,
    nextPayment,
    isLoading: query.isLoading,
    isRefreshing: query.isRefreshing,
    error: query.error,
    isOffline: query.isOffline,
    refresh: query.refresh,
  };
}

export const PROFILE_QUERY_KEY = ["profile"] as const;

export function useProfile() {
  return useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: members.getProfile,
    staleTime: 5 * 60_000,
  });
}

/**
 * The current registration window. Plain useQuery rather than usePersistedQuery:
 * a stale cached "open" would walk an applicant through six steps and a payment
 * before the server rejected them.
 */
export function useRegistrationWindow() {
  const query = useQuery<RegistrationWindowResponse>({
    queryKey: ["registration-window"],
    queryFn: () => registration.getWindow(),
    staleTime: 60_000,
    retry: 1,
  });

  return {
    isOpen: query.data?.is_open ?? false,
    window: query.data?.window ?? null,
    reason: query.data?.reason ?? null,
    lastWindow: query.data?.last_window ?? null,
    isLoading: query.isLoading,
    isUnavailable: query.isError && query.data === undefined,
    error: query.error,
    refetch: query.refetch,
  };
}

/**
 * Unread-notification count for badges. Shares the notification list's query
 * key, so whichever mounts first fetches and the other reads the cache.
 */
export function useUnreadCount(): number {
  const { data } = useQuery({
    queryKey: NOTIFICATIONS_QUERY_KEY,
    queryFn: fetchNotificationsPage1,
    staleTime: 60_000,
    refetchInterval: 120_000,
  });
  return data?.unreadCount ?? 0;
}
