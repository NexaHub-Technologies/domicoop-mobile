import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Icon } from "@/components/common/Icon";
import { Text } from "@/components/common/Text";

interface CheckRowProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
}

/** A statement the member agrees to. */
export const CheckRow: React.FC<CheckRowProps> = ({ label, checked, onChange, error }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        onPress={() => onChange(!checked)}
        style={[
          styles.row,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.terracottaText : colors.line,
          },
        ]}
      >
        <View
          style={[
            styles.box,
            checked
              ? { backgroundColor: colors.primary, borderColor: colors.primary }
              : { borderColor: colors.controlLine },
          ]}
        >
          {checked && <Icon name="check" size={16} color="onPrimary" strokeWidth={3} />}
        </View>
        <Text variant="label" weight="regular" color="inkSoft" style={styles.label}>
          {label}
        </Text>
      </Pressable>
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
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[3],
    paddingVertical: 14,
    paddingHorizontal: spacing[4],
    borderRadius: radius.button,
    borderWidth: 1,
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { flex: 1, lineHeight: 20, paddingTop: 2 },
});
