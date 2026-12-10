import { useEffect, useState } from "react";
import { Tabs, useRouter } from "expo-router";
import { useIsFocused } from "expo-router/react-navigation";
import { TabBar } from "@/components/tabs/TabBar";
import { GuidelinesGate } from "@/components/modals/GuidelinesGate";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { session } from "@/lib/session";

export default function TabLayout() {
  usePushNotifications();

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

  return (
    <>
      <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
        <Tabs.Screen name="index" options={{ title: "Home" }} />
        <Tabs.Screen name="loans" options={{ title: "Loans" }} />
        <Tabs.Screen name="contributions" options={{ title: "Savings" }} />
        <Tabs.Screen name="announcements" options={{ title: "News" }} />
        <Tabs.Screen name="profile" options={{ title: "Profile" }} />
      </Tabs>

      <GuidelinesGate
        visible={needsGate && isFocused}
        onAcknowledge={() => {
          session.acknowledgeGuidelines().catch(() => {});
          setNeedsGate(false);
        }}
        onViewFull={() => router.push("/settings/guidelines")}
      />
    </>
  );
}
