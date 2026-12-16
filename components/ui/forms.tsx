import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import Slider from "@react-native-community/slider";
import * as ImagePicker from "expo-image-picker";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Rect } from "react-native-svg";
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
} from "@/constants/theme";
import { loanTypes } from "@/constants/loans";
import type { LoanType } from "@/lib/types/loans";
import { Icon, type IconName } from "./Icon";
import { Avatar, IconTile, Text } from "./primitives";
import { Button, IconButton, TextLink } from "./controls";

export function Field({
  label,
  labelId,
  header,
  error,
  helper,
  style,
  children,
}: {
  label?: string;
  labelId?: string;
  header?: React.ReactNode;
  error?: string;
  helper?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  return (
    <View style={[S.gap2, style]}>
      {header ??
        (!!label && (
          <Text variant="label" nativeID={labelId}>
            {label}
          </Text>
        ))}
      {children}
      {error ? (
        <Text
          variant="caption"
          weight="semibold"
          color="terracottaText"
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : helper ? (
        <Text variant="caption" color="muted">
          {helper}
        </Text>
      ) : null}
    </View>
  );
}

export const Input = React.memo(function Input({
  label,
  error,
  helper,
  secureTextEntry = false,
  editable = true,
  right,
  style,
  multiline,
  autoCapitalize = "none",
  onFocus,
  onBlur,
  ...rest
}: Omit<TextInputProps, "style" | "editable" | "secureTextEntry"> & {
  label?: string;
  error?: string;
  helper?: string;
  secureTextEntry?: boolean;
  editable?: boolean;
  right?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const labelId = useId();
  const edge = error ? colors.terracottaText : focused ? colors.primary : colors.controlLine;
  return (
    <Field label={label} labelId={labelId} error={error} helper={helper} style={style}>
      <View
        style={[
          S.rowCenter,
          S.gap2,
          styles.inputBox,
          multiline && styles.multilineBox,
          {
            backgroundColor: editable ? colors.surface : colors.surfaceSunken,
            borderColor: edge,
            borderWidth: error || focused ? 1.5 : 1,
          },
        ]}
      >
        <TextInput
          accessibilityLabel={Platform.OS === "ios" ? label : undefined}
          accessibilityLabelledBy={label ? labelId : undefined}
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          {...rest}
          multiline={multiline}
          autoCapitalize={autoCapitalize}
          editable={editable}
          secureTextEntry={secureTextEntry && hidden}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            S.flex,
            styles.input,
            multiline && styles.multiline,
            { color: editable ? colors.ink : colors.inkSoft },
          ]}
        />
        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
            hitSlop={12}
            onPress={() => setHidden((c) => !c)}
          >
            <Icon name={hidden ? "eye" : "eye-off"} color="muted" />
          </Pressable>
        )}
        {right}
      </View>
    </Field>
  );
});

export function Chip({
  label,
  selected = false,
  onPress,
  accessibilityLabel,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        S.flex,
        S.center,
        styles.chip,
        selected
          ? { backgroundColor: colors.primaryTint, borderColor: colors.primary, borderWidth: 1.5 }
          : { backgroundColor: colors.sand, borderColor: colors.line, borderWidth: 1 },
        pressed && S.pressed,
      ]}
    >
      <Text variant="label" color={selected ? "primaryText" : "ink"} align="center">
        {label}
      </Text>
    </Pressable>
  );
}

