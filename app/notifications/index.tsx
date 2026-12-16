import React, { useCallback, useMemo, useState } from "react";
import { Alert, RefreshControl, SectionList, StyleSheet, View } from "react-native";
import { useRouter, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing, type Palette } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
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

  const open = useCallback(
    async (n: Notification) => {
      try {
        await markRead(n.id);
      } catch (err) {
        Alert.alert(
          "Could not mark as read",
          err instanceof Error ? err.message : "Please try again.",
        );
      }
      if (n.type === "announcement") router.push(announcementHref(n));
    },
    [markRead, router],
  );

  const followAction = useCallback(
    async (n: Notification, route: string) => {
      try {
        await markRead(n.id);
      } catch (err) {
        Alert.alert(
          "Could not mark as read",
          err instanceof Error ? err.message : "Please try again.",
        );
      }
      if (route.startsWith("/")) router.push(route as Href);
    },
    [markRead, router],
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
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={refresh}
              tintColor={colors.primaryText}
              colors={[colors.primary]}
              progressBackgroundColor={colors.surface}
            />
          }
          ListHeaderComponent={
            <View style={styles.headerBlock}>
              {isOffline && !loading && <OfflineNote />}
              {hasNotifications && (
                <View style={styles.summary}>
                  <Pill label={`${unreadCount} unread`} fill="primary" text="onPrimary" />
                  <Pill
                    label={`${Math.max(total, notifications.length)} total`}
                    fill="surfaceSunken"
                    text="inkSoft"
                  />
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
              {!loading && !hasNotifications && error && (
                <LoadError message={error} onRetry={refresh} />
              )}
            </View>
          }
          ListEmptyComponent={
            !loading && !error ? (
              <Card padded={false}>
                <EmptyState
                  icon="bell-off"
                  title="No notifications"
                  message="You're all caught up. News from your cooperative will show here."
                />
              </Card>
            ) : undefined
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
          renderItem={({ item, index, section }) => {
            const isFirst = index === 0;
            const isLast = index === section.data.length - 1;
            return (
              <View
                style={[
                  styles.itemWrap,
                  { backgroundColor: colors.surface, borderColor: colors.line },
                  isFirst && styles.itemFirst,
                  isLast && styles.itemLast,
                  !isFirst && { borderTopWidth: 1, borderTopColor: colors.divider },
                ]}
              >
                <NotificationRow
                  notification={item}
                  onPress={() => open(item)}
                  onActionPress={(r) => followAction(item, r)}
                />
              </View>
            );
          }}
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

const Pill: React.FC<{ label: string; fill: keyof Palette; text: keyof Palette }> = React.memo(
  function Pill({ label, fill, text }) {
    const { colors } = useTheme();
    return (
      <View style={[styles.pill, { backgroundColor: colors[fill] }]}>
        <Text variant="label" color={text}>
          {label}
        </Text>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: spacing[4] },
  headerBlock: { gap: spacing[4], marginBottom: spacing[3] },
  summary: { flexDirection: "row", alignItems: "center", gap: spacing[2] },
  spacer: { flex: 1 },
  pill: { paddingVertical: 6, paddingHorizontal: spacing[3], borderRadius: radius.pill },
  sectionHead: { marginTop: spacing[4], marginBottom: spacing[3] },
  itemWrap: { borderLeftWidth: 1, borderRightWidth: 1, overflow: "hidden" },
  itemFirst: {
    borderTopWidth: 1,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
  },
  itemLast: {
    borderBottomWidth: 1,
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
  },
  footer: { marginTop: spacing[4] },
});
