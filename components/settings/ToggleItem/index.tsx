import React from "react";
import { ListRow } from "@/components/common/ListRow";
import type { IconName } from "@/components/common/Icon";
import type { Tone } from "@/components/common/IconTile";
import { Switch } from "@/components/common/Switch";

interface ToggleItemProps {
  icon: IconName;
  iconTone?: Tone;
  label: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

/** A row with a switch. Put it inside a ListCard. */
export const ToggleItem: React.FC<ToggleItemProps> = ({
  icon,
  iconTone,
  label,
  subtitle,
  value,
  onValueChange,
  disabled = false,
}) => (
  <ListRow
    icon={icon}
    iconTone={iconTone}
    title={label}
    subtitle={subtitle}
    trailing={
      <Switch value={value} onValueChange={onValueChange} label={label} disabled={disabled} />
    }
  />
);
