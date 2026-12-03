import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme, lightColors } from "@/contexts/ThemeContext";
import { theme } from "@/styles/theme";
import { font } from "@/constants/theme";
import { typography } from "@/constants/typography";
import { formatCurrencyNoSign } from "@/lib/utils/format";

type LoanCalculatorColors = typeof lightColors;

interface LoanCalculatorProps {
  monthlyPayment: number;
  totalRepayment: number;
  totalInterest: number;
  interestRate: number;
}

export const LoanCalculator: React.FC<LoanCalculatorProps> = ({
  monthlyPayment,
  totalRepayment,
  totalInterest,
  interestRate,
}) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      {/* Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Estimated Monthly Payment</Text>
          <Text style={styles.summaryValue}>₦{formatCurrencyNoSign(monthlyPayment)}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailsGrid}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Interest Rate</Text>
            <Text style={styles.detailValue}>{interestRate}% flat</Text>
          </View>
          <View style={[styles.detailItem, styles.detailItemRight]}>
            <Text style={styles.detailLabel}>Total Repayment</Text>
            <Text style={styles.detailValue}>
              ₦{formatCurrencyNoSign(totalRepayment)}
            </Text>
          </View>
        </View>

        <View style={styles.interestRow}>
          <Text style={styles.interestLabel}>Total Interest</Text>
          <Text style={styles.interestValue}>₦{formatCurrencyNoSign(totalInterest)}</Text>
        </View>
      </View>
    </View>
  );
};

const createStyles = (colors: LoanCalculatorColors) =>
  StyleSheet.create({
    container: {
      marginBottom: theme.spacing.lg,
    },
    summaryCard: {
      backgroundColor: colors.inverseSurface,
      borderRadius: theme.borderRadius["2xl"],
      padding: theme.spacing["2xl"],
    },
    summaryRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: theme.spacing.base,
    },
    summaryLabel: {
      fontFamily: font("body", "regular"),
      fontSize: typography.size.sm,
      color: colors.inverseOnSurface,
    },
    summaryValue: {
      fontFamily: font("display", "bold"),
      fontSize: typography.size["2xl"],
      color: colors.onPrimary,
    },
    divider: {
      height: 1,
      backgroundColor: `${colors.inverseOnSurface}20`,
      marginBottom: theme.spacing.base,
    },
    detailsGrid: {
      flexDirection: "row",
      marginBottom: theme.spacing.base,
    },
    detailItem: {
      flex: 1,
    },
    detailItemRight: {
      alignItems: "flex-end",
    },
    detailLabel: {
      fontFamily: font("body", "bold"),
      fontSize: typography.size.xs - 2,
      color: colors.inverseOnSurface,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginBottom: 4,
    },
    detailValue: {
      fontFamily: font("display", "bold"),
      fontSize: typography.size.lg,
      color: colors.onPrimary,
    },
    interestRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: theme.spacing.base,
      borderTopWidth: 1,
      borderTopColor: `${colors.inverseOnSurface}20`,
    },
    interestLabel: {
      fontFamily: font("body", "regular"),
      fontSize: typography.size.sm,
      color: colors.inverseOnSurface,
    },
    interestValue: {
      fontFamily: font("display", "bold"),
      fontSize: typography.size.base,
      color: colors.onPrimary,
    },
  });

export default LoanCalculator;
