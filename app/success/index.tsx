import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import Svg, { Circle, Path } from "react-native-svg";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { Screen } from "@/components/common/Screen";
import { Text } from "@/components/common/Text";

const NEXT = {
  contributions: { label: "View my savings", route: "/(tabs)/contributions" },
  loans: { label: "View my loans", route: "/(tabs)/loans" },
} as const;

/** The last screen of a payment. */
export default function SuccessScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    title?: string;
    message?: string;
    /** The Paystack reference. */
    reference?: string;
    /** The tab that shows the result. */
    next?: keyof typeof NEXT;
  }>();
  const next = params.next && NEXT[params.next];

  const goTo = (route: "/(tabs)" | (typeof NEXT)[keyof typeof NEXT]["route"]) => {
    if (router.canDismiss()) router.dismissAll();
    router.replace(route);
  };

  return (
    <Screen
      contentStyle={styles.content}
      footer={
        <>
          <Button title="Back to home" onPress={() => goTo("/(tabs)")} fullWidth />
          {next && (
            <Button
              title={next.label}
              onPress={() => goTo(next.route)}
              variant="secondary"
              fullWidth
            />
          )}
        </>
      }
    >
      <DoneMark />
      <View style={styles.text}>
        <Text variant="titleXl" align="center" accessibilityRole="header">
          {params.title || "All done"}
        </Text>
        <Text variant="bodyLg" color="muted" align="center">
          {params.message || "Your payment went through."}
        </Text>
      </View>
      {!!params.reference && <Reference value={params.reference} />}
    </Screen>
  );
}

/** A tick inside rings, like a stamp in a passbook. */
const DoneMark: React.FC = () => {
  const { colors } = useTheme();
  return (
    <Svg width={180} height={180} viewBox="0 0 180 180">
      <Circle
        cx={90}
        cy={90}
        r={86}
        fill="none"
        stroke={colors.ochre}
        strokeWidth={2}
        strokeDasharray="4 8"
      />
      <Circle cx={90} cy={90} r={70} fill={colors.kolaTint} />
      <Circle
        cx={90}
        cy={90}
        r={70}
        fill="none"
        stroke={colors.ochre}
        strokeWidth={4}
        strokeDasharray="18 10"
      />
      <Circle cx={90} cy={90} r={48} fill={colors.kola} />
      <Path
        d="M70 91l13 13 27-28"
        fill="none"
        stroke={colors.onPrimary}
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

const Reference: React.FC<{ value: string }> = ({ value }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.reference, { backgroundColor: colors.surface, borderColor: colors.line }]}>
      <Text variant="body" color="muted">
        Reference
      </Text>
      <Text variant="body" weight="semibold" align="right" selectable style={styles.value}>
        {value}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  content: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
    paddingVertical: spacing[6],
  },
  text: { gap: 10 },
  reference: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[4],
    alignSelf: "stretch",
    paddingVertical: 14,
    paddingHorizontal: spacing[4],
    borderRadius: radius.button,
    borderWidth: 1,
  },
  value: { flex: 1 },
});
