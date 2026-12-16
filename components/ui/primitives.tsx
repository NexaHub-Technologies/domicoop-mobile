import React, { useEffect, useId } from "react";
import {
  Image,
  StyleSheet,
  Text as RNText,
  View,
  type DimensionValue,
  type StyleProp,
  type TextProps as RNTextProps,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, Path, Pattern, Rect } from "react-native-svg";
import { useTheme } from "@/contexts/ThemeContext";
import {
  fonts,
  lightColors,
  radius,
  sharedStyles as S,
  size as sizes,
  spacing,
  textStyles,
  type Palette,
  type TextVariant,
} from "@/constants/theme";
import { getInitials } from "@/lib/utils/format";
import { Icon, type IconName } from "./Icon";

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: keyof Palette;
  weight?: "regular" | "medium" | "semibold" | "bold";
  align?: "left" | "center" | "right";
}

export const Text: React.FC<TextProps> = React.memo(function Text({
  variant = "body",
  color = "ink",
  weight,
  align,
  style,
  ...rest
}) {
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
});

export function Card({
  children,
  tone = "surface",
  padded = true,
  style,
  testID,
}: {
  children: React.ReactNode;
  tone?: "surface" | "night" | "sunken";
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const { colors } = useTheme();
  const toneStyle =
    tone === "night"
      ? { backgroundColor: colors.night }
      : tone === "sunken"
        ? { backgroundColor: colors.surfaceSunken }
        : { backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1 };
  return (
    <View testID={testID} style={[styles.card, toneStyle, padded && styles.padded, style]}>
      {children}
    </View>
  );
}

export function ListCard({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  return (
    <Card padded={false} style={style}>
      {React.Children.toArray(children).map((row, i) => (
        <View key={i} style={i > 0 && [S.borderTop, { borderTopColor: colors.divider }]}>
          {row}
        </View>
      ))}
    </Card>
  );
}

export function CardListItem({
  first,
  last,
  children,
}: {
  first?: boolean;
  last?: boolean;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.cardItem,
        { backgroundColor: colors.surface, borderColor: colors.line },
        first && styles.cardItemFirst,
        last && styles.cardItemLast,
        !first && [S.borderTop, { borderTopColor: colors.divider }],
      ]}
    >
      {children}
    </View>
  );
}

export const ListSkeleton = ({ count = 3, height = 40 }: { count?: number; height?: number }) => (
  <Card style={S.gap4}>
    {Array.from({ length: count }, (_, i) => (
      <Skeleton key={i} height={height} />
    ))}
  </Card>
);

export type Tone = "primary" | "terracotta" | "kola" | "ochre" | "neutral";

export const TONES: Record<Tone, { fill: keyof Palette; text: keyof Palette }> = {
  primary: { fill: "primaryTint", text: "primaryText" },
  terracotta: { fill: "terracottaTint", text: "terracottaText" },
  kola: { fill: "kolaTint", text: "kolaText" },
  ochre: { fill: "ochreTint", text: "ochreText" },
  neutral: { fill: "surfaceSunken", text: "inkSoft" },
};

export const IconTile = React.memo(function IconTile({
  icon,
  tone = "primary",
  size = sizes.iconTile,
  iconSize = 20,
}: {
  icon: IconName;
  tone?: Tone;
  size?: number;
  iconSize?: number;
}) {
  const { colors } = useTheme();
  const r = size > sizes.iconTile ? (size >= 56 ? radius.button : radius.input) : radius.md;
  return (
    <View
      style={[
        S.center,
        { width: size, height: size, borderRadius: r, backgroundColor: colors[TONES[tone].fill] },
      ]}
    >
      <Icon name={icon} size={iconSize} color={TONES[tone].text} />
    </View>
  );
});

export type BadgeStatus = "success" | "pending" | "info" | "neutral" | "loan";

const STATUS_TONE: Record<BadgeStatus, Tone> = {
  success: "kola",
  pending: "ochre",
  info: "primary",
  neutral: "neutral",
  loan: "terracotta",
};

