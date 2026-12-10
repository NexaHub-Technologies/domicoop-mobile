import { Stack } from "expo-router";
import { StackLayout, WithPaystack } from "@/components/common/StackLayout";

export default function AuthLayout() {
  return (
    <WithPaystack>
      <StackLayout>
        <Stack.Screen name="splash" options={{ gestureEnabled: false }} />
      </StackLayout>
    </WithPaystack>
  );
}
