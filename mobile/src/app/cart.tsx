import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Pressable, Text, View } from "react-native";
import { Button, Card, Empty, Loading, Note, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { colors, rupees } from "@/lib/theme";
import type { CartItem } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

export default function CartScreen() {
  const { data, loading, reload } = useApi<CartItem[]>("/cart");

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  async function updateQty(id: string, qty: number) {
    try {
      await api(`/cart/${id}`, { method: "PATCH", body: { qty } });
      reload();
    } catch (e) {
      handleError(e);
    }
  }

  const items = data ?? [];
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading && !!data}>
      {loading && !data ? <Loading /> : null}
      {items.length === 0 ? (
        <>
          <Empty emoji="🛒" text="Your cart is empty. Browse SheZone Bazaar to add homemade food, crafts & fashion!" />
          <Button title="Browse SheZone Bazaar" onPress={() => router.replace("/bazaar")} />
        </>
      ) : (
        <>
          {items.map((item) => (
            <Card key={item.id}>
              <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={{ fontWeight: "800", fontSize: 15.5, color: colors.ink }}>{item.title}</Text>
                  <Small>
                    {item.storeName ?? item.sellerName} · {item.sellerTower}
                  </Small>
                  <Text style={{ color: colors.pinkDark, fontWeight: "900", fontSize: 15 }}>
                    {rupees(item.price)}
                    {item.unit ? ` / ${item.unit}` : ""}
                  </Text>
                </View>

                <Row gap={8} style={{ backgroundColor: colors.bg, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: colors.line }}>
                  <Pressable onPress={() => updateQty(item.id, item.qty - 1)} hitSlop={6}>
                    <Ionicons name={item.qty <= 1 ? "trash-outline" : "remove"} size={16} color={colors.pinkDark} />
                  </Pressable>
                  <Text style={{ fontWeight: "800", fontSize: 14, minWidth: 18, textAlign: "center", color: colors.ink }}>{item.qty}</Text>
                  <Pressable onPress={() => updateQty(item.id, item.qty + 1)} hitSlop={6}>
                    <Ionicons name="add" size={16} color={colors.pinkDark} />
                  </Pressable>
                </Row>
              </Row>
            </Card>
          ))}

          <Card>
            <Row style={{ justifyContent: "space-between" }}>
              <Small>Subtotal ({items.reduce((s, i) => s + i.qty, 0)} items)</Small>
              <Text style={{ fontWeight: "700", color: colors.ink }}>{rupees(subtotal)}</Text>
            </Row>
            <Row style={{ justifyContent: "space-between" }}>
              <Small>In-Gate Society Delivery</Small>
              <Text style={{ fontWeight: "700", color: colors.green }}>FREE</Text>
            </Row>
            <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 4 }} />
            <Row style={{ justifyContent: "space-between" }}>
              <Text style={{ fontWeight: "900", fontSize: 16, color: colors.ink }}>Total</Text>
              <Text style={{ fontWeight: "900", fontSize: 18, color: colors.pinkDark }}>{rupees(subtotal)}</Text>
            </Row>
          </Card>

          <Note tone="green">🏠 0% platform commission — 100% goes to your neighbour seller.</Note>
          <Button title={`Proceed to Checkout · ${rupees(subtotal)} →`} onPress={() => router.push("/checkout")} />
        </>
      )}
    </Screen>
  );
}