export const Badge = React.memo(function Badge({
  label,
  status = "neutral",
  icon,
}: {
  label: string;
  status?: BadgeStatus;
  icon?: IconName;
}) {
  const { colors } = useTheme();
  const tone = TONES[STATUS_TONE[status]];
  return (
    <View
      style={[
        S.rowCenter,
        S.selfStart,
        S.pill,
        styles.badge,
        { backgroundColor: colors[tone.fill] },
      ]}
    >
      {icon && <Icon name={icon} size={12} color={tone.text} strokeWidth={2.5} />}
      <Text variant="micro" color={tone.text}>
        {label}
      </Text>
    </View>
  );
});

export function Avatar({
  name,
  image,
  size = 44,
  ring = false,
}: {
  name: string;
  image?: string | null;
  size?: number;
  ring?: boolean;
}) {
  const { colors } = useTheme();
  const inner = { width: size, height: size, borderRadius: radius.pill };
  const face = image ? (
    <Image source={{ uri: image }} style={inner} accessibilityIgnoresInvertColors />
  ) : (
    <View style={[inner, S.center, { backgroundColor: colors.primary }]}>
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
        S.center,
        S.pill,
        { width: size + 14, height: size + 14, borderColor: colors.ochre },
      ]}
    >
      {face}
    </View>
  );
}

export function Logo({ size = 120 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.disc,
        S.center,
        S.pill,
        { width: size, height: size, borderColor: colors.ochre },
      ]}
    >
      <Image
        source={require("@/assets/images/logos/domicoop_logo.png")}
        style={{ width: size * 0.66, height: size * 0.66 }}
        resizeMode="contain"
        accessibilityLabel="DOMICOOP"
      />
    </View>
  );
}

const BANDS: [keyof Palette, number][] = [
  ["ochre", 3],
  ["kenteDark", 1],
  ["kola", 2],
  ["kenteDark", 1],
  ["terracotta", 3],
  ["kenteDark", 1],
  ["ochre", 2],
  ["kenteDark", 1],
  ["kola", 3],
  ["kenteDark", 1],
  ["terracotta", 2],
];

