import React from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { sharedStyles as S } from "@/constants/theme";
import {
  AsyncState,
  ConfirmationModal,
  ListCard,
  ListSkeleton,
  OfflineNote,
  Screen,
  SectionHeader,
} from "@/components/ui";
import {
  AllocationCard,
  AnnouncementStrip,
  BalanceHero,
  DashboardHeader,
  DuesNotice,
  QuickActions,
} from "@/components/features/dashboard";
import { ContributionRow } from "@/components/features/savings";
import { announcementHref } from "@/hooks/useAnnouncements";
import { useContributions } from "@/hooks/useContributions";
import { useExitConfirmation } from "@/hooks/useExitConfirmation";
import { useLoans } from "@/hooks/useLoans";
import { useSavingsSummary } from "@/hooks/useSavingsSummary";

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
  const { summary, announcements } = useSavingsSummary();
  const exit = useExitConfirmation();

  const recent = contributions.slice(0, 5);
  const duesMonth =
    summary?.member?.status === "active" && !summary.paid_this_month ? summary.current_month : null;
  const latest = announcements[0];

  return (
    <>
      <Screen tab header={<DashboardHeader />} refreshing={isRefreshing} onRefresh={refresh}>
        <View style={S.gap4}>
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

        <View style={S.gap3}>
          <SectionHeader
            title="Recent activity"
            action={
              recent.length > 0
                ? { label: "See all", onPress: () => router.push("/(tabs)/contributions") }
                : undefined
            }
          />
          <AsyncState
            loading={isLoading && recent.length === 0}
            skeleton={<ListSkeleton />}
            error={recent.length === 0 ? error : null}
            onRetry={refresh}
            empty={recent.length === 0}
            emptyProps={{
              icon: "wallet",
              tone: "primary",
              title: "Nothing here yet",
              message: "Your contributions will show here.",
            }}
          >
            <ListCard>
              {recent.map((c) => (
                <ContributionRow
                  key={c.id}
                  named
                  contribution={c}
                  onPress={() => router.push(`/contributions/${c.id}`)}
                />
              ))}
            </ListCard>
          </AsyncState>
          {latest && (
            <AnnouncementStrip
              title={latest.title}
              onPress={() => router.push(announcementHref(latest))}
            />
          )}
        </View>
      </Screen>

      <ConfirmationModal
        visible={exit.isVisible}
        title="Log out?"
        message="Going back will log you out of DOMICOOP and return you to the login screen."
        confirmText="Log out"
        cancelText="Stay"
        onConfirm={exit.confirm}
        onCancel={exit.cancel}
        isDestructive
      />
    </>
  );
}
