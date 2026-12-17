import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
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
import { radius, sharedStyles as S, spacing, type Palette } from "@/constants/theme";
import { GUIDELINE_HIGHLIGHTS } from "@/constants/guidelines";
import { Icon, type IconName } from "./Icon";
import { Card, IconTile, Text, type Tone } from "./primitives";
import { Button } from "./controls";
import { Input } from "./forms";

type NoticeTone = "warm" | "info" | "success" | "danger";

const NOTICE_TONES: Record<
  NoticeTone,
  { fill: keyof Palette; text: keyof Palette; border?: keyof Palette; icon: IconName }
> = {
  warm: { fill: "ochreTint", text: "ochreText", border: "ochreLine", icon: "clock" },
  info: { fill: "primaryTint", text: "primaryText", icon: "info" },
  success: { fill: "kolaTint", text: "kolaText", icon: "circle-check" },
  danger: { fill: "terracottaTint", text: "terracottaText", icon: "circle-alert" },
};

export function Notice({
  tone = "info",
  icon,
  title,
  message,
  onPress,
  style,
}: {
  tone?: NoticeTone;
  icon?: IconName;
  title?: string;
  message: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const look = NOTICE_TONES[tone];
  const box = [
    S.row,
    S.gap3,
    styles.noticeBox,
    { backgroundColor: colors[look.fill] },
    look.border && { borderWidth: 1, borderColor: colors[look.border] },
    style,
  ];
  const content = (
    <>
      <View style={styles.noticeIcon}>
        <Icon name={icon ?? look.icon} color={look.text} />
      </View>
      <View style={[S.flex, { gap: 2 }]}>
        {!!title && (
          <Text variant="label" weight="bold" color={look.text}>
            {title}
          </Text>
        )}
        <Text variant="label" weight="regular" color={look.text} style={styles.noticeMsg}>
          {message}
        </Text>
      </View>
      {onPress && (
        <View style={styles.noticeIcon}>
          <Icon name="chevron-right" size={18} color={look.text} />
        </View>
      )}
    </>
  );
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [box, pressed && S.pressed]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={box}>{content}</View>
  );
}

export function EmptyState({
  icon,
  tone = "neutral",
  title,
  message,
  action,
  style,
}: {
  icon: IconName;
  tone?: Tone;
  title: string;
  message?: string;
  action?: { label: string; onPress: () => void };
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[S.alignCenter, S.gap4, styles.empty, style]}>
      <IconTile icon={icon} tone={tone} size={56} iconSize={24} />
      <View style={[S.alignCenter, S.gap1]}>
        <Text variant="titleSm" align="center">
          {title}
        </Text>
        {!!message && (
          <Text variant="body" color="muted" align="center">
            {message}
          </Text>
        )}
      </View>
      {action && (
        <Button title={action.label} onPress={action.onPress} variant="secondary" size="sm" />
      )}
    </View>
  );
}

export const LoadError = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <Card padded={false}>
    <EmptyState
      icon="circle-alert"
      tone="terracotta"
      title="Could not load"
      message={message}
      action={onRetry && { label: "Try again", onPress: onRetry }}
    />
  </Card>
);

export const OfflineNote = () => (
  <Notice
    tone="warm"
    icon="cloud-off"
    message="You are offline. This is the last copy saved on your phone."
  />
);

export function DialogShell({
  visible,
  onRequestClose,
  icon,
  tone = "primary",
  title,
  message,
  bodyContent,
  dismissible = true,
  children,
}: {
  visible: boolean;
  onRequestClose: () => void;
  icon: IconName;
  tone?: Tone;
  title: string;
  message?: string;
  bodyContent?: React.ReactNode;
  dismissible?: boolean;
  children?: React.ReactNode;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [rendered, setRendered] = useState(visible);
  const progress = useSharedValue(0);

  if (visible && !rendered) setRendered(true);

  useEffect(() => {
    if (visible) {
      progress.value = withTiming(1, {
        duration: reducedMotion ? 120 : 280,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      });
    } else if (rendered) {
      progress.value = withTiming(
        0,
        { duration: reducedMotion ? 80 : 180, easing: Easing.in(Easing.cubic) },
        (done) => {
          if (done) runOnJS(setRendered)(false);
        },
      );
    }
  }, [visible, rendered, reducedMotion, progress]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const panelStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: reducedMotion ? 0 : (1 - progress.value) * 48 }],
  }));

  return (
    <Modal
      transparent
      visible={rendered}
      animationType="none"
      statusBarTranslucent
      onRequestClose={onRequestClose}
    >
      <View style={S.flex}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }, backdropStyle]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={dismissible ? onRequestClose : undefined}
            accessibilityLabel="Close dialog"
          />
        </Animated.View>
        <KeyboardAvoidingView behavior="padding" pointerEvents="box-none" style={S.flex}>
          <View
            pointerEvents="box-none"
            style={[S.flex, S.end, styles.dock, { paddingBottom: insets.bottom + spacing[4] }]}
          >
            <Animated.View
              style={[
                S.fullWidth,
                S.selfCenter,
                styles.panel,
                { backgroundColor: colors.surface, borderColor: colors.line },
                panelStyle,
              ]}
              accessibilityViewIsModal
              accessibilityRole="alert"
            >
              <View style={S.gap4}>
                <IconTile icon={icon} tone={tone} size={48} iconSize={24} />
                <View style={S.gap2}>
                  <Text variant="titleMd">{title}</Text>
                  {!!message && (
                    <Text variant="body" color="muted">
                      {message}
                    </Text>
                  )}
                </View>
              </View>
              {bodyContent}
              {children ? <View style={S.gap2}>{children}</View> : null}
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const INFO_LOOKS: Record<"email" | "check-circle" | "info", { icon: IconName; tone: Tone }> = {
  email: { icon: "mail", tone: "primary" },
  "check-circle": { icon: "circle-check", tone: "kola" },
  info: { icon: "info", tone: "primary" },
};

