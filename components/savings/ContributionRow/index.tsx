import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size } from "@/constants/theme";
import { Badge, type BadgeStatus } from "@/components/common/Badge";
import { ListRow } from "@/components/common/ListRow";
import { Text } from "@/components/common/Text";
import type { Contribution, ContributionStatus } from "@/lib/types/contributions";
import { formatDate, formatMoney, formatMonth } from "@/lib/utils/format";

export const CONTRIBUTION_STATUS: Record<ContributionStatus, { label: string; badge: BadgeStatus }> = {
  verified: { label: "Verified", badge: "success" },
  pending: { label: "Pending", badge: "pending" },
  rejected: { label: "Failed", badge: "loan" },
};

interface ContributionRowProps {
  contribution: Contribution;
  /** "November contribution" instead of "November 2026". */
  named?: boolean;
  onPress: () => void;
}

/** One contribution in a list. Put it inside a ListCard. */
export const ContributionRow: React.FC<ContributionRowProps> = ({ contribution, named = false, onPress }) => {
  const status = CONTRIBUTION_STATUS[contribution.status];
  const title = named
    ? `${formatMonth(contribution.month, { month: "long" })} contribution`
    : formatMonth(contribution.month);
  const date = formatDate(contribution.created_at);
  const amount = formatMoney(contribution.amount, { signed: named && contribution.status === "verified" });

  return (
    <ListRow
      leading={<MonthTile month={contribution.month} />}
      title={title}
      subtitle={contribution.status === "verified" ? `Paid ${date}` : date}
      trailing={
        <View style={styles.trailing}>
          <Text variant="body" weight="semibold">
            {amount}
          </Text>
          <Badge label={status.label} status={status.badge} />
        </View>
      }
      chevron={false}
      onPress={onPress}
      accessibilityLabel={`${title}, ${date}, ${formatMoney(contribution.amount)}, ${status.label}`}
    />
  );
};

/** A cobalt tile with the month's first three letters. */
export const MonthTile: React.FC<{ month: string }> = ({ month }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.tile, { backgroundColor: colors.primaryTint }]}>
      <Text variant="titleSm" color="primaryText" maxFontSizeMultiplier={1.1} style={styles.tileText}>
        {formatMonth(month, { month: "short" }).slice(0, 3).toUpperCase()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  trailing: { alignItems: "flex-end", gap: 4 },
  tile: {
    width: size.iconTile,
    height: size.iconTile,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  tileText: { fontSize: 12, lineHeight: 16, letterSpacing: 0 },
});
