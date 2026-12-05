import { useMemo } from "react";
import type { Href } from "expo-router";
import { dashboard } from "@/lib/api/dashboard.api";
import { DashboardSummary } from "@/lib/types/dashboard";
import { Notification } from "@/lib/types/notifications";
import { usePersistedQuery } from "./usePersistedQuery";

const CACHE_KEY = "cached_savings_summary";

/** Gives an announcement the same shape as the other notifications. */
function announcementToNotification(
  announcement: DashboardSummary["announcements"][number],
): Notification {
  return {
    id: announcement.id,
    type: "announcement",
    title: announcement.title,
    message: announcement.body,
    timestamp: announcement.created_at,
    isRead: false,
  };
}

/** The page that shows one announcement. Its words travel with the link. */
export const announcementHref = ({ id, title, message, timestamp }: Notification): Href => ({
  pathname: "/notifications/announcement/[id]",
  params: { id, title, message, timestamp },
});

export function useAnnouncements() {
  const query = usePersistedQuery<DashboardSummary>({
    queryKey: ["dashboard-summary"],
    cacheKey: CACHE_KEY,
    queryFn: () => dashboard.getSummary(),
  });

  const announcements = useMemo(
    () => (query.data?.announcements ?? []).map(announcementToNotification),
    [query.data?.announcements],
  );

  return {
    announcements,
    isLoading: query.isLoading,
    isRefreshing: query.isRefreshing,
    error: query.error,
    isOffline: query.isOffline,
    refresh: query.refresh,
  };
}
