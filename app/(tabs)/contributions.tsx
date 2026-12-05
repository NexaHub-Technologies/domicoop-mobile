import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size, spacing, type Palette } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { Icon } from "@/components/common/Icon";
import { ListCard } from "@/components/common/ListCard";
import { LoadError } from "@/components/common/LoadError";
import { OfflineNote } from "@/components/common/OfflineNote";
import { Screen } from "@/components/common/Screen";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/common/Skeleton";
import { TabTitle } from "@/components/common/TabTitle";
import { Text } from "@/components/common/Text";
import { ContributionRow } from "@/components/savings/ContributionRow";
import { YearBeads } from "@/components/savings/YearBeads";
import { useContributions } from "@/hooks/useContributions";
import { useSavingsSummary } from "@/hooks/useSavingsSummary";
import { formatMoney } from "@/lib/utils/format";

const VISIBLE_COUNT = 5;

export default function SavingsScreen() {
  const router = useRouter();
  const [showAll, setShowAll] = useState(false);
  const { contributions, totalBalance, isLoading, isRefreshing, error, isOffline, refresh } = useContributions();
  const { summary, refresh: refreshSummary } = useSavingsSummary();
  // A copy saved by an older version of the app has no owed_back.
  const owedBack = summary?.owed_back ?? 0;

  const refreshAll = () => {
    void refresh();
    void refreshSummary();
  };

  const addContribution = () => router.push("/transactions/add-contribution");
  const shown = showAll ? contributions : contributions.slice(0, VISIBLE_COUNT);
  const countOf = (status: string) => contributions.filter((item) => item.status === status).length;
  const loading = isLoading && contributions.length === 0;

  return (
    <Screen
      tab
      refreshing={isRefreshing}
      onRefresh={refreshAll}
      header={
        <TabTitle
          title="Savings"
          subtitle="Your monthly contributions"
          right={<Button title="Add" icon="plus" size="sm" onPress={addContribution} />}
        />
      }
    >
      {isOffline && !loading && <OfflineNote />}

      <Card style={styles.summary}>
        <View style={styles.total}>
          <Text variant="eyebrow" color="muted">
            Total contributions
          </Text>
          {loading ? (
            <Skeleton width={170} height={38} />
          ) : (
            <Text variant="amountLg" color="primaryText" adjustsFontSizeToFit numberOfLines={1}>
              {formatMoney(totalBalance)}
            </Text>
          )}
        </View>
        <View style={styles.counts}>
          <Count label="This year" value={contributions.length} fill="sand" text="ink" />
          <Count label="Verified" value={countOf("verified")} fill="kolaTint" text="kolaText" />
          <Count label="Pending" value={countOf("pending")} fill="ochreTint" text="ochreText" />
        </View>
        <YearBeads year={new Date().getFullYear()} contributions={contributions} />
      </Card>

      {owedBack > 0 && (
        <Card testID="owed-back-card" style={styles.owed}>
          <Text variant="titleSm">Money owed back to you</Text>
          <Text variant="amountLg" color="kolaText" adjustsFontSizeToFit numberOfLines={1}>
            {formatMoney(owedBack)}
          </Text>
          <Text variant="body" color="muted">
            You paid more than you owed. Contact the office to get it back.
          </Text>
        </Card>
      )}

      <View style={styles.history}>
        <SectionHeader title="Transaction history" />
        {loading ? (
          <Card style={styles.loading}>
            <Skeleton height={40} />
            <Skeleton height={40} />
            <Skeleton height={40} />
          </Card>
        ) : contributions.length > 0 ? (
          <ListCard>
            {shown.map((contribution) => (
              <ContributionRow
                key={contribution.id}
                contribution={contribution}
                onPress={() => router.push(`/contributions/${contribution.id}`)}
              />
            ))}
            {contributions.length > VISIBLE_COUNT && (
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowAll((current) => !current)}
                style={({ pressed }) => [styles.more, pressed && styles.pressed]}
              >
                <Text variant="body" weight="semibold" color="primaryText">
                  {showAll ? "Show less" : `Show all ${contributions.length}`}
                </Text>
                <Icon name={showAll ? "chevron-up" : "chevron-down"} size={16} color="primaryText" />
              </Pressable>
            )}
          </ListCard>
        ) : error ? (
          <LoadError message={error} onRetry={refresh} />
        ) : (
          <Card padded={false}>
            <EmptyState
              icon="wallet"
              tone="primary"
              title="No contributions yet"
              message="Make your first contribution to start saving with DOMICOOP."
              action={{ label: "Add a contribution", onPress: addContribution }}
            />
          </Card>
        )}
      </View>
    </Screen>
  );
}

interface CountProps {
  label: string;
  value: number;
  fill: keyof Palette;
  text: keyof Palette;
}

const Count: React.FC<CountProps> = ({ label, value, fill, text }) => {
  const { colors } = useTheme();
  return (
    <View accessible style={[styles.count, { backgroundColor: colors[fill] }]}>
      <Text variant="caption" color={text === "ink" ? "muted" : text}>
        {label}
      </Text>
      <Text variant="titleSm" color={text}>
        {value}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  summary: { borderRadius: radius.hero, padding: spacing[5], gap: 18 },
  total: { gap: spacing[1] },
  owed: { gap: spacing[1] },
  counts: { flexDirection: "row", gap: spacing[2] },
  count: { flex: 1, paddingVertical: 10, paddingHorizontal: spacing[3], borderRadius: radius.input, gap: 2 },
  history: { gap: spacing[3] },
  loading: { gap: spacing[4] },
  more: {
    minHeight: size.touchMin + 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  pressed: { opacity: 0.6 },
});
