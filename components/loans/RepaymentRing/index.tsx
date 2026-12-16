import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useTheme } from "@/contexts/ThemeContext";
import { Text } from "@/components/common/Text";

const SIZE = 112;
const STROKE = 12;
const RADIUS = 46;
const LENGTH = 2 * Math.PI * RADIUS;

/** How much of a loan is repaid, from 0 to 1. */
export const RepaymentRing: React.FC<{ progress: number }> = ({ progress }) => {
  const { colors } = useTheme();
  const part = Math.max(0, Math.min(1, progress));
  // Never 100% while something is still owed.
  const percent = part < 1 ? Math.floor(part * 100) : 100;
  const ring = { cx: SIZE / 2, cy: SIZE / 2, r: RADIUS, strokeWidth: STROKE, fill: "none" };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${percent}% repaid`}
      style={styles.box}
    >
      <Svg width={SIZE} height={SIZE}>
        <Circle {...ring} stroke={colors.divider} />
        {part > 0 && (
          <Circle
            {...ring}
            stroke={colors.kola}
            strokeDasharray={`${LENGTH * part} ${LENGTH}`}
            strokeLinecap="butt"
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        )}
      </Svg>
      <View style={styles.label}>
        <Text variant="titleMd" maxFontSizeMultiplier={1.1}>
          {percent}%
        </Text>
        <Text variant="caption" color="muted" maxFontSizeMultiplier={1.1}>
          repaid
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  box: { width: SIZE, height: SIZE },
  label: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
});
