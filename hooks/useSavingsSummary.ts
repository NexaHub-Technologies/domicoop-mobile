import { useMemo } from "react";
import { dashboard } from "@/lib/api/dashboard.api";
import { DashboardSummary } from "@/lib/types/dashboard";
import type { Notification } from "@/lib/types/notifications";
import { usePersistedQuery } from "./usePersistedQuery";

const CACHE_KEY = "cached_savings_summary";
const QUERY_KEY = ["dashboard-summary"] as const;

export function useSavingsSummary() {
  const query = usePersistedQuery<DashboardSummary>({
    queryKey: QUERY_KEY,
    cacheKey: CACHE_KEY,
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
