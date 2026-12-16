import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size as sizes, spacing, type Palette } from "@/constants/theme";
import { Icon, type IconName } from "@/components/common/Icon";
import { Text } from "@/components/common/Text";

type ButtonVariant =
  "primary" | "secondary" | "night" | "danger" | "terracotta" | "onPrimary" | "ghost";

interface ButtonProps {
  title: string;
  onPress: () => void;
  /**
   * primary: the one main action on a screen. danger: deletes something or signs out.
   * terracotta: pays a loan. onPrimary: a white button on a cobalt card.
   */
  variant?: ButtonVariant;
  /** sm is 44 tall, md is 56. */
  size?: "sm" | "md";
  disabled?: boolean;
  loading?: boolean;
  icon?: IconName;
  iconPosition?: "left" | "right";
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const VARIANTS: Record<
  ButtonVariant,
  { fill: keyof Palette | null; text: keyof Palette; border?: keyof Palette }
> = {
  primary: { fill: "primary", text: "onPrimary" },
  secondary: { fill: "surface", text: "ink", border: "line" },
  night: { fill: "night", text: "onNight" },
  danger: { fill: "terracottaTint", text: "terracottaText" },
  terracotta: { fill: "terracotta", text: "onPrimary" },
  onPrimary: { fill: "onPrimary", text: "primary" },
  ghost: { fill: null, text: "primaryText" },
};

export const Button: React.FC<ButtonProps> = React.memo(function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  icon,
  iconPosition = "left",
  fullWidth = false,
  style,
  testID,
}) {
  const { colors } = useTheme();
  const look = VARIANTS[variant];
  const inactive = disabled || loading;
  const iconElement = icon && !loading && <Icon name={icon} size={18} color={look.text} />;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        size === "sm" ? styles.small : styles.medium,
        look.fill && { backgroundColor: colors[look.fill] },
        look.border && { borderWidth: 1, borderColor: colors[look.border] },
        fullWidth && styles.fullWidth,
        pressed && styles.pressed,
        inactive && styles.inactive,
        style,
      ]}
    >
      <View style={styles.content}>
        {loading && <ActivityIndicator size="small" color={colors[look.text]} />}
        {iconPosition === "left" && iconElement}
        <Text
          variant="bodyLg"
          weight="semibold"
          color={look.text}
          align="center"
          style={size === "sm" ? styles.smallText : styles.text}
        >
          {loading ? "Loading..." : title}
        </Text>
        {iconPosition === "right" && iconElement}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center" },
  medium: {
    minHeight: sizes.buttonHeight,
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[2],
    borderRadius: radius.button,
  },
  small: {
    minHeight: sizes.touchMin,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[1],
    borderRadius: radius.input,
  },
  fullWidth: { width: "100%" },
  pressed: { opacity: 0.85 },
  inactive: { opacity: 0.45 },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
  },
  text: { fontSize: 16, lineHeight: 22, flexShrink: 1 },
  smallText: { fontSize: 14, lineHeight: 20, flexShrink: 1 },
});
