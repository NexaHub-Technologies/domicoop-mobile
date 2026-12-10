import React from "react";
import { Text as RNText, type TextProps as RNTextProps } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { fonts, textStyles, type Palette, type TextVariant } from "@/constants/theme";

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: keyof Palette;
  weight?: "regular" | "medium" | "semibold" | "bold";
  align?: "left" | "center" | "right";
}

export const Text: React.FC<TextProps> = React.memo(
  function Text({ variant = "body", color = "ink", weight, align, style, ...rest }) {
    const { colors } = useTheme();
    return (
      <RNText
        style={[
          textStyles[variant],
          { color: colors[color] },
          weight && { fontFamily: fonts[weight] },
          align && { textAlign: align },
          style,
        ]}
        {...rest}
      />
    );
  },
);
