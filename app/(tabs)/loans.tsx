import React from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { radius, sharedStyles as S } from "@/constants/theme";
import {
  AsyncState,
  Button,
  Notice,
  OfflineNote,
  Screen,
  SectionHeader,
  Skeleton,
  TabTitle,
} from "@/components/ui";
import { LoanCard, LoanHero } from "@/components/features/loans";
import { getRepayment } from "@/constants/loans";
import { useLoans } from "@/hooks/useQueries";
import type { Loan } from "@/lib/types";
export default React.memo(function LoansScreen() {
  const router = useRouter();
  const { loans, totalDebt, nextPayment, isLoading, isRefreshing, error, isOffline, refresh } =
    useLoans();

  const open = loans.filter((l) => l.status === "on_track" || l.status === "overdue");
  const waiting = loans.filter((l) => l.status === "pending");
  const past = loans.filter((l) => l.status === "completed" || l.status === "rejected");
  const loading = isLoading && loans.length === 0;
  const total = open.reduce((sum, l) => sum + getRepayment(l).total, 0);

  const groups: [string, Loan[]][] = [
    [open.length > 1 ? "Active loans" : "Active loan", open],
    ["Waiting for approval", waiting],
    ["Past loans", past],
  ];

  return (
    <Screen
      tab
      refreshing={isRefreshing}
      onRefresh={refresh}
      header={<TabTitle title="Loans" subtitle="What you owe and when it is due" />}
    >
      <View style={S.gap4}>
        {isOffline && !loading && <OfflineNote />}
        <LoanHero
          balance={totalDebt}
          total={total}
          nextPayment={open.length > 0 ? nextPayment : null}
          isLoading={loading}
        />
        {open.length > 0 ? (
          <>
            <Button
              title="Make a repayment"
              icon="rotate-ccw"
              variant="night"
              fullWidth
              onPress={() => router.push("/transactions/make-payment")}
            />
            <Notice
              tone="warm"
              icon="info"
              message="You can apply for a new loan once this one is fully repaid."
            />
          </>
        ) : (
          <Button
            title="Apply for a loan"
            icon="file-plus"
            fullWidth
            onPress={() => router.push("/transactions/apply-for-loan")}
          />
        )}
      </View>

      <AsyncState
        loading={loading}
        skeleton={<Skeleton height={132} borderRadius={radius.card} />}
        error={loans.length === 0 ? error : null}
        onRetry={refresh}
        empty={loans.length === 0}
        emptyProps={{
          icon: "credit-card",
          tone: "terracotta",
          title: "No loans yet",
          message: "A loan you apply for will show up here.",
        }}
      >
        {groups.map(([title, list]) =>
          list.length > 0 ? (
            <View key={title} style={S.gap3}>
              <SectionHeader title={title} />
              {list.map((loan) => (
                <LoanCard key={loan.id} loan={loan} />
              ))}
            </View>
          ) : null,
        )}
      </AsyncState>
    </Screen>
  );
});
