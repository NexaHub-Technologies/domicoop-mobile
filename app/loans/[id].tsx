import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as Linking from "expo-linking";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { DetailRows } from "@/components/common/DetailRows";
import { EmptyState } from "@/components/common/EmptyState";
import { Icon } from "@/components/common/Icon";
import { IconTile, TONES, type Tone } from "@/components/common/IconTile";
import { Screen } from "@/components/common/Screen";
import { Skeleton } from "@/components/common/Skeleton";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";
import { InstallmentsCard } from "@/components/loans/InstallmentsCard";
import { LOAN_STATUS } from "@/components/loans/LoanCard";
import { RepaymentRing } from "@/components/loans/RepaymentRing";
import { getLoanTypeConfig, getRepayment } from "@/constants/loans";
import { useLoans } from "@/hooks/useLoans";
import { loansApi } from "@/lib/api/loans.api";
import { formatMoney, getInitials } from "@/lib/utils/format";

const GUARANTOR_TONES: Tone[] = ["primary", "terracotta", "kola"];

/** "08031234567" becomes "0803 ••• 4567": a guarantor's number is theirs. */
const maskPhone = (phone: string) => {
  const digits = phone.replace(/\s/g, "");
  return digits.length > 8 ? `${digits.slice(0, 4)} ••• ${digits.slice(-4)}` : digits;
};

export default function LoanDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();

  // Served from the loans query cache populated by the list screen.
  const { loans, isLoading } = useLoans();
  const loan = loans.find((l) => l.id === id);

  // The list only carries the loan summary. Guarantors, the signed repayment
  // schedule and the bond come from the detail endpoint, so they are fetched
  // separately and rendered when they arrive rather than blocking the screen.
  const { data: detail } = useQuery({
    queryKey: ["loan-detail", id],
    queryFn: () => loansApi.getById(id!),
    enabled: !!id,
  });

  const header = <TopBar title="Loan details" onBack={() => router.back()} />;

  if (!loan) {
    return (
      <Screen header={header}>
        {isLoading ? (
          <>
            <Skeleton height={152} borderRadius={radius.hero} />
            <Skeleton height={320} borderRadius={radius.card} />
          </>
        ) : (
          <EmptyState
            icon="search-x"
            title="Loan not found"
            message="We could not find this loan on your account."
            action={{ label: "Go back", onPress: () => router.back() }}
          />
        )}
      </Screen>
    );
  }

  const type = getLoanTypeConfig(loan.type);
  const status = LOAN_STATUS[loan.status];
  const isOpen = loan.status === "on_track" || loan.status === "overdue";
  const repayment = getRepayment(loan);

  const information = [
    { label: "Loan ID", value: loan.loanId },
    { label: "Type", value: type.label },
    ...(loan.purpose ? [{ label: "Purpose", value: loan.purpose }] : []),
    { label: "Loan principal", value: formatMoney(loan.totalAmount) },
    ...(loan.termMonths > 0 ? [{ label: "Term", value: `${loan.termMonths} months` }] : []),
    ...(loan.monthlyPayment > 0
      ? [{ label: "Monthly payment", value: formatMoney(loan.monthlyPayment) }]
      : []),
    ...(loan.interestRate > 0
      ? [{ label: "Interest rate", value: `${loan.interestRate}% flat` }]
      : []),
    { label: "Start date", value: loan.startDate },
    ...(isOpen && loan.nextPayment.date
      ? [{ label: "Next payment", value: loan.nextPayment.date }]
      : []),
  ];

  return (
    <Screen
      header={header}
      footer={
        isOpen && loan.remainingBalance > 0 ? (
          <Button
            title="Make a payment"
            onPress={() => router.push("/transactions/make-payment")}
            fullWidth
          />
        ) : undefined
      }
      contentStyle={styles.content}
    >
      <Card padded={false} style={styles.hero}>
        {loan.status === "pending" || loan.status === "rejected" ? (
          <>
            <IconTile icon={type.icon} tone={type.tone} size={64} iconSize={28} />
            <View style={styles.heroText}>
              <Badge status={status.badge} label={status.label} />
              <Text variant="label" weight="regular" color="muted">
                Amount requested
              </Text>
              <Text variant="titleXl" adjustsFontSizeToFit numberOfLines={1}>
                {formatMoney(loan.totalAmount)}
              </Text>
            </View>
          </>
        ) : (
          <>
            <RepaymentRing progress={repayment.progress} />
            <View style={styles.heroText}>
              <Badge status={status.badge} label={status.label} />
              <Text variant="label" weight="regular" color="muted">
                Remaining balance
              </Text>
              <Text variant="titleXl" adjustsFontSizeToFit numberOfLines={1}>
                {formatMoney(loan.remainingBalance)}
              </Text>
              <Text variant="caption" color="muted">
                Paid {formatMoney(repayment.paid)} of {formatMoney(repayment.total)}
              </Text>
            </View>
          </>
        )}
      </Card>

      <DetailRows title="Loan information" rows={information} />

      {/* Part A item 8 — the schedule the borrower signed */}
      {!!detail?.loan_installments?.length && (
        <InstallmentsCard
          installments={detail.loan_installments}
          graceMonths={detail.grace_months ?? 1}
        />
      )}

      {/* Part B — guarantors */}
      {!!detail?.loan_guarantors?.length && (
        <Card style={styles.guarantors}>
          <Text variant="titleSm" accessibilityRole="header">
            Guarantors
          </Text>
          {detail.loan_guarantors.map((guarantor, index) => {
            const tone = TONES[GUARANTOR_TONES[index % GUARANTOR_TONES.length]];
            return (
              <View key={guarantor.position} style={styles.guarantor}>
                <View style={[styles.initials, { backgroundColor: colors[tone.fill] }]}>
                  <Text variant="label" weight="bold" color={tone.text} maxFontSizeMultiplier={1.1}>
                    {getInitials(guarantor.full_name)}
                  </Text>
                </View>
                <Text variant="body" weight="semibold" style={styles.name}>
                  {guarantor.full_name}
                </Text>
                <Text variant="caption" color="muted">
                  {maskPhone(guarantor.phone)}
                </Text>
              </View>
            );
          })}
        </Card>
      )}

      {/* The bond deed itself */}
      {!!detail?.bond_url && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open loan bond"
          onPress={() => Linking.openURL(detail.bond_url!)}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Card tone="night" style={styles.bond}>
            <View style={styles.bondIcon}>
              <Icon name="file-check" color="goldOnNight" />
            </View>
            <View style={styles.name}>
              <Text variant="bodyLg" weight="semibold" color="onNight">
                Loan bond
              </Text>
              <Text variant="caption" color="onNightMuted">
                {detail.bond_cancelled_at
                  ? "This loan is fully repaid and the bond is cancelled."
                  : "Signed, and approved by the Secretary and President."}
              </Text>
            </View>
            <Text variant="label" color="goldOnNight">
              Open
            </Text>
          </Card>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[4], paddingTop: spacing[1] },
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    padding: spacing[5],
    borderRadius: radius.hero,
  },
  heroText: { flex: 1, alignItems: "flex-start", gap: 6 },
  guarantors: { gap: spacing[3] },
  guarantor: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
  initials: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { flex: 1 },
  bond: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
  bondIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  pressed: { opacity: 0.8 },
});
