import React from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing, type Palette } from "@/constants/theme";
import { Icon, type IconName } from "@/components/common/Icon";
import { Text } from "@/components/common/Text";

type NoticeTone = "warm" | "info" | "success" | "danger";

const TONES: Record<
  NoticeTone,
  { fill: keyof Palette; text: keyof Palette; border?: keyof Palette; icon: IconName }
> = {
  warm: { fill: "ochreTint", text: "ochreText", border: "ochreLine", icon: "clock" },
  info: { fill: "primaryTint", text: "primaryText", icon: "info" },
  success: { fill: "kolaTint", text: "kolaText", icon: "circle-check" },
  danger: { fill: "terracottaTint", text: "terracottaText", icon: "circle-alert" },
};

interface NoticeProps {
  tone?: NoticeTone;
  icon?: IconName;
  title?: string;
  message: string;
  /** Makes the whole notice tappable and adds a chevron. */
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const Notice: React.FC<NoticeProps> = ({
  tone = "info",
  icon,
  title,
  message,
  onPress,
  style,
}) => {
  const { colors } = useTheme();
  const look = TONES[tone];
  const box = [
    styles.box,
    { backgroundColor: colors[look.fill] },
    look.border && { borderWidth: 1, borderColor: colors[look.border] },
    style,
  ];
  const content = (
    <>
      <View style={styles.icon}>
        <Icon name={icon ?? look.icon} color={look.text} />
      </View>
      <View style={styles.text}>
        {!!title && (
          <Text variant="label" weight="bold" color={look.text}>
            {title}
          </Text>
        )}
        <Text variant="label" weight="regular" color={look.text} style={styles.message}>
          {message}
        </Text>
      </View>
      {onPress && (
        <View style={styles.icon}>
          <Icon name="chevron-right" size={18} color={look.text} />
        </View>
      )}
    </>
  );

  return onPress ? (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [box, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={box}>{content}</View>
  );
};

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
    paddingVertical: 14,
    paddingHorizontal: spacing[4],
    borderRadius: radius.button,
  },
  icon: { marginTop: 1 },
  text: { flex: 1, gap: 2 },
  message: { lineHeight: 20 },
  pressed: { opacity: 0.7 },
});
