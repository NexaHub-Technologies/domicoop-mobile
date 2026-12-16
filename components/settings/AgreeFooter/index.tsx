import React from "react";
import { Button } from "@/components/common/Button";
import { CheckRow } from "@/components/common/CheckRow";

interface AgreeFooterProps {
  label: string;
  agreed: boolean;
  onChange: (agreed: boolean) => void;
  onContinue: () => void;
}

/** A tick box and a Continue button that waits for it. */
export const AgreeFooter: React.FC<AgreeFooterProps> = ({
  label,
  agreed,
  onChange,
  onContinue,
}) => (
  <>
    <CheckRow label={label} checked={agreed} onChange={onChange} />
    <Button title="Continue" onPress={onContinue} disabled={!agreed} fullWidth />
  </>
);
