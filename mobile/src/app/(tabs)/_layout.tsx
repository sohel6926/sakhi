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
        <LinearGradient
          colors={["#FF4D88", "#D82B7D", "#8B2D9B"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            minWidth: 58,
            height: 50,
            paddingHorizontal: 10,
            borderRadius: 20,
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            shadowColor: colors.pink,
            shadowOpacity: 0.28,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 3 },
            elevation: 4,
          }}
        >
          <Ionicons name={active} size={20} color="#fff" />
          <Text style={{ fontSize: 10, fontWeight: "800", color: "#fff" }} numberOfLines={1}>
            {label}
          </Text>
        </LinearGradient>
      );
    }
    return (
      <View style={{ alignItems: "center", justifyContent: "center", gap: 3 }}>
        <Ionicons name={inactive} size={21} color="#2D2638" />
        <Text style={{ fontSize: 10.5, fontWeight: "600", color: "#2D2638" }} numberOfLines={1}>
          {label}
        </Text>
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
          position: "absolute",
          left: 12,
          right: 12,
          bottom: 12,
          height: 68,
          paddingHorizontal: 6,
          paddingTop: 4,
          paddingBottom: 4,
          backgroundColor: "#FFFFFF",
          borderTopWidth: 0,
          borderRadius: 28,
          borderWidth: 1,
          borderColor: "#F3E8F6",
          shadowColor: "#7B3FA0",
          shadowOpacity: 0.14,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: 10,
        },
        tabBarItemStyle: {
          height: 60,
          justifyContent: "center",
          alignItems: "center",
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
