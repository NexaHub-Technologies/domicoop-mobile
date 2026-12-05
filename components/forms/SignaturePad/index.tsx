import React, { useCallback, useEffect, useRef, useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import SignatureScreen, {
  type SignatureViewRef,
} from "react-native-signature-canvas";
import { useTheme } from "@/contexts/ThemeContext";
import { lightColors, radius, spacing } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { Text } from "@/components/common/Text";
import { TextLink } from "@/components/common/TextLink";

export interface SignaturePadProps {
  label?: string;
  helper?: string;
  /** Base64 PNG data URL of the confirmed signature, or null while unsigned. */
  value: string | null;
  onChange: (signature: string | null) => void;
  error?: string;
  /** Called when the user touches down to begin drawing a signature stroke. */
  onBegin?: () => void;
  /** Called when the user finishes a signature stroke or dismisses the pad. */
  onEnd?: () => void;
  /** Test hook for the drawing area; the confirm button gets `${testID}-done`. */
  testID?: string;
}

const PAD_HEIGHT = 220;

// Ink on paper in both themes. The drawing is saved on the bond, so its colour
// must not depend on the theme of the phone it was drawn on.
const PAPER = lightColors.surface;
const INK = lightColors.ink;

/**
 * On-screen signature capture, standing in for the SIGNATURE line on the paper
 * MEM form.
 *
 * Wraps `react-native-signature-canvas`, which draws into a WebView canvas and
 * hands back a base64 PNG data URL. That is the shape the registration
 * endpoint expects, so it is stored verbatim rather than re-encoded.
 *
 * Once signed, the pad is replaced by a preview: re-mounting the canvas to
 * show an existing signature would lose it on the next stroke, and "sign
 * again" is a clearer affordance than an editable canvas that silently
 * discards what was there.
 */
export const SignaturePad: React.FC<SignaturePadProps> = ({
  label = "Signature",
  helper,
  value,
  onChange,
  error,
  onBegin,
  onEnd,
  testID,
}) => {
  const { colors } = useTheme();
  const ref = useRef<SignatureViewRef>(null);
  const [hasStrokes, setHasStrokes] = useState(false);

  // Always ensure any active scroll lock is released when unmounting
  useEffect(() => {
    return () => {
      onEnd?.();
    };
  }, [onEnd]);

  const handleOK = useCallback(
    (signature: string) => {
      onChange(signature);
      setHasStrokes(false);
      onEnd?.();
    },
    [onChange, onEnd],
  );

  // The library only surfaces the drawing through onOK, which fires after
  // readSignature() — so "Done" is a two-step handshake, not a direct read.
  const handleDone = useCallback(() => {
    ref.current?.readSignature();
    onEnd?.();
  }, [onEnd]);

  const handleClear = useCallback(() => {
    ref.current?.clearSignature();
    setHasStrokes(false);
    onChange(null);
    onEnd?.();
  }, [onChange, onEnd]);

  const handleSignAgain = useCallback(() => {
    onChange(null);
    setHasStrokes(false);
    onEnd?.();
  }, [onChange, onEnd]);

  const handleBegin = useCallback(() => {
    setHasStrokes(true);
    onBegin?.();
  }, [onBegin]);

  const handleEnd = useCallback(() => {
    onEnd?.();
  }, [onEnd]);

  // The canvas lives inside a WebView, so it is styled with CSS rather than
  // StyleSheet. Hide the library's own footer — the buttons below are themed.
  const webStyle = `
    .m-signature-pad { box-shadow: none; border: none; margin: 0; touch-action: none; }
    .m-signature-pad--body { border: none; touch-action: none; }
    .m-signature-pad--body canvas { background-color: ${PAPER}; touch-action: none; }
    .m-signature-pad--footer { display: none; }
    body, html { height: 100%; margin: 0; background-color: ${PAPER}; touch-action: none; -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; overflow: hidden; }
  `;

  return (
    <View style={styles.container}>
      <View style={styles.head}>
        <Text variant="label" style={styles.label}>
          {label}
        </Text>
        {value ? (
          <TextLink title="Sign again" variant="label" onPress={handleSignAgain} />
        ) : (
          <TextLink title="Clear" variant="label" color="terracottaText" onPress={handleClear} />
        )}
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
            style={[styles.pad, { borderColor: error ? colors.terracottaText : colors.controlLine }]}
            testID={testID}
          >
            <SignatureScreen
              ref={ref}
              onOK={handleOK}
              onBegin={handleBegin}
              onEnd={handleEnd}
              onEmpty={() => setHasStrokes(false)}
              webStyle={webStyle}
              backgroundColor={PAPER}
              penColor={INK}
              descriptionText=""
              autoClear={false}
              nestedScrollEnabled={true}
            />
            {!hasStrokes && (
              // pointerEvents none so the hint never intercepts a stroke.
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
};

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
  signed: { borderStyle: "solid", borderWidth: 1.5, padding: spacing[3], borderRadius: radius.card },
  preview: { flex: 1, width: "100%" },
  hint: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
  },
  hintText: { color: lightColors.muted },
});
