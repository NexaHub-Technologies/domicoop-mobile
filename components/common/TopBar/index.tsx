import React from "react";
import { StyleSheet, View } from "react-native";
import { size, spacing } from "@/constants/theme";
import { IconButton } from "@/components/common/IconButton";
import { Text } from "@/components/common/Text";

interface TopBarProps {
  title: string;
  onBack?: () => void;
  /** A short label such as "1 of 4", or a button. */
  right?: React.ReactNode;
}

/** The bar at the top of every screen you can go back from. */
export const TopBar: React.FC<TopBarProps> = ({ title, onBack, right }) => (
  <View style={styles.bar}>
    <View style={styles.side}>
      {onBack && <IconButton icon="chevron-left" label="Back" onPress={onBack} />}
    </View>
    <Text
      variant="titleSm"
      align="center"
      numberOfLines={1}
      accessibilityRole="header"
      style={styles.title}
    >
      {title}
    </Text>
    <View style={[styles.side, styles.end]}>
      {typeof right === "string" ? (
        <Text variant="caption" weight="semibold" color="muted">
          {right}
        </Text>
      ) : (
        right
      )}
    </View>
  </View>
);

const styles = StyleSheet.create({
  bar: {
    minHeight: 72,
    paddingHorizontal: spacing[4],
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
  },
  side: { minWidth: size.touchMin },
  end: { alignItems: "flex-end" },
  title: { flex: 1 },
});
