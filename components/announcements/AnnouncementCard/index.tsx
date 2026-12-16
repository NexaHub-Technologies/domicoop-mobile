import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Card } from "@/components/common/Card";
import { KenteStripe } from "@/components/common/KenteStripe";
import { Text } from "@/components/common/Text";
import type { Notification } from "@/lib/types/notifications";
import { formatDate } from "@/lib/utils/format";

interface AnnouncementCardProps {
  announcement: Notification;
  onPress: () => void;
}

/** The newest announcement, on the screen's night card. */
export const LatestAnnouncement: React.FC<AnnouncementCardProps> = ({ announcement, onPress }) => {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card tone="night" padded={false} style={styles.night}>
        <KenteStripe on="night" />
        <View style={styles.nightBody}>
          <View style={[styles.tag, { backgroundColor: colors.goldOnNight }]}>
            <Text variant="micro" color="onOchre">
              LATEST
            </Text>
          </View>
          <Text variant="titleMd" color="onNight">
            {announcement.title}
          </Text>
          <Text variant="body" color="onNightMuted" numberOfLines={4}>
            {announcement.message}
          </Text>
          <Text variant="caption" color="onNightMuted">
            Posted {formatDate(announcement.timestamp)}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
};

export const AnnouncementCard: React.FC<AnnouncementCardProps> = ({ announcement, onPress }) => {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card style={styles.card}>
        <View style={[styles.bar, { backgroundColor: colors.primary }]} />
        <View style={styles.text}>
          <Text variant="caption" color="muted">
            {formatDate(announcement.timestamp)}
          </Text>
          <Text variant="bodyLg" weight="semibold">
            {announcement.title}
          </Text>
          <Text
            variant="label"
            weight="regular"
            color="muted"
            numberOfLines={3}
            style={styles.message}
          >
            {announcement.message}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  night: { borderRadius: radius.hero },
  nightBody: { padding: spacing[5], gap: 10 },
  tag: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  card: { flexDirection: "row", gap: 14 },
  bar: { width: 6, borderRadius: radius.xs },
  text: { flex: 1, gap: 6 },
  message: { lineHeight: 20 },
  pressed: { opacity: 0.85 },
});
