import React from "react";
import { FlatList, Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { Icon } from "@/components/common/Icon";
import { IconButton } from "@/components/common/IconButton";
import { Text } from "@/components/common/Text";

interface OptionSheetProps {
  visible: boolean;
  title: string;
  options: { value: string; label: string }[];
  value: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

/** A list of choices that slides up from the bottom. */
export const OptionSheet: React.FC<OptionSheetProps> = ({
  visible,
  title,
  options,
  value,
  onSelect,
  onClose,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
          onPress={onClose}
          accessibilityLabel="Close"
        />
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, paddingBottom: insets.bottom + spacing[3] },
          ]}
        >
          <View style={styles.head}>
            <Text variant="titleMd" style={styles.label}>
              {title}
            </Text>
            <IconButton icon="x" label="Close" onPress={onClose} />
          </View>
          <FlatList
            data={options}
            keyExtractor={(option) => option.value}
            renderItem={({ item }) => {
              const isSelected = item.value === value;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => {
                    onSelect(item.value);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.option,
                    { borderTopColor: colors.divider },
                    isSelected && { backgroundColor: colors.primaryTint },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    variant="bodyLg"
                    weight={isSelected ? "semibold" : "regular"}
                    color={isSelected ? "primaryText" : "ink"}
                    style={styles.label}
                  >
                    {item.label}
                  </Text>
                  {isSelected && <Icon name="check" color="primaryText" />}
                </Pressable>
              );
            }}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  label: { flex: 1 },
  overlay: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    maxHeight: "75%",
    borderTopLeftRadius: radius.hero,
    borderTopRightRadius: radius.hero,
    overflow: "hidden",
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    minHeight: 56,
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[3],
    borderTopWidth: 1,
  },
  pressed: { opacity: 0.6 },
});
