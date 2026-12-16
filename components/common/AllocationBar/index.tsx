import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing, type Palette } from "@/constants/theme";
import { Text } from "@/components/common/Text";
import { formatMoney } from "@/lib/utils/format";

interface AllocationBarProps {
  parts: { label: string; amount: number; color: keyof Palette; note?: string }[];
}

/** How money is split between the funds: a coloured bar with a key below it. */
export const AllocationBar: React.FC<AllocationBarProps> = ({ parts }) => {
  const { colors } = useTheme();
  const total = parts.reduce((sum, part) => sum + part.amount, 0);

  return (
    <View style={styles.container}>
      <View
        style={styles.bar}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {total > 0 ? (
          parts
            .filter((part) => part.amount > 0)
            .map((part) => (
              <View
                key={part.label}
                style={{ flex: part.amount, backgroundColor: colors[part.color] }}
              />
            ))
        ) : (
          <View style={[styles.empty, { backgroundColor: colors.divider }]} />
        )}
      </View>
      <View style={styles.legend}>
        {parts.map((part) => (
          <View key={part.label} style={styles.item}>
            <View style={[styles.swatch, { backgroundColor: colors[part.color] }]} />
            <View style={styles.itemText}>
              <Text variant="caption" color="muted">
                {part.label}
              </Text>
              <Text variant="body" weight="semibold">
                {formatMoney(part.amount)}
              </Text>
              {!!part.note && (
                <Text variant="caption" color="muted">
                  {part.note}
                </Text>
              )}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: spacing[4] },
  bar: { flexDirection: "row", height: 12, gap: 3, borderRadius: 6, overflow: "hidden" },
  empty: { flex: 1 },
  legend: { flexDirection: "row", flexWrap: "wrap", rowGap: spacing[3] },
  item: { width: "50%", flexDirection: "row", gap: 10, paddingRight: spacing[2] },
  itemText: { flex: 1 },
  swatch: { width: 10, height: 10, marginTop: 4, borderRadius: radius.xs },
});
