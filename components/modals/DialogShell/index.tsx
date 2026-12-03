import React, { useEffect, useState } from "react";
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import type { IconName } from "@/components/common/Icon";
import { IconTile, type Tone } from "@/components/common/IconTile";
import { Text } from "@/components/common/Text";

interface DialogShellProps {
  visible: boolean;
  onRequestClose: () => void;
  icon: IconName;
  tone?: Tone;
  title: string;
  message?: string;
  /** Extra content between the message and the buttons. */
  bodyContent?: React.ReactNode;
  /** Tapping outside closes the dialog. */
  dismissible?: boolean;
  /** The buttons. */
  children?: React.ReactNode;
}

const ENTER_MS = 280;
const EXIT_MS = 180;

/** The card that every dialog in the app is built on. It slides up from the bottom. */
export const DialogShell: React.FC<DialogShellProps> = ({
  visible,
  onRequestClose,
  icon,
  tone = "primary",
  title,
  message,
  bodyContent,
  dismissible = true,
  children,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();

  const [rendered, setRendered] = useState(visible);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setRendered(true);
      progress.value = withTiming(1, {
        duration: reducedMotion ? 120 : ENTER_MS,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      });
    } else {
      progress.value = withTiming(
        0,
        { duration: reducedMotion ? 80 : EXIT_MS, easing: Easing.in(Easing.cubic) },
        (finished) => {
          if (finished) runOnJS(setRendered)(false);
        },
      );
    }
  }, [visible, reducedMotion, progress]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const panelStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: reducedMotion ? 0 : (1 - progress.value) * 48 }],
  }));

  return (
    <Modal transparent visible={rendered} animationType="none" statusBarTranslucent onRequestClose={onRequestClose}>
      <View style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }, backdropStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={dismissible ? onRequestClose : undefined}
            accessibilityLabel="Close dialog"
          />
        </Animated.View>

        {/* Keeps the card above the keyboard when bodyContent has an input. */}
        <KeyboardAvoidingView behavior="padding" pointerEvents="box-none" style={styles.keyboard}>
          <View pointerEvents="box-none" style={[styles.dock, { paddingBottom: insets.bottom + spacing[4] }]}>
            <Animated.View
              style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.line }, panelStyle]}
              accessibilityViewIsModal
              accessibilityRole="alert"
            >
              <View style={styles.head}>
                <IconTile icon={icon} tone={tone} size={48} iconSize={24} />
                <View style={styles.text}>
                  <Text variant="titleMd">{title}</Text>
                  {!!message && (
                    <Text variant="body" color="muted">
                      {message}
                    </Text>
                  )}
                </View>
              </View>
              {bodyContent}
              {children ? <View style={styles.actions}>{children}</View> : null}
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  keyboard: { flex: 1 },
  dock: { flex: 1, justifyContent: "flex-end", paddingHorizontal: spacing[4] },
  panel: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    borderRadius: radius.hero,
    borderWidth: 1,
    padding: spacing[5],
    gap: spacing[5],
  },
  head: { gap: spacing[4] },
  text: { gap: spacing[2] },
  actions: { gap: spacing[2] },
});
