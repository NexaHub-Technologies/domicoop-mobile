import React from "react";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";

interface LoadErrorProps {
  message: string;
  onRetry?: () => void;
}

/** Shown in place of content that could not be loaded. */
export const LoadError: React.FC<LoadErrorProps> = ({ message, onRetry }) => (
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
