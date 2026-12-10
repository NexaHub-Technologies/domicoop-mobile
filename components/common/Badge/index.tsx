import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius } from "@/constants/theme";
import { Icon, type IconName } from "@/components/common/Icon";
import { TONES, type Tone } from "@/components/common/IconTile";
import { Text } from "@/components/common/Text";

export type BadgeStatus = "success" | "pending" | "info" | "neutral" | "loan";

const STATUS_TONE: Record<BadgeStatus, Tone> = {
  success: "kola",
  pending: "ochre",
  info: "primary",
  neutral: "neutral",
  loan: "terracotta",
};

export const Badge: React.FC<{ label: string; status?: BadgeStatus; icon?: IconName }> = React.memo(
  function Badge({ label, status = "neutral", icon }) {
    const { colors } = useTheme();
    const tone = TONES[STATUS_TONE[status]];
    return (
      <View style={[styles.badge, { backgroundColor: colors[tone.fill] }]}>
        {icon && <Icon name={icon} size={12} color={tone.text} strokeWidth={2.5} />}
        <Text variant="micro" color={tone.text}>
          {label}
        </Text>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
});