export const InfoModal = ({
  visible,
  onClose,
  icon = "email",
  tone,
  title,
  message,
  primaryButtonText = "OK",
  onPrimaryPress,
  showCloseButton = true,
}: {
  visible: boolean;
  onClose: () => void;
  icon?: "email" | "check-circle" | "info";
  tone?: Tone;
  title: string;
  message: string;
  primaryButtonText?: string;
  onPrimaryPress?: () => void;
  showCloseButton?: boolean;
}) => (
  <DialogShell
    visible={visible}
    onRequestClose={onClose}
    icon={INFO_LOOKS[icon].icon}
    tone={tone ?? INFO_LOOKS[icon].tone}
    title={title}
    message={message}
  >
    <Button
      title={primaryButtonText}
      onPress={() => {
        onPrimaryPress?.();
        onClose();
      }}
      fullWidth
    />
    {showCloseButton && <Button title="Cancel" onPress={onClose} variant="ghost" fullWidth />}
  </DialogShell>
);

export const ConfirmationModal = ({
  visible,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  isDestructive = false,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDestructive?: boolean;
}) => (
  <DialogShell
    visible={visible}
    onRequestClose={onCancel}
    icon={isDestructive ? "triangle-alert" : "circle-help"}
    tone={isDestructive ? "terracotta" : "primary"}
    title={title}
    message={message}
  >
    <View style={[S.row, S.gap3]}>
      <Button title={cancelText} onPress={onCancel} variant="secondary" style={S.flex} />
      <Button
        title={confirmText}
        onPress={onConfirm}
        variant={isDestructive ? "terracotta" : "primary"}
        style={S.flex}
      />
    </View>
  </DialogShell>
);

export const SuccessModal = ({
  visible,
  onClose,
  title = "Success",
  message,
  buttonText = "Done",
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  buttonText?: string;
}) => (
  <DialogShell
    visible={visible}
    onRequestClose={onClose}
    icon="circle-check"
    tone="kola"
    title={title}
    message={message}
  >
    <Button title={buttonText} onPress={onClose} fullWidth />
  </DialogShell>
);

export function PasswordModal({
  visible,
  message,
  onSubmit,
  onCancel,
}: {
  visible: boolean;
  message: string;
  onSubmit: (password: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [isChecking, setIsChecking] = useState(false);

  const reset = () => {
    setPassword("");
    setError(undefined);
  };
  const handleCancel = () => {
    reset();
    onCancel();
  };
  const handleSubmit = async () => {
    setIsChecking(true);
    setError(undefined);
    try {
      await onSubmit(password);
      reset();
    } catch (err) {
      setPassword("");
      setError(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <DialogShell
      visible={visible}
      onRequestClose={handleCancel}
      dismissible={!isChecking}
      icon="lock"
      title="Enter your password"
      message={message}
      bodyContent={
        <Input
          placeholder="Your password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          textContentType="password"
          autoComplete="current-password"
          testID="confirm-password"
          error={error}
        />
      }
    >
      <View style={[S.row, S.gap3]}>
        <Button
          title="Cancel"
          onPress={handleCancel}
          variant="secondary"
          disabled={isChecking}
          style={S.flex}
        />
        <Button
          title={isChecking ? "Checking..." : "Confirm"}
          onPress={handleSubmit}
          disabled={!password || isChecking}
          style={S.flex}
        />
      </View>
    </DialogShell>
  );
}

export function GuidelinesGate({
  visible,
  onAcknowledge,
  onViewFull,
}: {
  visible: boolean;
  onAcknowledge: () => void;
  onViewFull: () => void;
}) {
  const { colors } = useTheme();
  return (
    <DialogShell
      visible={visible}
      onRequestClose={() => {}}
      dismissible={false}
      icon="book-open"
      tone="primary"
      title="Cooperative Guidelines"
      message="Before you continue, a quick reminder of a few key rules:"
      bodyContent={
        <View style={S.gap3}>
          {GUIDELINE_HIGHLIGHTS.map((item) => (
            <View key={item.id} style={[S.row, S.gap3]}>
              <View style={[S.pill, styles.bullet, { backgroundColor: colors.ochre }]} />
              <Text variant="body" color="inkSoft" style={S.flex}>
                {item.text}
              </Text>
            </View>
          ))}
        </View>
      }
    >
      <Button title="I Acknowledge" onPress={onAcknowledge} fullWidth />
      <Button title="View Full Guidelines" onPress={onViewFull} variant="ghost" fullWidth />
    </DialogShell>
  );
}

const styles = StyleSheet.create({
  noticeBox: {
    alignItems: "flex-start",
    paddingVertical: 14,
    paddingHorizontal: spacing[4],
    borderRadius: radius.button,
  },
  noticeIcon: { marginTop: 1 },
  noticeMsg: { lineHeight: 20 },
  empty: { paddingVertical: spacing[8], paddingHorizontal: spacing[6] },
  dock: { paddingHorizontal: spacing[4] },
  panel: {
    maxWidth: 480,
    borderRadius: radius.hero,
    borderWidth: 1,
    padding: spacing[5],
    gap: spacing[5],
  },
  bullet: { width: 8, height: 8, marginTop: 7 },
});
