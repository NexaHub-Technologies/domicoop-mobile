import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { lightColors, radius } from "@/constants/theme";

/** The DOMICOOP mark on a sand disc with an ochre ring, for cobalt screens. */
export const Logo: React.FC<{ size?: number }> = ({ size = 120 }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.disc, { width: size, height: size, borderColor: colors.ochre }]}>
      <Image
        source={require("@/assets/images/logos/domicoop_logo.png")}
        style={{ width: size * 0.66, height: size * 0.66 }}
        resizeMode="contain"
        accessibilityLabel="DOMICOOP"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  disc: {
    borderRadius: radius.pill,
    borderWidth: 6,
    // Light in both themes, as the letters in the mark are black.
    backgroundColor: lightColors.sand,
    alignItems: "center",
    justifyContent: "center",
  },
});
