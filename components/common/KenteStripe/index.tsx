import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { size, type Palette } from "@/constants/theme";

// Wide bands of colour with a thin dark thread between them.
const BANDS: [keyof Palette, number][] = [
  ["ochre", 3],
  ["kenteDark", 1],
  ["kola", 2],
  ["kenteDark", 1],
  ["terracotta", 3],
  ["kenteDark", 1],
  ["ochre", 2],
  ["kenteDark", 1],
  ["kola", 3],
  ["kenteDark", 1],
  ["terracotta", 2],
];

interface KenteStripeProps {
  height?: number;
  /** The card it sits on, when one of the bands has the same colour as the card. */
  on?: "night" | "kola";
}

/** A woven-cloth stripe along the edge of a hero or night card. Use one per screen. */
export const KenteStripe: React.FC<KenteStripeProps> = ({ height = size.kenteHeight, on }) => {
  const { colors } = useTheme();
  const bandColor = (color: keyof Palette): keyof Palette => {
    if (on === "night" && color === "kenteDark") return "onNight";
    if (on === "kola" && color === "kola") return "primary";
    return color;
  };
  return (
    <View
      style={[styles.stripe, { height }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {BANDS.map(([color, flex], index) => (
        <View key={index} style={{ flex, backgroundColor: colors[bandColor(color)] }} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({ stripe: { flexDirection: "row", width: "100%" } });
