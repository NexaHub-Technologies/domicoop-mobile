import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { sharedStyles as S, spacing } from "@/constants/theme";
import { AdirePattern, Button, KenteStripe, Logo, Text } from "@/components/ui";

export default function SplashScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[S.flex, { backgroundColor: colors.primary }]}>
      <StatusBar style="light" />
      <AdirePattern tile={56} />

      <View style={[S.flex, S.center]}>
        <View style={[S.center, S.pill, styles.disc, { backgroundColor: colors.primary }]}>
          <Logo size={132} />
          <View style={[S.alignCenter, styles.name]}>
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
  disc: { width: 320, height: 320, gap: spacing[5] },
  name: { gap: 6 },
  wordmark: { letterSpacing: 2 },
  footer: { paddingHorizontal: spacing[6], paddingBottom: spacing[8] },
});
