import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter, type Href } from "expo-router";
import { useTheme } from "@/contexts/ThemeContext";
import { spacing } from "@/constants/theme";
import type { IconName } from "@/components/common/Icon";
import { IconTile, type Tone } from "@/components/common/IconTile";
import { SectionHeader } from "@/components/common/SectionHeader";
import { Text } from "@/components/common/Text";

const ACTIONS: { label: string; icon: IconName; tone: Tone; route: Href }[] = [
  { label: "Deposit", icon: "plus", tone: "primary", route: "/transactions/add-contribution" },
  {
    label: "Apply loan",
    icon: "file-plus",
    tone: "terracotta",
    route: "/transactions/apply-for-loan",
  },
  { label: "Repay", icon: "rotate-ccw", tone: "kola", route: "/transactions/make-payment" },
  { label: "Support", icon: "message-square", tone: "ochre", route: "/support" },
];

export const QuickActions: React.FC = () => {
  const router = useRouter();
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <SectionHeader title="Quick actions" />
      <View style={styles.row}>
        {ACTIONS.map((action) => (
          <Pressable
            key={action.label}
            accessibilityRole="button"
            onPress={() => router.push(action.route)}
            style={({ pressed }) => [
              styles.action,
              { backgroundColor: colors.surface, borderColor: colors.line },
              pressed && styles.pressed,
            ]}
          >
            <IconTile icon={action.icon} tone={action.tone} size={44} iconSize={22} />
            <Text variant="caption" weight="semibold" align="center" maxFontSizeMultiplier={1.3}>
              {action.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: spacing[3] },
  row: { flexDirection: "row", gap: 10 },
  action: {
    flex: 1,
    alignItems: "center",
    gap: spacing[2],
    paddingTop: 14,
    paddingBottom: spacing[3],
    paddingHorizontal: spacing[1],
    borderWidth: 1,
    borderRadius: 18,
  },
  pressed: { opacity: 0.7 },
});
