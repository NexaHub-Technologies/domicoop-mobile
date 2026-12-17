import { useEffect, useState } from "react";
import { Tabs, useRouter } from "expo-router";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useIsFocused } from "expo-router/react-navigation";
import { TabBar } from "@/components/features/app";
import { GuidelinesGate } from "@/components/ui";
import { usePushNotifications } from "@/hooks/useAppLifecycle";
import { session } from "@/lib/session";

const renderTabBar = (props: BottomTabBarProps) => <TabBar {...props} />;
const TAB_SCREEN_OPTIONS = { headerShown: false, animation: "none" as const };

function TabGuidelinesGate() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const [needsGate, setNeedsGate] = useState<boolean>(() => {
    const peek = session.peekGuidelinesAcknowledged();
    return peek === null ? false : !peek;
  });

  useEffect(() => {
    let cancelled = false;
    session.isGuidelinesAcknowledged().then((acknowledged) => {
      if (!cancelled) setNeedsGate(!acknowledged);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!needsGate) return null;

  return (
    <GuidelinesGate
      visible={isFocused}
      onAcknowledge={() => {
        session.acknowledgeGuidelines().catch(() => {});
        setNeedsGate(false);
      }}
      onViewFull={() => router.push("/settings/guidelines")}
    />
  );
}

export default function TabLayout() {
  usePushNotifications();

  return (
    <>
      <Tabs detachInactiveScreens={false} tabBar={renderTabBar} screenOptions={TAB_SCREEN_OPTIONS}>
        <Tabs.Screen name="index" options={{ title: "Home" }} />
        <Tabs.Screen name="loans" options={{ title: "Loans" }} />
        <Tabs.Screen name="contributions" options={{ title: "Savings" }} />
        <Tabs.Screen name="announcements" options={{ title: "News" }} />
        <Tabs.Screen name="profile" options={{ title: "Profile" }} />
      </Tabs>
      <TabGuidelinesGate />
    </>
  );
}
