import React from "react";
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { size, type Palette, type TextVariant } from "@/constants/theme";
import { Text } from "@/components/common/Text";

interface TextLinkProps {
  title: string;
  onPress: () => void;
  color?: keyof Palette;
  variant?: TextVariant;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** A tappable word or two, still 44 tall so it is easy to hit. */
export const TextLink: React.FC<TextLinkProps> = ({
  title,
  onPress,
  color = "primaryText",
  variant = "body",
  disabled = false,
  accessibilityLabel,
  style,
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
    accessibilityState={{ disabled }}
    disabled={disabled}
    onPress={onPress}
    hitSlop={8}
    style={({ pressed }) => [
      styles.base,
      pressed && styles.pressed,
      disabled && styles.disabled,
      style,
    ]}
  >
    <Text variant={variant} weight="semibold" color={color}>
      {title}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  base: { minHeight: size.touchMin, justifyContent: "center" },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.45 },
});
