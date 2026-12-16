import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, sharedStyles as S, spacing } from "@/constants/theme";
import { MotifTile } from "@/components/features/app";
import { Button, Card, KenteStripe, Screen, Text, TopBar } from "@/components/ui";
import { useRegistrationWindow } from "@/hooks/useRegistrationWindow";
import type { RegistrationClosedReason } from "@/lib/types/registration";
import { formatDate } from "@/lib/utils/format";

const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const DEFAULT_COPY = {
  title: "Registration is closed",
  body: "The cooperative registers new members during set periods. There is no intake open at the moment.",
};

const CLOSED_COPY: Partial<
  Record<
    RegistrationClosedReason,
    (opensAt?: string, closesAt?: string) => { title: string; body: string }
  >
> = {
  not_yet_open: (opensAt) => ({
    title: "Registration opens soon",
    body: opensAt
      ? `New members can apply from ${longDate(opensAt)}. Check back then.`
      : "New members will be able to apply once the cooperative opens this intake.",
  }),
  period_ended: (_, closesAt) => ({
    title: "Registration has closed",
    body: closesAt
      ? `This intake closed on ${longDate(closesAt)}. The cooperative will announce the next one.`
      : "This intake has closed. The cooperative will announce the next one.",
  }),
  at_capacity: () => ({
    title: "This intake is full",
    body: "Every place in the current intake has been taken. The cooperative will announce the next one.",
  }),
};

export default function RegistrationClosedScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    reason,
    window: win,
    lastWindow,
    isLoading,
    isUnavailable,
    refetch,
  } = useRegistrationWindow();

  const { title, body } = isUnavailable
    ? {
        title: "We couldn't check registration",
        body: "Something went wrong reaching DOMICOOP. Check your connection and try again — registration may well be open.",
      }
    : ((reason && CLOSED_COPY[reason]?.(win?.opens_at, win?.closes_at)) ?? DEFAULT_COPY);

  const next = !isUnavailable && win && reason === "not_yet_open" ? win : null;
  const last = !isUnavailable && !win ? lastWindow : null;
  const openDay = next ? new Date(next.opens_at) : null;

  return (
    <Screen header={<TopBar title="" onBack={() => router.back()} />} contentStyle={styles.content}>
      <View style={[S.alignCenter, styles.hero]}>
        {next && openDay ? (
          <View
            accessible
            accessibilityLabel={formatDate(next.opens_at)}
            style={[
              S.hidden,
              styles.calendar,
              { backgroundColor: colors.surface, borderColor: colors.line },
            ]}
          >
            <View
              style={[
                S.rowCenter,
                S.center,
                styles.calendarTop,
                { backgroundColor: colors.primary },
              ]}
            >
              {[0, 1].map((i) => (
                <View key={i} style={[S.pill, styles.hole, { backgroundColor: colors.sand }]} />
              ))}
            </View>
            <View style={[S.alignCenter, styles.calendarBody]}>
              <Text variant="label" weight="bold" color="terracottaText">
                {openDay.toLocaleDateString("en-GB", { month: "short" }).toUpperCase()}
              </Text>
              <Text variant="amountXl" maxFontSizeMultiplier={1.1}>
                {openDay.getDate()}
              </Text>
            </View>
            <KenteStripe />
          </View>
        ) : (
          <MotifTile icon={isUnavailable ? "cloud-off" : "calendar"} />
        )}
        <View style={styles.text}>
          <Text variant="titleXl" align="center" accessibilityRole="header">
            {title}
          </Text>
          <Text variant="bodyLg" color="muted" align="center">
            {body}
          </Text>
        </View>
      </View>

      {(next || last) && (
        <Card style={S.gap1}>
          <Text variant="eyebrow" color={next ? "kolaText" : "muted"}>
            {next ? "Next intake" : "Last intake"}
          </Text>
          <Text variant="bodyLg" weight="bold">
            {(next ?? last)?.name}
          </Text>
          <Text variant="label" weight="regular" color="muted">
            {next
              ? `${formatDate(next.opens_at)} – ${formatDate(next.closes_at)}`
              : last && `Closed ${formatDate(last.closes_at)}`}
          </Text>
        </Card>
      )}

      <View style={S.flex} />
      <View style={S.gap3}>
        <Button
          title={isLoading ? "Checking…" : "Try again"}
          onPress={() => refetch()}
          variant="secondary"
          loading={isLoading}
          fullWidth
        />
        <Button
          title="Already a member? Sign in"
          onPress={() => router.push("/sign-in")}
          fullWidth
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing[6], paddingTop: spacing[6] },
  hero: { gap: spacing[5] },
  text: { gap: 10 },
  calendar: { width: 140, borderRadius: radius.hero, borderWidth: 1 },
  calendarTop: { height: 34, gap: 28 },
  hole: { width: 8, height: 8 },
  calendarBody: { paddingTop: 14, paddingBottom: 10 },
});
