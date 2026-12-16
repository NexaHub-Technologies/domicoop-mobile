import React, { useState } from "react";
import { Alert, View } from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { sharedStyles as S } from "@/constants/theme";
import {
  Button,
  Card,
  FormFields,
  FormScreen,
  Notice,
  Text,
  type FieldSpec,
} from "@/components/ui";
import { auth } from "@/lib/api/auth.api";
import { members } from "@/lib/api/members.api";
import { ApiError } from "@/lib/http";
import { formatDate } from "@/lib/utils/format";

const CLOSURE_QUERY_KEY = ["closure-status"] as const;

const STATUS_LABEL: Record<string, string> = {
  pending: "Awaiting review",
  cancelled: "Request cancelled",
  rejected: "Request declined",
  closed: "Account closed",
};

type ClosureForm = { password: string; reason: string };

const CLOSURE_FIELDS: FieldSpec<ClosureForm>[] = [
  {
    key: "password",
    kind: "currentPassword",
    label: "Current password",
    placeholder: "Enter your password",
  },
  {
    key: "reason",
    kind: "multiline",
    label: "Reason (optional)",
    placeholder: "Share why you are leaving",
  },
];

export default function AccountClosureScreen() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<ClosureForm>({ password: "", reason: "" });
  const [cancelling, setCancelling] = useState(false);

  const {
    data,
    isPending: loading,
    refetch,
  } = useQuery({ queryKey: CLOSURE_QUERY_KEY, queryFn: members.getClosureStatus });

  const submit = async () => {
    if (!form.password) {
      Alert.alert("Password required", "Enter your password to confirm this request.");
      return;
    }
    try {
      const token = await auth.confirmPassword(form.password);
      const updated = await members.requestClosure(token, form.reason);
      queryClient.setQueryData(CLOSURE_QUERY_KEY, updated);
      setForm({ password: "", reason: "" });
      Alert.alert(
        "Request sent",
        "Your account remains active while an administrator reviews your request.",
      );
    } catch (error) {
      const message =
        error instanceof ApiError && error.status === 403
          ? "We could not confirm your password. Check it and try again."
          : error instanceof Error
            ? error.message
            : "Could not send your request.";
      Alert.alert("Request not sent", message);
    }
  };

  const cancel = () =>
    Alert.alert("Cancel request?", "Your account will remain active.", [
      { text: "Keep request", style: "cancel" },
      {
        text: "Cancel request",
        style: "destructive",
        onPress: async () => {
          setCancelling(true);
          try {
            await members.cancelClosure();
            await refetch();
          } catch (error) {
            Alert.alert("Could not cancel", error instanceof Error ? error.message : "Try again.");
          } finally {
            setCancelling(false);
          }
        },
      },
    ]);

  const request = data?.request;
  const pending = request?.status === "pending";
  const showForm = !loading && !pending && request?.status !== "closed";

  return (
    <FormScreen
      title="Account closure"
      contentStyle={S.gap4}
      submitTitle={showForm ? "Submit closure request" : undefined}
      onSubmit={submit}
    >
      <Notice
        tone="warm"
        title="Your account stays active"
        message="Submitting a request does not close your account. An administrator will review it and close it after outstanding balances and obligations are settled."
      />
      {loading && <Text color="muted">Loading your request…</Text>}
      {request && (
        <Card style={S.gap3}>
          <Text variant="titleMd">{STATUS_LABEL[request.status] ?? request.status}</Text>
          <Text color="muted">Requested {formatDate(request.requested_at)}</Text>
          {!!request.admin_note && <Text>{request.admin_note}</Text>}
          {pending && !!data?.blockers.length && (
            <>
              <Text variant="label" weight="semibold">
                Items to settle before closure
              </Text>
              {data.blockers.map((blocker) => (
                <Text key={blocker.code} color="muted">
                  • {blocker.message}
                </Text>
              ))}
            </>
          )}
          {pending && (
            <Button
              title="Cancel request"
              variant="secondary"
              onPress={cancel}
              loading={cancelling}
            />
          )}
        </Card>
      )}
      {showForm && (
        <View style={S.gap3}>
          <Text variant="titleMd">Request account closure</Text>
          <Text color="muted">
            Confirm your password to submit. You may continue using the app while the request is
            pending.
          </Text>
          <FormFields
            specs={CLOSURE_FIELDS}
            values={form}
            onChange={(key, value) => setForm((prev) => ({ ...prev, [key]: value }))}
          />
        </View>
      )}
    </FormScreen>
  );
}
