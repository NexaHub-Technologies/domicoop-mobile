import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { KenteStripe } from "@/components/common/KenteStripe";
import { Text } from "@/components/common/Text";
import { formatMoney } from "@/lib/utils/format";

interface LoanPlanCardProps {
  principal: number;
  interestRate: number;
  totalInterest: number;
  totalRepayment: number;
  monthlyPayment: number;
  installments: number;
}

/** What the loan will cost: each payment, and the three numbers behind it. */
export const LoanPlanCard: React.FC<LoanPlanCardProps> = ({
  principal,
  interestRate,
  totalInterest,
  totalRepayment,
  monthlyPayment,
  installments,
}) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.primary }]}>
      <View style={styles.body}>
        <View style={styles.amount}>
          <Text variant="label" weight="regular" color="onPrimaryMuted">
            Monthly installment
          </Text>
          <Text variant="amountLg" color="onPrimary" adjustsFontSizeToFit numberOfLines={1}>
            {formatMoney(monthlyPayment)}
            <Text variant="titleSm" color="onPrimaryMuted">{` × ${installments}`}</Text>
          </Text>
        </View>
        <View style={styles.insets}>
          <Inset label="Principal" value={formatMoney(principal)} />
          <Inset label={`Interest ${interestRate}%`} value={formatMoney(totalInterest)} />
          <Inset label="Total" value={formatMoney(totalRepayment)} />
        </View>
      </View>
      <KenteStripe />
    </View>
  );
};

const Inset: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.inset, { backgroundColor: colors.primaryDeep }]}>
      <Text variant="caption" color="onPrimaryMuted" numberOfLines={1} adjustsFontSizeToFit>
        {label}
      </Text>
      <Text variant="body" weight="bold" color="onPrimary" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, overflow: "hidden" },
  body: { padding: 18, gap: 14 },
  amount: { gap: spacing[1] },
  insets: { flexDirection: "row", gap: spacing[2] },
  inset: { flex: 1, padding: 10, borderRadius: radius.md, gap: 2 },
});
