import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SessionProvider, useSession } from "@/lib/session";
import { colors } from "@/lib/theme";

SplashScreen.preventAutoHideAsync().catch(() => {});

function Root() {
  const { ready } = useSession();
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  if (!ready) return null;
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.pink,
        headerTitleStyle: { color: colors.ink, fontWeight: "700" },
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="plans" options={{ presentation: "modal" }} />
      <Stack.Screen name="leaderboard" options={{ headerShown: true, title: "Sakhi of the Week" }} />
      <Stack.Screen name="new-post" options={{ presentation: "modal", headerShown: true, title: "New post" }} />
      <Stack.Screen name="new-listing" options={{ presentation: "modal", headerShown: true, title: "Sell something" }} />
      <Stack.Screen name="create-store" options={{ presentation: "modal", headerShown: true, title: "Create a Store" }} />
      <Stack.Screen name="wallet" options={{ headerShown: true, title: "Virtual Wallet" }} />
      <Stack.Screen name="new-outing" options={{ presentation: "modal", headerShown: true, title: "Plan a weekend" }} />
      <Stack.Screen name="event-detail" options={{ headerShown: true, title: "Event details" }} />
      <Stack.Screen name="outing-detail" options={{ headerShown: true, title: "Weekend plan details" }} />
      <Stack.Screen name="listing-detail" options={{ headerShown: true, title: "Store details" }} />
      <Stack.Screen name="service-detail" options={{ headerShown: true, title: "Service details" }} />
      <Stack.Screen name="post-detail" options={{ headerShown: true, title: "Post & comments" }} />
      <Stack.Screen name="friends" options={{ headerShown: true, title: "Friends Circle" }} />
      <Stack.Screen name="member-detail" options={{ headerShown: true, title: "Sakhi Profile" }} />
      <Stack.Screen name="activity" options={{ headerShown: true, title: "My Activity" }} />
      <Stack.Screen name="nearby" options={{ headerShown: true, title: "Nearby societies" }} />
      <Stack.Screen name="urgent-new" options={{ presentation: "modal", headerShown: true, title: "Ask for urgent help" }} />
      <Stack.Screen name="kitty" options={{ headerShown: true, title: "Kitty pot" }} />
      <Stack.Screen name="settings" options={{ headerShown: true, title: "Account & privacy" }} />
    </Stack>
  );
}

export default function Layout() {
  return (
    <SafeAreaProvider>
      <SessionProvider>
        <StatusBar style="dark" />
        <Root />
      </SessionProvider>
    </SafeAreaProvider>
  );
}
