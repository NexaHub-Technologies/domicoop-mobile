import React, { useCallback, useMemo, useState } from "react";
import { Alert, SectionList, StyleSheet, View } from "react-native";
import { useRouter, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, sharedStyles as S, spacing, type Palette } from "@/constants/theme";
import {
  AsyncState,
  Button,
  CardListItem,
  ConfirmationModal,
  OfflineNote,
  renderRefreshControl,
  Screen,
  SectionHeader,
  Skeleton,
  Text,
  TextLink,
  TopBar,
} from "@/components/ui";
import { NotificationRow } from "@/components/features/app";
import { announcementHref } from "@/hooks/useAnnouncements";
import { useNotifications } from "@/hooks/useNotifications";
import type { Notification } from "@/lib/types/notifications";

export default function NotificationsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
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

  const hasNotifications = notifications.length > 0;
  const loading = isLoading && !hasNotifications;

  const sections = useMemo(() => {
    const unread = notifications.filter((n) => !n.isRead);
    const read = notifications.filter((n) => n.isRead);
    return [
      ...(unread.length ? [{ title: "New", isNew: true, data: unread }] : []),
      ...(read.length ? [{ title: "Earlier", isNew: false, data: read }] : []),
    ];
  }, [notifications]);

  const markReadSafe = useCallback(
    async (id: string) => {
      try {
        await markRead(id);
      } catch (err) {
        Alert.alert(
          "Could not mark as read",
          err instanceof Error ? err.message : "Please try again.",
        );
      }
    },
    [markRead],
  );

  const open = useCallback(
    async (n: Notification) => {
      await markReadSafe(n.id);
      if (n.type === "announcement") router.push(announcementHref(n));
    },
    [markReadSafe, router],
  );

  const followAction = useCallback(
    async (n: Notification, route: string) => {
      await markReadSafe(n.id);
      if (route.startsWith("/")) router.push(route as Href);
    },
    [markReadSafe, router],
  );

  const handleMarkAllRead = useCallback(async () => {
    try {
      await markAllRead();
    } catch (err) {
      Alert.alert(
        "Could not mark notifications as read",
        err instanceof Error ? err.message : "Please try again.",
      );
    }
  }, [markAllRead]);

  const pills: [string, keyof Palette, keyof Palette][] = [
    [`${unreadCount} unread`, "primary", "onPrimary"],
    [`${Math.max(total, notifications.length)} total`, "surfaceSunken", "inkSoft"],
  ];

  return (
    <>
      <Screen scroll={false} header={<TopBar title="Notifications" onBack={() => router.back()} />}>
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          windowSize={5}
          maxToRenderPerBatch={10}
          removeClippedSubviews
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing[6] }]}
          refreshControl={renderRefreshControl(colors, isRefreshing, refresh)}
          ListHeaderComponent={
            <View style={styles.headerBlock}>
              {isOffline && !loading && <OfflineNote />}
              {hasNotifications && (
                <View style={[S.rowCenter, S.gap2]}>
                  {pills.map(([label, fill, text]) => (
                    <View
                      key={label}
                      style={[S.pill, styles.pill, { backgroundColor: colors[fill] }]}
                    >
                      <Text variant="label" color={text}>
                        {label}
                      </Text>
                    </View>
                  ))}
                  <View style={S.flex} />
                  <TextLink
                    title="Clear all"
                    variant="label"
                    color="terracottaText"
                    onPress={() => setShowClearConfirm(true)}
                  />
                </View>
              )}
            </View>
          }
          ListEmptyComponent={
            <AsyncState
              loading={loading}
              skeleton={<Skeleton height={220} borderRadius={radius.card} />}
              error={!hasNotifications ? error : null}
              onRetry={refresh}
              empty
              emptyProps={{
                icon: "bell-off",
                title: "No notifications",
                message: "You're all caught up. News from your cooperative will show here.",
              }}
            />
          }
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHead}>
              <SectionHeader
                title={section.title}
                action={
                  section.isNew
                    ? { label: "Mark all as read", onPress: handleMarkAllRead }
                    : undefined
                }
              />
            </View>
          )}
          renderItem={({ item, index, section }) => (
            <CardListItem first={index === 0} last={index === section.data.length - 1}>
              <NotificationRow
                notification={item}
                onPress={() => open(item)}
                onActionPress={(r) => followAction(item, r)}
              />
            </CardListItem>
          )}
          ListFooterComponent={
            hasNotifications && hasMore ? (
              <View style={styles.footer}>
                <Button
                  title="Load more"
                  variant="secondary"
                  size="sm"
                  loading={isLoadingMore}
                  onPress={loadMore}
                />
              </View>
            ) : undefined
          }
        />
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

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: spacing[4] },
  headerBlock: { gap: spacing[4], marginBottom: spacing[3] },
  pill: { paddingVertical: 6, paddingHorizontal: spacing[3] },
  sectionHead: { marginTop: spacing[4], marginBottom: spacing[3] },
  footer: { marginTop: spacing[4] },
});
