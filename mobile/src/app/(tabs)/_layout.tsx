import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect, Tabs } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSession } from "@/lib/session";
import { colors } from "@/lib/theme";

const VISIBLE_TABS: Record<
  string,
  { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap; label: string; dot?: boolean }
> = {
  home: { active: "home", inactive: "home-outline", label: "Home" },
  posts: { active: "newspaper", inactive: "newspaper-outline", label: "Posts" },
  messages: { active: "chatbubble-ellipses", inactive: "chatbubble-ellipses-outline", label: "Messages", dot: true },
  bazaar: { active: "bag-handle", inactive: "bag-handle-outline", label: "Bazaar" },
  services: { active: "construct", inactive: "construct-outline", label: "Services" },
  plans: { active: "diamond", inactive: "diamond-outline", label: "Plans" },
};

function FloatingDockTabBar({
  state,
  navigateToTab,
}: {
  state: { index: number; routes: { key: string; name: string }[] };
  navigateToTab: (routeKey: string) => void;
}) {
  return (
    <View
      style={{
        position: "absolute",
        left: 10,
        right: 10,
        bottom: 12,
        height: 66,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 28,
        borderWidth: 1,
        borderColor: "#F3E8F6",
        paddingHorizontal: 6,
        shadowColor: "#7B3FA0",
        shadowOpacity: 0.14,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 6 },
        elevation: 10,
      }}
    >
      {state.routes.map((route, index) => {
        const meta = VISIBLE_TABS[route.name];
        if (!meta) return null;
        const focused = state.index === index;

        const onPress = () => {
          if (!focused) navigateToTab(route.key);
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            style={{ flex: 1, height: "100%", alignItems: "center", justifyContent: "center" }}
          >
            {focused ? (
              <LinearGradient
                colors={["#FF4D88", "#D82B7D", "#8B2D9B"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  minWidth: 52,
                  height: 48,
                  paddingHorizontal: 7,
                  borderRadius: 20,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  shadowColor: colors.pink,
                  shadowOpacity: 0.25,
                  shadowRadius: 8,
                  shadowOffset: { width: 0, height: 3 },
                  elevation: 4,
                }}
              >
                <Ionicons name={meta.active} size={18} color="#fff" />
                <Text style={{ fontSize: 9.5, fontWeight: "800", color: "#fff", lineHeight: 11 }} numberOfLines={1}>
                  {meta.label}
                </Text>
              </LinearGradient>
            ) : (
              <View style={{ alignItems: "center", justifyContent: "center", gap: 3 }}>
                <View style={{ position: "relative" }}>
                  <Ionicons name={meta.inactive} size={20} color="#2D2638" />
                  {meta.dot ? (
                    <View
                      style={{
                        position: "absolute",
                        top: -1,
                        right: -3,
                        width: 7,
                        height: 7,
                        borderRadius: 4,
                        backgroundColor: colors.pink,
                        borderWidth: 1,
                        borderColor: "#fff",
                      }}
                    />
                  ) : null}
                </View>
                <Text style={{ fontSize: 9.5, fontWeight: "600", color: "#2D2638", lineHeight: 12 }} numberOfLines={1}>
                  {meta.label}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  const { token, me } = useSession();
  if (!token || !me) return <Redirect href="/welcome" />;
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <FloatingDockTabBar {...props} />}>
      <Tabs.Screen name="home" options={{ title: "Home" }} />
      <Tabs.Screen name="posts" options={{ title: "Posts" }} />
      <Tabs.Screen name="messages" options={{ title: "Messages" }} />
      <Tabs.Screen name="bazaar" options={{ title: "Bazaar" }} />
      <Tabs.Screen name="services" options={{ title: "Services" }} />
      <Tabs.Screen name="plans" options={{ title: "Plans" }} />
      <Tabs.Screen name="ai" options={{ href: null }} />
      <Tabs.Screen name="events" options={{ href: null }} />
      <Tabs.Screen name="help" options={{ href: null }} />
    </Tabs>
  );
}
