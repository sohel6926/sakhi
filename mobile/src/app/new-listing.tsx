import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Button, Card, Chip, H2, Input, Note, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { rupees } from "@/lib/theme";
import type { PaymentMode } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const CATS = [
  { key: "FOOD", label: "🍱 Food", emoji: "🍱" },
  { key: "FASHION", label: "👗 Fashion", emoji: "👗" },
  { key: "BEAUTY", label: "💅 Beauty", emoji: "💅" },
  { key: "TUITION", label: "📖 Tuition", emoji: "📖" },
  { key: "HANDMADE", label: "🎨 Handmade", emoji: "🎨" },
  { key: "TAILORING", label: "🧵 Tailoring", emoji: "🧵" },
] as const;

type Mine = { tier: string; listings: { id: string; title: string; price: number; emoji: string; active: boolean; boostedUntil: string | null; _count: { orders: number } }[] };

export default function NewListing() {
  const { me } = useSession();
  const mine = useApi<Mine>("/listings/mine");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [unit, setUnit] = useState("");
  const [cat, setCat] = useState<(typeof CATS)[number]>(CATS[0]);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("BOTH");
  const [loading, setLoading] = useState(false);

  async function save() {
    setLoading(true);
    try {
      await api("/listings", { body: { title: title.trim(), description: description.trim() || undefined, price: Number(price), unit: unit.trim() || undefined, category: cat.key, emoji: cat.emoji, paymentMode } });
      showAlert("You're live 🎉", "Your neighbours can order now. Want AI to write a WhatsApp status for it?", [
        { text: "Later", style: "cancel", onPress: () => router.back() },
        { text: "Write it", onPress: () => router.replace("/ai") },
      ]);
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  async function boost(id: string) {
    try {
      await api(`/listings/${id}/boost`, { method: "POST" });
      showAlert("Boosted 📢", "Shown at the top of the Bazaar for 3 days.");
      mine.reload();
    } catch (e) {
      handleError(e);
    }
  }

  const limit = me?.plan.tier === "PRO" ? null : me?.plan.tier === "PLUS" ? 15 : 3;
  const active = mine.data?.listings.filter((l) => l.active).length ?? 0;

  return (
    <Screen edges={["bottom"]}>
      <Note tone="purple">
        {limit == null ? "💎 Pro: unlimited listings." : `${active}/${limit} active items on ${me?.plan.name}.`} 0% commission, payments straight to your UPI.
      </Note>
      <Row style={{ flexWrap: "wrap" }}>
        {CATS.map((c) => (
          <Chip key={c.key} label={c.label} active={cat.key === c.key} onPress={() => setCat(c)} />
        ))}
      </Row>
      <Input label="What are you selling?" value={title} onChangeText={setTitle} placeholder="Ragi laddus (box of 12)" />
      <Input label="Description (optional)" value={description} onChangeText={setDescription} multiline placeholder="Sugar-free option, made fresh every morning" />
      <Row gap={10}>
        <View style={{ flex: 1 }}>
          <Input label="Price (₹)" value={price} onChangeText={(t) => setPrice(t.replace(/\D/g, ""))} keyboardType="number-pad" placeholder="350" />
        </View>
        <View style={{ flex: 1 }}>
          <Input label="Per (optional)" value={unit} onChangeText={setUnit} placeholder="/month, /kg" />
        </View>
      </Row>
      <View style={{ gap: 6 }}>
        <Small style={{ fontWeight: "600" }}>Accepted payment methods</Small>
        <Row style={{ flexWrap: "wrap" }}>
          <Chip label="💵 Cash on Delivery (COD)" active={paymentMode === "COD"} onPress={() => setPaymentMode("COD")} />
          <Chip label="💳 Pre-payment" active={paymentMode === "PREPAID"} onPress={() => setPaymentMode("PREPAID")} />
          <Chip label="🔄 Both (COD & Pre-payment)" active={paymentMode === "BOTH"} onPress={() => setPaymentMode("BOTH")} />
        </Row>
      </View>
      <Button title="Put it in the Bazaar" onPress={save} loading={loading} disabled={title.trim().length < 3 || !Number(price)} />

      {mine.data?.listings.length ? <H2>My shop</H2> : null}
      {mine.data?.listings.map((l) => (
        <Card key={l.id}>
          <Row style={{ justifyContent: "space-between" }}>
            <View style={{ flex: 1 }}>
              <H2 style={{ fontSize: 15 }}>
                {l.emoji} {l.title}
              </H2>
              <Small>
                {rupees(l.price)} · {l._count.orders} orders
                {l.boostedUntil && new Date(l.boostedUntil) > new Date() ? " · 📢 boosted" : ""}
              </Small>
            </View>
            <Button title="📢 Boost" small kind="secondary" onPress={() => boost(l.id)} />
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
