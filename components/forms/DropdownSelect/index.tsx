import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size, spacing } from "@/constants/theme";
import { Icon, type IconName } from "@/components/common/Icon";
import { OptionSheet } from "@/components/common/OptionSheet";
import { Text } from "@/components/common/Text";

interface DropdownSelectProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onSelect: (value: string) => void;
  placeholder?: string;
  icon?: IconName;
  error?: string;
  helper?: string;
}

/** A field that opens a sheet of choices. */
export const DropdownSelect: React.FC<DropdownSelectProps> = ({
  label,
  value,
  options,
  onSelect,
  placeholder = "Select an option",
  icon = "chevron-down",
  error,
  helper,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { colors } = useTheme();
  const selected = options.find((option) => option.value === value);

  return (
    <View style={styles.field}>
      <Text variant="label">{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        onPress={() => setIsOpen(true)}
        style={[
          styles.box,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.terracottaText : colors.controlLine,
            borderWidth: error ? 1.5 : 1,
          },
        ]}
      >
        <Text variant="bodyLg" color={selected ? "ink" : "placeholder"} style={styles.value}>
          {selected?.label ?? placeholder}
        </Text>
        <Icon name={icon} color="muted" />
      </Pressable>
      {error ? (
        <Text variant="caption" weight="semibold" color="terracottaText">
          {error}
        </Text>
      ) : (
        !!helper && (
          <Text variant="caption" color="muted">
            {helper}
          </Text>
        )
      )}

      <OptionSheet
        visible={isOpen}
        title={label}
        options={options}
        value={value}
        onSelect={onSelect}
        onClose={() => setIsOpen(false)}
      />
    </View>
  );
};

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
  value: { flex: 1 },
});
