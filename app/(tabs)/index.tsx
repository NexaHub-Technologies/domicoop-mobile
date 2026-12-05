import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { spacing } from "@/constants/theme";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { ListCard } from "@/components/common/ListCard";
import { LoadError } from "@/components/common/LoadError";
import { OfflineNote } from "@/components/common/OfflineNote";
import { Screen } from "@/components/common/Screen";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/common/Skeleton";
import { AllocationCard } from "@/components/dashboard/AllocationCard";
import { AnnouncementStrip } from "@/components/dashboard/AnnouncementStrip";
import { BalanceHero } from "@/components/dashboard/BalanceHero";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DuesNotice } from "@/components/dashboard/DuesNotice";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { ConfirmationModal } from "@/components/modals/ConfirmationModal";
import { ContributionRow } from "@/components/savings/ContributionRow";
import { announcementHref, useAnnouncements } from "@/hooks/useAnnouncements";
import { useContributions } from "@/hooks/useContributions";
import { useExitConfirmation } from "@/hooks/useExitConfirmation";
import { useLoans } from "@/hooks/useLoans";
import { useSavingsSummary } from "@/hooks/useSavingsSummary";

const RECENT_COUNT = 5;

export default function DashboardScreen() {
  const router = useRouter();
  const {
    contributions,
    totalBalance,
    yearBalance,
    allocationTotals,
    isLoading,
    isRefreshing,
    error,
    isOffline,
    refresh,
  } = useContributions();
  const { totalDebt, isLoading: isLoansLoading } = useLoans();
  const { summary } = useSavingsSummary();
  const { announcements } = useAnnouncements();
  const exitConfirmation = useExitConfirmation();

  const recent = contributions.slice(0, RECENT_COUNT);
  const duesMonth =
    summary?.member?.status === "active" && !summary.paid_this_month ? summary.current_month : null;
  const latest = announcements[0];

  return (
    <>
      <Screen tab header={<DashboardHeader />} refreshing={isRefreshing} onRefresh={refresh}>
        <View style={styles.top}>
          {isOffline && !isLoading && <OfflineNote />}
          <BalanceHero
            totalBalance={totalBalance}
            yearBalance={yearBalance}
            isLoading={isLoading}
            totalDebt={totalDebt}
            isDebtLoading={isLoansLoading}
          />
          {duesMonth && <DuesNotice month={duesMonth} />}
        </View>

        <QuickActions />

        {!isLoading && <AllocationCard allocation={allocationTotals} />}

        <View style={styles.recent}>
          <SectionHeader
            title="Recent activity"
            action={
              recent.length > 0
                ? { label: "See all", onPress: () => router.push("/(tabs)/contributions") }
                : undefined
            }
          />
          {isLoading && recent.length === 0 ? (
            <Card style={styles.loading}>
              <Skeleton height={40} />
              <Skeleton height={40} />
              <Skeleton height={40} />
            </Card>
          ) : recent.length > 0 ? (
            <ListCard>
              {recent.map((contribution) => (
                <ContributionRow
                  key={contribution.id}
                  named
                  contribution={contribution}
                  onPress={() => router.push(`/contributions/${contribution.id}`)}
                />
              ))}
            </ListCard>
          ) : error ? (
            <LoadError message={error} onRetry={refresh} />
          ) : (
            <Card padded={false}>
              <EmptyState
                icon="wallet"
                tone="primary"
                title="Nothing here yet"
                message="Your contributions will show here."
              />
            </Card>
          )}
          {latest && (
            <AnnouncementStrip title={latest.title} onPress={() => router.push(announcementHref(latest))} />
          )}
        </View>
      </Screen>

      {/* Android's back button on Home asks before it signs the member out. */}
      <ConfirmationModal
        visible={exitConfirmation.isVisible}
        title="Log out?"
        message="Going back will log you out of DOMICOOP and return you to the login screen."
        confirmText="Log out"
        cancelText="Stay"
        onConfirm={exitConfirmation.confirm}
        onCancel={exitConfirmation.cancel}
        isDestructive
      />
    </>
  );
}

const styles = StyleSheet.create({
  top: { gap: spacing[4] },
  recent: { gap: spacing[3] },
  loading: { gap: spacing[4] },
});
