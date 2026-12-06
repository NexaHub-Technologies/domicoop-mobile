import React from "react";
import { Button } from "@/components/common/Button";
import type { IconName } from "@/components/common/Icon";
import type { Tone } from "@/components/common/IconTile";
import { DialogShell } from "@/components/modals/DialogShell";

interface InfoModalProps {
  visible: boolean;
  onClose: () => void;
  icon?: "email" | "check-circle" | "info";
  /** Overrides the icon's own tone. */
  tone?: Tone;
  title: string;
  message: string;
  primaryButtonText?: string;
  onPrimaryPress?: () => void;
  showCloseButton?: boolean;
}

const LOOKS: Record<NonNullable<InfoModalProps["icon"]>, { icon: IconName; tone: Tone }> = {
  email: { icon: "mail", tone: "primary" },
  "check-circle": { icon: "circle-check", tone: "kola" },
  info: { icon: "info", tone: "primary" },
};

export const InfoModal: React.FC<InfoModalProps> = ({
  visible,
  onClose,
  icon = "email",
  tone,
  title,
  message,
  primaryButtonText = "OK",
  onPrimaryPress,
  showCloseButton = true,
}) => {
  const handlePrimaryPress = () => {
    if (onPrimaryPress) {
      onPrimaryPress();
    }
    onClose();
  };

  return (
    <DialogShell
      visible={visible}
      onRequestClose={onClose}
      icon={LOOKS[icon].icon}
      tone={tone ?? LOOKS[icon].tone}
      title={title}
      message={message}
    >
      <Button title={primaryButtonText} onPress={handlePrimaryPress} fullWidth />
      {showCloseButton && (
        <Button title="Cancel" onPress={onClose} variant="ghost" fullWidth />
      )}
    </DialogShell>
  );
};

export default InfoModal;
