import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme, type ThemePreference } from "@/contexts/ThemeContext";
import { darkColors, lightColors, radius, spacing, type Palette } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { RadioCard } from "@/components/common/RadioCard";
import { Screen } from "@/components/common/Screen";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";

const OPTIONS: { value: ThemePreference; title: string; subtitle: string; preview: Palette[] }[] = [
  {
    value: "light",
    title: "Light",
    subtitle: "Warm sand, crisp for daylight",
    preview: [lightColors],
  },
  { value: "dark", title: "Dark", subtitle: "Deep earth tones for night", preview: [darkColors] },
  {
    value: "system",
    title: "System default",
    subtitle: "Follow your phone’s setting",
    preview: [lightColors, darkColors],
  },
];

export default function ThemePreferenceScreen() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const close = () => router.back();

  return (
    <Screen
      header={<TopBar title="Theme" onBack={close} />}
      footer={<Button title="Save preference" onPress={close} fullWidth />}
      contentStyle={styles.content}
    >
      <Text variant="body" color="muted" style={styles.lead}>
        Pick the look that suits where you use the app.
      </Text>
      {OPTIONS.map((option) => (
        <RadioCard
          key={option.value}
          title={option.title}
          subtitle={option.subtitle}
          selected={theme === option.value}
          onSelect={() => setTheme(option.value)}
          leading={<Preview palettes={option.preview} />}
        />
      ))}
    </Screen>
  );
}

/** A tiny Home screen. With two palettes, half of it is in each. */
const Preview: React.FC<{ palettes: Palette[] }> = ({ palettes }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.preview, { borderColor: colors.line }]}>
      {palettes.map((palette, index) => (
        <View key={index} style={[styles.half, { backgroundColor: palette.sand }]}>
          <View style={[styles.hero, { backgroundColor: palette.primary }]} />
          <View style={styles.stripe}>
            <View style={{ flex: 2, backgroundColor: palette.ochre }} />
            <View style={{ flex: 1, backgroundColor: palette.terracotta }} />
            <View style={{ flex: 2, backgroundColor: palette.kola }} />
          </View>
          {[1, 2, 3].map((row) => (
            <View key={row} style={[styles.row, { backgroundColor: palette.surface }]} />
          ))}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  content: { gap: spacing[3] },
  lead: { paddingHorizontal: spacing[2], marginBottom: spacing[2] },
  preview: {
    width: 64,
    height: 84,
    flexDirection: "row",
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: "hidden",
  },
  half: { flex: 1, gap: 5, padding: 7 },
  hero: { height: 22, borderRadius: 5 },
  stripe: { height: 4, flexDirection: "row" },
  row: { height: 10, borderRadius: 3 },
});
