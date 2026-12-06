import React from "react";
import { Text as RNText, type TextProps as RNTextProps } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { fonts, textStyles, type Palette, type TextVariant } from "@/constants/theme";

type Weight = "regular" | "medium" | "semibold" | "bold";

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  /** A colour from the palette. */
  color?: keyof Palette;
  /** Changes the weight of an Inter style. Titles and amounts keep their own. */
  weight?: Weight;
  align?: "left" | "center" | "right";
}

/** All text in the app. It sets the font, size and colour from the design tokens. */
export const Text: React.FC<TextProps> = ({
  variant = "body",
  color = "ink",
  weight,
  align,
  style,
  ...rest
}) => {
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
};
