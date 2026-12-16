import { ApiError, authedRequest } from "@/lib/http";
import {
  ApiNotificationListResponse,
  ApiNotificationPreferences,
  NotificationListPage,
  NotificationPreferences,
  serializePreferencesPatch,
  transformListResponse,
  transformPreferences,
} from "@/lib/types/notifications";

const isNotDeployed = (err: unknown) => err instanceof ApiError && err.status === 404;

const EMPTY_PAGE: NotificationListPage = {
  notifications: [],
  page: 1,
  totalPages: 1,
  total: 0,
  unreadCount: 0,
};

export const notificationsApi = {
  list: async (page = 1, limit = 20): Promise<NotificationListPage> => {
    try {
      return transformListResponse(
        await authedRequest<ApiNotificationListResponse>(
          `/notifications/me?page=${page}&limit=${limit}`,
        ),
      );
    } catch (err) {
      if (isNotDeployed(err)) return EMPTY_PAGE;
      throw err;
    }
  },

  markRead: (id: string) =>
    authedRequest<{ unread_count: number }>(`/notifications/${id}/read`, {
      method: "PATCH",
      body: {},
    }),

  markAllRead: () =>
    authedRequest<{ unread_count: number }>("/notifications/me/read-all", {
      method: "POST",
      body: {},
    }),

  clearAll: () => authedRequest<void>("/notifications/me", { method: "DELETE" }),

  registerDevice: (token: string, platform: string, deviceName?: string) =>
    authedRequest<void>("/notifications/devices", {
      method: "POST",
      body: { token, platform, device_name: deviceName },
    }),

  unregisterDevice: (token: string) =>
    authedRequest<void>("/notifications/devices/unregister", { method: "POST", body: { token } }),

  getPreferences: async (): Promise<NotificationPreferences | null> => {
    try {
      return transformPreferences(
        await authedRequest<ApiNotificationPreferences>("/notifications/preferences"),
      );
    } catch (err) {
      if (isNotDeployed(err)) return null;
      throw err;
    }
  },

  updatePreferences: async (
    patch: Partial<NotificationPreferences>,
  ): Promise<NotificationPreferences> =>
    transformPreferences(
      await authedRequest<ApiNotificationPreferences>("/notifications/preferences", {
        method: "PATCH",
        body: serializePreferencesPatch(patch),
      }),
    ),
};
