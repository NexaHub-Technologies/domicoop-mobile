import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, type Palette } from "@/constants/theme";

interface ProgressBarProps {
  /** 0 to 1. */
  progress: number;
  color?: keyof Palette;
  /** Use on a cobalt card: an ochre bar on a darker track. */
  onPrimary?: boolean;
  accessibilityLabel?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color = "primary",
  onPrimary = false,
  accessibilityLabel,
}) => {
  const { colors } = useTheme();
  const percent = Math.max(0, Math.min(1, progress)) * 100;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }}
      style={[
        styles.track,
        {
          height: onPrimary ? 10 : 8,
          backgroundColor: onPrimary ? colors.primaryDeep : colors.divider,
        },
      ]}
    >
      <View
        style={[
          styles.fill,
          { width: `${percent}%`, backgroundColor: onPrimary ? colors.ochre : colors[color] },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  track: { borderRadius: radius.pill, overflow: "hidden" },
  fill: { height: "100%", borderRadius: radius.pill },
});
