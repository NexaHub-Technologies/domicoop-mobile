import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { AdirePattern } from "@/components/common/AdirePattern";
import { Button } from "@/components/common/Button";
import { KenteStripe } from "@/components/common/KenteStripe";
import { Logo } from "@/components/common/Logo";
import { Text } from "@/components/common/Text";

export default function SplashScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.page, { backgroundColor: colors.primary }]}>
      <StatusBar style="light" />
      <AdirePattern tile={56} />

      <View style={styles.center}>
        {/* A plain disc, so the pattern stays clear of the name. */}
        <View style={[styles.disc, { backgroundColor: colors.primary }]}>
          <Logo size={132} />
          <View style={styles.name}>
            <Text variant="amountLg" color="onPrimary" style={styles.wordmark}>
              DOMICOOP
            </Text>
            <Text variant="bodyLg" weight="medium" color="onPrimaryMuted">
              Born to Dominate
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          title="Let's Get Started"
          variant="onPrimary"
          onPress={() => router.push("/settings/guidelines?context=onboarding")}
          fullWidth
        />
      </View>
      <KenteStripe height={14} />
      <View style={{ height: insets.bottom, backgroundColor: colors.kenteDark }} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  disc: {
    width: 320,
    height: 320,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[5],
  },
  name: { alignItems: "center", gap: 6 },
  wordmark: { letterSpacing: 2 },
  footer: { paddingHorizontal: spacing[6], paddingBottom: spacing[8] },
});
