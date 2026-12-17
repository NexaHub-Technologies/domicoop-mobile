import React from "react";
import { Linking, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Button, Text } from "@/components/ui";
import { DocumentScreen } from "@/components/features/app";

const CONTACT_EMAIL = "domicorp14@gmail.com";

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
  const { colors } = useTheme();

  return (
    <DocumentScreen
      title="Privacy policy"
      contentStyle={styles.content}
      hero={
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
      }
      items={PRIVACY_SECTIONS}
      after={
        <Button
          title={`Email ${CONTACT_EMAIL}`}
          icon="mail"
          variant="secondary"
          onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)}
          fullWidth
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing[5], gap: spacing[4] },
  intro: { gap: 6 },
  promise: { padding: spacing[4], borderRadius: radius.card },
});
