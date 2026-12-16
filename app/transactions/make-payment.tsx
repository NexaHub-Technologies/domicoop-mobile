import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { Icon } from "@/components/common/Icon";
import { RadioCard } from "@/components/common/RadioCard";
import { Screen } from "@/components/common/Screen";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/common/Skeleton";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";
import { AmountInput } from "@/components/forms/AmountInput";
import { getLoanTypeConfig } from "@/constants/loans";
import { useLoans } from "@/hooks/useLoans";
import { usePaymentFlow } from "@/hooks/usePaymentFlow";
import { loansApi, RepaymentLoanNotFoundError } from "@/lib/api/loans.api";
import { paymentsApi } from "@/lib/api/payments.api";
import type { Loan } from "@/lib/types/loans";
import { formatMoney } from "@/lib/utils/format";

const QUICK_AMOUNTS = [1000, 5000, 10000, 50000].map((v) => ({
  label: formatMoney(v),
  value: String(v),
}));

export default function MakePaymentScreen() {
  const router = useRouter();
  const { isBusy, run } = usePaymentFlow();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [paymentType, setPaymentType] = useState<"full" | "partial">("full");
  const [partAmount, setPartAmount] = useState("");

  const { loans, isLoading } = useLoans();
  const outstandingLoans = loans.filter((l) => l.remainingBalance > 0);
  const selectedLoan =
    outstandingLoans.find((l) => l.id === selectedId) ??
    (outstandingLoans.length === 1 ? outstandingLoans[0] : null);

  const amount =
    paymentType === "partial" ? partAmount : (selectedLoan?.remainingBalance.toString() ?? "");
  const payAmount = parseFloat(amount) || 0;
  const balanceAfter = selectedLoan ? Math.max(0, selectedLoan.remainingBalance - payAmount) : 0;

  const handleConfirmPayment = () => {
    if (!selectedLoan || !amount) {
      Alert.alert("Missing Information", "Please select a loan and enter an amount.");
      return;
    }
    void run({
      start: () => paymentsApi.startRepayment({ amount: payAmount, loan_id: selectedLoan.id }),
      title: "Loan repayment",
      details: {
        Loan: selectedLoan.title,
        "Payment type": paymentType === "full" ? "Full payment" : "Part payment",
        "Balance before": formatMoney(selectedLoan.remainingBalance),
      },
      verify: (reference) => loansApi.verifyRepayment(selectedLoan.id, reference),
      invalidateKeys: [["loans"], ["dashboard-summary"]],
      success: {
        title: "Repayment received",
        message: "Your loan repayment was received. Your balance will update shortly.",
        next: "loans",
      },
      onVerifyError: (err, reference) =>
        err instanceof RepaymentLoanNotFoundError
          ? {
              title: "Loan Not Found",
              message: `We couldn't find this loan on your account, so the payment couldn't be applied. Please contact support and share this transaction reference: ${reference}`,
            }
          : null,
      unrecordedMessage: (reference) =>
        `Paystack has not confirmed your payment to us yet. We will add it to your loan once it does, so you do not need to pay again. If it is not there tomorrow, contact support with this reference: ${reference}`,
      cancelMessage: "You cancelled the payment. Your loan repayment was not processed.",
      onMessage: ({ title, message }) => Alert.alert(title, message),
    });
  };

  const header = <TopBar title="Loan repayment" onBack={() => router.back()} />;

  if (outstandingLoans.length === 0) {
    return (
      <Screen header={header}>
        {isLoading ? (
          <Skeleton height={76} borderRadius={radius.card} />
        ) : (
          <EmptyState
            icon="circle-check"
            tone="kola"
            title="Nothing to repay"
            message="You have no loan with a balance."
            action={{ label: "Go back", onPress: () => router.back() }}
          />
        )}
      </Screen>
    );
  }

  return (
    <Screen
      keyboard
      header={header}
      contentStyle={styles.content}
      footer={
        <Button
          title={isBusy ? "Opening secure payment..." : "Proceed to payment"}
          icon="lock"
          onPress={handleConfirmPayment}
          disabled={!selectedLoan || !amount || isBusy}
          fullWidth
        />
      }
    >
      <View style={styles.section}>
        <SectionHeader title={outstandingLoans.length > 1 ? "Select loan" : "Loan"} />
        {outstandingLoans.map((loan) => (
          <LoanOption
            key={loan.id}
            loan={loan}
            selected={loan.id === selectedLoan?.id}
            onSelect={() => setSelectedId(loan.id)}
          />
        ))}
      </View>

      <View style={styles.section}>
        <SectionHeader title="Payment type" />
        <RadioCard
          title="Full payment"
          subtitle="Clear the whole balance"
          selected={paymentType === "full"}
          onSelect={() => setPaymentType("full")}
          trailing={
            selectedLoan && (
              <Text variant="body" weight="semibold">
                {formatMoney(selectedLoan.remainingBalance)}
              </Text>
            )
          }
        />
        <RadioCard
          title="Partial payment"
          subtitle="Pay a custom amount"
          selected={paymentType === "partial"}
          onSelect={() => setPaymentType("partial")}
        />
      </View>

      <Card style={styles.amount}>
        <AmountInput
          label="Amount"
          value={amount}
          onChangeText={(text) => {
            setPaymentType("partial");
            setPartAmount(text);
          }}
          presets={paymentType === "partial" ? QUICK_AMOUNTS : undefined}
        />
        {selectedLoan && payAmount > 0 && payAmount === selectedLoan.nextPayment.amount && (
          <View style={styles.badge}>
            <Badge label="1 installment" status="success" />
          </View>
        )}
      </Card>

      <Card style={styles.summary}>
        <Text variant="titleSm" accessibilityRole="header">
          Summary
        </Text>
        <SummaryRow label="Repayment" value={formatMoney(payAmount)} />
        {selectedLoan && <SummaryRow label="Balance after" value={formatMoney(balanceAfter)} />}
        <SummaryRow label="Method" value="Paystack · card, transfer, USSD, QR" />
        <View style={styles.row}>
          <Text variant="bodyLg" weight="semibold" style={styles.label}>
            Total
          </Text>
          <Text variant="titleLg" color="primaryText">
            {formatMoney(payAmount)}
          </Text>
        </View>
      </Card>
    </Screen>
  );
}

