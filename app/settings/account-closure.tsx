import React, { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { spacing } from "@/constants/theme";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { Input } from "@/components/common/Input";
import { Notice } from "@/components/common/Notice";
import { Screen } from "@/components/common/Screen";
import { Text } from "@/components/common/Text";
import { TopBar } from "@/components/common/TopBar";
import { auth } from "@/lib/api/auth.api";
import { members } from "@/lib/api/members.api";
import { ApiError } from "@/lib/http";
import { formatDate } from "@/lib/utils/format";

const CLOSURE_QUERY_KEY = ["closure-status"] as const;

const statusLabel: Record<string, string> = {
  pending: "Awaiting review",
  cancelled: "Request cancelled",
  rejected: "Request declined",
  closed: "Account closed",
};

export default function AccountClosureScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [password, setPassword] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const {
    data,
    isPending: loading,
    refetch,
  } = useQuery({
    queryKey: CLOSURE_QUERY_KEY,
    queryFn: members.getClosureStatus,
  });

  const submit = async () => {
    if (!password) {
      Alert.alert("Password required", "Enter your password to confirm this request.");
      return;
    }
    setBusy(true);
    try {
      const token = await auth.confirmPassword(password);
      const updated = await members.requestClosure(token, reason);
      queryClient.setQueryData(CLOSURE_QUERY_KEY, updated);
      setPassword("");
      setReason("");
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
    } finally {
      setBusy(false);
    }
  };

  const cancel = () =>
    Alert.alert("Cancel request?", "Your account will remain active.", [
      { text: "Keep request", style: "cancel" },
      {
        text: "Cancel request",
        style: "destructive",
        onPress: async () => {
          setBusy(true);
          try {
            await members.cancelClosure();
            await refetch();
          } catch (error) {
            Alert.alert("Could not cancel", error instanceof Error ? error.message : "Try again.");
          } finally {
            setBusy(false);
          }
        },
      },
    ]);

  const request = data?.request;
  const pending = request?.status === "pending";
  const closed = request?.status === "closed";

  return (
    <Screen
      keyboard
      header={<TopBar title="Account closure" onBack={() => router.back()} />}
      contentStyle={styles.content}
    >
      <Notice
        tone="warm"
        title="Your account stays active"
        message="Submitting a request does not close your account. An administrator will review it and close it after outstanding balances and obligations are settled."
      />
      {loading ? <Text color="muted">Loading your request…</Text> : null}
      {request ? (
        <Card style={styles.card}>
          <Text variant="titleMd">{statusLabel[request.status] ?? request.status}</Text>
          <Text color="muted">Requested {formatDate(request.requested_at)}</Text>
          {request.admin_note ? <Text>{request.admin_note}</Text> : null}
          {pending && data?.blockers.length ? (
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
          ) : null}
          {pending ? (
            <Button title="Cancel request" variant="secondary" onPress={cancel} loading={busy} />
          ) : null}
        </Card>
      ) : null}
      {!loading && !pending && !closed ? (
        <View style={styles.form}>
          <Text variant="titleMd">Request account closure</Text>
          <Text color="muted">
            Confirm your password to submit. You may continue using the app while the request is
            pending.
          </Text>
          <Input
            label="Current password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
          />
          <Input
            label="Reason (optional)"
            placeholder="Share why you are leaving"
            value={reason}
            onChangeText={setReason}
            multiline
          />
          <Button title="Submit closure request" onPress={submit} loading={busy} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing[4] },
  card: { gap: spacing[3] },
  form: { gap: spacing[3] },
});
