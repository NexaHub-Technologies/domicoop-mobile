import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import Svg, { Circle } from "react-native-svg";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, sharedStyles as S, size, spacing } from "@/constants/theme";
import {
  Badge,
  BeadString,
  Card,
  IconTile,
  KenteStripe,
  ProgressBar,
  Skeleton,
  TONES,
  Text,
  TextLink,
  type BadgeStatus,
  type BeadState,
  type Tone,
} from "@/components/ui";
import { getLoanTypeConfig, getRepayment } from "@/constants/loans";
import type { ApiLoanInstallment, Loan, LoanStatus } from "@/lib/types/loans";
import { formatDate, formatMoney } from "@/lib/utils/format";

export const LOAN_STATUS: Record<LoanStatus, { badge: BadgeStatus; label: string }> = {
  on_track: { badge: "success", label: "ON TRACK" },
  pending: { badge: "pending", label: "PENDING" },
  overdue: { badge: "loan", label: "OVERDUE" },
  rejected: { badge: "loan", label: "REJECTED" },
  completed: { badge: "neutral", label: "COMPLETED" },
};

export const loanSummary = (loan: Loan) =>
  [
    formatMoney(loan.totalAmount),
    loan.termMonths > 0 && `${loan.termMonths} months`,
    loan.interestRate > 0 && `${loan.interestRate}% flat`,
  ]
    .filter(Boolean)
    .join(" · ");

export const LoanCard = React.memo(function LoanCard({ loan }: { loan: Loan }) {
  const router = useRouter();
  const type = getLoanTypeConfig(loan.type);
  const status = LOAN_STATUS[loan.status];
  const isOpen = loan.status === "on_track" || loan.status === "overdue";
  const repayment = getRepayment(loan);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/loans/${loan.id}`)}
      style={({ pressed }) => pressed && S.pressed}
    >
      <Card style={{ gap: 14 }}>
        <View style={[S.rowCenter, S.gap3]}>
          <IconTile icon={type.icon} tone={type.tone} size={44} iconSize={22} />
          <View style={[S.flex, { gap: 2 }]}>
            <Text variant="bodyLg" weight="semibold">
              {loan.title}
            </Text>
            <Text variant="caption" color="muted">
              {loanSummary(loan)}
            </Text>
          </View>
          <Badge label={status.label} status={status.badge} />
        </View>
        {isOpen && (
          <>
            <ProgressBar progress={repayment.progress} accessibilityLabel="Loan repaid" />
            <View style={[S.rowBetween, S.gap3]}>
              <Text variant="label" weight="regular" color="muted">
                Paid {formatMoney(repayment.paid)}
              </Text>
              <Text variant="label">{formatMoney(loan.remainingBalance)} left</Text>
            </View>
          </>
        )}
      </Card>
    </Pressable>
  );
});

function HeroInset({ label, value, compact }: { label: string; value: string; compact?: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        S.flex,
        compact ? styles.insetSm : styles.insetMd,
        { backgroundColor: colors.primaryDeep },
      ]}
    >
      <Text variant="caption" color="onPrimaryMuted" numberOfLines={1} adjustsFontSizeToFit>
        {label}
      </Text>
      <Text
        variant={compact ? "body" : "titleSm"}
        weight={compact ? "bold" : undefined}
        color="onPrimary"
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
    </View>
  );
}

export function LoanHero({
  balance,
  total,
  nextPayment,
  isLoading,
}: {
  balance: number;
  total: number;
  nextPayment: { date: string; amount: number } | null;
  isLoading: boolean;
}) {
  const { colors } = useTheme();
  const progress = total > 0 ? Math.max(0, total - balance) / total : 0;
  return (
    <View style={[S.hidden, styles.hero, { backgroundColor: colors.primary }]}>
      <View style={[S.gap4, { padding: 22 }]}>
        <View style={S.gap1}>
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
          <View style={S.gap2}>
            <ProgressBar progress={progress} onPrimary accessibilityLabel="Loan repaid" />
            <Text variant="caption" color="onPrimaryMuted">
              {Math.round(progress * 100)}% repaid
            </Text>
          </View>
        )}
        {nextPayment && (
          <View style={[S.row, { gap: 10 }]}>
            <HeroInset label="Next payment" value={formatMoney(nextPayment.amount)} />
            <HeroInset label="Due on" value={nextPayment.date} />
          </View>
        )}
      </View>
      <KenteStripe />
    </View>
  );
}

export function LoanPlanCard({
  principal,
  interestRate,
  totalInterest,
  totalRepayment,
  monthlyPayment,
  installments,
}: {
  principal: number;
  interestRate: number;
  totalInterest: number;
  totalRepayment: number;
  monthlyPayment: number;
  installments: number;
}) {
  const { colors } = useTheme();
  return (
    <View style={[S.hidden, styles.planCard, { backgroundColor: colors.primary }]}>
      <View style={styles.planBody}>
        <View style={S.gap1}>
          <Text variant="label" weight="regular" color="onPrimaryMuted">
            Monthly installment
          </Text>
          <Text variant="amountLg" color="onPrimary" adjustsFontSizeToFit numberOfLines={1}>
            {formatMoney(monthlyPayment)}
            <Text variant="titleSm" color="onPrimaryMuted">{` × ${installments}`}</Text>
          </Text>
        </View>
        <View style={[S.row, S.gap2]}>
          <HeroInset compact label="Principal" value={formatMoney(principal)} />
          <HeroInset
            compact
            label={`Interest ${interestRate}%`}
            value={formatMoney(totalInterest)}
          />
          <HeroInset compact label="Total" value={formatMoney(totalRepayment)} />
        </View>
      </View>
      <KenteStripe />
    </View>
  );
}

const RING_SIZE = 112;
const RING_RADIUS = 46;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

export function RepaymentRing({ progress }: { progress: number }) {
  const { colors } = useTheme();
  const part = Math.max(0, Math.min(1, progress));
  const percent = part < 1 ? Math.floor(part * 100) : 100;
  const ring = {
    cx: RING_SIZE / 2,
    cy: RING_SIZE / 2,
    r: RING_RADIUS,
    strokeWidth: 12,
    fill: "none",
  };
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${percent}% repaid`}
      style={styles.ringBox}
    >
      <Svg width={RING_SIZE} height={RING_SIZE}>
        <Circle {...ring} stroke={colors.divider} />
        {part > 0 && (
          <Circle
            {...ring}
            stroke={colors.kola}
            strokeDasharray={`${RING_LENGTH * part} ${RING_LENGTH}`}
            strokeLinecap="butt"
            transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
          />
        )}
      </Svg>
      <View style={[StyleSheet.absoluteFill, S.center]}>
        <Text variant="titleMd" maxFontSizeMultiplier={1.1}>
          {percent}%
        </Text>
        <Text variant="caption" color="muted" maxFontSizeMultiplier={1.1}>
          repaid
        </Text>
      </View>
    </View>
  );
}

