import React from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { useRouter, type Href } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { lightColors, radius, sharedStyles as S, size, spacing } from "@/constants/theme";
import { MIN_CONTRIBUTION_AMOUNT } from "@/constants/contributions";
import {
  AdirePattern,
  Badge,
  Button,
  Card,
  Icon,
  IconButton,
  IconTile,
  KenteStripe,
  SectionHeader,
  Skeleton,
  Text,
  type BadgeStatus,
  type IconName,
  type Tone,
} from "@/components/ui";
import { useProfile } from "@/hooks/useProfile";
import { useUnreadCount } from "@/hooks/useUnreadCount";
import type { Profile } from "@/lib/types/sign-up";
import type { ContributionAllocation } from "@/lib/utils/contributionAllocation";
import { formatMoney, formatMonth } from "@/lib/utils/format";
import { AllocationBar, FundSplit, fundTotal } from "./savings";

export { AllocationBar };

export function BalanceHero({
  totalBalance,
  yearBalance,
  isLoading,
  totalDebt,
  isDebtLoading,
}: {
  totalBalance: number;
  yearBalance: number;
  isLoading: boolean;
  totalDebt: number;
  isDebtLoading: boolean;
}) {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <View style={[S.hidden, styles.hero, { backgroundColor: colors.primary }]}>
      <AdirePattern style={styles.pattern} />
      <View style={styles.heroBody}>
        <Text variant="eyebrow" color="onPrimaryMuted">
          Your position with DOMICOOP
        </Text>
        <View style={S.gap1}>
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
        <View
          style={[S.rowBetween, S.gap3, styles.heroInset, { backgroundColor: colors.primaryDeep }]}
        >
          <View style={[S.flex, { gap: 2 }]}>
            <Text variant="eyebrow" color="onPrimaryMuted">
              Loan balance
            </Text>
            {isDebtLoading ? (
              <Skeleton width={90} height={22} style={{ backgroundColor: colors.primary }} />
            ) : (
              <Text variant="titleSm" color="onPrimary">
                {totalDebt > 0 ? formatMoney(totalDebt) : "All clear"}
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
}

const getGreeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning," : h < 17 ? "Good afternoon," : "Good evening,";
};

const MEMBER_STATUS: Record<Profile["status"], { label: string; badge: BadgeStatus }> = {
  active: { label: "Active member", badge: "success" },
  pending: { label: "Awaiting approval", badge: "pending" },
  suspended: { label: "Suspended", badge: "loan" },
};

export function DashboardHeader() {
  const router = useRouter();
  const { colors } = useTheme();
  const { data: profile, isPending } = useProfile();
  const unreadCount = useUnreadCount();
  return (
    <View style={[S.gap3, styles.header]}>
      <View style={[S.rowCenter, S.gap3]}>
        <View style={[S.center, S.pill, styles.logo, { borderColor: colors.line }]}>
          <Image
            source={require("@/assets/images/logos/domicoop_logo.png")}
            style={styles.logoImage}
            resizeMode="contain"
            accessibilityLabel="DOMICOOP"
          />
        </View>
        <View style={[S.flex, { gap: 2 }]}>
          <Text variant="eyebrow" color="muted">
            {getGreeting()}
          </Text>
          {isPending ? (
            <Skeleton width={140} height={22} />
          ) : (
            <Text variant="titleMd" numberOfLines={1}>
              {profile?.full_name || "Member"}
            </Text>
          )}
        </View>
        <IconButton
          icon="bell"
          label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
          count={unreadCount}
          onPress={() => router.push("/notifications")}
        />
      </View>
      {profile && (
        <View style={[S.rowCenter, S.gap2]}>
          <Badge
            label={MEMBER_STATUS[profile.status].label}
            status={MEMBER_STATUS[profile.status].badge}
          />
          {profile.member_no && (
            <Text variant="caption" color="muted">
              No. {profile.member_no}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const QUICK_ACTIONS: { label: string; icon: IconName; tone: Tone; route: Href }[] = [
  { label: "Deposit", icon: "plus", tone: "primary", route: "/transactions/add-contribution" },
  {
    label: "Apply loan",
    icon: "file-plus",
    tone: "terracotta",
    route: "/transactions/apply-for-loan",
  },
  { label: "Repay", icon: "rotate-ccw", tone: "kola", route: "/transactions/make-payment" },
  { label: "Support", icon: "message-square", tone: "ochre", route: "/support" },
];

export function QuickActions() {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <View style={S.gap3}>
      <SectionHeader title="Quick actions" />
      <View style={[S.row, { gap: 10 }]}>
        {QUICK_ACTIONS.map((a) => (
          <Pressable
            key={a.label}
            accessibilityRole="button"
            onPress={() => router.push(a.route)}
            style={({ pressed }) => [
              S.flex,
              S.alignCenter,
              S.gap2,
              styles.action,
              { backgroundColor: colors.surface, borderColor: colors.line },
              pressed && S.pressed,
            ]}
          >
            <IconTile icon={a.icon} tone={a.tone} size={44} iconSize={22} />
            <Text variant="caption" weight="semibold" align="center" maxFontSizeMultiplier={1.3}>
              {a.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function DuesNotice({ month }: { month: string }) {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <View
      style={[
        S.rowCenter,
        S.gap3,
        styles.duesBox,
        { backgroundColor: colors.ochreTint, borderColor: colors.ochreLine },
      ]}
    >
      <View style={[S.center, styles.duesTile, { backgroundColor: colors.ochre }]}>
        <Icon name="calendar" color="onOchre" />
      </View>
      <View style={[S.flex, { gap: 2 }]}>
        <Text variant="body" weight="semibold">
          {formatMonth(month, { month: "long" })} dues unpaid
        </Text>
        <Text variant="caption" color="ochreText">
          Min. {formatMoney(MIN_CONTRIBUTION_AMOUNT)} this month
        </Text>
      </View>
      <Button
        title="Pay now"
        variant="night"
        size="sm"
        onPress={() => router.push("/transactions/add-contribution")}
      />
    </View>
  );
}

export function AllocationCard({ allocation }: { allocation: ContributionAllocation }) {
  const total = fundTotal(allocation);
  return (
    <Card style={styles.allocCard}>
      <View style={[S.rowBaseline, S.gap3]}>
        <Text variant="titleSm" accessibilityRole="header">
          This year’s allocation
        </Text>
        {total > 0 && (
          <Text variant="label" color="primaryText">
            {formatMoney(total)}
          </Text>
        )}
      </View>
      {total > 0 ? (
        <FundSplit allocation={allocation} />
      ) : (
        <Text variant="body" color="muted">
          No contributions yet this year. Make one to see how it is shared between the funds.
        </Text>
      )}
    </Card>
  );
}

export function AnnouncementStrip({ title, onPress }: { title: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`From the Society: ${title}`}
      onPress={onPress}
      style={({ pressed }) => [
        S.rowCenter,
        S.gap3,
        styles.strip,
        { backgroundColor: colors.night },
        pressed && S.pressedSoft,
      ]}
    >
      <View style={{ gap: 3 }}>
        <View style={[styles.mark, { backgroundColor: colors.ochre }]} />
        <View style={[styles.mark, { backgroundColor: colors.terracotta }]} />
      </View>
      <View style={[S.flex, { gap: 2 }]}>
        <Text variant="eyebrow" color="goldOnNight">
          From the Society
        </Text>
        <Text variant="body" weight="semibold" color="onNight" numberOfLines={2}>
          {title}
        </Text>
      </View>
      <Icon name="chevron-right" size={18} color="onNight" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.hero },
  pattern: { left: "50%" },
  heroBody: { paddingTop: 22, paddingHorizontal: spacing[5], paddingBottom: spacing[5], gap: 18 },
  heroInset: { borderRadius: radius.button, paddingVertical: spacing[3], paddingHorizontal: 14 },
  header: { paddingHorizontal: spacing[5], paddingVertical: spacing[4] },
  logo: {
    width: size.touchMin,
    height: size.touchMin,
    borderWidth: 1,
    backgroundColor: lightColors.surface,
  },
  logoImage: { width: 36, height: 36 },
  action: {
    paddingTop: 14,
    paddingBottom: spacing[3],
    paddingHorizontal: spacing[1],
    borderWidth: 1,
    borderRadius: 18,
  },
  duesBox: { padding: 14, borderWidth: 1, borderRadius: radius.card },
  duesTile: { width: size.iconTile, height: size.iconTile, borderRadius: radius.md },
  allocCard: { gap: 14, padding: 18 },
  strip: { paddingVertical: 14, paddingHorizontal: spacing[4], borderRadius: 18 },
  mark: { width: 6, height: 14, borderRadius: 2 },
});
