import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/contexts/ThemeContext";
import {
  radius,
  sharedStyles as S,
  size as sizes,
  spacing,
  type Palette,
  type TextVariant,
} from "@/constants/theme";
import { Icon, type IconName } from "./Icon";
import { Card, IconTile, Text, type Tone } from "./primitives";

type ButtonVariant =
  "primary" | "secondary" | "night" | "danger" | "terracotta" | "onPrimary" | "ghost";

const BUTTON_VARIANTS: Record<
  ButtonVariant,
  { fill: keyof Palette | null; text: keyof Palette; border?: keyof Palette }
> = {
  primary: { fill: "primary", text: "onPrimary" },
  secondary: { fill: "surface", text: "ink", border: "line" },
  night: { fill: "night", text: "onNight" },
  danger: { fill: "terracottaTint", text: "terracottaText" },
  terracotta: { fill: "terracotta", text: "onPrimary" },
  onPrimary: { fill: "onPrimary", text: "primary" },
  ghost: { fill: null, text: "primaryText" },
};

export const Button = React.memo(function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  icon,
  iconPosition = "left",
  fullWidth = false,
  style,
  testID,
}: {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: "sm" | "md";
  disabled?: boolean;
  loading?: boolean;
  icon?: IconName;
  iconPosition?: "left" | "right";
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const { colors } = useTheme();
  const look = BUTTON_VARIANTS[variant];
  const inactive = disabled || loading;
  const iconEl = icon && !loading && <Icon name={icon} size={18} color={look.text} />;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        S.center,
        size === "sm" ? styles.btnSm : styles.btnMd,
        look.fill && { backgroundColor: colors[look.fill] },
        look.border && { borderWidth: 1, borderColor: colors[look.border] },
        fullWidth && S.fullWidth,
        pressed && S.pressedSoft,
        inactive && S.disabled,
        style,
      ]}
    >
      <View style={[S.rowCenter, S.center, S.gap2]}>
        {loading && <ActivityIndicator size="small" color={colors[look.text]} />}
        {iconPosition === "left" && iconEl}
        <Text
          variant="bodyLg"
          weight="semibold"
          color={look.text}
          align="center"
          style={[S.shrink, size === "sm" ? styles.btnSmText : styles.btnText]}
        >
          {loading ? "Loading..." : title}
        </Text>
        {iconPosition === "right" && iconEl}
      </View>
    </Pressable>
  );
});

export function IconButton({
  icon,
  label,
  onPress,
  color = "ink",
  count = 0,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: keyof Palette;
  count?: number;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconBtn,
        S.center,
        { backgroundColor: colors.surface, borderColor: colors.line },
        pressed && S.pressed,
      ]}
    >
      <Icon name={icon} color={color} />
      {count > 0 && (
        <View
          style={[
            styles.count,
            S.center,
            S.pill,
            { backgroundColor: colors.terracotta, borderColor: colors.sand },
          ]}
        >
          <Text variant="micro" color="onPrimary" maxFontSizeMultiplier={1.2}>
            {count > 99 ? "99+" : count}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

export function TextLink({
  title,
  onPress,
  color = "primaryText",
  variant = "body",
  disabled = false,
  accessibilityLabel,
  style,
}: {
  title: string;
  onPress: () => void;
  color?: keyof Palette;
  variant?: TextVariant;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.textLink,
        pressed && S.pressed,
        disabled && S.disabled,
        style,
      ]}
    >
      <Text variant={variant} weight="semibold" color={color}>
        {title}
      </Text>
    </Pressable>
  );
}

