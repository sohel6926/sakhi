import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, Stack, usePathname, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Image, Platform, Pressable, Text, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { HamburgerMenuButton } from "@/components/AppMenu";
import { SessionProvider, useSession } from "@/lib/session";
import { colors, gradients } from "@/lib/theme";

SplashScreen.preventAutoHideAsync().catch(() => {});

const FOOTER_TABS = [
  { key: "home", title: "Home", active: "home" as const, inactive: "home-outline" as const, to: "/home" },
  { key: "posts", title: "Posts", active: "newspaper" as const, inactive: "newspaper-outline" as const, to: "/posts" },
  { key: "messages", title: "Messages", active: "chatbubble-ellipses" as const, inactive: "chatbubble-ellipses-outline" as const, to: "/messages" },
  { key: "bazaar", title: "Bazaar", active: "bag-handle" as const, inactive: "bag-handle-outline" as const, to: "/bazaar" },
  { key: "services", title: "Services", active: "construct" as const, inactive: "construct-outline" as const, to: "/services" },
  { key: "plans", title: "Plans", active: "diamond" as const, inactive: "diamond-outline" as const, to: "/plans" },
] as const;

function activeFooterKey(pathname: string): string {
  if (pathname.startsWith("/post")) return "posts";
  if (pathname.startsWith("/friends") || pathname.startsWith("/member") || pathname.startsWith("/activity") || pathname.startsWith("/message")) return "messages";
  if (pathname.startsWith("/listing") || pathname.startsWith("/new-listing") || pathname.startsWith("/create-store")) return "bazaar";
  if (pathname.startsWith("/service")) return "services";
  if (pathname.startsWith("/plan") || pathname.startsWith("/wallet")) return "plans";
  return "home";
}

