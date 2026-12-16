import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, sharedStyles as S } from "@/constants/theme";
import {
  Icon,
  KenteStripe,
  ListCard,
  ListRow,
  Notice,
  Screen,
  SectionHeader,
  Text,
  TopBar,
} from "@/components/ui";

export default function SecuritySettingsScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <Screen header={<TopBar title="Security" onBack={() => router.back()} />}>
      <View style={[S.hidden, styles.hero, { backgroundColor: colors.kola }]}>
        <View style={[S.rowCenter, S.gap4, styles.heroRow]}>
          <View style={[S.center, styles.heroIcon]}>
            <Icon name="shield-check" size={28} color="onPrimary" />
          </View>
          <View style={[S.flex, S.gap1]}>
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
  hero: { borderRadius: radius.hero },
  heroRow: { padding: 22 },
  heroIcon: { width: 56, height: 56, borderRadius: 18, backgroundColor: "rgba(0, 0, 0, 0.16)" },
  section: { gap: 10 },
});
