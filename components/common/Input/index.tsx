import React, { useId, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { fonts, radius, size, spacing } from "@/constants/theme";
import { Icon } from "@/components/common/Icon";
import { Text } from "@/components/common/Text";

interface InputProps extends Omit<TextInputProps, "style" | "editable" | "secureTextEntry"> {
  label?: string;
  /** Shown instead of the helper, with a terracotta edge. */
  error?: string;
  helper?: string;
  /** Hides the text and adds a button that shows it. */
  secureTextEntry?: boolean;
  editable?: boolean;
  /** Text or an icon inside the field, on the right. */
  right?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const Input: React.FC<InputProps> = React.memo(function Input({
  label,
  error,
  helper,
  secureTextEntry = false,
  editable = true,
  right,
  style,
  multiline,
  autoCapitalize = "none",
  onFocus,
  onBlur,
  ...rest
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const labelId = useId();
  const edge = error ? colors.terracottaText : focused ? colors.primary : colors.controlLine;

  return (
    <View style={[styles.field, style]}>
      {!!label && (
        <Text variant="label" nativeID={labelId}>
          {label}
        </Text>
      )}
      <View
        style={[
          styles.box,
          multiline && styles.multilineBox,
          {
            backgroundColor: editable ? colors.surface : colors.surfaceSunken,
            borderColor: edge,
            borderWidth: error || focused ? 1.5 : 1,
          },
        ]}
      >
        <TextInput
          // Android links the field to its label. iOS needs the words again.
          accessibilityLabel={Platform.OS === "ios" ? label : undefined}
          accessibilityLabelledBy={label ? labelId : undefined}
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          {...rest}
          multiline={multiline}
          autoCapitalize={autoCapitalize}
          editable={editable}
          secureTextEntry={secureTextEntry && hidden}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            multiline && styles.multiline,
            { color: editable ? colors.ink : colors.inkSoft },
          ]}
        />
        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
            hitSlop={12}
            onPress={() => setHidden((current) => !current)}
          >
            <Icon name={hidden ? "eye" : "eye-off"} color="muted" />
          </Pressable>
        )}
        {right}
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
    </View>
  );
});

const styles = StyleSheet.create({
  field: { gap: spacing[2] },
  box: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    minHeight: size.inputHeight,
    paddingHorizontal: spacing[4],
    borderRadius: radius.input,
  },
  multilineBox: { alignItems: "flex-start", minHeight: 104, paddingVertical: spacing[2] },
  input: {
    flex: 1,
    minHeight: size.inputHeight - 4,
    paddingVertical: 0,
    paddingHorizontal: 0,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  multiline: { minHeight: 84, paddingVertical: spacing[1], textAlignVertical: "top" },
});