export function Switch({
  value,
  onValueChange,
  label,
  disabled = false,
  onPrimary = false,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
  onPrimary?: boolean;
}) {
  const { colors } = useTheme();
  const off = onPrimary ? colors.primaryDeep : colors.lineStrong;
  const on = onPrimary ? colors.ochre : colors.primary;
  const progress = useDerivedValue(() => withTiming(value ? 1 : 0, { duration: 160 }), [value]);
  const track = useAnimatedStyle(
    () => ({ backgroundColor: interpolateColor(progress.value, [0, 1], [off, on]) }),
    [off, on],
  );
  const thumb = useAnimatedStyle(
    () => ({
      transform: [{ translateX: progress.value * 20 }],
      backgroundColor: interpolateColor(progress.value, [0, 1], [colors.surface, colors.onPrimary]),
    }),
    [colors],
  );
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={() => onValueChange(!value)}
      style={disabled && S.disabled}
    >
      <Animated.View style={[S.pill, styles.switchTrack, track]}>
        <Animated.View style={[S.pill, styles.switchThumb, thumb]} />
      </Animated.View>
    </Pressable>
  );
}

export function CheckRow({
  label,
  checked,
  onChange,
  error,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={S.gap2}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        onPress={() => onChange(!checked)}
        style={[
          S.row,
          S.gap3,
          styles.checkRow,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.terracottaText : colors.line,
          },
        ]}
      >
        <View
          style={[
            S.center,
            styles.checkBox,
            checked
              ? { backgroundColor: colors.primary, borderColor: colors.primary }
              : { borderColor: colors.controlLine },
          ]}
        >
          {checked && <Icon name="check" size={16} color="onPrimary" strokeWidth={3} />}
        </View>
        <Text variant="label" weight="regular" color="inkSoft" style={[S.flex, styles.checkLabel]}>
          {label}
        </Text>
      </Pressable>
      {error && (
        <Text
          variant="caption"
          weight="semibold"
          color="terracottaText"
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      )}
    </View>
  );
}

export function RadioCard({
  title,
  subtitle,
  selected,
  onSelect,
  leading,
  trailing,
}: {
  title: string;
  subtitle: string;
  selected: boolean;
  onSelect: () => void;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
}) {
  const { colors } = useTheme();
  const dot = (
    <View
      style={[
        S.center,
        S.pill,
        styles.radioDot,
        { borderColor: selected ? colors.primary : colors.controlLine },
      ]}
    >
      {selected && <View style={[S.pill, styles.radioFill, { backgroundColor: colors.primary }]} />}
    </View>
  );
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onSelect}
      style={({ pressed }) => [
        S.rowCenter,
        S.gap3,
        styles.radioCard,
        {
          backgroundColor: colors.surface,
          borderColor: selected ? colors.primary : colors.line,
          borderWidth: selected ? 1.5 : 1,
        },
        pressed && S.pressed,
      ]}
    >
      {leading ?? dot}
      <View style={[S.flex, { gap: 2 }]}>
        <Text variant="bodyLg" weight="semibold">
          {title}
        </Text>
        <Text variant="caption" color="muted">
          {subtitle}
        </Text>
      </View>
      {trailing}
      {leading && dot}
    </Pressable>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[S.row, S.gap1, styles.segTrack, { backgroundColor: colors.surfaceSunken }, style]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[
              S.flex,
              S.center,
              styles.segOption,
              selected && { backgroundColor: colors.surface },
            ]}
          >
            <Text
              variant="body"
              weight={selected ? "bold" : "semibold"}
              color={selected ? "primaryText" : "inkSoft"}
              align="center"
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const ListRow = React.memo(function ListRow({
  title,
  subtitle,
  icon,
  iconTone = "primary",
  leading,
  trailing,
  chevron,
  onPress,
  destructive = false,
  disabled = false,
  accessibilityLabel,
}: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  iconTone?: Tone;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  chevron?: boolean;
  onPress?: () => void;
  destructive?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const content = (
    <>
      {leading ?? (icon && <IconTile icon={icon} tone={destructive ? "terracotta" : iconTone} />)}
      <View style={[S.flex, { gap: 2 }]}>
        <Text variant="body" weight="semibold" color={destructive ? "terracottaText" : "ink"}>
          {title}
        </Text>
        {!!subtitle && (
          <Text variant="caption" color="muted">
            {subtitle}
          </Text>
        )}
      </View>
      {typeof trailing === "string" ? (
        <Text variant="body" weight="semibold" align="right" style={styles.listValue}>
          {trailing}
        </Text>
      ) : (
        trailing
      )}
      {(chevron ?? Boolean(onPress)) && <Icon name="chevron-right" size={18} color="iconMuted" />}
    </>
  );
  if (!onPress) {
    return (
      <View style={[S.rowCenter, S.gap3, styles.listRow]} accessibilityLabel={accessibilityLabel}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        S.rowCenter,
        S.gap3,
        styles.listRow,
        pressed && S.pressed,
        disabled && S.disabled,
      ]}
    >
      {content}
    </Pressable>
  );
});