const LoanOption: React.FC<{ loan: Loan; selected: boolean; onSelect: () => void }> = React.memo(
  function LoanOption({ loan, selected, onSelect }) {
    const { colors } = useTheme();
    const main = selected ? "onPrimary" : "ink";
    const soft = selected ? "onPrimaryMuted" : "muted";
    return (
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: selected }}
        onPress={onSelect}
        style={({ pressed }) => [
          styles.loan,
          selected
            ? { backgroundColor: colors.primary, borderColor: colors.primary }
            : { backgroundColor: colors.surface, borderColor: colors.line },
          pressed && styles.pressed,
        ]}
      >
        <View
          style={[
            styles.loanIcon,
            { backgroundColor: selected ? colors.primaryDeep : colors.primaryTint },
          ]}
        >
          <Icon
            name={getLoanTypeConfig(loan.type).icon}
            size={22}
            color={selected ? "onPrimary" : "primaryText"}
          />
        </View>
        <View style={styles.label}>
          <Text variant="bodyLg" weight="semibold" color={main}>
            {loan.title}
          </Text>
          <Text variant="caption" color={soft}>
            {[
              loan.nextPayment.date && `Next due ${loan.nextPayment.date}`,
              loan.nextPayment.amount > 0 && formatMoney(loan.nextPayment.amount),
            ]
              .filter(Boolean)
              .join(" · ")}
          </Text>
        </View>
        <View style={styles.balance}>
          <Text variant="caption" color={soft}>
            Remaining
          </Text>
          <Text variant="bodyLg" weight="bold" color={main}>
            {formatMoney(loan.remainingBalance)}
          </Text>
        </View>
      </Pressable>
    );
  },
);

const SummaryRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.row}>
    <Text variant="body" color="muted">
      {label}
    </Text>
    <Text variant="body" align="right" style={styles.label}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  content: { gap: spacing[5] },
  section: { gap: 10 },
  loan: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radius.card,
    borderWidth: 1,
  },
  loanIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  balance: { alignItems: "flex-end", gap: 2 },
  amount: { gap: spacing[3] },
  badge: { alignItems: "flex-start" },
  summary: { gap: 10 },
  row: { flexDirection: "row", alignItems: "baseline", gap: spacing[4] },
  label: { flex: 1 },
  pressed: { opacity: 0.8 },
});
