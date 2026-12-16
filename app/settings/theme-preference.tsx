import React from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useTheme, type ThemePreference } from "@/contexts/ThemeContext";
import {
  darkColors,
  lightColors,
  radius,
  sharedStyles as S,
  spacing,
  type Palette,
} from "@/constants/theme";
import { Button, RadioCard, Screen, Text, TopBar } from "@/components/ui";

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

const STRIPES: [number, keyof Palette][] = [
  [2, "ochre"],
  [1, "terracotta"],
  [2, "kola"],
];

export default function ThemePreferenceScreen() {
  const router = useRouter();
  const { theme, setTheme, colors } = useTheme();
  const close = () => router.back();

  return (
    <Screen
      header={<TopBar title="Theme" onBack={close} />}
      footer={<Button title="Save preference" onPress={close} fullWidth />}
      contentStyle={S.gap3}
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
          leading={
            <View style={[S.row, S.hidden, styles.preview, { borderColor: colors.line }]}>
              {option.preview.map((palette, i) => (
                <View key={i} style={[S.flex, styles.half, { backgroundColor: palette.sand }]}>
                  <View style={[styles.hero, { backgroundColor: palette.primary }]} />
                  <View style={[S.row, styles.stripe]}>
                    {STRIPES.map(([flex, key]) => (
                      <View key={key} style={{ flex, backgroundColor: palette[key] }} />
                    ))}
                  </View>
                  {[0, 1, 2].map((r) => (
                    <View key={r} style={[styles.row, { backgroundColor: palette.surface }]} />
                  ))}
                </View>
              ))}
            </View>
          }
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { paddingHorizontal: spacing[2], marginBottom: spacing[2] },
  preview: { width: 64, height: 84, borderRadius: radius.md, borderWidth: 1 },
  half: { gap: 5, padding: 7 },
  hero: { height: 22, borderRadius: 5 },
  stripe: { height: 4 },
  row: { height: 10, borderRadius: 3 },
});