export interface DetailRow {
  label: string;
  value: string;
  color?: keyof Palette;
  action?: React.ReactNode;
}

export function DetailRows({
  title,
  action,
  rows,
}: {
  title?: string;
  action?: { label: string; onPress: () => void };
  rows: DetailRow[];
}) {
  const { colors } = useTheme();
  return (
    <Card padded={false} style={styles.detailCard}>
      {title && (
        <View style={[S.rowCenter, S.gap3, styles.detailHead]}>
          <Text variant="titleSm" accessibilityRole="header" style={S.flex}>
            {title}
          </Text>
          {action && <TextLink title={action.label} onPress={action.onPress} variant="label" />}
        </View>
      )}
      {rows.map((row, index) => (
        <View
          key={row.label}
          style={[
            S.rowCenter,
            S.gap3,
            styles.detailRow,
            (index > 0 || title) && [S.borderTop, { borderTopColor: colors.divider }],
          ]}
        >
          <Text variant="body" color="muted" style={[S.shrink, styles.detailLabel]}>
            {row.label}
          </Text>
          <Text
            variant="body"
            weight="semibold"
            color={row.color}
            align="right"
            selectable
            style={S.flex}
          >
            {row.value || "—"}
          </Text>
          {row.action}
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  btnMd: {
    minHeight: sizes.buttonHeight,
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[2],
    borderRadius: radius.button,
  },
  btnSm: {
    minHeight: sizes.touchMin,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[1],
    borderRadius: radius.input,
  },
  btnText: { fontSize: 16, lineHeight: 22 },
  btnSmText: { fontSize: 14, lineHeight: 20 },
  iconBtn: {
    width: sizes.touchMin,
    height: sizes.touchMin,
    borderRadius: radius.input,
    borderWidth: 1,
  },
  count: {
    position: "absolute",
    top: -5,
    right: -5,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderWidth: 2,
  },
  textLink: { minHeight: sizes.touchMin, justifyContent: "center" },
  switchTrack: { width: 52, height: 32, padding: 3 },
  switchThumb: { width: 26, height: 26 },
  checkRow: {
    alignItems: "flex-start",
    paddingVertical: 14,
    paddingHorizontal: spacing[4],
    borderRadius: radius.button,
    borderWidth: 1,
  },
  checkBox: { width: 24, height: 24, borderRadius: 7, borderWidth: 2 },
  checkLabel: { lineHeight: 20, paddingTop: 2 },
  radioCard: { paddingVertical: 14, paddingHorizontal: spacing[4], borderRadius: radius.card },
  radioDot: { width: 22, height: 22, borderWidth: 2 },
  radioFill: { width: 12, height: 12 },
  segTrack: { padding: spacing[1], borderRadius: radius.button },
  segOption: { minHeight: sizes.touchMin, borderRadius: radius.md, paddingHorizontal: spacing[1] },
  listRow: { minHeight: 64, paddingVertical: 14, paddingHorizontal: spacing[4] },
  listValue: { maxWidth: "55%" },
  detailCard: { paddingHorizontal: spacing[4], paddingVertical: 6 },
  detailHead: { minHeight: 44 },
  detailRow: { paddingVertical: 10, minHeight: 44 },
  detailLabel: { maxWidth: "45%" },
});
