import React from "react";
import {
  KeyboardAvoidingView,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/contexts/ThemeContext";
import { spacing } from "@/constants/theme";
import { BottomBar } from "@/components/common/BottomBar";

interface ScreenProps {
  children: React.ReactNode;
  /** Stays at the top while the content scrolls. */
  header?: React.ReactNode;
  /** The main button. It stays at the bottom while the content scrolls. */
  footer?: React.ReactNode;
  /** False when the content does its own scrolling. */
  scroll?: boolean;
  /** Keeps the fields above the keyboard. */
  keyboard?: boolean;
  /** On a tab, the tab bar already sits above the phone's bottom edge. */
  tab?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  scrollRef?: React.Ref<ScrollViewInstance>;
  scrollEnabled?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}

/** The sand page that every screen sits on. */
export const Screen: React.FC<ScreenProps> = ({
  children,
  header,
  footer,
  scroll = true,
  keyboard = false,
  tab = false,
  refreshing = false,
  onRefresh,
  scrollRef,
  scrollEnabled = true,
  contentStyle,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const paddingBottom = footer || tab ? spacing[6] : insets.bottom + spacing[6];

  const body = scroll ? (
    <ScrollView
      ref={scrollRef}
      style={styles.flex}
      scrollEnabled={scrollEnabled}
      nestedScrollEnabled
      contentContainerStyle={[styles.content, { paddingBottom }, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh && (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primaryText}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surface}
          />
        )
      }
    >
      {children}
    </ScrollView>
  ) : (
    <View style={styles.flex}>{children}</View>
  );

  const content = (
    <>
      {body}
      {footer && <BottomBar>{footer}</BottomBar>}
    </>
  );

  return (
    <SafeAreaView edges={["top"]} style={[styles.flex, { backgroundColor: colors.sand }]}>
      {header}
      {keyboard ? (
        <KeyboardAvoidingView behavior="padding" style={styles.flex}>
          {content}
        </KeyboardAvoidingView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: spacing[4], gap: spacing[6] },
});
