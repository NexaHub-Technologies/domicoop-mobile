import React from "react";
import { StyleSheet, View } from "react-native";
import { spacing } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { DialogShell } from "@/components/modals/DialogShell";

interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDestructive?: boolean;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  visible,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  isDestructive = false,
}) => (
  <DialogShell
    visible={visible}
    onRequestClose={onCancel}
    icon={isDestructive ? "triangle-alert" : "circle-help"}
    tone={isDestructive ? "terracotta" : "primary"}
    title={title}
    message={message}
  >
    <View style={styles.row}>
      <Button title={cancelText} onPress={onCancel} variant="secondary" style={styles.button} />
      <Button
        title={confirmText}
        onPress={onConfirm}
        variant={isDestructive ? "terracotta" : "primary"}
        style={styles.button}
      />
    </View>
  </DialogShell>
);

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing[3] },
  button: { flex: 1 },
});
