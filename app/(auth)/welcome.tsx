import React from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { sharedStyles as S, spacing } from "@/constants/theme";
import { AdirePattern, Button, Logo, Text } from "@/components/ui";
import { useRegistrationWindow } from "@/hooks/useRegistrationWindow";

export default function WelcomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const { isOpen, window: win, isLoading } = useRegistrationWindow();

  return (
    <View style={[S.flex, { backgroundColor: colors.sand }]}>
      <StatusBar style="light" />
      <View
        style={[
          S.center,
          S.hidden,
          styles.hero,
          { backgroundColor: colors.primary, height: Math.min(400, height * 0.44) },
        ]}
      >
        <AdirePattern tile={56} />
        <Logo size={height < 700 ? 120 : 156} />
      </View>

      <View style={[S.flex, S.gap3, styles.text]}>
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

      <SafeAreaView edges={["bottom"]} style={[S.gap3, styles.actions]}>
        {!isLoading && (
          <Text variant="caption" color="muted" align="center">
            {isOpen && win
              ? `Registration is open until ${new Date(win.closes_at).toLocaleDateString(undefined, { day: "numeric", month: "long" })}.`
              : "Registration for new members is currently closed."}
          </Text>
        )}
        <Button
          title={isLoading ? "Checking registration…" : "Become a member"}
          onPress={() => router.push(isOpen ? "/sign-up" : "/registration-closed")}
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
  hero: { borderBottomLeftRadius: 40, borderBottomRightRadius: 40 },
  text: { paddingHorizontal: spacing[6], paddingTop: spacing[8] },
  actions: { paddingHorizontal: spacing[6] },
  terms: { paddingVertical: spacing[3] },
});
