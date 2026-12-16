import React from "react";
import { Linking, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { TONES, type Tone } from "@/components/common/IconTile";
import { Screen } from "@/components/common/Screen";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";

const CONTACT_EMAIL = "domicorp14@gmail.com";

const TONE_ORDER: Tone[] = ["primary", "terracotta", "kola", "ochre"];

const PRIVACY_SECTIONS = [
  {
    id: 1,
    title: "What we collect",
    text: "To run the society’s ledger we collect your name, contact details, member number and the records of your contributions, loans and dividends. We collect only what the service needs — nothing more.",
  },
  {
    id: 2,
    title: "How we use it",
    text: "Your information is used to operate your membership of Dominion Co-operative: posting contributions, processing loan applications and disbursements, calculating dividends, and keeping you and the society’s administrators informed.",
  },
  {
    id: 3,
    title: "Payments",
    text: "Payments are processed by Paystack, a PCI-DSS compliant provider. We do not store your card details. We record only that a payment was made so it can be posted to your passbook.",
  },
  {
    id: 4,
    title: "How we protect it",
    text: "Data is encrypted in transit, passwords are stored only as salted hashes, and administrator access is role-based.",
  },
  {
    id: 5,
    title: "We don’t sell your data",
    text: "Your membership and financial records belong to you and to Dominion Co-operative. We do not sell them, and we share them only with the society’s authorised administrators and the providers needed to run the service.",
  },
  {
    id: 6,
    title: "Your choices",
    text: "You can request a copy of your data or ask that your account be closed. Some records may be retained where the society’s bye-laws or the law requires it.",
  },
  {
    id: 7,
    title: "Contact",
    text: "Questions about this policy? Reach us at domicorp14@gmail.com.",
  },
];

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <Screen
      header={<TopBar title="Privacy policy" onBack={() => router.back()} />}
      contentStyle={styles.content}
    >
      <View style={styles.intro}>
        <Text variant="caption" color="muted">
          Last updated 3 July 2026
        </Text>
        <View style={[styles.promise, { backgroundColor: colors.kolaTint }]}>
          <Text variant="titleSm" color="kolaText">
            We collect only what running the passbook requires, and we never sell your data.
          </Text>
        </View>
      </View>

      <View>
        {PRIVACY_SECTIONS.map((section, index) => {
          const tone = TONES[TONE_ORDER[index % TONE_ORDER.length]];
          return (
            <View
              key={section.id}
              style={[
                styles.section,
                index > 0 && [styles.divided, { borderTopColor: colors.line }],
              ]}
            >
              <View style={[styles.number, { backgroundColor: colors[tone.fill] }]}>
                <Text variant="caption" weight="bold" color={tone.text} maxFontSizeMultiplier={1.1}>
                  {section.id}
                </Text>
              </View>
              <View style={styles.sectionText}>
                <Text variant="bodyLg" weight="bold" accessibilityRole="header">
                  {section.title}
                </Text>
                <Text variant="body" color="inkSoft">
                  {section.text}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      <Button
        title={`Email ${CONTACT_EMAIL}`}
        icon="mail"
        variant="secondary"
        onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)}
        fullWidth
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing[5], gap: spacing[4] },
  intro: { gap: 6 },
  promise: { padding: spacing[4], borderRadius: radius.card },
  section: { flexDirection: "row", gap: 14, paddingVertical: spacing[4] },
  divided: { borderTopWidth: 1 },
  number: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionText: { flex: 1, gap: 6 },
});
