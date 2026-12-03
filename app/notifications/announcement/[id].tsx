import React from "react";
import { StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { radius, spacing } from "@/constants/theme";
import { Card } from "@/components/common/Card";
import { KenteStripe } from "@/components/common/KenteStripe";
import { Screen } from "@/components/common/Screen";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";
import { getRelativeTime } from "@/lib/types/notifications";

export default function AnnouncementDetailScreen() {
  const router = useRouter();
  const { title, message, timestamp } = useLocalSearchParams<{
    id: string;
    title: string;
    message: string;
    timestamp: string;
  }>();

  const date = timestamp
    ? new Date(timestamp).toLocaleDateString("en-NG", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <Screen header={<TopBar title="Announcement" onBack={() => router.back()} />}>
      <Card tone="night" padded={false} style={styles.hero}>
        <KenteStripe on="night" />
        <View style={styles.heroBody}>
          <Text variant="eyebrow" color="goldOnNight">
            From the Society
          </Text>
          <Text variant="titleMd" color="onNight">
            {title || "Announcement"}
          </Text>
          {timestamp && (
            <Text variant="caption" color="onNightMuted">
              {getRelativeTime(timestamp)} · {date}
            </Text>
          )}
        </View>
      </Card>
      <Card style={styles.body}>
        <Text variant="bodyLg">{message || "No content available."}</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.hero },
  heroBody: { padding: spacing[5], gap: spacing[2] },
  body: { padding: spacing[5] },
});
