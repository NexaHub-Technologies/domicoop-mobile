import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { KenteStripe } from "@/components/common/KenteStripe";
import { ProgressBar } from "@/components/common/ProgressBar";
import { Skeleton } from "@/components/common/Skeleton";
import { Text } from "@/components/common/Text";
import { formatMoney } from "@/lib/utils/format";

interface LoanHeroProps {
  balance: number;
  /** Amount plus interest. Zero when nothing is owed. */
  total: number;
  nextPayment: { date: string; amount: number } | null;
  isLoading: boolean;
}

/** What the member owes and when the next payment is due. */
export const LoanHero: React.FC<LoanHeroProps> = ({ balance, total, nextPayment, isLoading }) => {
  const { colors } = useTheme();
  const progress = total > 0 ? Math.max(0, total - balance) / total : 0;

  return (
    <View style={[styles.hero, { backgroundColor: colors.primary }]}>
      <View style={styles.body}>
        <View style={styles.amount}>
          <Text variant="eyebrow" color="onPrimaryMuted">
            Outstanding balance
          </Text>
          {isLoading ? (
            <Skeleton width={170} height={40} style={{ backgroundColor: colors.primaryDeep }} />
          ) : (
            <Text variant="amountLg" color="onPrimary" adjustsFontSizeToFit numberOfLines={1}>
              {formatMoney(balance)}
            </Text>
          )}
          {!isLoading && (
            <Text variant="label" weight="regular" color="onPrimaryMuted">
              {total > 0 ? `of ${formatMoney(total)} total repayable` : "You have no loan to repay"}
            </Text>
          )}
        </View>
        {total > 0 && (
          <View style={styles.progress}>
            <ProgressBar progress={progress} onPrimary accessibilityLabel="Loan repaid" />
            <Text variant="caption" color="onPrimaryMuted">
              {Math.round(progress * 100)}% repaid
            </Text>
          </View>
        )}
        {nextPayment && (
          <View style={styles.insets}>
            <Inset label="Next payment" value={formatMoney(nextPayment.amount)} />
            <Inset label="Due on" value={nextPayment.date} />
          </View>
        )}
      </View>
      <KenteStripe />
    </View>
  );
};

const Inset: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.inset, { backgroundColor: colors.primaryDeep }]}>
      <Text variant="caption" color="onPrimaryMuted">
        {label}
      </Text>
      <Text variant="titleSm" color="onPrimary" adjustsFontSizeToFit numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  hero: { borderRadius: radius.hero, overflow: "hidden" },
  body: { padding: 22, gap: spacing[4] },
  amount: { gap: spacing[1] },
  progress: { gap: spacing[2] },
  insets: { flexDirection: "row", gap: 10 },
  inset: { flex: 1, padding: spacing[3], borderRadius: radius.input, gap: 2 },
});
