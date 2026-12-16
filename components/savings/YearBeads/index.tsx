import React from "react";
import { StyleSheet, View } from "react-native";
import { spacing } from "@/constants/theme";
import { BeadLegend, BeadString, type BeadState } from "@/components/common/BeadString";
import { Text } from "@/components/common/Text";
import type { Contribution } from "@/lib/types/contributions";
import { formatMonth } from "@/lib/utils/format";

const WORDS: Record<BeadState, string> = {
  paid: "paid",
  pending: "pending",
  grace: "grace",
  none: "not yet",
};

/** Which months of the year have a contribution, as twelve beads on a cord. */
export const YearBeads: React.FC<{ year: number; contributions: Contribution[] }> = ({
  year,
  contributions,
}) => {
  const months = Array.from({ length: 12 }, (_, index) => {
    const month = `${year}-${String(index + 1).padStart(2, "0")}`;
    const inMonth = contributions.filter((contribution) => contribution.month === month);
    const state: BeadState = inMonth.some((contribution) => contribution.status === "verified")
      ? "paid"
      : inMonth.some((contribution) => contribution.status === "pending")
        ? "pending"
        : "none";
    return { state, name: formatMonth(month, { month: "long" }) };
  });
  const paid = months.filter((month) => month.state === "paid").length;

  return (
    <View style={styles.container}>
      <View style={styles.head}>
        <Text variant="body" weight="semibold">
          {year} at a glance
        </Text>
        <Text variant="caption" color="muted">
          {paid} of 12 months
        </Text>
      </View>
      <BeadString
        beads={months.map((month) => ({ state: month.state, label: month.name.slice(0, 1) }))}
        accessibilityLabel={`${year}: ${months.map((month) => `${month.name} ${WORDS[month.state]}`).join(", ")}`}
      />
      <BeadLegend
        items={[
          { state: "paid", label: "Paid" },
          { state: "pending", label: "Pending" },
          { state: "none", label: "Not yet" },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: spacing[3] },
  head: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
});
