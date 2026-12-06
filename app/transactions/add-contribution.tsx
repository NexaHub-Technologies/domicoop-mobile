import React, { useState } from "react";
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
import { usePaystackPayment } from "@/hooks/usePaystackPayment";
import { useContributions } from "@/hooks/useContributions";
import { contributionsApi } from "@/lib/api/contributions.api";
import { paymentsApi } from "@/lib/api/payments.api";
import { beingChecked, couldNotStart, refusalReason, verifyWithRetry } from "@/lib/payments";
import type { Checkout } from "@/lib/types/payments";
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
  const { pay } = usePaystackPayment();
  const { contributions } = useContributions();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorModal, setErrorModal] = useState<{
    visible: boolean;
    title: string;
    message: string;
  }>({
    visible: false,
    title: "",
    message: "",
  });

  // Form state
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<{
    amount?: string;
    month?: string;
  }>({});

  const contributionMonths = getContributionMonths();

  const validateForm = () => {
    const newErrors: { amount?: string; month?: string } = {};
    const numericAmount = parseNairaInput(amount) || 0;

    if (!amount || numericAmount < MIN_CONTRIBUTION_AMOUNT) {
      newErrors.amount = `Minimum contribution is ${formatMoney(MIN_CONTRIBUTION_AMOUNT)}`;
    }

    if (!month) {
      newErrors.month = "Please select a contribution month";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    const numericAmount = parseNairaInput(amount) || 0;
    const selectedMonthLabel =
      contributionMonths.find((m) => m.value === month)?.label || month;

    let checkout: Checkout;
    try {
      checkout = await paymentsApi.startContribution({
        amount: numericAmount,
        month,
        ...(notes.trim() && { notes: notes.trim() }),
      });
    } catch (error) {
      setIsSubmitting(false);
      setErrorModal({
        visible: true,
        title: "Payment Not Started",
        message: couldNotStart(error),
      });
      return;
    }

    pay({
      checkout,
      title: "Contribution",
      details: { Month: selectedMonthLabel },
      onSuccess: async ({ reference }) => {
        // The server checks the reference with Paystack and credits the
        // amount and month it wrote down when the payment was started.
        let stored = false;
        let checking = false;
        let suspended = false;
        try {
          const result = await verifyWithRetry(() =>
            contributionsApi.verifyContribution({ reference }),
          );
          stored = result.verified;
          checking = result.beingChecked;
        } catch (storeError) {
          suspended = refusalReason(storeError) === "suspended";
          console.error("Failed to verify contribution:", storeError);
        }

        setIsSubmitting(false);
        if (stored) {
          router.replace({
            pathname: "/success",
            params: {
              title: "Contribution recorded",
              message: `Your payment of ${formatMoney(numericAmount)} was received and added to your account for ${selectedMonthLabel}.`,
              reference,
              next: "contributions",
            },
          });
        } else if (checking) {
          setErrorModal({
            visible: true,
            title: "Payment Being Checked",
            message: beingChecked(reference),
          });
        } else if (suspended) {
          setErrorModal({
            visible: true,
            title: "Account Suspended",
            message:
              `Your account is suspended, so this contribution couldn't be recorded. ` +
              `Please contact support for assistance and share this transaction reference: ${reference}`,
          });
        } else {
          // Money left the member's account but the contribution wasn't
          // recorded — never present this as a plain success. The server also
          // checks every open payment itself, so it is not lost.
          setErrorModal({
            visible: true,
            title: "Payment Not Yet Recorded",
            message:
              "Paystack has not confirmed your payment to us yet. We will add it once it does, so you do not need to pay again. " +
              `If it is not on your account tomorrow, contact support with this reference: ${reference}`,
          });
        }
      },
      onCancel: () => {
        setIsSubmitting(false);
        setErrorModal({
          visible: true,
          title: "Payment Cancelled",
          message: "You cancelled the payment. Please try again when ready.",
        });
      },
      onError: (error) => {
        setIsSubmitting(false);
        setErrorModal({
          visible: true,
          title: "Payment Failed",
          message: "There was an error processing your payment. Please try again.",
        });
        console.error("Payment error:", error);
      },
    });
  };

  const handleBack = () => {
    router.back();
  };

  const numericAmount = parseNairaInput(amount) || 0;
  const hasTypedAmount = amount.length > 0;
  const isBelowMinimum =
    hasTypedAmount && numericAmount > 0 && numericAmount < MIN_CONTRIBUTION_AMOUNT;
  const isAmountValid = !hasTypedAmount || numericAmount >= MIN_CONTRIBUTION_AMOUNT;
  // What this month's earlier payments already put in each pot.
  const alreadyThisMonth = sumAllocations(
    contributions
      .filter((c) => c.month === month && c.status === "verified")
      .map((c) => c.allocation ?? { shares: 0, social: 0, savings: 0, deposit: 0 }),
  );
  const allocation =
    numericAmount > 0 && !isBelowMinimum
      ? calculateAllocation(numericAmount, alreadyThisMonth)
      : null;

  return (
    <>
      <Screen
        keyboard
        header={<TopBar title="Add contribution" onBack={handleBack} />}
        footer={
          <>
            <Button
              title={
                isSubmitting
                  ? "Opening Paystack..."
                  : allocation
                    ? `Pay ${formatMoney(numericAmount)}`
                    : "Pay with Paystack"
              }
              icon="lock"
              onPress={handleSubmit}
              disabled={!isAmountValid || isSubmitting}
              fullWidth
            />
            <Text variant="caption" color="muted" align="center">
              Secured by Paystack · card, transfer, USSD or QR
            </Text>
          </>
        }
        contentStyle={styles.content}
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
        visible={errorModal.visible}
        title={errorModal.title}
        message={errorModal.message}
        onClose={() => setErrorModal((prev) => ({ ...prev, visible: false }))}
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
