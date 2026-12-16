import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { spacing } from "@/constants/theme";

interface StepBarProps {
  /** Counts from 1. */
  current: number;
  total: number;
}

/** Progress through a form: done steps are cobalt and the current one is ochre. */
export const StepBar: React.FC<StepBarProps> = ({ current, total }) => {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${current} of ${total}`}
      style={styles.row}
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={[
            styles.step,
            {
              backgroundColor:
                index + 1 < current
                  ? colors.primary
                  : index + 1 === current
                    ? colors.ochre
                    : colors.line,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing[1] },
  step: { flex: 1, height: 6, borderRadius: 3 },
});
