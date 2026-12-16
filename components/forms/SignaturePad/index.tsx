import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Image, PanResponder, StyleSheet, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { useTheme } from "@/contexts/ThemeContext";
import { lightColors, radius, spacing } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { Text } from "@/components/common/Text";
import { TextLink } from "@/components/common/TextLink";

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
const PAPER = lightColors.surface;
const INK = lightColors.ink;

/** Native SVG signature pad — 0 WebViews, exports base64 PNG via Svg.toDataURL. */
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
  const currentPathRef = useRef("");
  const [activePath, setActivePath] = useState("");
  const onBeginRef = useRef(onBegin);
  const onEndRef = useRef(onEnd);
  onBeginRef.current = onBegin;
  onEndRef.current = onEnd;

  useEffect(() => () => onEndRef.current?.(), []);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: ({ nativeEvent }) => {
          onBeginRef.current?.();
          const pt = `M${nativeEvent.locationX.toFixed(1)},${nativeEvent.locationY.toFixed(1)}`;
          currentPathRef.current = pt;
          setActivePath(pt);
        },
        onPanResponderMove: ({ nativeEvent }) => {
          if (!currentPathRef.current) return;
          currentPathRef.current += ` L${nativeEvent.locationX.toFixed(1)},${nativeEvent.locationY.toFixed(1)}`;
          setActivePath(currentPathRef.current);
        },
        onPanResponderRelease: () => {
          if (currentPathRef.current) {
            const finished = currentPathRef.current;
            currentPathRef.current = "";
            setPaths((prev) => [...prev, finished]);
            setActivePath("");
          }
          onEndRef.current?.();
        },
        onPanResponderTerminate: () => {
          if (currentPathRef.current) {
            const finished = currentPathRef.current;
            currentPathRef.current = "";
            setPaths((prev) => [...prev, finished]);
            setActivePath("");
          }
          onEndRef.current?.();
        },
      }),
    [],
  );

  const hasStrokes = paths.length > 0 || activePath.length > 0;

  const handleDone = useCallback(() => {
    svgRef.current?.toDataURL((base64) => {
      onChange(`data:image/png;base64,${base64.replace(/\s+/g, "")}`);
      setPaths([]);
      setActivePath("");
      onEndRef.current?.();
    });
  }, [onChange]);

  const handleClear = useCallback(() => {
    currentPathRef.current = "";
    setPaths([]);
    setActivePath("");
    onChange(null);
    onEndRef.current?.();
  }, [onChange]);

  return (
    <View style={styles.container}>
      <View style={styles.head}>
        <Text variant="label" style={styles.label}>
          {label}
        </Text>
        <TextLink
          title={value ? "Sign again" : "Clear"}
          variant="label"
          color={value ? undefined : "terracottaText"}
          onPress={handleClear}
        />
      </View>

      {value ? (
        <View style={[styles.pad, styles.signed, { borderColor: colors.kola }]}>
          <Image
            source={{ uri: value }}
            style={styles.preview}
            resizeMode="contain"
            accessibilityLabel="Your signature"
          />
        </View>
      ) : (
        <>
          <View
            style={[
              styles.pad,
              { borderColor: error ? colors.terracottaText : colors.controlLine },
            ]}
            testID={testID}
            {...panResponder.panHandlers}
          >
            <Svg ref={svgRef} width="100%" height={PAD_HEIGHT}>
              <Rect x={0} y={0} width="100%" height={PAD_HEIGHT} fill={PAPER} />
              {paths.map((d, i) => (
                <Path
                  key={i}
                  d={d}
                  stroke={INK}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ))}
              {activePath ? (
                <Path
                  d={activePath}
                  stroke={INK}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ) : null}
            </Svg>
            {!hasStrokes && (
              <View pointerEvents="none" style={styles.hint}>
                <Icon name="signature" size={22} color="muted" />
                <Text variant="label" weight="regular" style={styles.hintText}>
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
            disabled={!hasStrokes}
            fullWidth
            testID={testID ? `${testID}-done` : undefined}
          />
        </>
      )}

      {error ? (
        <Text variant="caption" weight="semibold" color="terracottaText">
          {error}
        </Text>
      ) : (
        !!helper && (
          <Text variant="caption" color="muted">
            {helper}
          </Text>
        )
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: { gap: spacing[2] },
  head: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
  label: { flex: 1 },
  pad: {
    height: PAD_HEIGHT,
    borderRadius: 18,
    borderWidth: 2,
    borderStyle: "dashed",
    backgroundColor: PAPER,
    overflow: "hidden",
  },
  signed: {
    borderStyle: "solid",
    borderWidth: 1.5,
    padding: spacing[3],
    borderRadius: radius.card,
  },
  preview: { flex: 1, width: "100%" },
  hint: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
  },
  hintText: { color: lightColors.muted },
});
