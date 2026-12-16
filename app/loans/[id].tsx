import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as Linking from "expo-linking";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, sharedStyles as S, spacing } from "@/constants/theme";
import {
  AsyncState,
  Badge,
  Button,
  Card,
  DetailRows,
  Icon,
  IconTile,
  Screen,
  Skeleton,
  Text,
  TONES,
  TopBar,
  type Tone,
} from "@/components/ui";
import { InstallmentsCard, LOAN_STATUS, RepaymentRing } from "@/components/features/loans";
import { getLoanTypeConfig, getRepayment } from "@/constants/loans";
import { useLoans } from "@/hooks/useLoans";
import { loansApi } from "@/lib/api/loans.api";
import { formatMoney, getInitials } from "@/lib/utils/format";

const GUARANTOR_TONES: Tone[] = ["primary", "terracotta", "kola"];

const maskPhone = (phone: string) => {
  const digits = phone.replace(/\s/g, "");
  return digits.length > 8 ? `${digits.slice(0, 4)} ••• ${digits.slice(-4)}` : digits;
};

export default function LoanDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { loans, isLoading } = useLoans();
  const loan = loans.find((l) => l.id === id);

  const { data: detail } = useQuery({
    queryKey: ["loan-detail", id],
    queryFn: () => loansApi.getById(id!),
    enabled: !!id,
  });

  const isOpen = loan ? loan.status === "on_track" || loan.status === "overdue" : false;

  const renderLoan = () => {
    if (!loan) return null;
    const type = getLoanTypeConfig(loan.type);
    const status = LOAN_STATUS[loan.status];
    const repayment = getRepayment(loan);
    const isPreActive = loan.status === "pending" || loan.status === "rejected";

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
      <>
        <Card padded={false} style={[S.rowCenter, styles.hero]}>
          {isPreActive ? (
            <IconTile icon={type.icon} tone={type.tone} size={64} iconSize={28} />
          ) : (
            <RepaymentRing progress={repayment.progress} />
          )}
          <View style={[S.flex, styles.heroText]}>
            <Badge status={status.badge} label={status.label} />
            <Text variant="label" weight="regular" color="muted">
              {isPreActive ? "Amount requested" : "Remaining balance"}
            </Text>
            <Text variant="titleXl" adjustsFontSizeToFit numberOfLines={1}>
              {formatMoney(isPreActive ? loan.totalAmount : loan.remainingBalance)}
            </Text>
            {!isPreActive && (
              <Text variant="caption" color="muted">
                Paid {formatMoney(repayment.paid)} of {formatMoney(repayment.total)}
              </Text>
            )}
          </View>
        </Card>

        <DetailRows title="Loan information" rows={information} />

        {!!detail?.loan_installments?.length && (
          <InstallmentsCard
            installments={detail.loan_installments}
            graceMonths={detail.grace_months ?? 1}
          />
        )}

        {!!detail?.loan_guarantors?.length && (
          <Card style={S.gap3}>
            <Text variant="titleSm" accessibilityRole="header">
              Guarantors
            </Text>
            {detail.loan_guarantors.map((g, index) => {
              const tone = TONES[GUARANTOR_TONES[index % GUARANTOR_TONES.length]];
              return (
                <View key={g.position} style={[S.rowCenter, S.gap3]}>
                  <View
                    style={[
                      S.center,
                      S.pill,
                      styles.initials,
                      { backgroundColor: colors[tone.fill] },
                    ]}
                  >
                    <Text
                      variant="label"
                      weight="bold"
                      color={tone.text}
                      maxFontSizeMultiplier={1.1}
                    >
                      {getInitials(g.full_name)}
                    </Text>
                  </View>
                  <Text variant="body" weight="semibold" style={S.flex}>
                    {g.full_name}
                  </Text>
                  <Text variant="caption" color="muted">
                    {maskPhone(g.phone)}
                  </Text>
                </View>
              );
            })}
          </Card>
        )}

        {!!detail?.bond_url && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open loan bond"
            onPress={() => Linking.openURL(detail.bond_url!)}
            style={({ pressed }) => pressed && S.pressedSoft}
          >
            <Card tone="night" style={[S.rowCenter, S.gap3]}>
              <View style={[S.center, styles.bondIcon]}>
                <Icon name="file-check" color="goldOnNight" />
              </View>
              <View style={S.flex}>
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
      </>
    );
  };

  return (
    <Screen
      header={<TopBar title="Loan details" onBack={() => router.back()} />}
      footer={
        loan && isOpen && loan.remainingBalance > 0 ? (
          <Button
            title="Make a payment"
            onPress={() => router.push("/transactions/make-payment")}
            fullWidth
          />
        ) : undefined
      }
      contentStyle={loan ? styles.content : undefined}
    >
      <AsyncState
        loading={!loan && isLoading}
        skeleton={
          <>
            <Skeleton height={152} borderRadius={radius.hero} />
            <Skeleton height={320} borderRadius={radius.card} />
          </>
        }
        empty={!loan}
        emptyCard={false}
        emptyProps={{
          icon: "search-x",
          title: "Loan not found",
          message: "We could not find this loan on your account.",
          action: { label: "Go back", onPress: () => router.back() },
        }}
      >
        {renderLoan()}
      </AsyncState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[4], paddingTop: spacing[1] },
  hero: { gap: 18, padding: spacing[5], borderRadius: radius.hero },
  heroText: { alignItems: "flex-start", gap: 6 },
  initials: { width: 36, height: 36 },
  bondIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
});
