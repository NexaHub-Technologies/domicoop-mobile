import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { spacing } from "@/constants/theme";
import { Icon } from "@/components/common/Icon";
import { Text } from "@/components/common/Text";

interface AnnouncementStripProps {
  title: string;
  onPress: () => void;
}

/** The newest announcement, on a dark strip. */
export const AnnouncementStrip: React.FC<AnnouncementStripProps> = ({ title, onPress }) => {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`From the Society: ${title}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.strip,
        { backgroundColor: colors.night },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.marks}>
        <View style={[styles.mark, { backgroundColor: colors.ochre }]} />
        <View style={[styles.mark, { backgroundColor: colors.terracotta }]} />
      </View>
      <View style={styles.text}>
        <Text variant="eyebrow" color="goldOnNight">
          From the Society
        </Text>
        <Text variant="body" weight="semibold" color="onNight" numberOfLines={2}>
          {title}
        </Text>
      </View>
      <Icon name="chevron-right" size={18} color="onNight" />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  strip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingVertical: 14,
    paddingHorizontal: spacing[4],
    borderRadius: 18,
  },
  marks: { gap: 3 },
  mark: { width: 6, height: 14, borderRadius: 2 },
  text: { flex: 1, gap: 2 },
  pressed: { opacity: 0.85 },
});
