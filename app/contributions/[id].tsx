import React, { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, sharedStyles as S, spacing } from "@/constants/theme";
import {
  AsyncState,
  Badge,
  Button,
  Card,
  IconButton,
  IconTile,
  KenteStripe,
  Screen,
  Skeleton,
  Text,
  TONES,
  TopBar,
  type IconName,
  type Tone,
} from "@/components/ui";
import { CONTRIBUTION_STATUS, FUNDS } from "@/components/features/savings";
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

const STATUS_TILE: Record<string, { icon: IconName; tone: Tone }> = {
  verified: { icon: "check", tone: "kola" },
  pending: { icon: "clock", tone: "ochre" },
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

  const status = contribution ? CONTRIBUTION_STATUS[contribution.status] : null;
  const formattedDate = contribution
    ? formatDate(contribution.created_at, { day: "numeric", month: "long", year: "numeric" })
    : "";
  const formattedTime = contribution ? TIME_FMT.format(new Date(contribution.created_at)) : "";
  const formattedMonth = contribution ? formatMonth(contribution.month) : "";
  const receipt = contribution
    ? {
        id: contribution.id,
        title: formattedMonth,
        date: `${formattedDate}, ${formattedTime}`,
        amount: contribution.amount,
        allocation: contribution.allocation,
        status: status!.label,
      }
    : null;

  const handleCopyId = async () => {
    if (!contribution) return;
    await Clipboard.setStringAsync(contribution.id);
    Alert.alert("Copied", "The transaction ID was copied.");
  };

  const handleDownloadReceipt = async () => {
    if (!receipt) return;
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
    if (!receipt) return;
    try {
      setIsSharing(true);
      await shareReceipt(await generateReceipt(receipt));
    } catch (err) {
      console.error("Error sharing receipt:", err);
    } finally {
      setIsSharing(false);
    }
  };

  const renderReceipt = () => {
    if (!contribution || !status) return null;
    const tile = STATUS_TILE[contribution.status] ?? {
      icon: "x" as IconName,
      tone: "terracotta" as Tone,
    };
    const funds = FUNDS.filter((fund) => contribution.allocation[fund.key] > 0);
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
      <Card padded={false} style={styles.receipt}>
        <KenteStripe height={10} />
        <View style={[S.alignCenter, S.gap2, styles.top]}>
          <IconTile icon={tile.icon} tone={tile.tone} size={52} iconSize={26} />
          <Text variant="label" weight="regular" color="muted" align="center">
            {formattedMonth} contribution
          </Text>
          <Text variant="amountXl" align="center" adjustsFontSizeToFit numberOfLines={1}>
            {formatMoney(contribution.amount)}
          </Text>
          <View style={S.selfCenter}>
            <Badge status={status.badge} label={status.label.toUpperCase()} />
          </View>
        </View>

        <View style={S.rowCenter}>
          <View
            style={[
              styles.notch,
              styles.notchLeft,
              { backgroundColor: colors.sand, borderColor: colors.line },
            ]}
          />
          <View style={[S.flex, S.hidden, styles.dashes]}>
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
            <View
              key={r.label}
              style={[S.rowCenter, S.gap3, styles.row, { borderBottomColor: colors.divider }]}
            >
              <Text variant="body" color="muted">
                {r.label}
              </Text>
              <Text variant="body" weight="semibold" align="right" selectable style={S.flex}>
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
              <View style={[S.row, S.wrap, S.gap2]}>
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
    );
  };

  return (
    <Screen
      header={<TopBar title="Receipt" onBack={handleBack} />}
      footer={
        contribution ? (
          <View style={[S.row, styles.actions]}>
            <Button
              title="Share"
              icon="share"
              variant="secondary"
              onPress={handleShareReceipt}
              loading={isSharing}
              style={S.flex}
            />
            <Button
              title="Download"
              icon="download"
              onPress={handleDownloadReceipt}
              loading={isDownloading}
              style={S.flex}
            />
          </View>
        ) : undefined
      }
    >
      <AsyncState
        loading={isPending && !contribution}
        skeleton={<Skeleton height={480} borderRadius={radius.hero} />}
        error={
          !contribution && error ? (error as Error).message || "Failed to load contribution" : null
        }
        onRetry={() => void refetch()}
        empty={!contribution}
        emptyCard={false}
        emptyProps={{
          icon: "search-x",
          title: "Receipt not found",
          message: "We could not find this contribution on your account.",
          action: { label: "Go back", onPress: handleBack },
        }}
      >
        {renderReceipt()}
      </AsyncState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { gap: 10 },
  receipt: { borderRadius: radius.hero },
  top: { paddingTop: spacing[6], paddingHorizontal: spacing[5], paddingBottom: spacing[5] },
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
  dashes: { height: 2 },
  dashLine: { height: 8, borderWidth: 2, borderStyle: "dashed" },
  details: { paddingHorizontal: spacing[5], paddingTop: spacing[2], paddingBottom: spacing[4] },
  row: { minHeight: 44, paddingVertical: 10, borderBottomWidth: 1 },
  shared: { paddingTop: 14, gap: 10 },
  fund: { flexGrow: 1, flexBasis: "30%", padding: 10, gap: 2, borderRadius: radius.md },
});
