import React from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { spacing } from "@/constants/theme";
import { AdirePattern } from "@/components/common/AdirePattern";
import { Button } from "@/components/common/Button";
import { Logo } from "@/components/common/Logo";
import { Text } from "@/components/common/Text";
import { useRegistrationWindow } from "@/hooks/useRegistrationWindow";

export default function WelcomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const { isOpen, window: win, isLoading } = useRegistrationWindow();

  // The cooperative only registers members during an intake. Route to the
  // closed screen rather than disabling the button outright — an explanation
  // and a next date are more useful than a dead control.
  const handleCreateAccount = () => {
    router.push(isOpen ? "/sign-up" : "/registration-closed");
  };

  return (
    <View style={[styles.page, { backgroundColor: colors.sand }]}>
      <StatusBar style="light" />
      <View
        style={[
          styles.hero,
          { backgroundColor: colors.primary, height: Math.min(400, height * 0.44) },
        ]}
      >
        <AdirePattern tile={56} />
        <Logo size={height < 700 ? 120 : 156} />
      </View>

      <View style={styles.text}>
        <Text variant="eyebrow" weight="bold" color="terracottaText">
          Dominion Co-operative Society
        </Text>
        <Text variant="titleXl" accessibilityRole="header">
          {"Your passbook,\nalways with you."}
        </Text>
        <Text variant="bodyLg" color="muted">
          See your savings, pay dues and apply for loans together with your cooperative family.
        </Text>
      </View>

      <SafeAreaView edges={["bottom"]} style={styles.actions}>
        {!isLoading && (
          <Text variant="caption" color="muted" align="center">
            {isOpen && win
              ? `Registration is open until ${new Date(win.closes_at).toLocaleDateString(undefined, { day: "numeric", month: "long" })}.`
              : "Registration for new members is currently closed."}
          </Text>
        )}
        <Button
          title={isLoading ? "Checking registration…" : "Become a member"}
          onPress={handleCreateAccount}
          disabled={isLoading}
          fullWidth
        />
        <Button
          title="Already a member? Sign in"
          variant="secondary"
          onPress={() => router.push("/sign-in")}
          fullWidth
        />
        <Text variant="caption" color="muted" align="center" style={styles.terms}>
          By continuing you agree to our Terms of Service and{" "}
          <Text
            variant="caption"
            weight="semibold"
            color="primaryText"
            accessibilityRole="link"
            onPress={() => router.push("/settings/privacy-policy")}
          >
            Privacy Policy
          </Text>
          .
        </Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  hero: {
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  text: { flex: 1, paddingHorizontal: spacing[6], paddingTop: spacing[8], gap: spacing[3] },
  actions: { paddingHorizontal: spacing[6], gap: spacing[3] },
  terms: { paddingVertical: spacing[3] },
});
