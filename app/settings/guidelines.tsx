import React from "react";
import { StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, sharedStyles as S, spacing } from "@/constants/theme";
import { KenteStripe, Text } from "@/components/ui";
import { DocumentScreen } from "@/components/features/app";
import { GUIDELINE_SECTIONS, GUIDELINES_OFFICE_ADDRESS } from "@/constants/guidelines";

export default function GuidelinesScreen() {
  const router = useRouter();
  const { context } = useLocalSearchParams<{ context?: string }>();
  const { colors } = useTheme();

  return (
    <DocumentScreen
      title="Cooperative guidelines"
      sections={GUIDELINE_SECTIONS}
      hero={
        <View style={[S.hidden, styles.hero, { backgroundColor: colors.primary }]}>
          <View style={[S.gap2, styles.heroText]}>
            <Text variant="eyebrow" color="onPrimaryMuted">
              Dominion Co-operative Society
            </Text>
            <Text variant="titleMd" color="onPrimary">
              Your Cooperative. Your Growth. Your Future.
            </Text>
            <Text variant="label" weight="regular" color="onPrimaryMuted">
              Please read these carefully, especially the payment rules.
            </Text>
            <Text variant="label" weight="regular" color="onPrimaryMuted">
              Our office: {GUIDELINES_OFFICE_ADDRESS}
            </Text>
          </View>
          <KenteStripe />
        </View>
      }
      agree={
        context === "onboarding"
          ? {
              label: "I have read and agree to the cooperative guidelines",
              onContinue: () => router.push("/settings/prospectus?context=onboarding"),
            }
          : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.hero },
  heroText: { padding: spacing[5] },
});
