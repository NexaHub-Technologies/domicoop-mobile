import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { MotifTile } from "@/components/auth/MotifTile";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { KenteStripe } from "@/components/common/KenteStripe";
import { Screen } from "@/components/common/Screen";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";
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

/**
 * Why the portal is shut, in the applicant's words.
 *
 * Each reason gets its own copy because they call for different behaviour: a
 * scheduled intake is worth waiting for, a full one is not, and "nothing
 * scheduled" has no date to offer at all.
 */
function closedCopy(
  reason: RegistrationClosedReason | null,
  opensAt?: string,
  closesAt?: string,
): { title: string; body: string } {
  switch (reason) {
    case "not_yet_open":
      return {
        title: "Registration opens soon",
        body: opensAt
          ? `New members can apply from ${longDate(opensAt)}. Check back then.`
          : "New members will be able to apply once the cooperative opens this intake.",
      };
    case "period_ended":
      return {
        title: "Registration has closed",
        body: closesAt
          ? `This intake closed on ${longDate(closesAt)}. The cooperative will announce the next one.`
          : "This intake has closed. The cooperative will announce the next one.",
      };
    case "at_capacity":
      return {
        title: "This intake is full",
        body: "Every place in the current intake has been taken. The cooperative will announce the next one.",
      };
    default:
      return {
        title: "Registration is closed",
        body: "The cooperative registers new members during set periods. There is no intake open at the moment.",
      };
  }
}

/**
 * Shown instead of the sign-up form when applications are not being accepted.
 *
 * Reachable directly (welcome routes here) and as a redirect out of sign-up if
 * the window closes mid-form, so it reads its own state rather than taking it
 * as a param.
 */
export default function RegistrationClosedScreen() {
  const router = useRouter();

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
    : closedCopy(reason, win?.opens_at, win?.closes_at);

  const next = !isUnavailable && win && reason === "not_yet_open" ? win : null;
  const last = !isUnavailable && !win ? lastWindow : null;

  return (
    <Screen header={<TopBar title="" onBack={() => router.back()} />} contentStyle={styles.content}>
      <View style={styles.hero}>
        {next ? (
          <CalendarTile date={next.opens_at} />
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
        <Card padded={false} style={styles.intake}>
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

      <View style={styles.spacer} />
      <View style={styles.actions}>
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

/** A tear-off calendar page that shows the day registration opens. */
const CalendarTile: React.FC<{ date: string }> = ({ date }) => {
  const { colors } = useTheme();
  const day = new Date(date);
  return (
    <View
      accessible
      accessibilityLabel={formatDate(date)}
      style={[styles.calendar, { backgroundColor: colors.surface, borderColor: colors.line }]}
    >
      <View style={[styles.calendarTop, { backgroundColor: colors.primary }]}>
        <View style={[styles.hole, { backgroundColor: colors.sand }]} />
        <View style={[styles.hole, { backgroundColor: colors.sand }]} />
      </View>
      <View style={styles.calendarBody}>
        <Text variant="label" weight="bold" color="terracottaText">
          {day.toLocaleDateString("en-GB", { month: "short" }).toUpperCase()}
        </Text>
        <Text variant="amountXl" maxFontSizeMultiplier={1.1}>
          {day.getDate()}
        </Text>
      </View>
      <KenteStripe />
    </View>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing[6], paddingTop: spacing[6] },
  hero: { alignItems: "center", gap: spacing[5] },
  text: { gap: 10 },
  intake: { padding: spacing[4], gap: spacing[1] },
  spacer: { flex: 1 },
  actions: { gap: spacing[3] },
  calendar: { width: 140, borderRadius: radius.hero, borderWidth: 1, overflow: "hidden" },
  calendarTop: {
    height: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 28,
  },
  hole: { width: 8, height: 8, borderRadius: radius.pill },
  calendarBody: { alignItems: "center", paddingTop: 14, paddingBottom: 10 },
});
