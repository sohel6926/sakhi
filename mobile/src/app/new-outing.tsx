import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { PhotoPicker } from "@/components/PhotoPicker";
import { Button, Chip, Input, Note, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import type { PaymentMode, StorePhoto } from "@/lib/types";
import { handleError } from "@/lib/useApi";

const EMOJIS = ["☕", "🚶‍♀️", "🛍️", "🎨", "🚗", "🥗", "🌿", "🎬"];
const TAG_OPTIONS = ["Morning", "Afternoon", "Evening", "Fitness", "Coffee", "Shopping", "Art", "Food"];

export default function NewOuting() {
  const [dayTrip, setDayTrip] = useState(false);
  const [emoji, setEmoji] = useState("☕");
  const [title, setTitle] = useState("");
  const [place, setPlace] = useState("");
  const [date, setDate] = useState(() => {
    const d = new Date(Date.now() + 4 * 864e5);
    return d.toISOString().slice(0, 10);
  });
  const [time, setTime] = useState("07:00");
  const [cost, setCost] = useState("₹150 split cab");
  const [capacity, setCapacity] = useState("10");
  const [pickupPoint, setPickupPoint] = useState("Main Gate 1");
  const [cabPool, setCabPool] = useState(true);
  const [tags, setTags] = useState<string[]>(["Morning", "Coffee"]);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("BOTH");
  const [photos, setPhotos] = useState<StorePhoto[]>([]);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  function toggleTag(t: string) {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  async function save() {
    setLoading(true);
    try {
      const startsAt = new Date(`${date}T${time}:00`);
      if (isNaN(startsAt.getTime())) throw new Error("Please enter the date as YYYY-MM-DD and time as HH:MM");
      await api("/outings", {
        body: {
          title: title.trim(),
          emoji,
          place: place.trim(),
          startsAt: startsAt.toISOString(),
          cost: cost.trim() || "Free / self-pay",
          capacity: Number(capacity) || 10,
          pickupPoint: pickupPoint.trim(),
          cabPool,
          dayTrip,
          tags,
          paymentMode,
          photos,
          description: description.trim() || undefined,
        },
      });
      router.back();
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen edges={["bottom"]}>
      <Row style={{ flexWrap: "wrap" }}>
        <Chip label="🌤️ Weekend Plan" active={!dayTrip} onPress={() => setDayTrip(false)} />
        <Chip label="🚌 Day Trip" active={dayTrip} onPress={() => setDayTrip(true)} />
      </Row>

      <View style={{ gap: 6 }}>
        <Small style={{ fontWeight: "600" }}>Pick an icon</Small>
        <Row style={{ flexWrap: "wrap" }}>
          {EMOJIS.map((e) => (
            <Chip key={e} label={e} active={emoji === e} onPress={() => setEmoji(e)} />
          ))}
        </Row>
      </View>

      <Input label="Plan title" value={title} onChangeText={setTitle} placeholder="KBR Park Walk + Idli Breakfast" />
      <Input label="Where are we going?" value={place} onChangeText={setPlace} placeholder="KBR Park, Jubilee Hills" />

      <Row gap={10}>
        <View style={{ flex: 1 }}>
          <Input label="Date" value={date} onChangeText={setDate} placeholder="2026-12-06" />
        </View>
        <View style={{ flex: 1 }}>
          <Input label="Time" value={time} onChangeText={setTime} placeholder="07:00" />
        </View>
      </Row>

      <Row gap={10}>
        <View style={{ flex: 1 }}>
          <Input label="Estimated cost" value={cost} onChangeText={setCost} placeholder="₹150 split cab" />
        </View>
        <View style={{ flex: 1 }}>
          <Input label="Total slots" value={capacity} onChangeText={(t) => setCapacity(t.replace(/\D/g, ""))} keyboardType="number-pad" placeholder="10" />
        </View>
      </Row>

      <Input label="Gate / pickup spot (optional)" value={pickupPoint} onChangeText={setPickupPoint} placeholder="Main Gate 1" />

      <Row style={{ flexWrap: "wrap" }}>
        <Chip label="🚗 Cab pool from gate" active={cabPool} onPress={() => setCabPool((v) => !v)} />
      </Row>

      <View style={{ gap: 6 }}>
        <Small style={{ fontWeight: "600" }}>Vibe & tags</Small>
        <Row style={{ flexWrap: "wrap" }}>
          {TAG_OPTIONS.map((t) => (
            <Chip key={t} label={t} active={tags.includes(t)} onPress={() => toggleTag(t)} />
          ))}
        </Row>
      </View>

      <View style={{ gap: 6 }}>
        <Small style={{ fontWeight: "600" }}>Payment options</Small>
        <Row style={{ flexWrap: "wrap" }}>
          <Chip label="💵 COD / Cash" active={paymentMode === "COD"} onPress={() => setPaymentMode("COD")} />
          <Chip label="💳 Pre-payment" active={paymentMode === "PREPAID"} onPress={() => setPaymentMode("PREPAID")} />
          <Chip label="🔄 Both" active={paymentMode === "BOTH"} onPress={() => setPaymentMode("BOTH")} />
        </Row>
      </View>

      <PhotoPicker photos={photos} onChange={setPhotos} label="Upload Outing / Destination Photos (optional)" emojiFallback={emoji} />

      <Input
        label="Plan details & what to carry (optional)"
        value={description}
        onChangeText={setDescription}
        placeholder="4 km easy walk followed by South Indian breakfast and filter coffee…"
        multiline
      />

      <Note>🛡️ Verified society residents only · Live group location sharing and "reached home" check-in are enabled automatically.</Note>

      <Button
        title="Publish Weekend Plan"
        onPress={save}
        loading={loading}
        disabled={title.trim().length < 3 || place.trim().length < 2}
      />
    </Screen>
  );
}
