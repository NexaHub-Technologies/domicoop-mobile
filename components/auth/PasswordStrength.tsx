import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { spacing, type Palette } from "@/constants/theme";
import { Text } from "@/components/common/Text";

type Strength = "weak" | "medium" | "strong";

const LOOK: Record<
  Strength,
  { label: string; bars: number; fill: keyof Palette; text: keyof Palette }
> = {
  weak: { label: "Weak", bars: 1, fill: "terracotta", text: "terracottaText" },
  medium: { label: "Medium", bars: 2, fill: "ochre", text: "ochreText" },
  strong: { label: "Strong", bars: 3, fill: "kola", text: "kolaText" },
};

const strengthOf = (password: string): Strength => {
  const checks = [
    password.length >= 8,
    password.length >= 12,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  if (score <= 2) return "weak";
  return score <= 4 ? "medium" : "strong";
};

/** Three bars that fill up as a password gets stronger. */
export const PasswordStrength: React.FC<{ password: string }> = ({ password }) => {
  const { colors } = useTheme();
  if (!password) return null;
  const look = LOOK[strengthOf(password)];

  return (
    <View style={styles.row} accessible accessibilityLabel={`Password strength: ${look.label}`}>
      <View style={styles.bars}>
        {[1, 2, 3].map((bar) => (
          <View
            key={bar}
            style={[
              styles.bar,
              { backgroundColor: bar <= look.bars ? colors[look.fill] : colors.line },
            ]}
          />
        ))}
      </View>
      <Text variant="caption" weight="semibold" color={look.text}>
        {look.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
  bars: { flex: 1, flexDirection: "row", gap: spacing[1] },
  bar: { flex: 1, height: 6, borderRadius: 3 },
});