function PersistentFooter() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const active = activeFooterKey(pathname);
  return (
    <View
      style={{
        position: "absolute",
        left: 12,
        right: 12,
        bottom: Math.max(10, insets.bottom),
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
      {FOOTER_TABS.map((t) => {
        const focused = active === t.key;
        return (
          <Pressable
            key={t.key}
            onPress={() => router.replace(t.to as any)}
            style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
          >
            {focused ? (
              <LinearGradient
                colors={["#FF4D88", "#D82B7D", "#8B2D9B"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  minWidth: 56,
                  height: 48,
                  paddingHorizontal: 10,
                  borderRadius: 20,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                }}
              >
                <Ionicons name={t.active} size={19} color="#fff" />
                <Text style={{ fontSize: 10, fontWeight: "800", color: "#fff" }}>{t.title}</Text>
              </LinearGradient>
            ) : (
              <View style={{ alignItems: "center", justifyContent: "center", gap: 3 }}>
                <Ionicons name={t.inactive} size={21} color="#2D2638" />
                <Text style={{ fontSize: 10.5, fontWeight: "600", color: "#2D2638" }}>{t.title}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const PRELOAD_ASSETS = [
  require("../../assets/welcome-women.jpg"),
  require("../../assets/auth-women.png"),
  require("../../assets/otp-shield.png"),
  require("../../assets/profile-clipboard.png"),
  require("../../assets/apartment-hero.png"),
  require("../../assets/society-thumb.jpg"),
  require("../../assets/verify-woman.png"),
  require("../../assets/verified-shield.png"),
  require("../../assets/verified-footer-homes.png"),
  require("../../assets/home-kettle.png"),
  require("../../assets/bazaar-cart.png"),
  require("../../assets/services-helper.png"),
  require("../../assets/provider-shop.png"),
  require("../../assets/avatar-1.jpg"),
  require("../../assets/avatar-2.jpg"),
  require("../../assets/avatar-3.jpg"),
  require("../../assets/avatar-4.jpg"),
  require("../../assets/bazaar-tiffin.jpg"),
  require("../../assets/bazaar-earrings.jpg"),
  require("../../assets/bazaar-cake.jpg"),
  require("../../assets/bazaar-pickle.jpg"),
  require("../../assets/bazaar-planter.jpg"),
  require("../../assets/bazaar-tuition.jpg"),
  require("../../assets/post-cookies.jpg"),
  require("../../assets/post-cab.jpg"),
  require("../../assets/post-gratitude.jpg"),
  require("../../assets/cat-fashion.jpg"),
  require("../../assets/cat-beauty.jpg"),
  require("../../assets/cat-tailoring.jpg"),
  require("../../assets/cat-maid.jpg"),
  require("../../assets/cat-aya.jpg"),
  require("../../assets/cat-beautician.jpg"),
  require("../../assets/cat-cook.jpg"),
  require("../../assets/cat-ironing.jpg"),
  require("../../assets/tile-events.jpg"),
  require("../../assets/tile-weekend.jpg"),
  require("../../assets/tile-urgent.jpg"),
  require("../../assets/tile-ai.jpg"),
  require("../../assets/tile-leaderboard.jpg"),
];

function Root() {
  const { ready, token, me } = useSession();
  const segments = useSegments();
  useEffect(() => {
    PRELOAD_ASSETS.forEach((asset) => {
      try {
        const src = Image.resolveAssetSource(asset);
        const uri = src?.uri ?? (typeof asset === "string" ? asset : null);
        if (!uri) return;
        if (Platform.OS === "web" && typeof window !== "undefined") {
          const img = new (window as any).Image();
          img.src = uri;
        } else {
          Image.prefetch(uri).catch(() => {});
        }
      } catch {
        // ignore
      }
    });
  }, []);
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  if (!ready) return null;

  const inTabs = segments[0] === "(tabs)";
  const inAuth = segments[0] === "(auth)";
  const showPersistentFooter = Boolean(token && me && !inTabs && !inAuth);

  return (
    <View style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.pinkDark,
          headerTitleStyle: { color: colors.ink, fontWeight: "800", fontSize: 17 },
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.bg },
          headerLeft: () => (
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: "#FFF5FA",
                borderWidth: 1,
                borderColor: "#F3E8F6",
                alignItems: "center",
                justifyContent: "center",
                marginLeft: 8,
              }}
              hitSlop={8}
              accessibilityLabel="Go back"
            >
              <Ionicons name="chevron-back" size={20} color={colors.pinkDark} />
            </Pressable>
          ),
          headerRight: () => (
            <View style={{ marginRight: 10 }}>
              <HamburgerMenuButton />
            </View>
          ),
        }}
      >
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="me" options={{ headerShown: false }} />
        <Stack.Screen name="events" options={{ headerShown: false }} />
        <Stack.Screen name="help" options={{ headerShown: false }} />
        <Stack.Screen name="leaderboard" options={{ headerShown: true, title: "SheZone of the Week" }} />
        <Stack.Screen name="new-post" options={{ presentation: "modal", headerShown: true, title: "New post" }} />
        <Stack.Screen name="new-listing" options={{ presentation: "modal", headerShown: true, title: "Sell something" }} />
        <Stack.Screen name="create-store" options={{ presentation: "modal", headerShown: true, title: "Create a Store" }} />
        <Stack.Screen name="wallet" options={{ headerShown: true, title: "Virtual Wallet" }} />
        <Stack.Screen name="new-outing" options={{ presentation: "modal", headerShown: true, title: "Plan a weekend" }} />
        <Stack.Screen name="event-detail" options={{ headerShown: true, title: "Event details" }} />
        <Stack.Screen name="outing-detail" options={{ headerShown: true, title: "Weekend plan details" }} />
        <Stack.Screen name="listing-detail" options={{ headerShown: true, title: "Product details" }} />
        <Stack.Screen name="wishlist" options={{ headerShown: true, title: "My Wishlist" }} />
        <Stack.Screen name="cart" options={{ headerShown: true, title: "Shopping Cart" }} />
        <Stack.Screen name="checkout" options={{ headerShown: true, title: "Checkout" }} />
        <Stack.Screen name="order-confirmed" options={{ headerShown: true, title: "Order Confirmed" }} />
        <Stack.Screen name="order-tracking" options={{ headerShown: true, title: "Track Order" }} />
        <Stack.Screen name="order-detail" options={{ headerShown: true, title: "Order Details" }} />
        <Stack.Screen name="service-detail" options={{ headerShown: true, title: "Service details" }} />
        <Stack.Screen name="service-book" options={{ headerShown: true, title: "Book Service" }} />
        <Stack.Screen name="service-checkout" options={{ headerShown: true, title: "Service Checkout" }} />
        <Stack.Screen name="service-confirmed" options={{ headerShown: true, title: "Booking Confirmed" }} />
        <Stack.Screen name="service-tracking" options={{ headerShown: true, title: "Track Service" }} />
        <Stack.Screen name="service-booking-detail" options={{ headerShown: true, title: "Booking Details" }} />
        <Stack.Screen name="service-register" options={{ presentation: "modal", headerShown: true, title: "Register as Service Provider" }} />
        <Stack.Screen name="post-detail" options={{ headerShown: true, title: "Post & comments" }} />
        <Stack.Screen name="friends" options={{ headerShown: true, title: "Friends Circle" }} />
        <Stack.Screen name="member-detail" options={{ headerShown: true, title: "SheZone Profile" }} />
        <Stack.Screen name="activity" options={{ headerShown: true, title: "My Activity" }} />
        <Stack.Screen name="my-posts" options={{ headerShown: true, title: "My Posts" }} />
        <Stack.Screen name="my-products" options={{ headerShown: true, title: "My Products" }} />
        <Stack.Screen name="my-services" options={{ headerShown: true, title: "My Services" }} />
        <Stack.Screen name="nearby" options={{ headerShown: true, title: "Nearby societies" }} />
        <Stack.Screen name="urgent-new" options={{ presentation: "modal", headerShown: true, title: "Ask for urgent help" }} />
        <Stack.Screen name="kitty" options={{ headerShown: true, title: "Kitty pot" }} />
        <Stack.Screen name="settings" options={{ headerShown: true, title: "Account & privacy" }} />
      </Stack>
      {showPersistentFooter ? <PersistentFooter /> : null}
    </View>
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
