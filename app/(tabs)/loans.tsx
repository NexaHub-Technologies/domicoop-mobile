import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { radius, spacing } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadError } from "@/components/common/LoadError";
import { Notice } from "@/components/common/Notice";
import { OfflineNote } from "@/components/common/OfflineNote";
import { Screen } from "@/components/common/Screen";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/common/Skeleton";
import { TabTitle } from "@/components/common/TabTitle";
import { LoanCard } from "@/components/loans/LoanCard";
import { LoanHero } from "@/components/loans/LoanHero";
import { getRepayment } from "@/constants/loans";
import { useLoans } from "@/hooks/useLoans";
import type { Loan } from "@/lib/types/loans";

export default function LoansScreen() {
  const router = useRouter();
  const { loans, totalDebt, nextPayment, isLoading, isRefreshing, error, isOffline, refresh } =
    useLoans();

  const open = loans.filter((loan) => loan.status === "on_track" || loan.status === "overdue");
  const waiting = loans.filter((loan) => loan.status === "pending");
  const past = loans.filter((loan) => loan.status === "completed" || loan.status === "rejected");
  const loading = isLoading && loans.length === 0;
  const total = open.reduce((sum, loan) => sum + getRepayment(loan).total, 0);

  return (
    <Screen
      tab
      refreshing={isRefreshing}
      onRefresh={refresh}
      header={<TabTitle title="Loans" subtitle="What you owe and when it is due" />}
    >
      <View style={styles.top}>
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

      {loading && <Skeleton height={132} borderRadius={radius.card} />}
      {!loading && error && loans.length === 0 && <LoadError message={error} onRetry={refresh} />}
      {!loading && !error && loans.length === 0 && (
        <Card padded={false}>
          <EmptyState
            icon="credit-card"
            tone="terracotta"
            title="No loans yet"
            message="A loan you apply for will show up here."
          />
        </Card>
      )}

      <LoanGroup title={open.length > 1 ? "Active loans" : "Active loan"} loans={open} />
      <LoanGroup title="Waiting for approval" loans={waiting} />
      <LoanGroup title="Past loans" loans={past} />
    </Screen>
  );
}

const LoanGroup: React.FC<{ title: string; loans: Loan[] }> = ({ title, loans }) =>
  loans.length === 0 ? null : (
    <View style={styles.group}>
      <SectionHeader title={title} />
      {loans.map((loan) => (
        <LoanCard key={loan.id} loan={loan} />
      ))}
    </View>
  );

const styles = StyleSheet.create({
  top: { gap: spacing[4] },
  group: { gap: spacing[3] },
});