const withCommas = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export function AmountInput({
  value,
  onChangeText,
  label,
  error,
  helper,
  presets,
}: {
  value: string;
  onChangeText: (text: string) => void;
  label: string;
  error?: string;
  helper?: string;
  presets?: { label: string; value: string }[];
}) {
  const { colors } = useTheme();
  return (
    <View style={S.gap3}>
      <Field label={label} error={error} helper={helper}>
        <View
          style={[
            S.rowCenter,
            S.gap1,
            styles.amountRow,
            { borderBottomColor: error ? colors.terracottaText : colors.primary },
          ]}
        >
          <Text variant="titleXl" color="muted" maxFontSizeMultiplier={1.2}>
            ₦
          </Text>
          <TextInput
            value={withCommas(value)}
            onChangeText={(t) => onChangeText(t.replace(/[^0-9]/g, ""))}
            placeholder="0.00"
            placeholderTextColor={colors.placeholder}
            selectionColor={colors.primary}
            cursorColor={colors.primary}
            keyboardType="numeric"
            accessibilityLabel={label}
            maxFontSizeMultiplier={1.2}
            style={[S.flex, styles.amountInput, { color: colors.ink }]}
          />
        </View>
      </Field>
      {presets && (
        <View style={[S.row, S.gap2]}>
          {presets.map((p) => (
            <Chip
              key={p.value}
              label={p.label}
              selected={p.value === value}
              onPress={() => onChangeText(p.value)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

export function OptionSheet({
  visible,
  title,
  options,
  value,
  onSelect,
  onClose,
}: {
  visible: boolean;
  title: string;
  options: { value: string; label: string }[];
  value: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}) {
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
      <View style={[S.flex, S.end]}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
          onPress={onClose}
          accessibilityLabel="Close"
        />
        <View
          style={[
            styles.sheet,
            S.hidden,
            { backgroundColor: colors.surface, paddingBottom: insets.bottom + spacing[3] },
          ]}
        >
          <View style={[S.rowCenter, S.gap3, styles.sheetHead]}>
            <Text variant="titleMd" style={S.flex}>
              {title}
            </Text>
            <IconButton icon="x" label="Close" onPress={onClose} />
          </View>
          <FlatList
            data={options}
            keyExtractor={(o) => o.value}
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
                    S.rowCenter,
                    S.gap3,
                    S.borderTop,
                    styles.sheetOption,
                    { borderTopColor: colors.divider },
                    isSelected && { backgroundColor: colors.primaryTint },
                    pressed && S.pressed,
                  ]}
                >
                  <Text
                    variant="bodyLg"
                    weight={isSelected ? "semibold" : "regular"}
                    color={isSelected ? "primaryText" : "ink"}
                    style={S.flex}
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
}

export function DropdownSelect({
  label,
  value,
  options,
  onSelect,
  placeholder = "Select an option",
  icon = "chevron-down",
  error,
  helper,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onSelect: (value: string) => void;
  placeholder?: string;
  icon?: IconName;
  error?: string;
  helper?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { colors } = useTheme();
  const selected = options.find((o) => o.value === value);
  return (
    <Field label={label} error={error} helper={helper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        onPress={() => setIsOpen(true)}
        style={[
          S.rowCenter,
          S.gap2,
          styles.inputBox,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.terracottaText : colors.controlLine,
            borderWidth: error ? 1.5 : 1,
          },
        ]}
      >
        <Text variant="bodyLg" color={selected ? "ink" : "placeholder"} style={S.flex}>
          {selected?.label ?? placeholder}
        </Text>
        <Icon name={icon} color="muted" />
      </Pressable>
      <OptionSheet
        visible={isOpen}
        title={label}
        options={options}
        value={value}
        onSelect={onSelect}
        onClose={() => setIsOpen(false)}
      />
    </Field>
  );
}

export function CodeInput({
  label,
  value,
  onChangeText,
  length,
  error,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  length: number;
  error?: string;
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, length - 1);
  return (
    <Field label={label} error={error}>
      <View>
        <View
          style={[S.row, S.gap2]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {Array.from({ length }, (_, i) => {
            const isActive = focused && i === active;
            return (
              <View
                key={i}
                style={[
                  S.flex,
                  S.center,
                  styles.codeBox,
                  {
                    backgroundColor: colors.surface,
                    borderColor: error
                      ? colors.terracottaText
                      : isActive
                        ? colors.primary
                        : colors.controlLine,
                    borderWidth: isActive ? 2 : error ? 1.5 : 1,
                  },
                ]}
              >
                <Text variant="titleMd" maxFontSizeMultiplier={1.2}>
                  {value[i] ?? ""}
                </Text>
              </View>
            );
          })}
        </View>
        <TextInput
          accessibilityLabel={`${length}-digit code`}
          value={value}
          onChangeText={onChangeText}
          maxLength={length}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          caretHidden
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.codeInput}
        />
      </View>
    </Field>
  );
}

export function TermSlider({
  value,
  onValueChange,
  min,
  max,
}: {
  value: number;
  onValueChange: (value: number) => void;
  min: number;
  max: number;
}) {
  const { colors } = useTheme();
  return (
    <View style={S.gap1}>
      <View style={S.rowBetween}>
        <Text variant="label">Repayment term</Text>
        <Text variant="titleMd" color="primaryText">
          {value} months
        </Text>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={min}
        maximumValue={max}
        step={1}
        value={value}
        onValueChange={onValueChange}
        minimumTrackTintColor={colors.primary}
        maximumTrackTintColor={colors.lineStrong}
        thumbTintColor={colors.primary}
        accessibilityLabel="Repayment term in months"
      />
      <View style={S.rowBetween}>
        <Text variant="caption" color="muted">
          {min} months
        </Text>
        <Text variant="caption" color="muted">
          {max} months
        </Text>
      </View>
    </View>
  );
}

export function PurposeSelector({
  selectedType,
  onSelectType,
}: {
  selectedType: LoanType | null;
  onSelectType: (type: LoanType) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[S.row, S.wrap, styles.purposeGrid]}>
      {loanTypes.map((type) => {
        const selected = type.id === selectedType;
        return (
          <View key={type.id} style={styles.purposeCell}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onSelectType(type.id)}
              style={({ pressed }) => [
                S.center,
                S.gap2,
                styles.purposeOption,
                selected
                  ? {
                      backgroundColor: colors.primaryTint,
                      borderColor: colors.primary,
                      borderWidth: 1.5,
                    }
                  : { backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1 },
                pressed && S.pressed,
              ]}
            >
              <IconTile icon={type.icon} tone={type.tone} />
              <Text variant="label" align="center">
                {type.label}
              </Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

export function ProfileImagePicker({
  image,
  name,
  onImageSelect,
}: {
  image: string | null;
  name: string;
  onImageSelect: (imageUri: string) => void;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const { colors } = useTheme();
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please grant permission to access your photos to change your profile picture.",
      );
      return;
    }
    try {
      setIsLoading(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.length) onImageSelect(result.assets[0].uri);
    } catch {
      Alert.alert("Error", "Failed to pick image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <View style={S.selfCenter}>
      <Avatar name={name} image={image} size={96} ring />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={image ? "Change photo" : "Add a photo"}
        onPress={pickImage}
        disabled={isLoading}
        hitSlop={8}
        style={({ pressed }) => [
          S.center,
          S.pill,
          styles.pickerBtn,
          { backgroundColor: colors.primary, borderColor: colors.surface },
          pressed && S.pressedSoft,
        ]}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={colors.onPrimary} />
        ) : (
          <Icon name="camera" size={18} color="onPrimary" />
        )}
      </Pressable>
    </View>
  );
}

export interface SignaturePadProps {
  label?: string;
  helper?: string;
  value: string | null;
  onChange: (signature: string | null) => void;
  error?: string;
  onBegin?: () => void;
  onEnd?: () => void;
  testID?: string;
}

const PAD_HEIGHT = 220;

export const SignaturePad: React.FC<SignaturePadProps> = React.memo(function SignaturePad({
  label = "Signature",
  helper,
  value,
  onChange,
  error,
  onBegin,
  onEnd,
  testID,
}) {
  const { colors } = useTheme();
  const svgRef = useRef<Svg | null>(null);
  const [paths, setPaths] = useState<string[]>([]);
  const onEndRef = useRef(onEnd);
  useEffect(() => {
    onEndRef.current = onEnd;
  }, [onEnd]);
  useEffect(() => () => onEndRef.current?.(), []);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: ({ nativeEvent }) => {
          onBegin?.();
          setPaths((p) => [
            ...p,
            `M${nativeEvent.locationX.toFixed(1)},${nativeEvent.locationY.toFixed(1)}`,
          ]);
        },
        onPanResponderMove: ({ nativeEvent }) => {
          const seg = ` L${nativeEvent.locationX.toFixed(1)},${nativeEvent.locationY.toFixed(1)}`;
          setPaths((p) => (p.length ? [...p.slice(0, -1), p[p.length - 1] + seg] : p));
        },
        onPanResponderRelease: () => onEnd?.(),
        onPanResponderTerminate: () => onEnd?.(),
      }),
    [onBegin, onEnd],
  );

  const handleDone = useCallback(() => {
    svgRef.current?.toDataURL((b64) => {
      onChange(`data:image/png;base64,${b64.replace(/\s+/g, "")}`);
      setPaths([]);
      onEndRef.current?.();
    });
  }, [onChange]);

  const handleClear = useCallback(() => {
    setPaths([]);
    onChange(null);
    onEndRef.current?.();
  }, [onChange]);

  return (
    <Field
      error={error}
      helper={helper}
      header={
        <View style={[S.rowCenter, S.gap3]}>
          <Text variant="label" style={S.flex}>
            {label}
          </Text>
          <TextLink
            title={value ? "Sign again" : "Clear"}
            variant="label"
            color={value ? undefined : "terracottaText"}
            onPress={handleClear}
          />
        </View>
      }
    >
      {value ? (
        <View style={[styles.sigPad, styles.sigSigned, S.hidden, { borderColor: colors.kola }]}>
          <Image
            source={{ uri: value }}
            style={[S.flex, S.fullWidth]}
            resizeMode="contain"
            accessibilityLabel="Your signature"
          />
        </View>
      ) : (
        <>
          <View
            style={[
              styles.sigPad,
              S.hidden,
              { borderColor: error ? colors.terracottaText : colors.controlLine },
            ]}
            testID={testID}
            {...panResponder.panHandlers}
          >
            <Svg ref={svgRef} width="100%" height={PAD_HEIGHT}>
              <Rect x={0} y={0} width="100%" height={PAD_HEIGHT} fill={lightColors.surface} />
              {paths.map((d, i) => (
                <Path
                  key={i}
                  d={d}
                  stroke={lightColors.ink}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ))}
            </Svg>
            {!paths.length && (
              <View pointerEvents="none" style={[StyleSheet.absoluteFill, S.center, S.gap2]}>
                <Icon name="signature" size={22} color="muted" />
                <Text variant="label" weight="regular" style={styles.sigHint}>
                  Sign with your finger
                </Text>
              </View>
            )}
          </View>
          <Button
            title="Use this signature"
            variant="secondary"
            size="sm"
            icon="check"
            onPress={handleDone}
            disabled={!paths.length}
            fullWidth
            testID={testID ? `${testID}-done` : undefined}
          />
        </>
      )}
    </Field>
  );
});

const STRENGTH_LOOK: Record<
  "weak" | "medium" | "strong",
  { label: string; bars: number; fill: keyof Palette; text: keyof Palette }
> = {
  weak: { label: "Weak", bars: 1, fill: "terracotta", text: "terracottaText" },
  medium: { label: "Medium", bars: 2, fill: "ochre", text: "ochreText" },
  strong: { label: "Strong", bars: 3, fill: "kola", text: "kolaText" },
};

export function PasswordStrength({ password }: { password: string }) {
  const { colors } = useTheme();
  if (!password) return null;
  const score = [
    password.length >= 8,
    password.length >= 12,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ].filter(Boolean).length;
  const look = STRENGTH_LOOK[score <= 2 ? "weak" : score <= 4 ? "medium" : "strong"];
  return (
    <View
      style={[S.rowCenter, S.gap3]}
      accessible
      accessibilityLabel={`Password strength: ${look.label}`}
    >
      <View style={[S.flex, S.row, S.gap1]}>
        {[1, 2, 3].map((b) => (
          <View
            key={b}
            style={[
              S.flex,
              styles.strengthBar,
              { backgroundColor: b <= look.bars ? colors[look.fill] : colors.line },
            ]}
          />
        ))}
      </View>
      <Text variant="caption" weight="semibold" color={look.text}>
        {look.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  inputBox: {
    minHeight: sizes.inputHeight,
    paddingHorizontal: spacing[4],
    borderRadius: radius.input,
  },
  multilineBox: { alignItems: "flex-start", minHeight: 104, paddingVertical: spacing[2] },
  input: { minHeight: sizes.inputHeight - 4, padding: 0, fontFamily: fonts.regular, fontSize: 15 },
  multiline: { minHeight: 84, paddingVertical: spacing[1], textAlignVertical: "top" },
  chip: { minHeight: sizes.touchMin, borderRadius: radius.md, paddingHorizontal: spacing[1] },
  amountRow: { borderBottomWidth: 2, paddingBottom: 2 },
  amountInput: { ...textStyles.amountXl, lineHeight: undefined, minHeight: 56, padding: 0 },
  sheet: { maxHeight: "75%", borderTopLeftRadius: radius.hero, borderTopRightRadius: radius.hero },
  sheetHead: { padding: spacing[4] },
  sheetOption: { minHeight: 56, paddingHorizontal: spacing[5], paddingVertical: spacing[3] },
  codeBox: { height: 56, borderRadius: radius.input },
  codeInput: {
    ...StyleSheet.absoluteFill,
    padding: 0,
    color: "transparent",
    backgroundColor: "transparent",
  },
  slider: { width: "100%", height: 44 },
  purposeGrid: { margin: -spacing[1] },
  purposeCell: { width: `${100 / 3}%`, padding: spacing[1] },
  purposeOption: {
    minHeight: 92,
    paddingVertical: spacing[3],
    paddingHorizontal: 6,
    borderRadius: 18,
  },
  pickerBtn: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: sizes.touchMin,
    height: sizes.touchMin,
    borderWidth: 3,
  },
  sigPad: {
    height: PAD_HEIGHT,
    borderRadius: 18,
    borderWidth: 2,
    borderStyle: "dashed",
    backgroundColor: lightColors.surface,
  },
  sigSigned: {
    borderStyle: "solid",
    borderWidth: 1.5,
    padding: spacing[3],
    borderRadius: radius.card,
  },
  sigHint: { color: lightColors.muted },
  strengthBar: { height: 6, borderRadius: 3 },
});
