import { formatDate } from "@/lib/utils/format";

export type NotificationType =
  | "loan"
  | "contribution"
  | "dividend"
  | "security"
  | "meeting"
  | "announcement";

export interface ApiNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
  action: { label: string; url: string } | null;
}

export interface ApiNotificationListResponse {
  notifications: ApiNotification[];
  meta: { page: number; limit: number; total: number; total_pages: number; unread_count: number };
}

export interface ApiNotificationPreferences {
  push_enabled: boolean;
  categories: Record<NotificationType, boolean>;
}

export interface NotificationAction {
  label: string;
  route: string;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  action?: NotificationAction;
}

export interface NotificationListPage {
  notifications: Notification[];
  page: number;
  totalPages: number;
  total: number;
  unreadCount: number;
}

export interface NotificationPreferences {
  pushEnabled: boolean;
  categories: Record<NotificationType, boolean>;
}

export const DEFAULT_PREFERENCES: NotificationPreferences = {
  pushEnabled: true,
  categories: {
    loan: true,
    contribution: true,
    dividend: true,
    security: true,
    meeting: true,
    announcement: true,
  },
};

export const transformNotification = (api: ApiNotification): Notification => ({
  id: api.id,
  type: api.type,
  title: api.title,
  message: api.body,
  timestamp: api.created_at,
  isRead: api.read,
  action: api.action ? { label: api.action.label, route: api.action.url } : undefined,
});

export const transformListResponse = (api: ApiNotificationListResponse): NotificationListPage => ({
  notifications: (api.notifications || []).map(transformNotification),
  page: api.meta.page,
  totalPages: api.meta.total_pages,
  total: api.meta.total,
  unreadCount: api.meta.unread_count,
});

export const transformPreferences = (api: ApiNotificationPreferences): NotificationPreferences => ({
  pushEnabled: api.push_enabled,
  categories: { ...DEFAULT_PREFERENCES.categories, ...api.categories },
});

export const serializePreferencesPatch = (
  patch: Partial<NotificationPreferences>,
): Partial<ApiNotificationPreferences> => ({
  ...(patch.pushEnabled !== undefined ? { push_enabled: patch.pushEnabled } : {}),
  ...(patch.categories !== undefined ? { categories: patch.categories } : {}),
});

export function getRelativeTime(isoTimestamp: string): string {
  const then = new Date(isoTimestamp).getTime();
  if (Number.isNaN(then)) return "";
  const mins = Math.floor((Date.now() - then) / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(isoTimestamp, { day: "numeric", month: "short" });
}
