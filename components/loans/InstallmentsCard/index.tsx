import React, { useMemo, useState } from "react";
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

const NARROW_MONTH_FMT = new Intl.DateTimeFormat("en-GB", { month: "narrow" });
const LONG_MONTH_FMT = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

export const InstallmentsCard: React.FC<{
  installments: ApiLoanInstallment[];
  graceMonths: number;
}> = React.memo(function InstallmentsCard({ installments, graceMonths }) {
  const { colors } = useTheme();
  const [showAll, setShowAll] = useState(false);

  const { rows, next, allBeads, count } = useMemo(() => {
    const sorted = [...installments].sort((a, b) => a.installment_no - b.installment_no);
    const nextRow = sorted.find((r) => r.status !== "paid");
    const paid = sorted.filter((r) => r.status === "paid").length;
    const grace =
      sorted.length > 0
        ? Array.from({ length: graceMonths }, (_, i) => {
            const m = new Date(sorted[0].due_on);
            m.setDate(1);
            m.setMonth(m.getMonth() - graceMonths + i);
            return { state: "grace" as BeadState, label: NARROW_MONTH_FMT.format(m) };
          })
        : [];
    const beads = sorted.map((r) => ({
      state: (r.status === "paid"
        ? "paid"
        : r === nextRow || r.status === "late"
          ? "pending"
          : "none") as BeadState,
      label: NARROW_MONTH_FMT.format(new Date(r.due_on)),
    }));
    return {
      rows: sorted,
      next: nextRow,
      allBeads: [...grace, ...beads],
      count: `${paid} of ${sorted.length} paid`,
    };
  }, [installments, graceMonths]);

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
      <BeadString dense beads={allBeads} accessibilityLabel={count} />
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
        rows.map((r) => (
          <View key={r.installment_no} style={[styles.row, { borderTopColor: colors.divider }]}>
            <Text variant="body" style={styles.title}>
              {r.installment_no}. {LONG_MONTH_FMT.format(new Date(r.due_on))}
            </Text>
            <Text variant="body" weight="semibold">
              {formatMoney(Number(r.amount))}
            </Text>
            <Badge label={STATUS[r.status].label} status={STATUS[r.status].badge} />
          </View>
        ))}
      <TextLink
        title={showAll ? "Show less" : `Show all ${rows.length} payments`}
        onPress={() => setShowAll((c) => !c)}
        style={styles.more}
      />
    </Card>
  );
});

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
