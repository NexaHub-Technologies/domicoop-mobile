import React, { useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, sharedStyles as S, size, spacing, type Palette } from "@/constants/theme";
import {
  AsyncState,
  Button,
  Card,
  CardListItem,
  Icon,
  ListSkeleton,
  OfflineNote,
  renderRefreshControl,
  Screen,
  SectionHeader,
  Skeleton,
  TabTitle,
  Text,
} from "@/components/ui";
import { ContributionRow, YearBeads } from "@/components/features/savings";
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

  const counts: [string, number, keyof Palette, keyof Palette][] = [
    ["This year", contributions.length, "sand", "ink"],
    ["Verified", verifiedCount, "kolaTint", "kolaText"],
    ["Pending", pendingCount, "ochreTint", "ochreText"],
  ];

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
        refreshControl={renderRefreshControl(colors, isRefreshing, refreshAll)}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            {isOffline && !loading && <OfflineNote />}

            <Card style={styles.summary}>
              <View style={S.gap1}>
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
              <View style={[S.row, S.gap2]}>
                {counts.map(([label, value, fill, text]) => (
                  <View
                    key={label}
                    accessible
                    style={[S.flex, styles.count, { backgroundColor: colors[fill] }]}
                  >
                    <Text variant="caption" color={text === "ink" ? "muted" : text}>
                      {label}
                    </Text>
                    <Text variant="titleSm" color={text}>
                      {value}
                    </Text>
                  </View>
                ))}
              </View>
              <YearBeads year={new Date().getFullYear()} contributions={contributions} />
            </Card>

            {owedBack > 0 && (
              <Card testID="owed-back-card" style={S.gap1}>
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
          </View>
        }
        renderItem={({ item, index }) => (
          <CardListItem first={index === 0} last={index === shown.length - 1 && !hasMoreToggle}>
            <ContributionRow
              contribution={item}
              onPress={() => router.push(`/contributions/${item.id}`)}
            />
          </CardListItem>
        )}
        ListFooterComponent={
          !loading && hasMoreToggle ? (
            <CardListItem last>
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowAll((c) => !c)}
                style={({ pressed }) => [S.rowCenter, S.center, styles.more, pressed && S.pressed]}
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
            </CardListItem>
          ) : undefined
        }
        ListEmptyComponent={
          <AsyncState
            loading={loading}
            skeleton={<ListSkeleton />}
            error={error}
            onRetry={refresh}
            empty
            emptyProps={{
              icon: "wallet",
              tone: "primary",
              title: "No contributions yet",
              message: "Make your first contribution to start saving with DOMICOOP.",
              action: { label: "Add a contribution", onPress: addContribution },
            }}
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: spacing[4], paddingBottom: spacing[6] },
  headerBlock: { gap: spacing[5], marginBottom: spacing[3] },
  summary: { borderRadius: radius.hero, padding: spacing[5], gap: 18 },
  count: { paddingVertical: 10, paddingHorizontal: spacing[3], borderRadius: radius.input, gap: 2 },
  more: { minHeight: size.touchMin + 4, gap: 6 },
});
