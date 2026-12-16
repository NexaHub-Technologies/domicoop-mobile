import React, { useId } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle, Defs, Path, Pattern, Rect } from "react-native-svg";
import { useTheme } from "@/contexts/ThemeContext";

interface AdirePatternProps {
  /** 44 on cards, 56 on the splash and welcome screens. */
  tile?: 44 | 56;
  style?: StyleProp<ViewStyle>;
}

/**
 * Adire cloth rings and dots, drawn on a cobalt ground. It fills the nearest
 * positioned box. Only for the Home hero, splash and welcome.
 */
export const AdirePattern: React.FC<AdirePatternProps> = ({ tile = 44, style }) => {
  const { colors } = useTheme();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const line = { stroke: colors.adireLine, strokeWidth: 1.5, fill: "none" };

  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern
            id={id}
            width={tile}
            height={tile}
            patternUnits="userSpaceOnUse"
            viewBox="0 0 44 44"
          >
            <Circle cx={22} cy={22} r={9} {...line} />
            <Circle cx={22} cy={22} r={3} fill={colors.adireLine} />
            <Path d="M0 0L8 8M44 0L36 8M0 44L8 36M44 44L36 36" {...line} />
            <Circle cx={0} cy={22} r={1.6} fill={colors.adireLine} />
            <Circle cx={44} cy={22} r={1.6} fill={colors.adireLine} />
            <Circle cx={22} cy={0} r={1.6} fill={colors.adireLine} />
            <Circle cx={22} cy={44} r={1.6} fill={colors.adireLine} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
};
