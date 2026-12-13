import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect, Tabs } from "expo-router";
import { Text, View } from "react-native";
import { useSession } from "@/lib/session";
import { colors, gradients } from "@/lib/theme";

const tabIcon = (
  active: keyof typeof Ionicons.glyphMap,
  inactive: keyof typeof Ionicons.glyphMap,
  label: string
) =>
  function TabBadge({ focused }: { focused: boolean }) {
    if (focused) {
      return (
        <View style={{ alignItems: "center", justifyContent: "center" }}>
          <LinearGradient
            colors={gradients.brand}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 5,
              borderRadius: 16,
              alignItems: "center",
              justifyContent: "center",
              shadowColor: colors.pink,
              shadowOpacity: 0.25,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 2 },
            }}
          >
            <Ionicons name={active} size={19} color="#fff" />
          </LinearGradient>
          <Text style={{ fontSize: 10.5, fontWeight: "800", color: colors.pinkDark, marginTop: 2 }}>{label}</Text>
        </View>
      );
    }
    return (
      <View style={{ alignItems: "center", justifyContent: "center" }}>
        <Ionicons name={inactive} size={21} color={colors.muted} />
        <Text style={{ fontSize: 10.5, fontWeight: "600", color: colors.muted, marginTop: 3 }}>{label}</Text>
      </View>
    );
  };

export default function TabsLayout() {
  const { token, me } = useSession();
  if (!token || !me) return <Redirect href="/welcome" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          height: 68,
          paddingTop: 6,
          paddingBottom: 8,
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderTopColor: "#F2E7F5",
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          shadowColor: "#7B3FA0",
          shadowOpacity: 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -4 },
          elevation: 8,
        },
      }}
    >
      <Tabs.Screen name="home" options={{ title: "Home", tabBarIcon: tabIcon("home", "home-outline", "Home") }} />
      <Tabs.Screen name="events" options={{ title: "Events", tabBarIcon: tabIcon("calendar", "calendar-outline", "Events") }} />
      <Tabs.Screen name="bazaar" options={{ title: "Bazaar", tabBarIcon: tabIcon("bag-handle", "bag-handle-outline", "Bazaar") }} />
      <Tabs.Screen name="help" options={{ title: "Help", tabBarIcon: tabIcon("hand-left", "hand-left-outline", "Help") }} />
      <Tabs.Screen name="ai" options={{ title: "AI", tabBarIcon: tabIcon("sparkles", "sparkles-outline", "AI") }} />
      <Tabs.Screen name="me" options={{ title: "Me", tabBarIcon: tabIcon("person", "person-outline", "Me") }} />
    </Tabs>
  );
}
