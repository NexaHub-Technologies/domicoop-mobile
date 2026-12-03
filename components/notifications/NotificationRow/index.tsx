import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import type { IconName } from "@/components/common/Icon";
import { IconTile, type Tone } from "@/components/common/IconTile";
import { Text } from "@/components/common/Text";
import { TextLink } from "@/components/common/TextLink";
import { getRelativeTime, type Notification, type NotificationType } from "@/lib/types/notifications";

const LOOK: Record<NotificationType, { icon: IconName; tone: Tone }> = {
  loan: { icon: "credit-card", tone: "terracotta" },
  contribution: { icon: "wallet", tone: "primary" },
  dividend: { icon: "hand-coins", tone: "kola" },
  security: { icon: "shield", tone: "neutral" },
  meeting: { icon: "calendar", tone: "ochre" },
  announcement: { icon: "megaphone", tone: "primary" },
};

interface NotificationRowProps {
  notification: Notification;
  onPress: () => void;
  onActionPress: (route: string) => void;
}

/** One notification in a list. Put it inside a ListCard. */
export const NotificationRow: React.FC<NotificationRowProps> = ({ notification, onPress, onActionPress }) => {
  const { colors } = useTheme();
  const { title, message, timestamp, isRead, type, action } = notification;
  const look = LOOK[type] ?? LOOK.announcement;

  return (
    <View style={!isRead && { backgroundColor: colors.ochreTint }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${isRead ? "" : "Unread. "}${title}. ${message}`}
        onPress={onPress}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <IconTile icon={look.icon} tone={look.tone} />
        <View style={styles.text}>
          <View style={styles.head}>
            <Text variant="body" weight="semibold" style={styles.title}>
              {title}
            </Text>
            <Text variant="caption" color="muted">
              {getRelativeTime(timestamp)}
            </Text>
          </View>
          <Text variant="label" weight="regular" color="muted" style={styles.message}>
            {message}
          </Text>
        </View>
        {!isRead && <View style={[styles.dot, { backgroundColor: colors.terracotta }]} />}
      </Pressable>
      {action && (
        <TextLink title={action.label} onPress={() => onActionPress(action.route)} style={styles.action} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing[3], paddingVertical: 14, paddingHorizontal: spacing[4] },
  text: { flex: 1, gap: 3 },
  head: { flexDirection: "row", gap: spacing[2] },
  title: { flex: 1 },
  message: { lineHeight: 19 },
  dot: { width: 8, height: 8, marginTop: 6, borderRadius: radius.pill },
  // Lines up with the text beside the icon.
  action: { marginLeft: spacing[4] + 40 + spacing[3], marginBottom: spacing[2] },
  pressed: { opacity: 0.6 },
});
