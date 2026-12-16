import React from "react";
import { StyleSheet, View } from "react-native";
import { spacing } from "@/constants/theme";
import { Card } from "@/components/common/Card";
import { Text } from "@/components/common/Text";
import { FundSplit, fundTotal } from "@/components/savings/FundSplit";
import type { ContributionAllocation } from "@/lib/utils/contributionAllocation";
import { formatMoney } from "@/lib/utils/format";

/** How this year's contributions are shared between the funds. */
export const AllocationCard: React.FC<{ allocation: ContributionAllocation }> = ({
  allocation,
}) => {
  const total = fundTotal(allocation);
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Text variant="titleSm" accessibilityRole="header">
          This year’s allocation
        </Text>
        {total > 0 && (
          <Text variant="label" color="primaryText">
            {formatMoney(total)}
          </Text>
        )}
      </View>
      {total > 0 ? (
        <FundSplit allocation={allocation} />
      ) : (
        <Text variant="body" color="muted">
          No contributions yet this year. Make one to see how it is shared between the funds.
        </Text>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { gap: 14, padding: 18 },
  head: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: spacing[3],
  },
});
