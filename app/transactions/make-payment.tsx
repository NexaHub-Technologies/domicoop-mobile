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
import { usePaystackPayment } from "@/hooks/usePaystackPayment";
import { useLoans } from "@/hooks/useLoans";
import { loansApi, RepaymentLoanNotFoundError } from "@/lib/api/loans.api";
import { paymentsApi } from "@/lib/api/payments.api";
import { beingChecked, couldNotStart, verifyWithRetry } from "@/lib/payments";
import type { Loan } from "@/lib/types/loans";
import type { Checkout } from "@/lib/types/payments";
import { formatMoney } from "@/lib/utils/format";

const QUICK_AMOUNTS = [1000, 5000, 10000, 50000].map((value) => ({
  label: formatMoney(value),
  value: String(value),
}));

export default function MakePaymentScreen() {
  const router = useRouter();
  const { pay } = usePaystackPayment();

  // State
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [paymentType, setPaymentType] = useState<"full" | "partial">("full");
  const [partAmount, setPartAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const { loans, isLoading } = useLoans();
  const outstandingLoans = loans.filter((loan) => loan.remainingBalance > 0);
  // With one loan there is nothing to choose.
  const selectedLoan =
    outstandingLoans.find((loan) => loan.id === selectedId) ??
    (outstandingLoans.length === 1 ? outstandingLoans[0] : null);

  const amount =
    paymentType === "partial" ? partAmount : (selectedLoan?.remainingBalance.toString() ?? "");

  const handleBack = () => {
    router.back();
  };

  const handlePartAmount = (text: string) => {
    setPaymentType("partial");
    setPartAmount(text);
  };

  const handleConfirmPayment = async () => {
    if (!selectedLoan || !amount) {
      Alert.alert(
        "Missing Information",
        "Please select a loan and enter an amount.",
      );
      return;
    }

    setIsProcessing(true);

    const numericAmount = parseFloat(amount) || 0;

    // The server checks the amount against what is owed and writes down the
    // expected payment before any money moves.
    let checkout: Checkout;
    try {
      checkout = await paymentsApi.startRepayment({
        amount: numericAmount,
        loan_id: selectedLoan.id,
      });
    } catch (error) {
      setIsProcessing(false);
      Alert.alert("Payment Not Started", couldNotStart(error));
      return;
    }

    pay({
      checkout,
      title: "Loan repayment",
      details: {
        Loan: selectedLoan.title,
        "Payment type": paymentType === "full" ? "Full payment" : "Part payment",
        "Balance before": formatMoney(selectedLoan.remainingBalance),
      },
      onSuccess: async ({ reference }) => {
        // The server verifies the reference with Paystack and applies the
        // repayment; the client never reports amounts.
        let recorded = false;
        let checking = false;
        let loanNotFound = false;
        try {
          const result = await verifyWithRetry(() =>
            loansApi.verifyRepayment(selectedLoan.id, reference),
          );
          recorded = result.verified;
          checking = result.beingChecked;
        } catch (recordError) {
          loanNotFound = recordError instanceof RepaymentLoanNotFoundError;
          console.error("Failed to record repayment:", recordError);
        }

        setIsProcessing(false);
        if (recorded) {
          router.replace({
            pathname: "/success",
            params: {
              title: "Repayment received",
              message: "Your loan repayment was received. Your balance will update shortly.",
              reference,
              next: "loans",
            },
          });
        } else if (checking) {
          Alert.alert("Payment Being Checked", beingChecked(reference));
        } else if (loanNotFound) {
          Alert.alert(
            "Loan Not Found",
            `We couldn't find this loan on your account, so the payment couldn't be applied. ` +
              `Please contact support and share this transaction reference: ${reference}`,
          );
        } else {
          Alert.alert(
            "Payment Not Yet Recorded",
            "Paystack has not confirmed your payment to us yet. We will add it to your loan once it does, so you do not need to pay again. " +
              `If it is not there tomorrow, contact support with this reference: ${reference}`,
          );
        }
      },
      onCancel: () => {
        setIsProcessing(false);
        Alert.alert(
          "Payment Cancelled",
          "You cancelled the payment. Your loan repayment was not processed.",
        );
      },
      onError: (error) => {
        setIsProcessing(false);
        Alert.alert(
          "Payment Failed",
          "There was an error processing your payment. Please try again.",
        );
        console.error("Payment error:", error);
      },
    });
  };

  const payAmount = parseFloat(amount) || 0;
  const balanceAfter = selectedLoan ? Math.max(0, selectedLoan.remainingBalance - payAmount) : 0;
  const header = <TopBar title="Loan repayment" onBack={handleBack} />;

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
            action={{ label: "Go back", onPress: handleBack }}
          />
        )}
      </Screen>
    );
  }

  return (
    <Screen
      keyboard
      header={header}
      footer={
        <Button
          title={isProcessing ? "Opening secure payment..." : "Proceed to payment"}
          icon="lock"
          onPress={handleConfirmPayment}
          disabled={!selectedLoan || !amount || isProcessing}
          fullWidth
        />
      }
      contentStyle={styles.content}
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
          onChangeText={handlePartAmount}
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

interface LoanOptionProps {
  loan: Loan;
  selected: boolean;
  onSelect: () => void;
}

/** A loan to pay. The chosen one is cobalt. */
const LoanOption: React.FC<LoanOptionProps> = ({ loan, selected, onSelect }) => {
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
};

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
  loanIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  balance: { alignItems: "flex-end", gap: 2 },
  amount: { gap: spacing[3] },
  badge: { alignItems: "flex-start" },
  summary: { gap: 10 },
  row: { flexDirection: "row", alignItems: "baseline", gap: spacing[4] },
  label: { flex: 1 },
  pressed: { opacity: 0.8 },
});
