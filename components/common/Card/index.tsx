import React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";

interface CardProps {
  children: React.ReactNode;
  /** night: the one dark feature card a screen may have. */
  tone?: "surface" | "night" | "sunken";
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** A flat card. It clips its content, so a kente stripe can sit on its edge. */
export const Card: React.FC<CardProps> = ({
  children,
  tone = "surface",
  padded = true,
  style,
  testID,
}) => {
  const { colors } = useTheme();
  return (
    <View
      testID={testID}
      style={[
        styles.card,
        tone === "surface" && {
          backgroundColor: colors.surface,
          borderColor: colors.line,
          borderWidth: 1,
        },
        tone === "night" && { backgroundColor: colors.night },
        tone === "sunken" && { backgroundColor: colors.surfaceSunken },
        padded && styles.padded,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, overflow: "hidden" },
  padded: { padding: spacing[4] },
});