const SHORT_MONTH_FMT = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" });
const NARROW_MONTH_FMT = new Intl.DateTimeFormat("en-GB", { month: "narrow" });
const LONG_MONTH_FMT = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

const graceDates = (firstDue: Date | string, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const m = new Date(firstDue);
    m.setDate(1);
    m.setMonth(m.getMonth() - count + i);
    return m;
  });

export const ScheduleCard = React.memo(function ScheduleCard({
  schedule,
  graceMonths,
  total,
}: {
  schedule: { installment_no: number; due_on: Date; amount: number }[];
  graceMonths: number;
  total: number;
}) {
  const { colors } = useTheme();
  const [showAll, setShowAll] = useState(false);

  const rows = useMemo(() => {
    if (!schedule.length) return [];
    const grace = graceDates(schedule[0].due_on, graceMonths).map((m) => ({
      month: `${SHORT_MONTH_FMT.format(m)} · grace month`,
      amount: null as number | null,
      tone: "kola" as Tone,
    }));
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

  if (!rows.length) return null;
  const canFold = rows.length > 6;
  const shown = canFold && !showAll ? [...rows.slice(0, 4), rows[rows.length - 1]] : rows;
  const divided = [S.borderTop, { borderTopColor: colors.divider }];

  return (
    <Card padded={false}>
      <Text variant="titleSm" accessibilityRole="header" style={styles.schedTitle}>
        Repayment schedule
      </Text>
      {shown.map((r) => (
        <View key={r.number} style={[S.rowCenter, S.gap3, styles.schedRow, divided]}>
          <View
            style={[
              S.center,
              S.pill,
              styles.schedNum,
              { backgroundColor: colors[TONES[r.tone].fill] },
            ]}
          >
            <Text variant="micro" color={TONES[r.tone].text} maxFontSizeMultiplier={1.2}>
              {r.number}
            </Text>
          </View>
          <Text variant="body" style={S.flex}>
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
          style={({ pressed }) => [S.center, styles.schedMore, divided, pressed && S.pressed]}
        >
          <Text variant="body" weight="semibold" color="primaryText">
            {showAll ? "Show less" : `Show all ${rows.length} months`}
          </Text>
        </Pressable>
      )}
      <View style={[S.rowCenter, S.gap3, styles.schedRow, divided]}>
        <Text variant="body" color="muted" style={S.flex}>
          Total amount repayable
        </Text>
        <Text variant="titleSm" color="primaryText">
          {formatMoney(total)}
        </Text>
      </View>
    </Card>
  );
});

const INSTALLMENT_STATUS: Record<
  ApiLoanInstallment["status"],
  { label: string; badge: BadgeStatus }
> = {
  paid: { label: "PAID", badge: "success" },
  late: { label: "LATE", badge: "loan" },
  pending: { label: "PENDING", badge: "neutral" },
};

export const InstallmentsCard = React.memo(function InstallmentsCard({
  installments,
  graceMonths,
}: {
  installments: ApiLoanInstallment[];
  graceMonths: number;
}) {
  const { colors } = useTheme();
  const [showAll, setShowAll] = useState(false);

  const { rows, next, allBeads, count } = useMemo(() => {
    const sorted = [...installments].sort((a, b) => a.installment_no - b.installment_no);
    const nextRow = sorted.find((r) => r.status !== "paid");
    const paid = sorted.filter((r) => r.status === "paid").length;
    const grace = sorted.length
      ? graceDates(sorted[0].due_on, graceMonths).map((m) => ({
          state: "grace" as BeadState,
          label: NARROW_MONTH_FMT.format(m),
        }))
      : [];
    const beads = sorted.map((r) => ({
      state: (r.status === "paid"
        ? "paid"
        : r === nextRow || r.status === "late"
          ? "pending"
          : "none") as BeadState,
      label: NARROW_MONTH_FMT.format(new Date(r.due_on)),
    }));
    return {
      rows: sorted,
      next: nextRow,
      allBeads: [...grace, ...beads],
      count: `${paid} of ${sorted.length} paid`,
    };
  }, [installments, graceMonths]);

  return (
    <Card style={styles.instCard}>
      <View style={[S.rowBaseline, S.gap3]}>
        <Text variant="titleSm" accessibilityRole="header" style={S.flex}>
          Repayment schedule
        </Text>
        <Text variant="caption" color="muted">
          {count}
        </Text>
      </View>
      <BeadString dense beads={allBeads} accessibilityLabel={count} />
      {next && (
        <View style={[S.rowCenter, S.gap3, styles.instNext, { backgroundColor: colors.ochreTint }]}>
          <Text variant="label" weight="regular" color="ochreText" style={S.flex}>
            {next.status === "late" ? "Late" : "Next"}: {formatDate(next.due_on)}
          </Text>
          <Text variant="bodyLg" weight="bold" color="ochreText">
            {formatMoney(Number(next.amount))}
          </Text>
        </View>
      )}
      {showAll &&
        rows.map((r) => (
          <View
            key={r.installment_no}
            style={[
              S.rowCenter,
              S.gap3,
              S.borderTop,
              styles.instRow,
              { borderTopColor: colors.divider },
            ]}
          >
            <Text variant="body" style={S.flex}>
              {r.installment_no}. {LONG_MONTH_FMT.format(new Date(r.due_on))}
            </Text>
            <Text variant="body" weight="semibold">
              {formatMoney(Number(r.amount))}
            </Text>
            <Badge
              label={INSTALLMENT_STATUS[r.status].label}
              status={INSTALLMENT_STATUS[r.status].badge}
            />
          </View>
        ))}
      <TextLink
        title={showAll ? "Show less" : `Show all ${rows.length} payments`}
        onPress={() => setShowAll((c) => !c)}
        style={S.selfCenter}
      />
    </Card>
  );
});

const styles = StyleSheet.create({
  hero: { borderRadius: radius.hero },
  planCard: { borderRadius: radius.card },
  planBody: { padding: 18, gap: 14 },
  insetMd: { padding: spacing[3], borderRadius: radius.input, gap: 2 },
  insetSm: { padding: 10, borderRadius: radius.md, gap: 2 },
  ringBox: { width: RING_SIZE, height: RING_SIZE },
  schedTitle: { paddingHorizontal: spacing[4], paddingTop: spacing[4], paddingBottom: spacing[2] },
  schedRow: { minHeight: size.touchMin + 2, paddingHorizontal: spacing[4], paddingVertical: 10 },
  schedNum: { width: 26, height: 26 },
  schedMore: { minHeight: size.touchMin + 4 },
  instCard: { gap: 14, paddingBottom: spacing[2] },
  instNext: { paddingVertical: spacing[3], paddingHorizontal: 14, borderRadius: radius.input },
  instRow: { paddingTop: spacing[3] },
});
