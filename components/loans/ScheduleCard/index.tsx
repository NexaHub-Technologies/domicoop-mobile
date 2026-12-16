import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size, spacing } from "@/constants/theme";
import { Card } from "@/components/common/Card";
import { TONES, type Tone } from "@/components/common/IconTile";
import { Text } from "@/components/common/Text";
import { formatMoney } from "@/lib/utils/format";

const FIRST_ROWS = 4;
const SHORT_MONTH_FMT = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" });

export const ScheduleCard: React.FC<{
  schedule: { installment_no: number; due_on: Date; amount: number }[];
  graceMonths: number;
  total: number;
}> = React.memo(function ScheduleCard({ schedule, graceMonths, total }) {
  const { colors } = useTheme();
  const [showAll, setShowAll] = useState(false);

  const rows = useMemo(() => {
    if (schedule.length === 0) return [];
    const grace = Array.from({ length: graceMonths }, (_, i) => {
      const m = new Date(schedule[0].due_on);
      m.setDate(1);
      m.setMonth(m.getMonth() - graceMonths + i);
      return {
        month: `${SHORT_MONTH_FMT.format(m)} · grace month`,
        amount: null as number | null,
        tone: "kola" as Tone,
      };
    });
    const payments = schedule.map((r, i) => ({
      month:
        i === schedule.length - 1
          ? `${SHORT_MONTH_FMT.format(r.due_on)} · final`
          : SHORT_MONTH_FMT.format(r.due_on),
      amount: r.amount as number | null,
      tone: (i === schedule.length - 1 ? "ochre" : "primary") as Tone,
    }));
    return [...grace, ...payments].map((r, i) => ({ ...r, number: i + 1 }));
  }, [schedule, graceMonths]);

  if (rows.length === 0) return null;

  const canFold = rows.length > FIRST_ROWS + 2;
  const shown = canFold && !showAll ? [...rows.slice(0, FIRST_ROWS), rows[rows.length - 1]] : rows;

  return (
    <Card padded={false}>
      <Text variant="titleSm" accessibilityRole="header" style={styles.title}>
        Repayment schedule
      </Text>
      {shown.map((r) => (
        <View
          key={r.number}
          style={[styles.divided, styles.row, { borderTopColor: colors.divider }]}
        >
          <View style={[styles.number, { backgroundColor: colors[TONES[r.tone].fill] }]}>
            <Text variant="micro" color={TONES[r.tone].text} maxFontSizeMultiplier={1.2}>
              {r.number}
            </Text>
          </View>
          <Text variant="body" style={styles.month}>
            {r.month}
          </Text>
          <Text variant="body" weight="semibold" color={r.amount === null ? "kolaText" : "ink"}>
            {r.amount === null ? "No payment" : formatMoney(r.amount)}
          </Text>
        </View>
      ))}
      {canFold && (
        <Pressable
          accessibilityRole="button"
          onPress={() => setShowAll((c) => !c)}
          style={({ pressed }) => [
            styles.divided,
            styles.more,
            { borderTopColor: colors.divider },
            pressed && styles.pressed,
          ]}
        >
          <Text variant="body" weight="semibold" color="primaryText">
            {showAll ? "Show less" : `Show all ${rows.length} months`}
          </Text>
        </Pressable>
      )}
      <View style={[styles.divided, styles.row, { borderTopColor: colors.divider }]}>
        <Text variant="body" color="muted" style={styles.month}>
          Total amount repayable
        </Text>
        <Text variant="titleSm" color="primaryText">
          {formatMoney(total)}
        </Text>
      </View>
    </Card>
  );
});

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
  number: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  month: { flex: 1 },
  more: { minHeight: size.touchMin + 4, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.6 },
});
