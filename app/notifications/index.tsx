import React, { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { useRouter, type Href } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing, type Palette } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { ListCard } from "@/components/common/ListCard";
import { LoadError } from "@/components/common/LoadError";
import { OfflineNote } from "@/components/common/OfflineNote";
import { Screen } from "@/components/common/Screen";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/common/Skeleton";
import { Text } from "@/components/common/Text";
import { TextLink } from "@/components/common/TextLink";
import { TopBar } from "@/components/common/TopBar";
import { ConfirmationModal } from "@/components/modals/ConfirmationModal";
import { NotificationRow } from "@/components/notifications/NotificationRow";
import { announcementHref } from "@/hooks/useAnnouncements";
import { useNotifications } from "@/hooks/useNotifications";
import type { Notification } from "@/lib/types/notifications";

export default function NotificationsScreen() {
  const router = useRouter();
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const {
    notifications,
    total,
    unreadCount,
    isLoading,
    isRefreshing,
    error,
    isOffline,
    refresh,
    loadMore,
    isLoadingMore,
    hasMore,
    markRead,
    markAllRead,
    clearAll,
  } = useNotifications();

  const unread = notifications.filter((item) => !item.isRead);
  const read = notifications.filter((item) => item.isRead);
  const hasNotifications = notifications.length > 0;
  const loading = isLoading && !hasNotifications;

  const open = async (notification: Notification) => {
    try {
      await markRead(notification.id);
    } catch (error) {
      Alert.alert("Could not mark as read", error instanceof Error ? error.message : "Please try again.");
    }
    if (notification.type === "announcement") router.push(announcementHref(notification));
  };

  const followAction = async (notification: Notification, route: string) => {
    try {
      await markRead(notification.id);
    } catch (error) {
      Alert.alert("Could not mark as read", error instanceof Error ? error.message : "Please try again.");
    }
    if (route.startsWith("/")) router.push(route as Href);
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllRead();
    } catch (error) {
      Alert.alert("Could not mark notifications as read", error instanceof Error ? error.message : "Please try again.");
    }
  };

  const rows = (items: Notification[]) => (
    <ListCard>
      {items.map((item) => (
        <NotificationRow
          key={item.id}
          notification={item}
          onPress={() => open(item)}
          onActionPress={(route) => followAction(item, route)}
        />
      ))}
    </ListCard>
  );

  return (
    <>
      <Screen
        header={<TopBar title="Notifications" onBack={() => router.back()} />}
        refreshing={isRefreshing}
        onRefresh={refresh}
      >
        {isOffline && !loading && <OfflineNote />}

        {hasNotifications && (
          <View style={styles.summary}>
            <Pill label={`${unreadCount} unread`} fill="primary" text="onPrimary" />
            <Pill label={`${Math.max(total, notifications.length)} total`} fill="surfaceSunken" text="inkSoft" />
            <View style={styles.spacer} />
            <TextLink
              title="Clear all"
              variant="label"
              color="terracottaText"
              onPress={() => setShowClearConfirm(true)}
            />
          </View>
        )}

        {loading && <Skeleton height={220} borderRadius={radius.card} />}
        {!loading && !hasNotifications && error && <LoadError message={error} onRetry={refresh} />}
        {!loading && !hasNotifications && !error && (
          <Card padded={false}>
            <EmptyState
              icon="bell-off"
              title="No notifications"
              message="You're all caught up. News from your cooperative will show here."
            />
          </Card>
        )}

        {unread.length > 0 && (
          <View style={styles.group}>
            <SectionHeader title="New" action={{ label: "Mark all as read", onPress: handleMarkAllRead }} />
            {rows(unread)}
          </View>
        )}
        {read.length > 0 && (
          <View style={styles.group}>
            <SectionHeader title="Earlier" />
            {rows(read)}
          </View>
        )}

        {hasNotifications && hasMore && (
          <Button title="Load more" variant="secondary" size="sm" loading={isLoadingMore} onPress={loadMore} />
        )}
      </Screen>

      <ConfirmationModal
        visible={showClearConfirm}
        title="Clear all notifications?"
        message="This removes your entire notification history. This can't be undone."
        confirmText="Clear all"
        cancelText="Cancel"
        isDestructive
        onConfirm={() => {
          setShowClearConfirm(false);
          clearAll();
        }}
        onCancel={() => setShowClearConfirm(false)}
      />
    </>
  );
}

const Pill: React.FC<{ label: string; fill: keyof Palette; text: keyof Palette }> = ({ label, fill, text }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.pill, { backgroundColor: colors[fill] }]}>
      <Text variant="label" color={text}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  summary: { flexDirection: "row", alignItems: "center", gap: spacing[2] },
  spacer: { flex: 1 },
  pill: { paddingVertical: 6, paddingHorizontal: spacing[3], borderRadius: radius.pill },
  group: { gap: spacing[3] },
});
