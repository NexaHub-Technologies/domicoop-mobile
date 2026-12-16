import React, { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Text } from "@/components/common/Text";

interface CodeInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  length: number;
  error?: string;
}

/**
 * A box for each digit of a code. The boxes are only drawn: one see-through
 * field on top of them takes the typing, so pasting and the code suggested by
 * the phone's keyboard both work.
 */
export const CodeInput: React.FC<CodeInputProps> = ({
  label,
  value,
  onChangeText,
  length,
  error,
}) => {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, length - 1);

  return (
    <View style={styles.field}>
      <Text variant="label">{label}</Text>
      <View>
        <View
          style={styles.boxes}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {Array.from({ length }, (_, index) => {
            const isActive = focused && index === active;
            return (
              <View
                key={index}
                style={[
                  styles.box,
                  {
                    backgroundColor: colors.surface,
                    borderColor: error
                      ? colors.terracottaText
                      : isActive
                        ? colors.primary
                        : colors.controlLine,
                    borderWidth: isActive ? 2 : error ? 1.5 : 1,
                  },
                ]}
              >
                <Text variant="titleMd" maxFontSizeMultiplier={1.2}>
                  {value[index] ?? ""}
                </Text>
              </View>
            );
          })}
        </View>
        <TextInput
          accessibilityLabel={`${length}-digit code`}
          value={value}
          onChangeText={onChangeText}
          maxLength={length}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          caretHidden
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
      </View>
      {error && (
        <Text
          variant="caption"
          weight="semibold"
          color="terracottaText"
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  field: { gap: spacing[2] },
  boxes: { flexDirection: "row", gap: spacing[2] },
  box: {
    flex: 1,
    height: 56,
    borderRadius: radius.input,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    ...StyleSheet.absoluteFill,
    padding: 0,
    color: "transparent",
    backgroundColor: "transparent",
  },
});
