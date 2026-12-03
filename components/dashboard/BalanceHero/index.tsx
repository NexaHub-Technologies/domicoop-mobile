import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { AdirePattern } from "@/components/common/AdirePattern";
import { Button } from "@/components/common/Button";
import { KenteStripe } from "@/components/common/KenteStripe";
import { Skeleton } from "@/components/common/Skeleton";
import { Text } from "@/components/common/Text";
import { formatMoney } from "@/lib/utils/format";

interface BalanceHeroProps {
  totalBalance: number;
  yearBalance: number;
  isLoading: boolean;
  totalDebt: number;
  isDebtLoading: boolean;
}

/** What the member has saved, and what they owe. */
export const BalanceHero: React.FC<BalanceHeroProps> = ({
  totalBalance,
  yearBalance,
  isLoading,
  totalDebt,
  isDebtLoading,
}) => {
  const router = useRouter();
  const { colors } = useTheme();
  const hasDebt = totalDebt > 0;

  return (
    <View style={[styles.hero, { backgroundColor: colors.primary }]}>
      <AdirePattern style={styles.pattern} />
      <View style={styles.body}>
        <Text variant="eyebrow" color="onPrimaryMuted">
          Your position with DOMICOOP
        </Text>
        <View style={styles.amount}>
          <Text variant="label" weight="medium" color="onPrimaryMuted">
            Total contributions
          </Text>
          {isLoading ? (
            <Skeleton width={180} height={40} style={{ backgroundColor: colors.primaryDeep }} />
          ) : (
            <Text variant="amountLg" color="onPrimary" adjustsFontSizeToFit numberOfLines={1}>
              {formatMoney(totalBalance)}
            </Text>
          )}
          {!isLoading && yearBalance > 0 && (
            <Text variant="label" weight="regular" color="onPrimaryMuted">
              {formatMoney(yearBalance)} added this year
            </Text>
          )}
        </View>
        <View style={[styles.inset, { backgroundColor: colors.primaryDeep }]}>
          <View style={styles.loan}>
            <Text variant="eyebrow" color="onPrimaryMuted">
              Loan balance
            </Text>
            {isDebtLoading ? (
              <Skeleton width={90} height={22} style={{ backgroundColor: colors.primary }} />
            ) : (
              <Text variant="titleSm" color="onPrimary">
                {hasDebt ? formatMoney(totalDebt) : "All clear"}
              </Text>
            )}
          </View>
          <Button
            title="View loans"
            variant="onPrimary"
            size="sm"
            icon="chevron-right"
            iconPosition="right"
            onPress={() => router.push("/(tabs)/loans")}
          />
        </View>
      </View>
      <KenteStripe height={10} />
    </View>
  );
};

const styles = StyleSheet.create({
  hero: { borderRadius: radius.hero, overflow: "hidden" },
  // The right half only, so the numbers stay easy to read.
  pattern: { left: "50%" },
  body: { paddingTop: 22, paddingHorizontal: spacing[5], paddingBottom: spacing[5], gap: 18 },
  amount: { gap: spacing[1] },
  inset: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[3],
    borderRadius: radius.button,
    paddingVertical: spacing[3],
    paddingHorizontal: 14,
  },
  loan: { flex: 1, gap: 2 },
});
