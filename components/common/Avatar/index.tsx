import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius } from "@/constants/theme";
import { Text } from "@/components/common/Text";
import { getInitials } from "@/lib/utils/format";

interface AvatarProps {
  name: string;
  image?: string | null;
  size?: number;
  /** A dashed ochre ring, for the Profile header. */
  ring?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({ name, image, size = 44, ring = false }) => {
  const { colors } = useTheme();
  const inner = { width: size, height: size, borderRadius: radius.pill };
  const face = image ? (
    <Image source={{ uri: image }} style={inner} accessibilityIgnoresInvertColors />
  ) : (
    <View style={[inner, styles.center, { backgroundColor: colors.primary }]}>
      <Text
        variant="titleSm"
        color="onPrimary"
        maxFontSizeMultiplier={1}
        style={{ fontSize: Math.round(size * 0.36), lineHeight: Math.round(size * 0.48) }}
      >
        {getInitials(name)}
      </Text>
    </View>
  );

  if (!ring) return face;
  return (
    <View
      style={[
        styles.ring,
        styles.center,
        { width: size + 14, height: size + 14, borderColor: colors.ochre },
      ]}
    >
      {face}
    </View>
  );
};

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  ring: { borderWidth: 3, borderStyle: "dashed", borderRadius: radius.pill },
});
