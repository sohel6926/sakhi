import { router } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { Badge, Button, Card, Chip, Empty, GradientCard, H1, Input, Loading, Note, Row, Screen, SectionHeader, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { colors, rupees } from "@/lib/theme";
import type { Listing } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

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
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const path = `/listings?${new URLSearchParams({ ...(cat ? { category: cat } : {}), ...(q ? { q } : {}) }).toString()}`;
  const { data, loading, reload } = useApi<Listing[]>(path);

  function order(l: Listing) {
    Alert.alert(l.title, `${rupees(l.price)}${l.unit ?? ""} from ${l.seller.name} (Tower ${l.seller.tower}).\nYou pay her directly by UPI on delivery.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Place order",
        onPress: async () => {
          try {
            await api(`/listings/${l.id}/order`, { body: { qty: 1 } });
            Alert.alert("Order placed 🎉", `${l.seller.name?.split(" ")[0]} will confirm shortly. Delivered inside your gate.`);
          } catch (e) {
            handleError(e);
          }
        },
      },
    ]);
  }

  return (
    <Screen onRefresh={reload} refreshing={loading && !!data}>
      <H1>Sakhi Bazaar 🛍️</H1>
      <Input value={q} onChangeText={setQ} placeholder="🔍 Tiffin, tailoring, tuition, jewellery…" returnKeyType="search" />
      <Note tone="green">🛵 Delivered inside your gate · usually same day</Note>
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

      <SectionHeader title="Trending near you" />
      {loading && !data ? <Loading /> : null}
      {data && data.length === 0 ? <Empty emoji="🧺" text="Nothing here yet. Be the first to sell in this category!" /> : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {data?.map((l) => (
          <Card key={l.id} style={{ width: "48.4%" }} onPress={() => order(l)}>
            <View style={{ backgroundColor: colors.amberSoft, borderRadius: 14, alignItems: "center", paddingVertical: 16 }}>
              <Text style={{ fontSize: 40 }}>{l.emoji}</Text>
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
              {l.seller.name} · T{l.seller.tower}
            </Small>
            <Small>
              ⭐ {l.rating.toFixed(1)} ({l.ratingCount})
            </Small>
          </Card>
        ))}
      </View>
    </Screen>
  );
}
