import React from "react";
import { Notice } from "@/components/common/Notice";

/** Shown when the screen is using the copy saved on the phone. */
export const OfflineNote: React.FC = () => (
  <Notice
    tone="warm"
    icon="cloud-off"
    message="You are offline. This is the last copy saved on your phone."
  />
);
