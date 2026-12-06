import React from "react";
import { StyleSheet, View } from "react-native";
import Slider from "@react-native-community/slider";
import { useTheme } from "@/contexts/ThemeContext";
import { Text } from "@/components/common/Text";

interface TermSliderProps {
  value: number;
  onValueChange: (value: number) => void;
  min: number;
  max: number;
}

export const TermSlider: React.FC<TermSliderProps> = ({ value, onValueChange, min, max }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text variant="label">Repayment term</Text>
        <Text variant="titleMd" color="primaryText">
          {value} months
        </Text>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={min}
        maximumValue={max}
        step={1}
        value={value}
        onValueChange={onValueChange}
        minimumTrackTintColor={colors.primary}
        maximumTrackTintColor={colors.lineStrong}
        thumbTintColor={colors.primary}
        accessibilityLabel="Repayment term in months"
      />
      <View style={styles.row}>
        <Text variant="caption" color="muted">
          {min} months
        </Text>
        <Text variant="caption" color="muted">
          {max} months
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 4 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  slider: { width: "100%", height: 44 },
});
