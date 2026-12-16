import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar, Row, Small } from "@/components/ui";
import { useSession } from "@/lib/session";
import { colors, gradients } from "@/lib/theme";

const MENU_SECTIONS: {
  title: string;
  items: { label: string; icon: keyof typeof Ionicons.glyphMap; color: string; bg: string; to: string }[];
}[] = [
  {
    title: "Main Tabs",
    items: [
      { label: "Home", icon: "home", color: colors.pinkDark, bg: colors.pinkSoft, to: "/home" },
      { label: "Posts Feed", icon: "newspaper", color: colors.purple, bg: colors.purpleSoft, to: "/posts" },
      { label: "Messages", icon: "chatbubble-ellipses", color: "#0284C7", bg: "#E0F2FE", to: "/messages" },
      { label: "SheZone Bazaar", icon: "bag-handle", color: "#D97706", bg: colors.amberSoft, to: "/bazaar" },
      { label: "SheZone Services", icon: "construct", color: "#7C3AED", bg: "#F3E8FF", to: "/services" },
      { label: "AI Studio", icon: "sparkles", color: "#4F46E5", bg: "#E0E7FF", to: "/ai" },
    ],
  },
  {
    title: "Community & Events",
    items: [
      { label: "Kitty & Events", icon: "calendar", color: colors.pinkDark, bg: colors.pinkSoft, to: "/events" },
      { label: "Weekend Plans", icon: "sunny", color: "#EA580C", bg: "#FFEDD5", to: "/events?tab=weekend" },
      { label: "Nearby Societies", icon: "business", color: colors.purple, bg: colors.purpleSoft, to: "/nearby" },
      { label: "Friends Circle", icon: "people", color: colors.pink, bg: colors.pinkSoft, to: "/friends" },
      { label: "My Activity", icon: "clipboard", color: "#D97706", bg: colors.amberSoft, to: "/activity" },
    ],
  },
  {
    title: "Help & Safety",
    items: [
      { label: "Urgent Help (SOS)", icon: "alert-circle", color: colors.red, bg: colors.redSoft, to: "/help?tab=urgent" },
      { label: "Community Help", icon: "hand-left", color: colors.green, bg: colors.greenSoft, to: "/help" },
    ],
  },
  {
    title: "Profile & Business",
    items: [
      { label: "My Profile", icon: "person", color: colors.pinkDark, bg: colors.pinkSoft, to: "/me" },
      { label: "My Posts", icon: "newspaper", color: "#EC4899", bg: "#FCE7F3", to: "/my-posts" },
      { label: "My Products", icon: "pricetag", color: "#D97706", bg: "#FEF3C7", to: "/my-products" },
      { label: "My Services", icon: "construct", color: "#7C3AED", bg: "#F3E8FF", to: "/my-services" },
      { label: "Wishlist", icon: "heart", color: "#DB2777", bg: "#FCE7F3", to: "/wishlist" },
      { label: "Shopping Cart", icon: "bag-handle", color: "#9333EA", bg: "#F3E8FF", to: "/cart" },
      { label: "Track Sample Order", icon: "cube", color: "#0284C7", bg: "#E0F2FE", to: "/order-tracking?id=ORD-1042" },
      { label: "Track Service Booking", icon: "navigate", color: "#059669", bg: "#D1FAE5", to: "/service-tracking?id=SB-2081" },
      { label: "Register as Service Provider", icon: "briefcase", color: "#7C3AED", bg: "#F3E8FF", to: "/service-register" },
      { label: "Open / Edit Bazaar Store", icon: "storefront", color: "#D97706", bg: colors.amberSoft, to: "/create-store" },
      { label: "Virtual Wallet", icon: "wallet", color: colors.green, bg: colors.greenSoft, to: "/wallet" },
      { label: "Leaderboard", icon: "trophy", color: "#D97706", bg: "#FEF3C7", to: "/leaderboard" },
      { label: "Plans & Upgrades", icon: "diamond", color: "#0284C7", bg: "#E0F2FE", to: "/plans" },
      { label: "Account & Privacy", icon: "settings", color: colors.muted, bg: "#F3EDF7", to: "/settings" },
    ],
  },
];

export function HamburgerMenuButton() {
  const { me } = useSession();
  const [open, setOpen] = useState(false);

  const go = (to: string) => {
    setOpen(false);
    router.push(to as any);
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        style={({ pressed }) => [s.menuBtn, pressed && { opacity: 0.75 }]}
        hitSlop={8}
        accessibilityLabel="Open all pages menu"
      >
        <Ionicons name="menu" size={20} color={colors.ink} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={s.backdrop}>
          <Pressable style={{ flex: 1 }} onPress={() => setOpen(false)} />
          <SafeAreaView style={s.drawer} edges={["top", "bottom"]}>
            <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.drawerTop}>
              <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                <Pressable onPress={() => go("/me")} style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
                  <Avatar name={me?.name} size={46} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.drawerName} numberOfLines={1}>
                      {me?.name ?? "SheZone Member"}
                    </Text>
                    <Text style={s.drawerSub} numberOfLines={1}>
                      {me?.community?.name ?? "Your Society"} · View Profile ›
                    </Text>
                  </View>
                </Pressable>
                <Pressable onPress={() => setOpen(false)} style={s.closeBtn} hitSlop={8}>
                  <Ionicons name="close" size={20} color="#fff" />
                </Pressable>
              </Row>
            </LinearGradient>

            <ScrollView contentContainerStyle={{ padding: 14, gap: 14, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
              {MENU_SECTIONS.map((sec) => (
                <View key={sec.title} style={{ gap: 6 }}>
                  <Small style={{ fontWeight: "800", color: colors.muted, textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5 }}>
                    {sec.title}
                  </Small>
                  <View style={s.secCard}>
                    {sec.items.map((item, idx) => (
                      <Pressable
                        key={item.label}
                        onPress={() => go(item.to)}
                        style={({ pressed }) => [
                          s.menuRow,
                          idx < sec.items.length - 1 && s.menuRowBorder,
                          pressed && { backgroundColor: "#FDF4F8" },
                        ]}
                      >
                        <View style={[s.itemIcon, { backgroundColor: item.bg }]}>
                          <Ionicons name={item.icon} size={17} color={item.color} />
                        </View>
                        <Text style={s.itemLabel}>{item.label}</Text>
                        <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                      </Pressable>
                    ))}
                  </View>
                </View>
              ))}
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  menuBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderWidth: 1,
    borderColor: "#EFE2F4",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  backdrop: { flex: 1, flexDirection: "row", backgroundColor: "rgba(30,27,38,0.45)" },
  drawer: { width: "82%", maxWidth: 330, backgroundColor: colors.bg, height: "100%", shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 18, elevation: 12 },
  drawerTop: { padding: 16, paddingBottom: 18 },
  drawerName: { color: "#fff", fontWeight: "900", fontSize: 17 },
  drawerSub: { color: "rgba(255,255,255,0.9)", fontSize: 12, marginTop: 2, fontWeight: "600" },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  secCard: { backgroundColor: "#fff", borderRadius: 16, borderWidth: 1, borderColor: colors.line, overflow: "hidden" },
  menuRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, paddingVertical: 10 },
  menuRowBorder: { borderBottomWidth: 1, borderBottomColor: "#F7EFFA" },
  itemIcon: { width: 30, height: 30, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  itemLabel: { flex: 1, fontSize: 13.5, fontWeight: "700", color: colors.ink },
});
