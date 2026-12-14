import { router } from "expo-router";
import { useState } from "react";
import { Image, Text, View } from "react-native";
import { Button, Card, Chip, H2, Input, Loading, Note, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, rupees } from "@/lib/theme";
import type { CartItem, OrderRecord, PaymentMode } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const BAZAAR_PHOTOS = {
  tiffin: require("../../assets/bazaar-tiffin.jpg"),
  earrings: require("../../assets/bazaar-earrings.jpg"),
  cake: require("../../assets/bazaar-cake.jpg"),
  pickle: require("../../assets/bazaar-pickle.jpg"),
  planter: require("../../assets/bazaar-planter.jpg"),
  tuition: require("../../assets/bazaar-tuition.jpg"),
};

function photoForCheckoutItem(it: CartItem) {
  const t = `${it.title} ${it.category ?? ""}`.toLowerCase();
  if (t.includes("cake") || t.includes("bakery") || t.includes("cookie")) return BAZAAR_PHOTOS.cake;
  if (t.includes("pickle") || t.includes("avakaya") || t.includes("jar")) return BAZAAR_PHOTOS.pickle;
  if (t.includes("kundan") || t.includes("earring") || t.includes("jewel") || it.category === "FASHION") return BAZAAR_PHOTOS.earrings;
  if (t.includes("tuition") || t.includes("maths") || it.category === "TUITION") return BAZAAR_PHOTOS.tuition;
  if (t.includes("terracotta") || t.includes("planter") || it.category === "HANDMADE") return BAZAAR_PHOTOS.planter;
  return BAZAAR_PHOTOS.tiffin;
}

export default function CheckoutScreen() {
  const { me } = useSession();
  const { data: cart, loading } = useApi<CartItem[]>("/cart");
  const defaultAddress = `${me?.community?.name ?? "My Home Bhooja"} · ${me?.tower ?? "Tower B"}, ${me?.flat ?? "Flat B-1204"}`;
  const [address, setAddress] = useState(defaultAddress);
  const [note, setNote] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("BOTH");
  const [placing, setPlacing] = useState(false);

  const items = cart ?? [];
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  async function placeOrder() {
    if (!items.length || placing) return;
    setPlacing(true);
    try {
      const ord = await api<OrderRecord>("/orders", {
        method: "POST",
        body: { address: address.trim(), note: note.trim() || undefined, paymentMode },
      });
      router.replace({ pathname: "/order-confirmed", params: { id: ord.id } });
    } catch (e) {
      handleError(e);
    } finally {
      setPlacing(false);
    }
  }

  if (loading && !cart) return <Screen><Loading /></Screen>;

  return (
    <Screen edges={["bottom"]}>
      <Card>
        <H2>Delivery / Pickup Address</H2>
        <Input label="Flat & Tower" value={address} onChangeText={setAddress} />
        <Input label="Instructions for Seller (optional)" value={note} onChangeText={setNote} placeholder="e.g. Ring bell once, or leave with security" />
      </Card>

      <Card>
        <H2>Payment Method</H2>
        <Row gap={8} style={{ flexWrap: "wrap" }}>
          <Chip label="💵 Cash on Delivery" active={paymentMode === "COD"} onPress={() => setPaymentMode("COD")} />
          <Chip label="⚡ UPI / Pre-pay" active={paymentMode === "PREPAID"} onPress={() => setPaymentMode("PREPAID")} />
          <Chip label="🤝 Pay on Delivery / UPI" active={paymentMode === "BOTH"} onPress={() => setPaymentMode("BOTH")} />
        </Row>
      </Card>

      <Card>
        <H2>Order Summary ({items.length} items)</H2>
        {items.map((it) => (
          <Row key={it.id} gap={10} style={{ justifyContent: "space-between", alignItems: "center", paddingVertical: 6 }}>
            <Image
              source={photoForCheckoutItem(it)}
              style={{ width: 52, height: 52, borderRadius: 12, backgroundColor: "#F9F5FC" }}
              resizeMode="cover"
            />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontWeight: "700", color: colors.ink }} numberOfLines={2}>
                {it.title}
              </Text>
              <Small>
                Qty: {it.qty} {it.unit ? `· ${it.unit}` : ""} · {it.sellerName}
              </Small>
            </View>
            <Text style={{ fontWeight: "800", color: colors.ink }}>{rupees(it.price * it.qty)}</Text>
          </Row>
        ))}
        <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 4 }} />
        <Row style={{ justifyContent: "space-between" }}>
          <Text style={{ fontWeight: "900", fontSize: 16 }}>Total Payable</Text>
          <Text style={{ fontWeight: "900", fontSize: 18, color: colors.pinkDark }}>{rupees(total)}</Text>
        </Row>
      </Card>

      <Note tone="purple">🔒 Your mobile number stays masked. Seller sees your tower & confirmed order details only.</Note>
      <Button title={`Place Order · ${rupees(total)}`} onPress={placeOrder} disabled={!items.length} loading={placing} />
    </Screen>
  );
}
