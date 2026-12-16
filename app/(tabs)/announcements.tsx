import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { radius, spacing } from "@/constants/theme";
import { AnnouncementCard, LatestAnnouncement } from "@/components/features/app";
import {
  Card,
  EmptyState,
  LoadError,
  OfflineNote,
  Screen,
  SectionHeader,
  Skeleton,
  TabTitle,
} from "@/components/ui";

import { announcementHref, useAnnouncements } from "@/hooks/useAnnouncements";

export default function AnnouncementsScreen() {
  const router = useRouter();
  const { announcements, isLoading, isRefreshing, error, isOffline, refresh } = useAnnouncements();
  const [latest, ...earlier] = announcements;
  const loading = isLoading && !latest;

  return (
    <Screen
      tab
      refreshing={isRefreshing}
      onRefresh={refresh}
      header={<TabTitle title="News" subtitle="Announcements from the Society" />}
    >
      {isOffline && !loading && <OfflineNote />}

      {loading && (
        <>
          <Skeleton height={180} borderRadius={radius.hero} />
          <Skeleton height={110} borderRadius={radius.card} />
        </>
      )}

      {!loading && !latest && error && <LoadError message={error} onRetry={refresh} />}
      {!loading && !latest && !error && (
        <Card padded={false}>
          <EmptyState
            icon="megaphone"
            tone="ochre"
            title="No announcements"
            message="News from the Society will show here."
          />
        </Card>
      )}

      {latest && (
        <LatestAnnouncement
          announcement={latest}
          onPress={() => router.push(announcementHref(latest))}
        />
      )}

      {earlier.length > 0 && (
        <View style={styles.list}>
          <SectionHeader title="Earlier updates" />
          {earlier.map((announcement) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
              onPress={() => router.push(announcementHref(announcement))}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ list: { gap: spacing[3] } });
