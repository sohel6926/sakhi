import { Ionicons } from "@expo/vector-icons";
import { Redirect, Tabs } from "expo-router";
import { useSession } from "@/lib/session";
import { colors } from "@/lib/theme";

const icon = (active: keyof typeof Ionicons.glyphMap, inactive: keyof typeof Ionicons.glyphMap) =>
  function Icon({ focused }: { focused: boolean }) {
    return <Ionicons name={focused ? active : inactive} size={22} color={focused ? colors.pink : colors.muted} />;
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
      <Tabs.Screen name="home" options={{ title: "Home", tabBarIcon: icon("home", "home-outline") }} />
      <Tabs.Screen name="events" options={{ title: "Events", tabBarIcon: icon("calendar", "calendar-outline") }} />
      <Tabs.Screen name="bazaar" options={{ title: "Bazaar", tabBarIcon: icon("bag-handle", "bag-handle-outline") }} />
      <Tabs.Screen name="help" options={{ title: "Help", tabBarIcon: icon("hand-left", "hand-left-outline") }} />
      <Tabs.Screen name="ai" options={{ title: "AI", tabBarIcon: icon("sparkles", "sparkles-outline") }} />
      <Tabs.Screen name="me" options={{ title: "Me", tabBarIcon: icon("person", "person-outline") }} />
    </Tabs>
  );
}
