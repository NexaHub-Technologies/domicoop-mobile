import React from "react";
import { StyleSheet, View } from "react-native";
import { spacing } from "@/constants/theme";
import { Text } from "@/components/common/Text";

interface TabTitleProps {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}

/** The big title at the top of a tab. */
export const TabTitle: React.FC<TabTitleProps> = ({ title, subtitle, right }) => (
  <View style={styles.row}>
    <View style={styles.text}>
      <Text variant="titleXl" accessibilityRole="header">
        {title}
      </Text>
      {!!subtitle && (
        <Text variant="body" color="muted">
          {subtitle}
        </Text>
      )}
    </View>
    {right}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing[3],
    paddingHorizontal: spacing[5],
    paddingTop: spacing[6],
    paddingBottom: spacing[4],
  },
  text: { flex: 1, gap: spacing[1] },
});
