import React from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size, spacing, textStyles } from "@/constants/theme";
import { Text } from "@/components/common/Text";

interface AmountInputProps {
  /** Digits only, such as "50000". */
  value: string;
  onChangeText: (text: string) => void;
  label: string;
  error?: string;
  helper?: string;
  /** Tappable amounts under the field. */
  presets?: { label: string; value: string }[];
}

/** "50000" becomes "50,000". */
const withCommas = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const AmountInput: React.FC<AmountInputProps> = ({
  value,
  onChangeText,
  label,
  error,
  helper,
  presets,
}) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Text variant="label">{label}</Text>
      <View
        style={[styles.row, { borderBottomColor: error ? colors.terracottaText : colors.primary }]}
      >
        <Text variant="titleXl" color="muted" maxFontSizeMultiplier={1.2}>
          ₦
        </Text>
        <TextInput
          value={withCommas(value)}
          onChangeText={(text) => onChangeText(text.replace(/[^0-9]/g, ""))}
          placeholder="0.00"
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          keyboardType="numeric"
          accessibilityLabel={label}
          maxFontSizeMultiplier={1.2}
          style={[styles.input, { color: colors.ink }]}
        />
      </View>
      {error ? (
        <Text
          variant="caption"
          weight="semibold"
          color="terracottaText"
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : (
        !!helper && (
          <Text variant="caption" color="muted">
            {helper}
          </Text>
        )
      )}
      {presets && (
        <View style={styles.presets}>
          {presets.map((preset) => (
            <Chip
              key={preset.value}
              label={preset.label}
              selected={preset.value === value}
              onPress={() => onChangeText(preset.value)}
            />
          ))}
        </View>
      )}
    </View>
  );
};

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
}

/** A small tappable choice, such as a preset amount. */
export const Chip: React.FC<ChipProps> = ({
  label,
  selected = false,
  onPress,
  accessibilityLabel,
}) => {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected
          ? { backgroundColor: colors.primaryTint, borderColor: colors.primary, borderWidth: 1.5 }
          : { backgroundColor: colors.sand, borderColor: colors.line, borderWidth: 1 },
        pressed && styles.pressed,
      ]}
    >
      <Text variant="label" color={selected ? "primaryText" : "ink"} align="center">
        {label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: { gap: spacing[3] },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[1],
    borderBottomWidth: 2,
    paddingBottom: 2,
  },
  input: {
    ...textStyles.amountXl,
    // A fixed line height clips the digits inside an Android text field.
    lineHeight: undefined,
    flex: 1,
    minHeight: 56,
    padding: 0,
  },
  presets: { flexDirection: "row", gap: spacing[2] },
  chip: {
    flex: 1,
    minHeight: size.touchMin,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[1],
  },
  pressed: { opacity: 0.7 },
});
