import React, { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { IconButton } from "@/components/common/IconButton";
import { IconTile, TONES, type Tone } from "@/components/common/IconTile";
import { KenteStripe } from "@/components/common/KenteStripe";
import { LoadError } from "@/components/common/LoadError";
import { Screen } from "@/components/common/Screen";
import { Skeleton } from "@/components/common/Skeleton";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";
import { CONTRIBUTION_STATUS } from "@/components/savings/ContributionRow";
import { FUNDS } from "@/components/savings/FundSplit";
import { useProfile } from "@/hooks/useProfile";
import { contributionsApi } from "@/lib/api/contributions.api";
import type { ContributionListResponse } from "@/lib/types/contributions";
import { formatDate, formatMoney, formatMonth } from "@/lib/utils/format";
import { downloadReceipt, generateReceipt, shareReceipt } from "@/utils/receiptGenerator";

const FUND_TONES: Record<(typeof FUNDS)[number]["key"], Tone> = {
  shares: "primary",
  social: "terracotta",
  savings: "kola",
  deposit: "ochre",
};

const TIME_FMT = new Intl.DateTimeFormat("en-NG", { hour: "2-digit", minute: "2-digit" });

export default function TransactionDetailScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { data: profile } = useProfile();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const {
    data: contribution,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ["contribution", id],
    enabled: Boolean(id),
    queryFn: () => contributionsApi.getContribution(id!),
    initialData: () => {
      const cachedList = queryClient.getQueryData<ContributionListResponse>([
        "contributions",
        new Date().getFullYear(),
      ]);
      return cachedList?.data.find((c) => c.id === id);
    },
    initialDataUpdatedAt: () =>
      queryClient.getQueryState(["contributions", new Date().getFullYear()])?.dataUpdatedAt,
  });

  const handleBack = () => router.back();
  const header = <TopBar title="Receipt" onBack={handleBack} />;

  if (isPending && !contribution) {
    return (
      <Screen header={header}>
        <Skeleton height={480} borderRadius={radius.hero} />
      </Screen>
    );
  }

  if (error && !contribution) {
    return (
      <Screen header={header}>
        <LoadError
          message={(error as Error).message || "Failed to load contribution"}
          onRetry={() => void refetch()}
        />
      </Screen>
    );
  }

  if (!contribution) {
    return (
      <Screen header={header}>
        <EmptyState
          icon="search-x"
          title="Receipt not found"
          message="We could not find this contribution on your account."
          action={{ label: "Go back", onPress: handleBack }}
        />
      </Screen>
    );
  }

  const status = CONTRIBUTION_STATUS[contribution.status];
  const formattedDate = formatDate(contribution.created_at, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const formattedTime = TIME_FMT.format(new Date(contribution.created_at));
  const formattedMonth = formatMonth(contribution.month);
  const funds = FUNDS.filter((fund) => contribution.allocation[fund.key] > 0);

  const receipt = {
    id: contribution.id,
    title: formattedMonth,
    date: `${formattedDate}, ${formattedTime}`,
    amount: contribution.amount,
    allocation: contribution.allocation,
    status: status.label,
  };

  const handleCopyId = async () => {
    await Clipboard.setStringAsync(contribution.id);
    Alert.alert("Copied", "The transaction ID was copied.");
  };

  const handleDownloadReceipt = async () => {
    try {
      setIsDownloading(true);
      await downloadReceipt(receipt);
      Alert.alert("Receipt Downloaded", "Your receipt has been saved successfully.", [
        { text: "OK" },
      ]);
    } catch {
      Alert.alert("Error", "Failed to download receipt. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShareReceipt = async () => {
    try {
      setIsSharing(true);
      await shareReceipt(await generateReceipt(receipt));
    } catch (err) {
      console.error("Error sharing receipt:", err);
    } finally {
      setIsSharing(false);
    }
  };

  const member = [profile?.full_name, profile?.member_no].filter(Boolean).join(" · ");
  const rows = [
    {
      label: "Transaction ID",
      value: contribution.id,
      action: <IconButton icon="copy" label="Copy transaction ID" onPress={handleCopyId} />,
    },
    { label: "Date & time", value: `${formattedDate}, ${formattedTime}` },
    ...(member ? [{ label: "Member", value: member }] : []),
    ...(contribution.notes ? [{ label: "Notes", value: contribution.notes }] : []),
  ];

  return (
    <Screen
      header={header}
      footer={
        <View style={styles.actions}>
          <Button
            title="Share"
            icon="share"
            variant="secondary"
            onPress={handleShareReceipt}
            loading={isSharing}
            style={styles.action}
          />
          <Button
            title="Download"
            icon="download"
            onPress={handleDownloadReceipt}
            loading={isDownloading}
            style={styles.action}
          />
        </View>
      }
    >
      <Card padded={false} style={styles.receipt}>
        <KenteStripe height={10} />
        <View style={styles.top}>
          <IconTile
            icon={
              contribution.status === "verified"
                ? "check"
                : contribution.status === "pending"
                  ? "clock"
                  : "x"
            }
            tone={
              contribution.status === "verified"
                ? "kola"
                : contribution.status === "pending"
                  ? "ochre"
                  : "terracotta"
            }
            size={52}
            iconSize={26}
          />
          <Text variant="label" weight="regular" color="muted" align="center">
            {formattedMonth} contribution
          </Text>
          <Text variant="amountXl" align="center" adjustsFontSizeToFit numberOfLines={1}>
            {formatMoney(contribution.amount)}
          </Text>
          <View style={styles.badge}>
            <Badge status={status.badge} label={status.label.toUpperCase()} />
          </View>
        </View>

        <View style={styles.tear}>
          <View
            style={[
              styles.notch,
              styles.notchLeft,
              { backgroundColor: colors.sand, borderColor: colors.line },
            ]}
          />
          <View style={styles.dashes}>
            <View style={[styles.dashLine, { borderColor: colors.line }]} />
          </View>
          <View
            style={[
              styles.notch,
              styles.notchRight,
              { backgroundColor: colors.sand, borderColor: colors.line },
            ]}
          />
        </View>

        <View style={styles.details}>
          {rows.map((r) => (
            <View key={r.label} style={[styles.row, { borderBottomColor: colors.divider }]}>
              <Text variant="body" color="muted">
                {r.label}
              </Text>
              <Text variant="body" weight="semibold" align="right" selectable style={styles.value}>
                {r.value}
              </Text>
              {"action" in r && r.action}
            </View>
          ))}
          {funds.length > 0 && (
            <View style={styles.shared}>
              <Text variant="eyebrow" color="muted">
                Shared into
              </Text>
              <View style={styles.funds}>
                {funds.map((fund) => {
                  const tone = TONES[FUND_TONES[fund.key]];
                  return (
                    <View
                      key={fund.key}
                      style={[styles.fund, { backgroundColor: colors[tone.fill] }]}
                    >
                      <Text variant="caption" color={tone.text}>
                        {fund.label}
                      </Text>
                      <Text variant="body" weight="bold" color={tone.text}>
                        {formatMoney(contribution.allocation[fund.key])}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", gap: 10 },
  action: { flex: 1 },
  receipt: { borderRadius: radius.hero },
  top: {
    alignItems: "center",
    gap: spacing[2],
    paddingTop: spacing[6],
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[5],
  },
  badge: { alignSelf: "center" },
  tear: { flexDirection: "row", alignItems: "center" },
  notch: { width: 14, height: 28, borderWidth: 1 },
  notchLeft: {
    marginLeft: -1,
    borderLeftWidth: 0,
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
  },
  notchRight: {
    marginRight: -1,
    borderRightWidth: 0,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
  },
  dashes: { flex: 1, height: 2, overflow: "hidden" },
  dashLine: { height: 8, borderWidth: 2, borderStyle: "dashed" },
  details: { paddingHorizontal: spacing[5], paddingTop: spacing[2], paddingBottom: spacing[4] },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    minHeight: 44,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  value: { flex: 1 },
  shared: { paddingTop: 14, gap: 10 },
  funds: { flexDirection: "row", flexWrap: "wrap", gap: spacing[2] },
  fund: { flexGrow: 1, flexBasis: "30%", padding: 10, gap: 2, borderRadius: radius.md },
});
