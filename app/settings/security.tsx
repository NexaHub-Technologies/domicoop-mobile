import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Icon } from "@/components/common/Icon";
import { KenteStripe } from "@/components/common/KenteStripe";
import { ListCard } from "@/components/common/ListCard";
import { ListRow } from "@/components/common/ListRow";
import { Notice } from "@/components/common/Notice";
import { Screen } from "@/components/common/Screen";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";

export default function SecuritySettingsScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <Screen header={<TopBar title="Security" onBack={() => router.back()} />}>
      <View style={[styles.hero, { backgroundColor: colors.kola }]}>
        <View style={styles.heroRow}>
          <View style={styles.heroIcon}>
            <Icon name="shield-check" size={28} color="onPrimary" />
          </View>
          <View style={styles.heroText}>
            <Text variant="titleMd" color="onPrimary">
              Account protected
            </Text>
            <Text variant="label" weight="regular" color="onPrimary">
              Your password guards your passbook. We ask for it again before you change your bank.
            </Text>
          </View>
        </View>
        <KenteStripe on="kola" />
      </View>

      <View style={styles.section}>
        <SectionHeader title="Sign-in" />
        <ListCard>
          <ListRow
            title="Change password"
            subtitle="Set a new password for this account"
            icon="lock"
            onPress={() => router.push("/settings/change-password")}
          />
        </ListCard>
      </View>

      <Notice
        tone="warm"
        icon="lightbulb"
        title="Security tip"
        message="Never share your password or reset code. DOMICOOP officers will never ask for them."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.hero, overflow: "hidden" },
  heroRow: { flexDirection: "row", alignItems: "center", gap: spacing[4], padding: 22 },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.16)",
  },
  heroText: { flex: 1, gap: spacing[1] },
  section: { gap: 10 },
});
