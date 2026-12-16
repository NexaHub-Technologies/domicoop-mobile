import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size, type Palette } from "@/constants/theme";
import { Icon, type IconName } from "@/components/common/Icon";
import { Text } from "@/components/common/Text";

interface IconButtonProps {
  icon: IconName;
  /** Read aloud by screen readers, as the button has no words. */
  label: string;
  onPress: () => void;
  color?: keyof Palette;
  /** A small number on the corner, hidden at zero. */
  count?: number;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  label,
  onPress,
  color = "ink",
  count = 0,
}) => {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.surface, borderColor: colors.line },
        pressed && styles.pressed,
      ]}
    >
      <Icon name={icon} color={color} />
      {count > 0 && (
        <View
          style={[styles.count, { backgroundColor: colors.terracotta, borderColor: colors.sand }]}
        >
          <Text variant="micro" color="onPrimary" maxFontSizeMultiplier={1.2}>
            {count > 99 ? "99+" : count}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: size.touchMin,
    height: size.touchMin,
    borderRadius: radius.input,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.7 },
  count: {
    position: "absolute",
    top: -5,
    right: -5,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
