import { Stack } from "expo-router";
import { StackLayout, WithPaystack } from "@/components/ui";

export default function AuthLayout() {
  return (
    <WithPaystack>
      <StackLayout>
        <Stack.Screen name="splash" options={{ gestureEnabled: false }} />
      </StackLayout>
    </WithPaystack>
  );
}
