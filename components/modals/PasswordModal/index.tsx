import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "@/styles/theme";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { DialogShell } from "@/components/modals/DialogShell";

interface PasswordModalProps {
  visible: boolean;
  /** Why the password is needed. */
  message: string;
  /** Throw to show the error's message and let the member try again. */
  onSubmit: (password: string) => Promise<void>;
  onCancel: () => void;
}

/** Asks for the password again before something sensitive is changed. */
export const PasswordModal: React.FC<PasswordModalProps> = ({
  visible,
  message,
  onSubmit,
  onCancel,
}) => {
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
        <View style={styles.input}>
          <Input
            placeholder="Your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            textContentType="password"
            autoComplete="current-password"
            testID="confirm-password"
            error={error}
          />
        </View>
      }
    >
      <View style={styles.row}>
        <Button
          title="Cancel"
          onPress={handleCancel}
          variant="tonal"
          size="lg"
          disabled={isChecking}
          style={styles.rowButton}
        />
        <Button
          title={isChecking ? "Checking..." : "Confirm"}
          onPress={handleSubmit}
          variant="primary"
          size="lg"
          disabled={!password || isChecking}
          style={styles.rowButton}
        />
      </View>
    </DialogShell>
  );
};

const styles = StyleSheet.create({
  input: {
    marginTop: theme.spacing.lg,
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing.base,
  },
  rowButton: {
    flex: 1,
  },
});

export default PasswordModal;
