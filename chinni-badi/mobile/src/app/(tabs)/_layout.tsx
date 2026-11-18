import { Redirect, Tabs } from "expo-router";
import { Text } from "react-native";
import { useStore } from "@/lib/store";
import { colors } from "@/lib/theme";

const icon = (emoji: string) =>
  function Icon({ focused }: { focused: boolean }) {
    return <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>;
  };

export default function TabsLayout() {
  const { parent, children } = useStore();
  if (!parent) return <Redirect href="/welcome" />;
  if (children.length === 0) return <Redirect href="/child" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.purple,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: "700" },
        tabBarStyle: { borderTopColor: colors.line, height: 68, paddingTop: 6, paddingBottom: 8, backgroundColor: colors.white },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="home" options={{ title: "Home", tabBarIcon: icon("🏠") }} />
      <Tabs.Screen name="learn" options={{ title: "Learn", tabBarIcon: icon("🎓") }} />
      <Tabs.Screen name="rewards" options={{ title: "Rewards", tabBarIcon: icon("⭐") }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: icon("🙂") }} />
    </Tabs>
  );
}
