import React, { useState } from "react";
import { Linking, StyleSheet, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size, spacing, textStyles } from "@/constants/theme";
import {
  Button,
  Card,
  EmptyState,
  FormHeading,
  Icon,
  KenteStripe,
  Screen,
  SectionHeader,
  Text,
  TopBar,
} from "@/components/ui";
import { FAQAccordion } from "@/components/features/app";

import { faqData } from "@/constants/support";

export default function SupportHelpScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [search, setSearch] = useState("");

  const openSupportEmail = () => {
    Linking.openURL("mailto:domicorp14@gmail.com?subject=Support Request");
  };

  const query = search.trim().toLowerCase();
  const found = faqData.filter((faq) =>
    `${faq.question} ${faq.answer}`.toLowerCase().includes(query),
  );

  return (
    <Screen keyboard header={<TopBar title="Help center" onBack={() => router.back()} />}>
      <FormHeading
        title="How can we help?"
        subtitle="Search the answers or reach the Society directly."
      />

      <View
        style={[
          styles.search,
          { backgroundColor: colors.surface, borderColor: colors.controlLine },
        ]}
      >
        <Icon name="search" size={18} color="muted" />
        <TextInput
          accessibilityLabel="Search help"
          placeholder="Search questions"
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.primary}
          value={search}
          onChangeText={setSearch}
          style={[styles.input, { color: colors.ink }]}
        />
      </View>

      <View style={styles.section}>
        <SectionHeader title="Frequently asked" />
        {found.length > 0 ? (
          <FAQAccordion faqs={found} />
        ) : (
          <EmptyState
            icon="search-x"
            title="No answer found"
            message="Try other words, or contact the admin below."
          />
        )}
      </View>

      <Card tone="night" padded={false} style={styles.contact}>
        <KenteStripe on="night" />
        <View style={styles.contactBody}>
          <View style={styles.contactText}>
            <Text variant="titleSm" color="onNight">
              Still need help?
            </Text>
            <Text variant="label" weight="regular" color="onNightMuted">
              Send a formal request to the Society’s admin.
            </Text>
          </View>
          <Button
            title="Contact admin"
            icon="message-square"
            variant="onPrimary"
            onPress={openSupportEmail}
            fullWidth
          />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: size.inputHeight,
    paddingHorizontal: spacing[4],
    borderRadius: radius.button,
    borderWidth: 1,
  },
  input: {
    ...textStyles.bodyLg,
    lineHeight: undefined,
    flex: 1,
    padding: 0,
    minHeight: size.touchMin,
  },
  section: { gap: 10 },
  contact: { borderRadius: radius.hero },
  contactBody: { padding: spacing[5], gap: 14 },
  contactText: { gap: 6 },
});
