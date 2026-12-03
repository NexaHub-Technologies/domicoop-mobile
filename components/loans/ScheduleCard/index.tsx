import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size, spacing } from "@/constants/theme";
import { Card } from "@/components/common/Card";
import { TONES, type Tone } from "@/components/common/IconTile";
import { Text } from "@/components/common/Text";
import { formatMoney } from "@/lib/utils/format";

interface ScheduleCardProps {
  schedule: { installment_no: number; due_on: Date; amount: number }[];
  graceMonths: number;
  total: number;
}

const FIRST_ROWS = 4;

const monthOf = (date: Date) => date.toLocaleDateString("en-GB", { month: "short", year: "numeric" });

/** Every month of the loan, from the grace month to the last payment. */
export const ScheduleCard: React.FC<ScheduleCardProps> = ({ schedule, graceMonths, total }) => {
  const [showAll, setShowAll] = useState(false);
  if (schedule.length === 0) return null;

  const grace = Array.from({ length: graceMonths }, (_, index) => {
    const month = new Date(schedule[0].due_on);
    // The first of the month, so that a short month can't push the date on.
    month.setDate(1);
    month.setMonth(month.getMonth() - graceMonths + index);
    return { month: `${monthOf(month)} · grace month`, amount: null, tone: "kola" as Tone };
  });
  const payments = schedule.map((row, index) => ({
    month: index === schedule.length - 1 ? `${monthOf(row.due_on)} · final` : monthOf(row.due_on),
    amount: row.amount,
    tone: (index === schedule.length - 1 ? "ochre" : "primary") as Tone,
  }));
  const rows = [...grace, ...payments].map((row, index) => ({ ...row, number: index + 1 }));
  const canFold = rows.length > FIRST_ROWS + 2;
  const shown = canFold && !showAll ? [...rows.slice(0, FIRST_ROWS), rows[rows.length - 1]] : rows;

  return (
    <Card padded={false}>
      <Text variant="titleSm" accessibilityRole="header" style={styles.title}>
        Repayment schedule
      </Text>
      {shown.map((row) => (
        <ScheduleRow key={row.number} {...row} />
      ))}
      {canFold && (
        <Divided>
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowAll((current) => !current)}
            style={({ pressed }) => [styles.more, pressed && styles.pressed]}
          >
            <Text variant="body" weight="semibold" color="primaryText">
              {showAll ? "Show less" : `Show all ${rows.length} months`}
            </Text>
          </Pressable>
        </Divided>
      )}
      <Divided>
        <View style={styles.row}>
          <Text variant="body" color="muted" style={styles.month}>
            Total amount repayable
          </Text>
          <Text variant="titleSm" color="primaryText">
            {formatMoney(total)}
          </Text>
        </View>
      </Divided>
    </Card>
  );
};

const Divided: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { colors } = useTheme();
  return <View style={[styles.divided, { borderTopColor: colors.divider }]}>{children}</View>;
};

interface ScheduleRowProps {
  number: number;
  month: string;
  amount: number | null;
  tone: Tone;
}

const ScheduleRow: React.FC<ScheduleRowProps> = ({ number, month, amount, tone }) => {
  const { colors } = useTheme();
  return (
    <Divided>
      <View style={styles.row}>
        <View style={[styles.number, { backgroundColor: colors[TONES[tone].fill] }]}>
          <Text variant="micro" color={TONES[tone].text} maxFontSizeMultiplier={1.2}>
            {number}
          </Text>
        </View>
        <Text variant="body" style={styles.month}>
          {month}
        </Text>
        <Text variant="body" weight="semibold" color={amount === null ? "kolaText" : "ink"}>
          {amount === null ? "No payment" : formatMoney(amount)}
        </Text>
      </View>
    </Divided>
  );
};

const styles = StyleSheet.create({
  title: { paddingHorizontal: spacing[4], paddingTop: spacing[4], paddingBottom: spacing[2] },
  divided: { borderTopWidth: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    minHeight: size.touchMin + 2,
    paddingHorizontal: spacing[4],
    paddingVertical: 10,
  },
  number: { width: 26, height: 26, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  month: { flex: 1 },
  more: { minHeight: size.touchMin + 4, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.6 },
});
