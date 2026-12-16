import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, BackHandler, Platform } from "react-native";
import { useFocusEffect, useRouter, useSegments, type Href } from "expo-router";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQueryClient } from "@tanstack/react-query";
import { auth, notificationsApi } from "@/lib/api";
import {
  PUSH_TOKEN_KEY,
  ensureAndroidChannel,
  getPushToken,
  setAppBadge,
} from "@/lib/notifications";
import { queryClient as rootQueryClient } from "@/lib/queryClient";
import { session } from "@/lib/session";
import type { NotificationType } from "@/lib/types";
import { NOTIFICATIONS_CACHE_KEY, NOTIFICATIONS_QUERY_KEY } from "./useNotifications";
import { useUnreadCount } from "./useQueries";

/**
 * Signs the current user out and returns them to the sign-in screen. Push
 * unregister and the server logout call are best-effort so sign-out still
 * completes offline; cached query data and local caches are cleared so the
 * next account never sees this one's data.
 */
export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useCallback(async () => {
    try {
      const pushToken = await AsyncStorage.getItem(PUSH_TOKEN_KEY);
      if (pushToken) {
        notificationsApi.unregisterDevice(pushToken).catch(() => {});
      }
    } catch {
      // ignore
    }
    try {
      await auth.logout();
    } catch (error) {
      console.error("Logout error:", error);
    }
    queryClient.clear();
    AsyncStorage.multiRemove([PUSH_TOKEN_KEY, NOTIFICATIONS_CACHE_KEY]).catch(() => {});
    router.replace("/welcome");
    router.push("/sign-in");
  }, [queryClient, router]);
}

/**
 * Enforces the idle-session timeout when the app returns to the foreground.
 * If the user is inside the authenticated area and their session has expired,
 * tokens are cleared and they are sent back to sign-in.
 */
export function useSessionTimeout() {
  const router = useRouter();
  const segments = useSegments();
  const segmentsRef = useRef(segments);
  segmentsRef.current = segments;

  useEffect(() => {
    const subscription = AppState.addEventListener("change", async (state) => {
      if (state !== "active") return;
      if (segmentsRef.current[0] === "(auth)") return;

      const token = await session.getToken();
      if (!token || (await session.isValid())) return;

      await session.clearTokens();
      rootQueryClient.clear();
      router.replace("/(auth)/sign-in");
    });

    return () => subscription.remove();
  }, [router]);
}

/**
 * Intercepts the Android hardware/gesture back action while the screen is
 * focused and surfaces an exit confirmation instead of leaving the app.
 */
export function useExitConfirmation() {
  const [isVisible, setIsVisible] = useState(false);
  const logout = useLogout();

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== "android") return;

      const onBackPress = () => {
        setIsVisible(true);
        return true;
      };

      const subscription = BackHandler.addEventListener("hardwareBackPress", onBackPress);
      return () => subscription.remove();
    }, []),
  );

  const cancel = useCallback(() => setIsVisible(false), []);

  const confirm = useCallback(async () => {
    setIsVisible(false);
    await logout();
  }, [logout]);

  return { isVisible, confirm, cancel };
}

interface PushData {
  url?: string | null;
  notification_id?: string | null;
  type?: NotificationType;
}

const TYPE_ROUTES: Record<NotificationType, Href> = {
  loan: "/(tabs)/loans",
  contribution: "/(tabs)/contributions",
  dividend: "/(tabs)/contributions",
  security: "/notifications",
  meeting: "/notifications",
  announcement: "/(tabs)/announcements",
};

const getPushData = (response: Notifications.NotificationResponse | null): PushData =>
  (response?.notification.request.content.data ?? {}) as PushData;

const getRoute = (data: PushData): Href | null => {
  if (typeof data.url === "string" && data.url.startsWith("/")) {
    return data.url as Href;
  }
  return data.type ? (TYPE_ROUTES[data.type] ?? null) : null;
};

// On cold start the launching tap can surface via both the response listener
// and getLastNotificationResponseAsync — handle each response only once.
let lastHandledResponseId: string | null = null;

/**
 * Push-notification lifecycle. Mounted in the (tabs) layout so it only runs
 * after login: permission is requested on first arrival at the dashboard and
 * token registration always has a session for authedRequest.
 */
export function usePushNotifications() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const unreadCount = useUnreadCount();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await ensureAndroidChannel();
        const token = await getPushToken();
        if (!token || cancelled) return;

        await notificationsApi.registerDevice(
          token,
          Platform.OS,
          Device.deviceName ?? Device.modelName ?? undefined,
        );
        await AsyncStorage.setItem(PUSH_TOKEN_KEY, token);
      } catch (err) {
        console.warn("[Notifications] Push setup failed:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleTap = (response: Notifications.NotificationResponse) => {
    const responseId = response.notification.request.identifier;
    if (responseId && responseId === lastHandledResponseId) return;
    lastHandledResponseId = responseId;

    const data = getPushData(response);
    if (data.notification_id) {
      notificationsApi
        .markRead(data.notification_id)
        .then((res) => setAppBadge(res.unread_count))
        .catch(() => {});
    }
    const route = getRoute(data);
    if (route) router.push(route);
    queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
  };

  useEffect(() => {
    const sub = Notifications.addNotificationReceivedListener(() => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    });
    return () => sub.remove();
  }, [queryClient]);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) =>
      handleTap(response),
    );
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, queryClient]);

  useEffect(() => {
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) handleTap(response);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  useEffect(() => {
    setAppBadge(unreadCount);
  }, [unreadCount]);
}
