import React from "react";
import { Stack } from "expo-router";
import { PaystackProvider } from "react-native-paystack-webview";
import { useTheme } from "@/contexts/ThemeContext";

const PAYSTACK_PUBLIC_KEY = (process.env.EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY as string) || "";

export function StackLayout({ children }: { children?: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        gestureEnabled: true,
        gestureDirection: "horizontal",
        contentStyle: { backgroundColor: colors.sand },
      }}
    >
      {children}
    </Stack>
  );
}

export function WithPaystack({ children }: { children: React.ReactNode }) {
  return (
    <PaystackProvider
      publicKey={PAYSTACK_PUBLIC_KEY}
      currency="NGN"
      defaultChannels={["card", "bank", "ussd", "qr"]}
    >
      {children}
    </PaystackProvider>
  );
}
