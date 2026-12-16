import React from "react";
import { StyleSheet, View } from "react-native";
import { spacing } from "@/constants/theme";
import { Text } from "@/components/common/Text";
import { TextLink } from "@/components/common/TextLink";

interface SectionHeaderProps {
  title: string;
  action?: { label: string; onPress: () => void };
  /** Small text on the right when there is no action. */
  note?: string;
}

/** The small capital heading above a group of cards. */
export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, action, note }) => (
  <View style={styles.row}>
    <Text variant="eyebrow" color="muted" accessibilityRole="header" style={styles.title}>
      {title}
    </Text>
    {action ? (
      <TextLink title={action.label} onPress={action.onPress} variant="label" style={styles.link} />
    ) : (
      !!note && (
        <Text variant="caption" color="muted">
          {note}
        </Text>
      )
    )}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[3],
  },
  title: { flexShrink: 1 },
  // The line stays short; hitSlop on the link keeps it easy to tap.
  link: { minHeight: 28 },
});
