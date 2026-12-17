import React from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { radius, sharedStyles as S } from "@/constants/theme";
import { AnnouncementCard, LatestAnnouncement } from "@/components/features/app";
import { AsyncState, Screen, SectionHeader, Skeleton, TabTitle } from "@/components/ui";
import { announcementHref, useAnnouncements } from "@/hooks/useQueries";
export default React.memo(function AnnouncementsScreen() {
  const router = useRouter();
  const { announcements, isLoading, isRefreshing, error, isOffline, refresh } = useAnnouncements();
  const [latest, ...earlier] = announcements;

  return (
    <Screen
      tab
      refreshing={isRefreshing}
      onRefresh={refresh}
      header={<TabTitle title="News" subtitle="Announcements from the Society" />}
    >
      <AsyncState
        loading={isLoading && !latest}
        skeleton={
          <>
            <Skeleton height={180} borderRadius={radius.hero} />
            <Skeleton height={110} borderRadius={radius.card} />
          </>
        }
        error={!latest ? error : null}
        onRetry={refresh}
        offline={isOffline}
        empty={!latest}
        emptyProps={{
          icon: "megaphone",
          tone: "ochre",
          title: "No announcements",
          message: "News from the Society will show here.",
        }}
      >
        {latest && (
          <LatestAnnouncement
            announcement={latest}
            onPress={() => router.push(announcementHref(latest))}
          />
        )}
        {earlier.length > 0 && (
          <View style={S.gap3}>
            <SectionHeader title="Earlier updates" />
            {earlier.map((a) => (
              <AnnouncementCard
                key={a.id}
                announcement={a}
                onPress={() => router.push(announcementHref(a))}
              />
            ))}
          </View>
        )}
      </AsyncState>
    </Screen>
  );
});
