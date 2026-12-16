import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size, spacing, type Palette } from "@/constants/theme";
import { Text } from "@/components/common/Text";

export type BeadState = "paid" | "pending" | "grace" | "none";

const LOOK: Record<BeadState, { fill: keyof Palette; ring: keyof Palette }> = {
  paid: { fill: "primary", ring: "primary" },
  pending: { fill: "ochreTint", ring: "ochre" },
  grace: { fill: "kolaTint", ring: "kola" },
  none: { fill: "surface", ring: "lineStrong" },
};

export const Bead: React.FC<{ state: BeadState; dense?: boolean }> = React.memo(function Bead({
  state,
  dense = false,
}) {
  const { colors } = useTheme();
  const d = dense ? 16 : size.bead;
  return (
    <View
      style={{
        width: d,
        height: d,
        borderRadius: radius.pill,
        borderWidth: 3,
        backgroundColor: colors[LOOK[state].fill],
        borderColor: colors[LOOK[state].ring],
      }}
    />
  );
});

export const BeadString: React.FC<{
  beads: { state: BeadState; label?: string }[];
  accessibilityLabel: string;
  dense?: boolean;
}> = React.memo(function BeadString({ beads, accessibilityLabel, dense = false }) {
  const { colors } = useTheme();
  const rows: (typeof beads)[] = [];
  for (let i = 0; i < beads.length; i += 12) rows.push(beads.slice(i, i + 12));
  const d = dense ? 16 : size.bead;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={styles.rows}
    >
      {rows.map((row, r) => (
        <View key={r} style={styles.row}>
          <View
            style={[
              styles.cord,
              {
                top: d / 2 - 1,
                backgroundColor: colors.lineStrong,
                right: `${100 - (row.length / 12) * 100}%`,
              },
            ]}
          />
          {row.map((bead, i) => (
            <View key={i} style={styles.cell}>
              <Bead state={bead.state} dense={dense} />
              {bead.label !== undefined && (
                <Text
                  variant="micro"
                  weight="semibold"
                  color="muted"
                  maxFontSizeMultiplier={1.2}
                  style={styles.label}
                >
                  {bead.label}
                </Text>
              )}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
});

export const BeadLegend: React.FC<{ items: { state: BeadState; label: string }[] }> = React.memo(
  function BeadLegend({ items }) {
    return (
      <View style={styles.legend}>
        {items.map((item) => (
          <View key={item.state} style={styles.legendItem}>
            <View style={styles.legendBead}>
              <Bead state={item.state} dense />
            </View>
            <Text variant="caption" color="muted">
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  rows: { gap: spacing[3] },
  row: { flexDirection: "row" },
  cord: { position: "absolute", left: 10, height: 2 },
  cell: { width: `${100 / 12}%`, alignItems: "center", gap: 6 },
  label: { fontSize: 10, lineHeight: 12, letterSpacing: 0 },
  legend: { flexDirection: "row", flexWrap: "wrap", columnGap: spacing[4], rowGap: spacing[2] },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendBead: { transform: [{ scale: 0.75 }] },
});
