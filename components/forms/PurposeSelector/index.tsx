import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { spacing } from "@/constants/theme";
import { IconTile } from "@/components/common/IconTile";
import { Text } from "@/components/common/Text";
import { loanTypes } from "@/constants/loans";
import type { LoanType } from "@/lib/types/loans";

interface PurposeSelectorProps {
  selectedType: LoanType | null;
  onSelectType: (type: LoanType) => void;
}

/** The loan categories, three to a row. */
export const PurposeSelector: React.FC<PurposeSelectorProps> = ({ selectedType, onSelectType }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.grid}>
      {loanTypes.map((type) => {
        const selected = type.id === selectedType;
        return (
          <View key={type.id} style={styles.cell}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onSelectType(type.id)}
              style={({ pressed }) => [
                styles.option,
                selected
                  ? {
                      backgroundColor: colors.primaryTint,
                      borderColor: colors.primary,
                      borderWidth: 1.5,
                    }
                  : { backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1 },
                pressed && styles.pressed,
              ]}
            >
              <IconTile icon={type.icon} tone={type.tone} />
              <Text variant="label" align="center">
                {type.label}
              </Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  // Half the gap sits on each side of a cell, so three always fit in a row.
  grid: { flexDirection: "row", flexWrap: "wrap", margin: -spacing[1] },
  cell: { width: `${100 / 3}%`, padding: spacing[1] },
  option: {
    minHeight: 92,
    paddingVertical: spacing[3],
    paddingHorizontal: 6,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
  },
  pressed: { opacity: 0.7 },
});
