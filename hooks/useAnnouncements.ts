import type { Href } from "expo-router";
import type { Notification } from "@/lib/types/notifications";
import { useSavingsSummary } from "./useSavingsSummary";

/** The page that shows one announcement. Its words travel with the link. */
export const announcementHref = ({ id, title, message, timestamp }: Notification): Href => ({
  pathname: "/notifications/announcement/[id]",
  params: { id, title, message, timestamp },
});

export function useAnnouncements() {
  const { announcements, isLoading, isRefreshing, error, isOffline, refresh } = useSavingsSummary();
  return { announcements, isLoading, isRefreshing, error, isOffline, refresh };
}
