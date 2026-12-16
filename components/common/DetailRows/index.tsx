import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { spacing, type Palette } from "@/constants/theme";
import { Card } from "@/components/common/Card";
import { Text } from "@/components/common/Text";
import { TextLink } from "@/components/common/TextLink";

export interface DetailRow {
  label: string;
  value: string;
  color?: keyof Palette;
  /** A button after the value, such as Copy. */
  action?: React.ReactNode;
}

interface DetailRowsProps {
  title?: string;
  action?: { label: string; onPress: () => void };
  rows: DetailRow[];
}

/** A card of "label … value" lines. */
export const DetailRows: React.FC<DetailRowsProps> = ({ title, action, rows }) => {
  const { colors } = useTheme();
  return (
    <Card padded={false} style={styles.card}>
      {title && (
        <View style={styles.head}>
          <Text variant="titleSm" accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {action && <TextLink title={action.label} onPress={action.onPress} variant="label" />}
        </View>
      )}
      {rows.map((row, index) => (
        <View
          key={row.label}
          style={[
            styles.row,
            (index > 0 || title) && [styles.divided, { borderTopColor: colors.divider }],
          ]}
        >
          <Text variant="body" color="muted" style={styles.label}>
            {row.label}
          </Text>
          <Text
            variant="body"
            weight="semibold"
            color={row.color}
            align="right"
            selectable
            style={styles.value}
          >
            {row.value || "—"}
          </Text>
          {row.action}
        </View>
      ))}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing[4], paddingVertical: 6 },
  head: { flexDirection: "row", alignItems: "center", minHeight: 44, gap: spacing[3] },
  title: { flex: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: 10,
    minHeight: 44,
  },
  divided: { borderTopWidth: 1 },
  label: { flexShrink: 1, maxWidth: "45%" },
  value: { flex: 1 },
});
