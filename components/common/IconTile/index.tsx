import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, size as sizes, type Palette } from "@/constants/theme";
import { Icon, type IconName } from "@/components/common/Icon";

export type Tone = "primary" | "terracotta" | "kola" | "ochre" | "neutral";

/** The fill, text and icon colours that go with each tone. */
export const TONES: Record<Tone, { fill: keyof Palette; text: keyof Palette }> = {
  primary: { fill: "primaryTint", text: "primaryText" },
  terracotta: { fill: "terracottaTint", text: "terracottaText" },
  kola: { fill: "kolaTint", text: "kolaText" },
  ochre: { fill: "ochreTint", text: "ochreText" },
  neutral: { fill: "surfaceSunken", text: "inkSoft" },
};

interface IconTileProps {
  icon: IconName;
  tone?: Tone;
  size?: number;
  iconSize?: number;
}

/** A tinted square that holds an icon. */
export const IconTile: React.FC<IconTileProps> = ({
  icon,
  tone = "primary",
  size = sizes.iconTile,
  iconSize = 20,
}) => {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, backgroundColor: colors[TONES[tone].fill] },
        size > sizes.iconTile && { borderRadius: size >= 56 ? radius.button : radius.input },
      ]}
    >
      <Icon name={icon} size={iconSize} color={TONES[tone].text} />
    </View>
  );
};

const styles = StyleSheet.create({
  tile: { borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
});
