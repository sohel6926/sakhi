import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Pressable, Text, View } from "react-native";
import { Avatar, Badge, Button, Card, Empty, Loading, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { colors, rupees } from "@/lib/theme";
import type { Listing } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

export default function WishlistScreen() {
  const { data, loading, reload } = useApi<Listing[]>("/wishlist");

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  async function removeWish(listingId: string) {
    try {
      await api("/wishlist/toggle", { method: "POST", body: { listingId } });
      reload();
    } catch (e) {
      handleError(e);
    }
  }

  async function moveToCart(l: Listing) {
    try {
      await api("/cart/add", {
        method: "POST",
        body: { listingId: l.id, title: l.title, price: l.price, unit: l.unit, qty: 1 },
      });
      showAlert("Added to Cart 🛒", `${l.title} is now in your cart.`, [
        { text: "Keep browsing", style: "cancel" },
        { text: "Go to Cart", onPress: () => router.push("/cart") },
      ]);
    } catch (e) {
      handleError(e);
    }
  }

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading && !!data}>
      <Row style={{ justifyContent: "space-between" }}>
        <Small style={{ fontWeight: "700" }}>{data?.length ?? 0} saved items</Small>
        <Pressable onPress={() => router.push("/cart")}>
          <Text style={{ color: colors.pinkDark, fontWeight: "800", fontSize: 13 }}>Open Cart 🛒 ›</Text>
        </Pressable>
      </Row>

      {loading && !data ? <Loading /> : null}
      {data && data.length === 0 ? (
        <Empty emoji="💖" text="Your wishlist is empty. Tap the heart on any Bazaar item to save it here!" />
      ) : null}

      {data?.map((l) => (
        <Card key={l.id} onPress={() => router.push({ pathname: "/listing-detail", params: { id: l.id } })}>
          <Row gap={12} style={{ alignItems: "flex-start" }}>
            <Avatar name={l.seller.name} size={46} showPhoto />
            <View style={{ flex: 1, gap: 3 }}>
              <Row style={{ justifyContent: "space-between" }}>
                <Text style={{ fontWeight: "800", fontSize: 15, color: colors.ink, flex: 1 }}>{l.title}</Text>
                <Pressable onPress={() => removeWish(l.id)} hitSlop={8}>
                  <Ionicons name="heart" size={20} color={colors.pink} />
                </Pressable>
              </Row>
              <Small>
                {l.storeName ?? l.seller.name} · {l.seller.tower}
              </Small>
              <Row gap={8}>
                <Text style={{ color: colors.pinkDark, fontWeight: "900", fontSize: 15 }}>
                  {rupees(l.price)}
                  {l.unit ? ` / ${l.unit}` : ""}
                </Text>
                <Badge label={`⭐ ${l.rating.toFixed(1)}`} tone="amber" />
              </Row>
            </View>
          </Row>
          <Row gap={8} style={{ marginTop: 4 }}>
            <Button title="🛒 Add to Cart" small style={{ flex: 1 }} onPress={() => moveToCart(l)} />
            <Button title="Remove" small kind="ghost" onPress={() => removeWish(l.id)} />
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
