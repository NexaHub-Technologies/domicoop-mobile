import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, sharedStyles as S, size, spacing, type Palette } from "@/constants/theme";
import {
  Badge,
  BeadLegend,
  BeadString,
  ListRow,
  Text,
  type BadgeStatus,
  type BeadState,
} from "@/components/ui";
import type { Contribution, ContributionStatus } from "@/lib/types/contributions";
import type { ContributionAllocation } from "@/lib/utils/contributionAllocation";
import { formatDate, formatMoney, formatMonth } from "@/lib/utils/format";

export function AllocationBar({
  parts,
}: {
  parts: { label: string; amount: number; color: keyof Palette; note?: string }[];
}) {
  const { colors } = useTheme();
  const total = parts.reduce((sum, p) => sum + p.amount, 0);
  return (
    <View style={S.gap4}>
      <View
        style={[S.row, S.hidden, styles.allocBar]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {total > 0 ? (
          parts
            .filter((p) => p.amount > 0)
            .map((p) => (
              <View key={p.label} style={{ flex: p.amount, backgroundColor: colors[p.color] }} />
            ))
        ) : (
          <View style={[S.flex, { backgroundColor: colors.divider }]} />
        )}
      </View>
      <View style={[S.row, S.wrap, { rowGap: spacing[3] }]}>
        {parts.map((p) => (
          <View key={p.label} style={[S.row, styles.allocItem]}>
            <View style={[styles.swatch, { backgroundColor: colors[p.color] }]} />
            <View style={S.flex}>
              <Text variant="caption" color="muted">
                {p.label}
              </Text>
              <Text variant="body" weight="semibold">
                {formatMoney(p.amount)}
              </Text>
              {!!p.note && (
                <Text variant="caption" color="muted">
                  {p.note}
                </Text>
              )}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

export const FUNDS: { key: keyof ContributionAllocation; label: string; color: keyof Palette }[] = [
  { key: "shares", label: "Shares", color: "primary" },
  { key: "social", label: "Social", color: "terracotta" },
  { key: "savings", label: "Savings", color: "kola" },
  { key: "deposit", label: "Deposit", color: "ochre" },
];

export const fundTotal = (allocation: ContributionAllocation) =>
  FUNDS.reduce((sum, f) => sum + allocation[f.key], 0);

export const FundSplit = ({ allocation }: { allocation: ContributionAllocation }) => (
  <AllocationBar
    parts={FUNDS.map((f) => ({ label: f.label, color: f.color, amount: allocation[f.key] }))}
  />
);

export const CONTRIBUTION_STATUS: Record<
  ContributionStatus,
  { label: string; badge: BadgeStatus }
> = {
  verified: { label: "Verified", badge: "success" },
  pending: { label: "Pending", badge: "pending" },
  rejected: { label: "Failed", badge: "loan" },
};

export const MonthTile = React.memo(function MonthTile({ month }: { month: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.tile, S.center, { backgroundColor: colors.primaryTint }]}>
      <Text
        variant="titleSm"
        color="primaryText"
        maxFontSizeMultiplier={1.1}
        style={styles.tileText}
      >
        {formatMonth(month, { month: "short" }).slice(0, 3).toUpperCase()}
      </Text>
    </View>
  );
});

export const ContributionRow = React.memo(function ContributionRow({
  contribution,
  named = false,
  onPress,
}: {
  contribution: Contribution;
  named?: boolean;
  onPress: () => void;
}) {
  const status = CONTRIBUTION_STATUS[contribution.status];
  const title = named
    ? `${formatMonth(contribution.month, { month: "long" })} contribution`
    : formatMonth(contribution.month);
  const date = formatDate(contribution.created_at);
  const amount = formatMoney(contribution.amount, {
    signed: named && contribution.status === "verified",
  });
  return (
    <ListRow
      leading={<MonthTile month={contribution.month} />}
      title={title}
      subtitle={contribution.status === "verified" ? `Paid ${date}` : date}
      trailing={
        <View style={[S.alignEnd, S.gap1]}>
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
});

const BEAD_WORDS: Record<BeadState, string> = {
  paid: "paid",
  pending: "pending",
  grace: "grace",
  none: "not yet",
};

export function YearBeads({
  year,
  contributions,
}: {
  year: number;
  contributions: Contribution[];
}) {
  const months = Array.from({ length: 12 }, (_, i) => {
    const month = `${year}-${String(i + 1).padStart(2, "0")}`;
    const inMonth = contributions.filter((c) => c.month === month);
    const state: BeadState = inMonth.some((c) => c.status === "verified")
      ? "paid"
      : inMonth.some((c) => c.status === "pending")
        ? "pending"
        : "none";
    return { state, name: formatMonth(month, { month: "long" }) };
  });
  const paid = months.filter((m) => m.state === "paid").length;
  return (
    <View style={S.gap3}>
      <View style={S.rowBaseline}>
        <Text variant="body" weight="semibold">
          {year} at a glance
        </Text>
        <Text variant="caption" color="muted">
          {paid} of 12 months
        </Text>
      </View>
      <BeadString
        beads={months.map((m) => ({ state: m.state, label: m.name.slice(0, 1) }))}
        accessibilityLabel={`${year}: ${months.map((m) => `${m.name} ${BEAD_WORDS[m.state]}`).join(", ")}`}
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
}

const styles = StyleSheet.create({
  allocBar: { height: 12, gap: 3, borderRadius: 6 },
  allocItem: { width: "50%", gap: 10, paddingRight: spacing[2] },
  swatch: { width: 10, height: 10, marginTop: 4, borderRadius: radius.xs },
  tile: { width: size.iconTile, height: size.iconTile, borderRadius: radius.md },
  tileText: { fontSize: 12, lineHeight: 16, letterSpacing: 0 },
});
