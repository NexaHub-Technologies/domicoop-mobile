import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { spacing } from "@/constants/theme";
import { Badge, type BadgeStatus } from "@/components/common/Badge";
import { Card } from "@/components/common/Card";
import { IconTile } from "@/components/common/IconTile";
import { ProgressBar } from "@/components/common/ProgressBar";
import { Text } from "@/components/common/Text";
import { getLoanTypeConfig, getRepayment } from "@/constants/loans";
import type { Loan, LoanStatus } from "@/lib/types/loans";
import { formatMoney } from "@/lib/utils/format";

export const LOAN_STATUS: Record<LoanStatus, { badge: BadgeStatus; label: string }> = {
  on_track: { badge: "success", label: "ON TRACK" },
  pending: { badge: "pending", label: "PENDING" },
  overdue: { badge: "loan", label: "OVERDUE" },
  rejected: { badge: "loan", label: "REJECTED" },
  completed: { badge: "neutral", label: "COMPLETED" },
};

/** "₦300,000 · 12 months · 10% flat" */
export const loanSummary = (loan: Loan) =>
  [
    formatMoney(loan.totalAmount),
    loan.termMonths > 0 && `${loan.termMonths} months`,
    loan.interestRate > 0 && `${loan.interestRate}% flat`,
  ]
    .filter(Boolean)
    .join(" · ");

export const LoanCard: React.FC<{ loan: Loan }> = ({ loan }) => {
  const router = useRouter();
  const type = getLoanTypeConfig(loan.type);
  const status = LOAN_STATUS[loan.status];
  const isOpen = loan.status === "on_track" || loan.status === "overdue";
  const repayment = getRepayment(loan);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/loans/${loan.id}`)}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Card style={styles.card}>
        <View style={styles.head}>
          <IconTile icon={type.icon} tone={type.tone} size={44} iconSize={22} />
          <View style={styles.text}>
            <Text variant="bodyLg" weight="semibold">
              {loan.title}
            </Text>
            <Text variant="caption" color="muted">
              {loanSummary(loan)}
            </Text>
          </View>
          <Badge label={status.label} status={status.badge} />
        </View>
        {isOpen && (
          <>
            <ProgressBar progress={repayment.progress} accessibilityLabel="Loan repaid" />
            <View style={styles.amounts}>
              <Text variant="label" weight="regular" color="muted">
                Paid {formatMoney(repayment.paid)}
              </Text>
              <Text variant="label">{formatMoney(loan.remainingBalance)} left</Text>
            </View>
          </>
        )}
      </Card>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: { gap: 14 },
  head: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
  text: { flex: 1, gap: 2 },
  amounts: { flexDirection: "row", justifyContent: "space-between", gap: spacing[3] },
  pressed: { opacity: 0.7 },
});
