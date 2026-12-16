import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { radius, spacing } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { Input } from "@/components/common/Input";
import { Screen } from "@/components/common/Screen";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";
import { AmountInput } from "@/components/forms/AmountInput";
import { DropdownSelect } from "@/components/forms/DropdownSelect";
import { InfoModal } from "@/components/modals/InfoModal";
import { FundSplit } from "@/components/savings/FundSplit";
import { getContributionMonths, MIN_CONTRIBUTION_AMOUNT } from "@/constants/contributions";
import { useContributions } from "@/hooks/useContributions";
import { usePaymentFlow } from "@/hooks/usePaymentFlow";
import { contributionsApi } from "@/lib/api/contributions.api";
import { paymentsApi } from "@/lib/api/payments.api";
import { refusalReason } from "@/lib/payments";
import { calculateAllocation, sumAllocations } from "@/lib/utils/contributionAllocation";
import { parseNairaInput } from "@/lib/utils/currency";
import { formatMoney } from "@/lib/utils/format";

const PRESETS = [
  { label: "₦5k", value: "5000" },
  { label: "₦10k", value: "10000" },
  { label: "₦25k", value: "25000" },
  { label: "₦50k", value: "50000" },
];

export default function AddContributionScreen() {
  const router = useRouter();
  const { contributions } = useContributions();
  const { isBusy, run } = usePaymentFlow();

  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<{ amount?: string; month?: string }>({});
  const [errorModal, setErrorModal] = useState<{ title: string; message: string } | null>(null);

  const contributionMonths = useMemo(() => getContributionMonths(), []);
  const numericAmount = parseNairaInput(amount) || 0;
  const hasTypedAmount = amount.length > 0;
  const isBelowMinimum =
    hasTypedAmount && numericAmount > 0 && numericAmount < MIN_CONTRIBUTION_AMOUNT;
  const isAmountValid = !hasTypedAmount || numericAmount >= MIN_CONTRIBUTION_AMOUNT;

  const allocation = useMemo(() => {
    if (numericAmount <= 0 || isBelowMinimum) return null;
    const already = sumAllocations(
      contributions
        .filter((c) => c.month === month && c.status === "verified")
        .map((c) => c.allocation ?? { shares: 0, social: 0, savings: 0, deposit: 0 }),
    );
    return calculateAllocation(numericAmount, already);
  }, [numericAmount, isBelowMinimum, contributions, month]);

  const handleSubmit = () => {
    const next: { amount?: string; month?: string } = {};
    if (!amount || numericAmount < MIN_CONTRIBUTION_AMOUNT) {
      next.amount = `Minimum contribution is ${formatMoney(MIN_CONTRIBUTION_AMOUNT)}`;
    }
    if (!month) next.month = "Please select a contribution month";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const monthLabel = contributionMonths.find((m) => m.value === month)?.label || month;
    void run({
      start: () =>
        paymentsApi.startContribution({
          amount: numericAmount,
          month,
          ...(notes.trim() && { notes: notes.trim() }),
        }),
      title: "Contribution",
      details: { Month: monthLabel },
      verify: (reference) => contributionsApi.verifyContribution({ reference }),
      invalidateKeys: [["contributions"], ["dashboard-summary"]],
      success: {
        title: "Contribution recorded",
        message: `Your payment of ${formatMoney(numericAmount)} was received and added to your account for ${monthLabel}.`,
        next: "contributions",
      },
      onVerifyError: (err, reference) =>
        refusalReason(err) === "suspended"
          ? {
              title: "Account Suspended",
              message: `Your account is suspended, so this contribution couldn't be recorded. Please contact support for assistance and share this transaction reference: ${reference}`,
            }
          : null,
      unrecordedMessage: (reference) =>
        `Paystack has not confirmed your payment to us yet. We will add it once it does, so you do not need to pay again. If it is not on your account tomorrow, contact support with this reference: ${reference}`,
      cancelMessage: "You cancelled the payment. Please try again when ready.",
      onMessage: setErrorModal,
    });
  };

  return (
    <>
      <Screen
        keyboard
        header={<TopBar title="Add contribution" onBack={() => router.back()} />}
        contentStyle={styles.content}
        footer={
          <>
            <Button
              title={
                isBusy
                  ? "Opening Paystack..."
                  : allocation
                    ? `Pay ${formatMoney(numericAmount)}`
                    : "Pay with Paystack"
              }
              icon="lock"
              onPress={handleSubmit}
              disabled={!isAmountValid || isBusy}
              fullWidth
            />
            <Text variant="caption" color="muted" align="center">
              Secured by Paystack · card, transfer, USSD or QR
            </Text>
          </>
        }
      >
        <Card style={styles.amount}>
          <AmountInput
            label="Amount"
            value={amount}
            onChangeText={setAmount}
            error={
              isBelowMinimum
                ? `Minimum contribution is ${formatMoney(MIN_CONTRIBUTION_AMOUNT)}`
                : errors.amount && !hasTypedAmount
                  ? errors.amount
                  : undefined
            }
            helper={`Minimum ${formatMoney(MIN_CONTRIBUTION_AMOUNT)} per month`}
            presets={PRESETS}
          />
        </Card>

        <DropdownSelect
          label="Contribution month"
          value={month}
          options={contributionMonths}
          onSelect={setMonth}
          placeholder="Select month"
          error={errors.month && !month ? errors.month : undefined}
        />

        {allocation && (
          <Card style={styles.split}>
            <View style={styles.splitHead}>
              <Text variant="titleSm" accessibilityRole="header" style={styles.splitTitle}>
                How this payment is shared
              </Text>
              <Text variant="caption" color="muted">
                Preview
              </Text>
            </View>
            <FundSplit allocation={allocation} />
          </Card>
        )}

        <Input
          label="Notes (optional)"
          placeholder="Add any additional notes…"
          value={notes}
          onChangeText={setNotes}
          autoCapitalize="sentences"
          multiline
          numberOfLines={3}
        />
      </Screen>

      <InfoModal
        visible={errorModal !== null}
        title={errorModal?.title ?? ""}
        message={errorModal?.message ?? ""}
        onClose={() => setErrorModal(null)}
        icon="info"
        tone="terracotta"
      />
    </>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[4], paddingTop: spacing[1] },
  amount: { padding: spacing[5], borderRadius: radius.hero },
  split: { gap: spacing[3] },
  splitHead: { flexDirection: "row", alignItems: "baseline", gap: spacing[3] },
  splitTitle: { flex: 1 },
});
