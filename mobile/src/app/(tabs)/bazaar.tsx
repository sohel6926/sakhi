import { router } from "expo-router";
import { useState } from "react";
import { Image, ScrollView, Text, View } from "react-native";
import { Badge, Button, Card, Chip, Empty, GradientCard, H1, Input, Loading, Row, Screen, SectionHeader, Small } from "@/components/ui";
import { colors, formatTower, rupees } from "@/lib/theme";
import type { Listing } from "@/lib/types";
import { useApi } from "@/lib/useApi";

const CATS = [
  { key: "", label: "All" },
  { key: "FOOD", label: "🍱 Food" },
  { key: "FASHION", label: "👗 Fashion" },
  { key: "BEAUTY", label: "💅 Beauty" },
  { key: "TUITION", label: "📖 Tuition" },
  { key: "HANDMADE", label: "🎨 Handmade" },
  { key: "TAILORING", label: "🧵 Tailoring" },
];

export default function Bazaar() {
  const [scope, setScope] = useState<"SOCIETY" | "NEARBY" | "CITY">("NEARBY");
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const path = `/listings?${new URLSearchParams({ scope, ...(cat ? { category: cat } : {}), ...(q ? { q } : {}) }).toString()}`;
  const { data, loading, reload } = useApi<Listing[]>(path);

  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <H1>Sakhi Bazaar 🛍️</H1>
      <Input value={q} onChangeText={setQ} placeholder="🔍 Tiffin, tailoring, tuition, jewellery…" returnKeyType="search" />

      <Row style={{ flexWrap: "wrap" }}>
        <Chip label="🏠 My society" active={scope === "SOCIETY"} onPress={() => setScope("SOCIETY")} />
        <Chip label="📍 Nearby · 5 km" active={scope === "NEARBY"} onPress={() => setScope("NEARBY")} />
        <Chip label="🏙️ City" active={scope === "CITY"} onPress={() => setScope("CITY")} />
      </Row>
      <Small>🛵 Delivery inside your gate · 🚶‍♀️ Pickup from nearby</Small>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {CATS.map((c) => (
          <Chip key={c.key} label={c.label} active={cat === c.key} onPress={() => setCat(c.key)} />
        ))}
      </ScrollView>

      <GradientCard>
        <Text style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}>🏠 Businesses run by women in your society</Text>
        <Text style={{ color: "#fff" }}>Zero commission for the first 6 months. Payments straight to your UPI.</Text>
        <Row>
          <Button title="Open my shop in 5 min" kind="white" small onPress={() => router.push("/new-listing")} />
          <Button title="My plan" kind="white" small onPress={() => router.push("/plans")} />
        </Row>
      </GradientCard>

      <SectionHeader
        title={scope === "SOCIETY" ? "Trending near you" : scope === "NEARBY" ? "Trending within 5 km" : "Trending in your city"}
      />
      {loading && !data ? <Loading /> : null}
      {data && data.length === 0 ? <Empty emoji="🧺" text="Nothing here yet. Be the first to sell in this category!" /> : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {data?.map((l) => (
          <Card key={l.id} style={{ width: "48.4%" }} onPress={() => router.push({ pathname: "/listing-detail", params: { id: l.id } })}>
            <View style={{ backgroundColor: colors.amberSoft, borderRadius: 14, alignItems: "center", paddingVertical: l.photos?.[0]?.imageUri ? 0 : 16, overflow: "hidden" }}>
              {l.photos?.[0]?.imageUri ? (
                <Image source={{ uri: l.photos[0].imageUri }} style={{ width: "100%", height: 96 }} resizeMode="cover" />
              ) : (
                <Text style={{ fontSize: 40 }}>{l.emoji}</Text>
              )}
            </View>
            {l.boosted ? <Badge label="📢 Promoted" tone="amber" /> : l.seller.pro ? <Badge label="💎 Pro seller" tone="purple" /> : null}
            <Text style={{ fontWeight: "700" }} numberOfLines={2}>
              {l.title}
            </Text>
            <Text style={{ color: colors.pink, fontWeight: "800" }}>
              {rupees(l.price)}
              <Text style={{ color: colors.muted, fontWeight: "400", fontSize: 12 }}>{l.unit ?? ""}</Text>
            </Text>
            <Small numberOfLines={1}>
              {l.seller.name} · {l.distanceKm ? l.societyName ?? l.seller.tower : formatTower(l.seller.tower)}
            </Small>
            <Small style={{ color: l.distanceKm ? colors.purple : colors.green, fontWeight: "700" }}>
              {l.distanceKm ? `📍 ${l.distanceKm.toFixed(1)} km · Pickup` : "🏠 In gate · Delivery"}
            </Small>
            <Row style={{ justifyContent: "space-between" }}>
              <Small>
                ⭐ {l.rating.toFixed(1)} ({l.ratingCount})
              </Small>
              <Small style={{ color: colors.pink, fontWeight: "700" }}>Store ›</Small>
            </Row>
          </Card>
        ))}
      </View>
    </Screen>
  );
}
