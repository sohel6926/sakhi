import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HamburgerMenuButton } from "@/components/AppMenu";
import { WavyTopBackdrop } from "@/components/AuthHeader";
import { BazaarCategoryIcon } from "@/components/CategoryIcons";
import { Avatar, Badge, Empty, Loading, Row, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, formatTower, gradients, rupees } from "@/lib/theme";
import type { Listing } from "@/lib/types";
import { useApi } from "@/lib/useApi";

const BAZAAR_PHOTOS = {
  tiffin: require("../../../assets/bazaar-tiffin.jpg"),
  earrings: require("../../../assets/bazaar-earrings.jpg"),
  cake: require("../../../assets/bazaar-cake.jpg"),
  pickle: require("../../../assets/bazaar-pickle.jpg"),
  planter: require("../../../assets/bazaar-planter.jpg"),
  tuition: require("../../../assets/bazaar-tuition.jpg"),
};

function photoForListing(l: Listing) {
  const t = `${l.title} ${l.category}`.toLowerCase();
  if (t.includes("cake") || t.includes("bakery") || t.includes("cookie")) return BAZAAR_PHOTOS.cake;
  if (t.includes("pickle") || t.includes("avakaya") || t.includes("jar")) return BAZAAR_PHOTOS.pickle;
  if (t.includes("kundan") || t.includes("earring") || t.includes("jewel") || l.category === "FASHION") return BAZAAR_PHOTOS.earrings;
  if (t.includes("tuition") || t.includes("maths") || l.category === "TUITION") return BAZAAR_PHOTOS.tuition;
  if (t.includes("terracotta") || t.includes("planter") || l.category === "HANDMADE") return BAZAAR_PHOTOS.planter;
  return BAZAAR_PHOTOS.tiffin;
}

const CATS = [
  { key: "", label: "All", icon: "grid" as const, color: colors.ink, bg: "#F3EDF7" },
  { key: "FOOD", label: "Food", icon: "fast-food" as const, color: "#D97706", bg: "#FEF3C7" },
  { key: "FASHION", label: "Fashion", icon: "shirt" as const, color: "#0284C7", bg: "#E0F2FE" },
  { key: "BEAUTY", label: "Beauty", icon: "color-palette" as const, color: "#E11D48", bg: "#FFE4E6" },
  { key: "TUITION", label: "Tuition", icon: "book" as const, color: "#7C3AED", bg: "#F3E8FF" },
  { key: "HANDMADE", label: "Crafts", icon: "gift" as const, color: "#DB2777", bg: "#FCE7F3" },
  { key: "TAILORING", label: "Tailoring", icon: "cut" as const, color: "#059669", bg: "#D1FAE5" },
] as const;

