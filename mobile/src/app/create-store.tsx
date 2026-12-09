import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Button, Card, Chip, H1, H2, Input, Note, P, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { PaymentMode } from "@/lib/types";
import { handleError } from "@/lib/useApi";

const STORE_CATS = [
  { key: "FOOD", label: "🍱 Food", emoji: "🍱" },
  { key: "FASHION", label: "👗 Fashion", emoji: "👗" },
  { key: "BEAUTY", label: "💅 Beauty", emoji: "💅" },
  { key: "TUITION", label: "📖 Tuition", emoji: "📖" },
  { key: "HANDMADE", label: "🎨 Handmade", emoji: "🎨" },
  { key: "TAILORING", label: "🧵 Tailoring", emoji: "🧵" },
] as const;

export default function CreateStoreScreen() {
  const { me, refresh } = useSession();
  const existing = me?.store;

  const [storeName, setStoreName] = useState(existing?.storeName ?? "");
  const [cat, setCat] = useState<(typeof STORE_CATS)[number]>(
    () => STORE_CATS.find((c) => c.key === existing?.category) ?? STORE_CATS[0]
  );
  const [aboutStore, setAboutStore] = useState(existing?.aboutStore ?? "");
  const [hours, setHours] = useState(existing?.hours ?? "Daily · 9:00 AM – 8:00 PM");
  const [fulfillment, setFulfillment] = useState<"DELIVERY" | "PICKUP">(existing?.fulfillment ?? "DELIVERY");
  const [scope, setScope] = useState<"SOCIETY" | "NEARBY" | "CITY">(existing?.scope ?? "SOCIETY");
  const [pickupPoint, setPickupPoint] = useState(
    existing?.pickupPoint ?? `${me?.tower ?? "Tower B"}${me?.flat ? ` · Flat ${me.flat}` : ""}`
  );
  const [upiId, setUpiId] = useState(existing?.upiId ?? "");
  const [responseTime, setResponseTime] = useState(existing?.responseTime ?? "Replies within 15 mins");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(existing?.paymentMode ?? "BOTH");

  const [firstItemTitle, setFirstItemTitle] = useState("");
  const [firstItemPrice, setFirstItemPrice] = useState("");
  const [firstItemUnit, setFirstItemUnit] = useState("");
  const [loading, setLoading] = useState(false);

  const canSubmit =
    storeName.trim().length >= 2 &&
    aboutStore.trim().length >= 5 &&
    (Boolean(existing) || (firstItemTitle.trim().length >= 2 && Number(firstItemPrice) > 0));

  async function saveStore() {
    setLoading(true);
    try {
      await api("/stores", {
        method: "POST",
        body: {
          storeName: storeName.trim(),
          category: cat.key,
          emoji: cat.emoji,
          aboutStore: aboutStore.trim(),
          hours: hours.trim(),
          fulfillment,
          scope,
          pickupPoint: pickupPoint.trim(),
          upiId: upiId.trim(),
          responseTime: responseTime.trim(),
          paymentMode,
          firstItemTitle: firstItemTitle.trim() || undefined,
          firstItemPrice: Number(firstItemPrice) || undefined,
          firstItemUnit: firstItemUnit.trim() || undefined,
        },
      });
      await refresh();
      showAlert(
        existing ? "Store Updated 🎉" : "Your Store is Live 🎉",
        existing
          ? `${storeName.trim()} details have been updated.`
          : `${storeName.trim()} is now live in Sakhi Bazaar with 0% commission!`,
        [{ text: "View in Bazaar", onPress: () => router.replace("/bazaar") }, { text: "Done", onPress: () => router.back() }]
      );
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen edges={["bottom"]}>
      <H1>{existing ? "Edit your store 🏪" : "Create your store 🏪"}</H1>
      <P muted>Turn your skill into a society-trusted store in 2 minutes. 0% commission — payments go straight to your UPI.</P>

      <Note tone="green">🛡️ Verified residents only · Your flat number is shared only when you confirm an order.</Note>

      <Card>
        <H2>1. Store Identity</H2>
        <Input label="Store / Business Name *" value={storeName} onChangeText={setStoreName} placeholder="e.g. Priya's Bakehouse or Kavitha Tiffins" />
        <View style={{ gap: 6 }}>
          <Small style={{ fontWeight: "600", color: "#4A4458" }}>Store Category *</Small>
          <Row style={{ flexWrap: "wrap" }}>
            {STORE_CATS.map((c) => (
              <Chip key={c.key} label={c.label} active={cat.key === c.key} onPress={() => setCat(c)} />
            ))}
          </Row>
        </View>
        <Input
          label="About your store *"
          value={aboutStore}
          onChangeText={setAboutStore}
          placeholder="What you make/offer, ingredients or quality promise, custom order notice…"
          multiline
        />
      </Card>

      <Card>
        <H2>{existing ? "2. Add a New Menu / Catalogue Item (optional)" : "2. Your First Menu / Catalogue Item *"}</H2>
        <Input label={existing ? "Item / Service Name (optional)" : "Item / Service Name *"} value={firstItemTitle} onChangeText={setFirstItemTitle} placeholder="e.g. Eggless Chocolate Truffle Cake" />
        <Row gap={10}>
          <View style={{ flex: 1 }}>
            <Input
              label={existing ? "Price (₹)" : "Price (₹) *"}
              value={firstItemPrice}
              onChangeText={(t) => setFirstItemPrice(t.replace(/\D/g, ""))}
              keyboardType="number-pad"
              placeholder="550"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input label="Unit / Per (optional)" value={firstItemUnit} onChangeText={setFirstItemUnit} placeholder="500g, box, month" />
          </View>
        </Row>
      </Card>

      <Card>
        <H2>3. Timings, Delivery & Reach</H2>
        <Input label="Operating Hours" value={hours} onChangeText={setHours} placeholder="Daily · 9:00 AM – 8:00 PM" />
        <View style={{ gap: 6 }}>
          <Small style={{ fontWeight: "600", color: "#4A4458" }}>How will customers receive orders?</Small>
          <Row style={{ flexWrap: "wrap" }}>
            <Chip label="🏠 In-gate delivery" active={fulfillment === "DELIVERY"} onPress={() => setFulfillment("DELIVERY")} />
            <Chip label="🚶‍♀️ Pickup from gate / tower" active={fulfillment === "PICKUP"} onPress={() => setFulfillment("PICKUP")} />
          </Row>
        </View>
        <View style={{ gap: 6 }}>
          <Small style={{ fontWeight: "600", color: "#4A4458" }}>Who can see your store?</Small>
          <Row style={{ flexWrap: "wrap" }}>
            <Chip label="🏠 My society" active={scope === "SOCIETY"} onPress={() => setScope("SOCIETY")} />
            <Chip label="📍 Nearby · 5 km" active={scope === "NEARBY"} onPress={() => setScope("NEARBY")} />
            <Chip label="🏙️ City" active={scope === "CITY"} onPress={() => setScope("CITY")} />
          </Row>
        </View>
        <Input label="Pickup / Society Location" value={pickupPoint} onChangeText={setPickupPoint} placeholder="Tower B · Flat B-1204" />
      </Card>

      <Card>
        <H2>4. Payment Options & Payout Details</H2>
        <View style={{ gap: 6 }}>
          <Small style={{ fontWeight: "600", color: "#4A4458" }}>How do you want to receive payments? *</Small>
          <Row style={{ flexWrap: "wrap" }}>
            <Chip label="💵 COD" active={paymentMode === "COD"} onPress={() => setPaymentMode("COD")} />
            <Chip label="💳 Pre-payment" active={paymentMode === "PREPAID"} onPress={() => setPaymentMode("PREPAID")} />
            <Chip label="🔄 Both" active={paymentMode === "BOTH"} onPress={() => setPaymentMode("BOTH")} />
          </Row>
        </View>
        <Input label="Payout UPI ID (for Admin 24h wallet withdrawal)" value={upiId} onChangeText={setUpiId} placeholder="priya@okhdfcbank" autoCapitalize="none" />
        <Input label="Typical Response Time" value={responseTime} onChangeText={setResponseTime} placeholder="Replies within 15 mins" />
      </Card>

      <Button title={existing ? "Save Store Details" : "🏪 Launch My Store"} onPress={saveStore} loading={loading} disabled={!canSubmit} />
    </Screen>
  );
}
