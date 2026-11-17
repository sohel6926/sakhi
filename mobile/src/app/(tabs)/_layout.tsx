import { Redirect, Tabs } from "expo-router";
import { Text } from "react-native";
import { useSession } from "@/lib/session";
import { colors } from "@/lib/theme";

function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>;
}
const icon = (emoji: string) =>
  function Icon({ focused }: { focused: boolean }) {
    return <TabIcon emoji={emoji} focused={focused} />;
  };

export default function TabsLayout() {
  const { token, me } = useSession();
  if (!token || !me) return <Redirect href="/welcome" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.pink,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarStyle: { borderTopColor: colors.line },
      }}
    >
      <Tabs.Screen name="home" options={{ title: "Home", tabBarIcon: icon("🏠") }} />
      <Tabs.Screen name="events" options={{ title: "Events", tabBarIcon: icon("🎉") }} />
      <Tabs.Screen name="bazaar" options={{ title: "Bazaar", tabBarIcon: icon("🛍️") }} />
      <Tabs.Screen name="help" options={{ title: "Help", tabBarIcon: icon("🤲") }} />
      <Tabs.Screen name="ai" options={{ title: "AI", tabBarIcon: icon("🤖") }} />
      <Tabs.Screen name="me" options={{ title: "Me", tabBarIcon: icon("👤") }} />
    </Tabs>
  );
}