export default function Bazaar() {
  const { me } = useSession();
  const [scope, setScope] = useState<"SOCIETY" | "NEARBY" | "CITY">("NEARBY");
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const path = `/listings?${new URLSearchParams({ scope, ...(cat ? { category: cat } : {}), ...(q ? { q } : {}) }).toString()}`;
  const { data, loading, reload } = useApi<Listing[]>(path);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <WavyTopBackdrop height={150} />

      {/* Fixed Top Bar */}
      <Row style={{ justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 }}>
        <Row gap={10}>
          <Pressable onPress={() => router.push("/me")} hitSlop={8}>
            <Avatar name={me?.name} size={40} />
          </Pressable>
          <Text style={s.pageTitle}>SheZone Bazaar 🛍️</Text>
        </Row>
        <Row gap={8}>
          <Pressable onPress={() => router.push("/wishlist")} hitSlop={8}>
            <Ionicons name="heart-outline" size={21} color={colors.ink} />
          </Pressable>
          <Pressable onPress={() => router.push("/cart")} hitSlop={8}>
            <Ionicons name="bag-handle-outline" size={21} color={colors.ink} />
          </Pressable>
          <HamburgerMenuButton />
        </Row>
      </Row>

      {/* Sticky Search Bar */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <View style={s.searchBox}>
          <Ionicons name="search" size={18} color="#7A7486" />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search for tiffin, tailoring, tuition, jewellery..."
            placeholderTextColor="#9A93A5"
            returnKeyType="search"
            style={s.searchInput}
          />
          {q ? (
            <Pressable onPress={() => setQ("")}>
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : (
            <Ionicons name="options-outline" size={18} color={colors.pink} />
          )}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 14, paddingBottom: 105 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading && !!data} onRefresh={reload} tintColor={colors.pink} />}
      >

        {/* 3 Scope Pills */}
        <Row gap={8}>
          {[
            { key: "SOCIETY" as const, icon: "home" as const, label: "My Society" },
            { key: "NEARBY" as const, icon: "location" as const, label: "Nearby · 5 km" },
            { key: "CITY" as const, icon: "business" as const, label: "City" },
          ].map((item) => {
            const active = scope === item.key;
            return (
              <Pressable key={item.key} onPress={() => setScope(item.key)} style={{ flex: 1 }}>
                {active ? (
                  <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.scopeActive}>
                    <Ionicons name={item.icon} size={14} color="#fff" />
                    <Text style={s.scopeActiveText} numberOfLines={1}>
                      {item.label}
                    </Text>
                  </LinearGradient>
                ) : (
                  <View style={s.scopeIdle}>
                    <Ionicons name={item.icon} size={14} color={colors.pink} />
                    <Text style={s.scopeIdleText} numberOfLines={1}>
                      {item.label}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </Row>

        {/* Shop by Categories */}
        <Row style={{ justifyContent: "space-between" }}>
          <Row gap={6}>
            <Ionicons name="apps" size={17} color={colors.pink} />
            <Text style={s.secHeading}>Shop by Categories</Text>
          </Row>
          <Pressable onPress={() => setCat("")}>
            <Text style={{ color: colors.pinkDark, fontWeight: "700", fontSize: 12.5 }}>See All ›</Text>
          </Pressable>
        </Row>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 2 }}>
          {CATS.map((c) => {
            const active = cat === c.key;
            return (
              <Pressable key={c.key} onPress={() => setCat(c.key)} style={{ alignItems: "center", gap: 5, width: 68 }}>
                <View style={[s.catIconBox, { backgroundColor: c.bg }, active && s.catIconActive]}>
                  <BazaarCategoryIcon category={c.key} size={68} />
                </View>
                <Text style={[s.catLabel, active && { color: colors.pinkDark, fontWeight: "800" }]} numberOfLines={1}>
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Hero Seller Banner with Shopping Cart Art */}
        <LinearGradient colors={["#DF2972", "#9B25A2"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.heroCard}>
          <View style={{ flex: 1, gap: 6, paddingRight: 88 }}>
            <Text style={{ color: "#fff", fontWeight: "900", fontSize: 16.5, lineHeight: 21 }}>
              🏠 Businesses run by women in your society
            </Text>
            <Text style={{ color: "rgba(255,255,255,0.92)", fontSize: 12.5, lineHeight: 17 }}>
              Zero commission for the first 6 months. Payments straight to your UPI.
            </Text>
            <Row gap={8} style={{ marginTop: 4, flexWrap: "wrap" }}>
              <Pressable onPress={() => router.push("/new-listing")} style={s.whiteCta}>
                <Text style={{ color: colors.pinkDark, fontWeight: "800", fontSize: 12 }}>Open my shop in 5 min</Text>
              </Pressable>
              <Pressable onPress={() => router.push("/plans")} style={s.outlineCta}>
                <Text style={{ color: "#fff", fontWeight: "700", fontSize: 12 }}>My plan</Text>
              </Pressable>
            </Row>
          </View>
          <Image source={require("../../../assets/bazaar-cart.png")} style={s.cartImg} resizeMode="contain" />
        </LinearGradient>

        {/* Trending Section */}
        <Row style={{ justifyContent: "space-between", marginTop: 2 }}>
          <Text style={s.secHeading}>
            {scope === "SOCIETY" ? "🔥 Trending near you" : scope === "NEARBY" ? "🔥 Trending within 5 km" : "🔥 Trending in your city"}
          </Text>
          <Pressable onPress={reload}>
            <Text style={{ color: colors.pinkDark, fontWeight: "700", fontSize: 12.5 }}>Refresh ›</Text>
          </Pressable>
        </Row>

        {loading && !data ? <Loading /> : null}
        {data && data.length === 0 ? <Empty emoji="🧺" text="Nothing here yet. Be the first to sell in this category!" /> : null}

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {data?.map((l) => (
            <Pressable
              key={l.id}
              onPress={() => router.push({ pathname: "/listing-detail", params: { id: l.id } })}
              style={s.productCard}
            >
              <View style={s.productThumb}>
                {l.photos?.[0]?.imageUri ? (
                  <Image source={{ uri: l.photos[0].imageUri }} style={s.productImg} resizeMode="cover" />
                ) : (
                  <Image source={photoForListing(l)} style={s.productImg} resizeMode="cover" />
                )}
              </View>

              <View style={s.productBody}>
                {l.boosted ? <Badge label="📢 Promoted" tone="amber" /> : l.seller.pro ? <Badge label="💎 Pro" tone="purple" /> : null}

                <Text style={s.productTitle} numberOfLines={2}>
                  {l.title}
                </Text>

                <Small numberOfLines={1}>
                  {l.seller.name} · {l.distanceKm ? l.societyName ?? l.seller.tower : formatTower(l.seller.tower)}
                </Small>

                <Small style={{ color: l.distanceKm ? colors.purple : colors.green, fontWeight: "700" }}>
                  {l.distanceKm ? `📍 ${l.distanceKm.toFixed(1)} km · Pickup` : "🏠 In gate · Delivery"}
                </Small>

                <Row style={{ justifyContent: "space-between", alignItems: "center", marginTop: 2 }}>
                  <View>
                    <Text style={{ color: colors.pinkDark, fontWeight: "900", fontSize: 15 }}>
                      {rupees(l.price)}
                      <Text style={{ color: colors.muted, fontWeight: "500", fontSize: 11 }}>{l.unit ?? ""}</Text>
                    </Text>
                    <Small>⭐ {l.rating.toFixed(1)}</Small>
                  </View>

                  <Pressable
                    onPress={async (e) => {
                      e.stopPropagation?.();
                      await api("/cart/add", {
                        method: "POST",
                        body: { listingId: l.id, title: l.title, price: l.price, unit: l.unit, qty: 1 },
                      }).catch(() => {});
                      router.push("/cart");
                    }}
                    hitSlop={6}
                  >
                    <LinearGradient colors={gradients.brand} style={s.cartCircleBtn}>
                      <Ionicons name="cart-outline" size={16} color="#fff" />
                    </LinearGradient>
                  </Pressable>
                </Row>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Floating + Sell Button (matching Posts page floating Post button) */}
      <Pressable onPress={() => router.push("/new-listing")} style={s.fabWrap}>
        <LinearGradient colors={["#F43F85", "#9B2D9B"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.fab}>
          <Ionicons name="add" size={18} color="#fff" />
          <Text style={s.fabText}>Sell</Text>
        </LinearGradient>
      </Pressable>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  pageTitle: { fontSize: 21, fontWeight: "900", color: colors.ink, letterSpacing: -0.4 },
  fabWrap: {
    position: "absolute",
    right: 16,
    bottom: 90,
    shadowColor: colors.pink,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  fab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  fabText: { color: "#fff", fontWeight: "900", fontSize: 14 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 999,
    borderWidth: 1.2,
    borderColor: "#E4D7EC",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.ink, outlineStyle: "none" as any },
  scopeActive: {
    borderRadius: 999,
    paddingVertical: 9,
    paddingHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  scopeActiveText: { color: "#fff", fontSize: 12, fontWeight: "800" },
  scopeIdle: {
    borderRadius: 999,
    paddingVertical: 9,
    paddingHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.line,
  },
  scopeIdleText: { color: colors.ink, fontSize: 12, fontWeight: "700" },
  secHeading: { fontSize: 16, fontWeight: "800", color: colors.ink },
  catIconBox: {
    width: 68,
    height: 68,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "transparent",
    overflow: "hidden",
  },
  catIconActive: { borderColor: colors.pink, backgroundColor: "#FDF2F8" },
  catLabel: { fontSize: 11.5, fontWeight: "600", color: colors.ink },
  heroCard: { borderRadius: 22, padding: 16, position: "relative", overflow: "hidden", minHeight: 132, justifyContent: "center" },
  whiteCta: { backgroundColor: "#fff", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  outlineCta: { borderWidth: 1.2, borderColor: "rgba(255,255,255,0.75)", paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  cartImg: { position: "absolute", right: 6, bottom: 4, width: 102, height: 102 },
  productCard: {
    width: "48.4%",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 0,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  productThumb: {
    backgroundColor: "#FDF4F8",
    width: "100%",
    height: 118,
    overflow: "hidden",
  },
  productImg: {
    width: "100%",
    height: "100%",
  },
  productBody: {
    padding: 10,
    gap: 5,
  },
  productTitle: { fontWeight: "800", fontSize: 13.5, color: colors.ink, lineHeight: 17 },
  cartCircleBtn: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
});
