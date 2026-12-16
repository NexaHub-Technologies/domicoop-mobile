import React, { useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size, spacing, type Palette } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { Icon } from "@/components/common/Icon";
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
  const { colors } = useTheme();
  const [showAll, setShowAll] = useState(false);
  const { contributions, totalBalance, isLoading, isRefreshing, error, isOffline, refresh } =
    useContributions();
  const { summary, refresh: refreshSummary } = useSavingsSummary();
  const owedBack = summary?.owed_back ?? 0;

  const refreshAll = useCallback(() => {
    void refresh();
    void refreshSummary();
  }, [refresh, refreshSummary]);

  const addContribution = useCallback(
    () => router.push("/transactions/add-contribution"),
    [router],
  );

  const { shown, verifiedCount, pendingCount } = useMemo(() => {
    let verified = 0;
    let pending = 0;
    for (const c of contributions) {
      if (c.status === "verified") verified++;
      else if (c.status === "pending") pending++;
    }
    return {
      shown: showAll ? contributions : contributions.slice(0, VISIBLE_COUNT),
      verifiedCount: verified,
      pendingCount: pending,
    };
  }, [contributions, showAll]);

  const loading = isLoading && contributions.length === 0;
  const hasMoreToggle = contributions.length > VISIBLE_COUNT;

  return (
    <Screen
      tab
      scroll={false}
      header={
        <TabTitle
          title="Savings"
          subtitle="Your monthly contributions"
          right={<Button title="Add" icon="plus" size="sm" onPress={addContribution} />}
        />
      }
    >
      <FlatList
        data={loading ? [] : shown}
        keyExtractor={(item) => item.id}
        windowSize={5}
        maxToRenderPerBatch={10}
        removeClippedSubviews
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshAll}
            tintColor={colors.primaryText}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surface}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            {isOffline && !loading && <OfflineNote />}

            <Card style={styles.summary}>
              <View style={styles.total}>
                <Text variant="eyebrow" color="muted">
                  Total contributions
                </Text>
                {loading ? (
                  <Skeleton width={170} height={38} />
                ) : (
                  <Text
                    variant="amountLg"
                    color="primaryText"
                    adjustsFontSizeToFit
                    numberOfLines={1}
                  >
                    {formatMoney(totalBalance)}
                  </Text>
                )}
              </View>
              <View style={styles.counts}>
                <Count label="This year" value={contributions.length} fill="sand" text="ink" />
                <Count label="Verified" value={verifiedCount} fill="kolaTint" text="kolaText" />
                <Count label="Pending" value={pendingCount} fill="ochreTint" text="ochreText" />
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

            <SectionHeader title="Transaction history" />

            {loading && (
              <Card style={styles.loading}>
                <Skeleton height={40} />
                <Skeleton height={40} />
                <Skeleton height={40} />
              </Card>
            )}
          </View>
        }
        renderItem={({ item, index }) => {
          const isFirst = index === 0;
          const isLast = index === shown.length - 1 && !hasMoreToggle;
          return (
            <View
              style={[
                styles.itemWrap,
                { backgroundColor: colors.surface, borderColor: colors.line },
                isFirst && styles.itemFirst,
                isLast && styles.itemLast,
                !isFirst && { borderTopWidth: 1, borderTopColor: colors.divider },
              ]}
            >
              <ContributionRow
                contribution={item}
                onPress={() => router.push(`/contributions/${item.id}`)}
              />
            </View>
          );
        }}
        ListFooterComponent={
          !loading && hasMoreToggle ? (
            <View
              style={[
                styles.itemWrap,
                styles.itemLast,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.line,
                  borderTopWidth: 1,
                  borderTopColor: colors.divider,
                },
              ]}
            >
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowAll((c) => !c)}
                style={({ pressed }) => [styles.more, pressed && styles.pressed]}
              >
                <Text variant="body" weight="semibold" color="primaryText">
                  {showAll ? "Show less" : `Show all ${contributions.length}`}
                </Text>
                <Icon
                  name={showAll ? "chevron-up" : "chevron-down"}
                  size={16}
                  color="primaryText"
                />
              </Pressable>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          !loading ? (
            error ? (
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
            )
          ) : undefined
        }
      />
    </Screen>
  );
}

const Count: React.FC<{ label: string; value: number; fill: keyof Palette; text: keyof Palette }> =
  React.memo(function Count({ label, value, fill, text }) {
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
  });

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: spacing[4], paddingBottom: spacing[6] },
  headerBlock: { gap: spacing[5], marginBottom: spacing[3] },
  summary: { borderRadius: radius.hero, padding: spacing[5], gap: 18 },
  total: { gap: spacing[1] },
  owed: { gap: spacing[1] },
  counts: { flexDirection: "row", gap: spacing[2] },
  count: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: spacing[3],
    borderRadius: radius.input,
    gap: 2,
  },
  loading: { gap: spacing[4] },
  itemWrap: { borderLeftWidth: 1, borderRightWidth: 1, overflow: "hidden" },
  itemFirst: {
    borderTopWidth: 1,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
  },
  itemLast: {
    borderBottomWidth: 1,
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
  },
  more: {
    minHeight: size.touchMin + 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  pressed: { opacity: 0.6 },
});
