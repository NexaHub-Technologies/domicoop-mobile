import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Text } from "@/components/common/Text";

interface RadioCardProps {
  title: string;
  subtitle: string;
  selected: boolean;
  onSelect: () => void;
  /** A picture before the text. With one, the dot moves to the end. */
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
}

/** One choice of a few, as a card with a radio dot. */
export const RadioCard: React.FC<RadioCardProps> = ({
  title,
  subtitle,
  selected,
  onSelect,
  leading,
  trailing,
}) => {
  const { colors } = useTheme();
  const dot = (
    <View style={[styles.dot, { borderColor: selected ? colors.primary : colors.controlLine }]}>
      {selected && <View style={[styles.dotFill, { backgroundColor: colors.primary }]} />}
    </View>
  );

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onSelect}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: selected ? colors.primary : colors.line,
          borderWidth: selected ? 1.5 : 1,
        },
        pressed && styles.pressed,
      ]}
    >
      {leading ?? dot}
      <View style={styles.text}>
        <Text variant="bodyLg" weight="semibold">
          {title}
        </Text>
        <Text variant="caption" color="muted">
          {subtitle}
        </Text>
      </View>
      {trailing}
      {leading && dot}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: 14,
    paddingHorizontal: spacing[4],
    borderRadius: radius.card,
  },
  text: { flex: 1, gap: 2 },
  dot: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  dotFill: { width: 12, height: 12, borderRadius: radius.pill },
  pressed: { opacity: 0.7 },
});
