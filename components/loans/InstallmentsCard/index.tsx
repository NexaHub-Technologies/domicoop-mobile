import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Badge, type BadgeStatus } from "@/components/common/Badge";
import { BeadString, type BeadState } from "@/components/common/BeadString";
import { Card } from "@/components/common/Card";
import { Text } from "@/components/common/Text";
import { TextLink } from "@/components/common/TextLink";
import type { ApiLoanInstallment } from "@/lib/types/loans";
import { formatDate, formatMoney } from "@/lib/utils/format";

const STATUS: Record<ApiLoanInstallment["status"], { label: string; badge: BadgeStatus }> = {
  paid: { label: "PAID", badge: "success" },
  late: { label: "LATE", badge: "loan" },
  pending: { label: "PENDING", badge: "neutral" },
};

const letterOf = (date: Date) => date.toLocaleDateString("en-GB", { month: "narrow" });

interface InstallmentsCardProps {
  installments: ApiLoanInstallment[];
  graceMonths: number;
}

/** The schedule the borrower signed: a bead a month, and the next one due. */
export const InstallmentsCard: React.FC<InstallmentsCardProps> = ({ installments, graceMonths }) => {
  const { colors } = useTheme();
  const [showAll, setShowAll] = useState(false);

  const rows = [...installments].sort((a, b) => a.installment_no - b.installment_no);
  const next = rows.find((row) => row.status !== "paid");
  const paid = rows.filter((row) => row.status === "paid").length;

  const grace = Array.from({ length: graceMonths }, (_, index) => {
    const month = new Date(rows[0].due_on);
    // The first of the month, so that a short month can't push the date on.
    month.setDate(1);
    month.setMonth(month.getMonth() - graceMonths + index);
    return { state: "grace" as BeadState, label: letterOf(month) };
  });
  const beads = rows.map((row) => ({
    state: (row.status === "paid"
      ? "paid"
      : row === next || row.status === "late"
        ? "pending"
        : "none") as BeadState,
    label: letterOf(new Date(row.due_on)),
  }));
  const count = `${paid} of ${rows.length} paid`;

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Text variant="titleSm" accessibilityRole="header" style={styles.title}>
          Repayment schedule
        </Text>
        <Text variant="caption" color="muted">
          {count}
        </Text>
      </View>
      <BeadString dense beads={[...grace, ...beads]} accessibilityLabel={count} />
      {next && (
        <View style={[styles.next, { backgroundColor: colors.ochreTint }]}>
          <Text variant="label" weight="regular" color="ochreText" style={styles.title}>
            {next.status === "late" ? "Late" : "Next"}: {formatDate(next.due_on)}
          </Text>
          <Text variant="bodyLg" weight="bold" color="ochreText">
            {formatMoney(Number(next.amount))}
          </Text>
        </View>
      )}
      {showAll &&
        rows.map((row) => (
          <View key={row.installment_no} style={[styles.row, { borderTopColor: colors.divider }]}>
            <View style={styles.title}>
              <Text variant="body">
                {row.installment_no}.{" "}
                {new Date(row.due_on).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
              </Text>
            </View>
            <Text variant="body" weight="semibold">
              {formatMoney(Number(row.amount))}
            </Text>
            <Badge label={STATUS[row.status].label} status={STATUS[row.status].badge} />
          </View>
        ))}
      <TextLink
        title={showAll ? "Show less" : `Show all ${rows.length} payments`}
        onPress={() => setShowAll((current) => !current)}
        style={styles.more}
      />
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { gap: 14, paddingBottom: spacing[2] },
  head: { flexDirection: "row", alignItems: "baseline", gap: spacing[3] },
  title: { flex: 1 },
  next: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: spacing[3],
    paddingHorizontal: 14,
    borderRadius: radius.input,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    borderTopWidth: 1,
    paddingTop: spacing[3],
  },
  more: { alignSelf: "center" },
});