export function KenteStripe({
  height = sizes.kenteHeight,
  on,
}: {
  height?: number;
  on?: "night" | "kola";
}) {
  const { colors } = useTheme();
  const resolve = (c: keyof Palette): keyof Palette =>
    on === "night" && c === "kenteDark" ? "onNight" : on === "kola" && c === "kola" ? "primary" : c;
  return (
    <View
      style={[S.row, S.fullWidth, { height }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {BANDS.map(([c, flex], i) => (
        <View key={i} style={{ flex, backgroundColor: colors[resolve(c)] }} />
      ))}
    </View>
  );
}

const ADIRE_DOTS: [number, number][] = [
  [0, 22],
  [44, 22],
  [22, 0],
  [22, 44],
];

export function AdirePattern({
  tile = 44,
  style,
}: {
  tile?: 44 | 56;
  style?: StyleProp<ViewStyle>;
}) {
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
            {ADIRE_DOTS.map(([cx, cy], i) => (
              <Circle key={i} cx={cx} cy={cy} r={1.6} fill={colors.adireLine} />
            ))}
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

export function ProgressBar({
  progress,
  color = "primary",
  onPrimary = false,
  accessibilityLabel,
}: {
  progress: number;
  color?: keyof Palette;
  onPrimary?: boolean;
  accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  const percent = Math.max(0, Math.min(1, progress)) * 100;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }}
      style={[
        S.pill,
        S.hidden,
        {
          height: onPrimary ? 10 : 8,
          backgroundColor: onPrimary ? colors.primaryDeep : colors.divider,
        },
      ]}
    >
      <View
        style={[
          S.pill,
          {
            height: "100%",
            width: `${percent}%`,
            backgroundColor: onPrimary ? colors.ochre : colors[color],
          },
        ]}
      />
    </View>
  );
}

export function StepBar({ current, total }: { current: number; total: number }) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${current} of ${total}`}
      style={[S.row, S.gap1]}
    >
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={[
            S.flex,
            styles.step,
            {
              backgroundColor:
                i + 1 < current ? colors.primary : i + 1 === current ? colors.ochre : colors.line,
            },
          ]}
        />
      ))}
    </View>
  );
}

export function Skeleton({
  width = "100%",
  height = 16,
  borderRadius = radius.sm,
  style,
}: {
  width?: DimensionValue;
  height?: DimensionValue;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (reducedMotion) return;
    opacity.value = withRepeat(
      withSequence(withTiming(0.5, { duration: 700 }), withTiming(1, { duration: 700 })),
      -1,
    );
  }, [opacity, reducedMotion]);
  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      style={[{ width, height, borderRadius, backgroundColor: colors.surfaceSunken }, pulse, style]}
    />
  );
}

export type BeadState = "paid" | "pending" | "grace" | "none";

const BEAD_LOOK: Record<BeadState, { fill: keyof Palette; ring: keyof Palette }> = {
  paid: { fill: "primary", ring: "primary" },
  pending: { fill: "ochreTint", ring: "ochre" },
  grace: { fill: "kolaTint", ring: "kola" },
  none: { fill: "surface", ring: "lineStrong" },
};

export const Bead = React.memo(function Bead({
  state,
  dense = false,
}: {
  state: BeadState;
  dense?: boolean;
}) {
  const { colors } = useTheme();
  const d = dense ? 16 : sizes.bead;
  return (
    <View
      style={[
        S.pill,
        {
          width: d,
          height: d,
          borderWidth: 3,
          backgroundColor: colors[BEAD_LOOK[state].fill],
          borderColor: colors[BEAD_LOOK[state].ring],
        },
      ]}
    />
  );
});

export const BeadString = React.memo(function BeadString({
  beads,
  accessibilityLabel,
  dense = false,
}: {
  beads: { state: BeadState; label?: string }[];
  accessibilityLabel: string;
  dense?: boolean;
}) {
  const { colors } = useTheme();
  const rows = Array.from({ length: Math.ceil(beads.length / 12) }, (_, i) =>
    beads.slice(i * 12, i * 12 + 12),
  );
  const d = dense ? 16 : sizes.bead;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={S.gap3}
    >
      {rows.map((row, r) => (
        <View key={r} style={S.row}>
          <View
            style={[
              styles.cord,
              {
                top: d / 2 - 1,
                backgroundColor: colors.lineStrong,
                right: `${100 - (row.length / 12) * 100}%`,
              },
            ]}
          />
          {row.map((bead, i) => (
            <View key={i} style={[S.alignCenter, styles.beadCell]}>
              <Bead state={bead.state} dense={dense} />
              {bead.label !== undefined && (
                <Text
                  variant="micro"
                  weight="semibold"
                  color="muted"
                  maxFontSizeMultiplier={1.2}
                  style={styles.beadLabel}
                >
                  {bead.label}
                </Text>
              )}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
});

export const BeadLegend = React.memo(function BeadLegend({
  items,
}: {
  items: { state: BeadState; label: string }[];
}) {
  return (
    <View style={[S.row, S.wrap, styles.legend]}>
      {items.map((item) => (
        <View key={item.state} style={[S.rowCenter, { gap: 6 }]}>
          <View style={styles.legendBead}>
            <Bead state={item.state} dense />
          </View>
          <Text variant="caption" color="muted">
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, overflow: "hidden" },
  cardItem: { borderLeftWidth: 1, borderRightWidth: 1, overflow: "hidden" },
  cardItemFirst: {
    borderTopWidth: 1,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
  },
  cardItemLast: {
    borderBottomWidth: 1,
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
  },
  padded: { padding: spacing[4] },
  badge: { gap: 4, paddingHorizontal: 10, paddingVertical: 3 },
  ring: { borderWidth: 3, borderStyle: "dashed" },
  disc: { borderWidth: 6, backgroundColor: lightColors.sand },
  step: { height: 6, borderRadius: 3 },
  cord: { position: "absolute", left: 10, height: 2 },
  beadCell: { width: `${100 / 12}%`, gap: 6 },
  beadLabel: { fontSize: 10, lineHeight: 12, letterSpacing: 0 },
  legend: { columnGap: spacing[4], rowGap: spacing[2] },
  legendBead: { transform: [{ scale: 0.75 }] },
});
