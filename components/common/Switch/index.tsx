import React from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/contexts/ThemeContext";
import { radius } from "@/constants/theme";

interface SwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  /** What the switch turns on, for screen readers. */
  label: string;
  disabled?: boolean;
  /** Use on a cobalt card: ochre when on. */
  onPrimary?: boolean;
}

const TRAVEL = 20;

export const Switch: React.FC<SwitchProps> = ({
  value,
  onValueChange,
  label,
  disabled = false,
  onPrimary = false,
}) => {
  const { colors } = useTheme();
  const off = onPrimary ? colors.primaryDeep : colors.lineStrong;
  const on = onPrimary ? colors.ochre : colors.primary;
  const progress = useDerivedValue(() => withTiming(value ? 1 : 0, { duration: 160 }), [value]);

  const track = useAnimatedStyle(
    () => ({ backgroundColor: interpolateColor(progress.value, [0, 1], [off, on]) }),
    [off, on],
  );
  const thumb = useAnimatedStyle(
    () => ({
      transform: [{ translateX: progress.value * TRAVEL }],
      backgroundColor: interpolateColor(progress.value, [0, 1], [colors.surface, colors.onPrimary]),
    }),
    [colors],
  );

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={() => onValueChange(!value)}
      style={disabled && styles.disabled}
    >
      <Animated.View style={[styles.track, track]}>
        <Animated.View style={[styles.thumb, thumb]} />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  track: { width: 52, height: 32, padding: 3, borderRadius: radius.pill },
  thumb: { width: 26, height: 26, borderRadius: radius.pill },
  disabled: { opacity: 0.45 },
});
