import React from "react";
import { StyleSheet, View } from "react-native";
import { Button } from "@/components/common/Button";
import { Text } from "@/components/common/Text";
import { DialogShell } from "@/components/modals/DialogShell";
import { useTheme } from "@/contexts/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { GUIDELINE_HIGHLIGHTS } from "@/constants/guidelines";

interface GuidelinesGateProps {
  visible: boolean;
  onAcknowledge: () => void;
  onViewFull: () => void;
}

/**
 * Condensed, every-login reminder of the cooperative guidelines. Unlike the
 * full onboarding screen, this is a single-tap acknowledgment — a few key
 * highlights plus a link to the full list — shown on every fresh
 * authentication. Deliberately not dismissible: this is a compliance gate,
 * not a casual dialog, so the backdrop and the Android back button are both
 * inert while it's up.
 */
export const GuidelinesGate: React.FC<GuidelinesGateProps> = ({
  visible,
  onAcknowledge,
  onViewFull,
}) => {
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
        <View style={styles.list}>
          {GUIDELINE_HIGHLIGHTS.map((item) => (
            <View key={item.id} style={styles.row}>
              <View style={[styles.bullet, { backgroundColor: colors.ochre }]} />
              <Text variant="body" color="inkSoft" style={styles.rowText}>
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
};

const styles = StyleSheet.create({
  list: { gap: spacing[3] },
  row: { flexDirection: "row", gap: spacing[3] },
  bullet: { width: 8, height: 8, marginTop: 7, borderRadius: radius.pill },
  rowText: { flex: 1 },
});
