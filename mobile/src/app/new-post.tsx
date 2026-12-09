import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { PhotoPicker } from "@/components/PhotoPicker";
import { Button, Chip, Input, Note, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import type { PaymentMode, StorePhoto } from "@/lib/types";
import { handleError } from "@/lib/useApi";

const EVENT_CATS = ["KITTY", "WORKSHOP", "FESTIVAL", "NETWORKING", "KIDS"] as const;

/** Post to the society feed, or (mode=event) host a kitty / event. */
export default function NewPost() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  return mode === "event" ? <NewEvent /> : <Post />;
}

function Post() {
  const [text, setText] = useState("");
  const [kind, setKind] = useState<"GENERAL" | "GROUP">("GENERAL");
  const [loading, setLoading] = useState(false);
  async function go() {
    setLoading(true);
    try {
      await api("/posts", { body: { text: text.trim(), kind } });
      router.back();
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }
  return (
    <Screen edges={["bottom"]}>
      <Row>
        <Chip label="💬 Post" active={kind === "GENERAL"} onPress={() => setKind("GENERAL")} />
        <Chip label="🤝 Start a group" active={kind === "GROUP"} onPress={() => setKind("GROUP")} />
      </Row>
      <Input value={text} onChangeText={setText} multiline maxLength={1000} placeholder="Need a tailor for fall & pico on 4 sarees, urgent, function on Sunday 🙏" autoFocus />
      <Small>Only verified women in your community see this.</Small>
      <Button title="Post to my society" onPress={go} loading={loading} disabled={text.trim().length < 2} />
    </Screen>
  );
}

function NewEvent() {
  const [title, setTitle] = useState("");
  const [venue, setVenue] = useState("");
  const [date, setDate] = useState(() => {
    const d = new Date(Date.now() + 7 * 864e5);
    return d.toISOString().slice(0, 10);
  });
  const [time, setTime] = useState("16:00");
  const [price, setPrice] = useState("0");
  const [capacity, setCapacity] = useState("24");
  const [category, setCategory] = useState<(typeof EVENT_CATS)[number]>("KITTY");
  const [visibility, setVisibility] = useState<"SOCIETY" | "NEARBY" | "CITY">("SOCIETY");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("BOTH");
  const [photos, setPhotos] = useState<StorePhoto[]>([]);
  const [loading, setLoading] = useState(false);

  async function go() {
    setLoading(true);
    try {
      const startsAt = new Date(`${date}T${time}:00`);
      if (isNaN(startsAt.getTime())) throw new Error("Please enter the date as YYYY-MM-DD and time as HH:MM");
      await api("/events", {
        body: {
          title: title.trim(),
          venue: venue.trim(),
          startsAt: startsAt.toISOString(),
          pricePerHead: Number(price) || 0,
          capacity: Number(capacity) || 24,
          category,
          visibility: category === "KITTY" ? "SOCIETY" : visibility,
          paymentMode,
          photos,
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
        {EVENT_CATS.map((c) => (
          <Chip key={c} label={c.toLowerCase()} active={category === c} onPress={() => setCategory(c)} />
        ))}
      </Row>
      <Input label="Name" value={title} onChangeText={setTitle} placeholder="Monsoon Tambola Kitty 🌧️" />
      <Input label="Where" value={venue} onChangeText={setVenue} placeholder="Tower B Clubhouse" />
      <Row gap={10}>
        <View style={{ flex: 1 }}>
          <Input label="Date" value={date} onChangeText={setDate} placeholder="2026-12-05" />
        </View>
        <View style={{ flex: 1 }}>
          <Input label="Time" value={time} onChangeText={setTime} placeholder="16:00" />
        </View>
      </Row>
      <Row gap={10}>
        <View style={{ flex: 1 }}>
          <Input label="₹ per head" value={price} onChangeText={setPrice} keyboardType="number-pad" />
        </View>
        <View style={{ flex: 1 }}>
          <Input label="Seats" value={capacity} onChangeText={setCapacity} keyboardType="number-pad" />
        </View>
      </Row>
      <View style={{ gap: 6 }}>
        <Small style={{ fontWeight: "600" }}>Who can see this event?</Small>
        <Row style={{ flexWrap: "wrap" }}>
          <Chip label="🏠 Only my society" active={category === "KITTY" || visibility === "SOCIETY"} onPress={() => setVisibility("SOCIETY")} />
          <Chip label="📍 Nearby societies · 5 km" active={category !== "KITTY" && visibility === "NEARBY"} onPress={() => category !== "KITTY" && setVisibility("NEARBY")} />
          <Chip label="🏙️ My city" active={category !== "KITTY" && visibility === "CITY"} onPress={() => category !== "KITTY" && setVisibility("CITY")} />
        </Row>
        <Small>Kitty parties are always members-only.</Small>
      </View>
      <View style={{ gap: 6 }}>
        <Small style={{ fontWeight: "600" }}>Accepted payment options</Small>
        <Row style={{ flexWrap: "wrap" }}>
          <Chip label="💵 COD / Pay at venue" active={paymentMode === "COD"} onPress={() => setPaymentMode("COD")} />
          <Chip label="💳 Pre-payment" active={paymentMode === "PREPAID"} onPress={() => setPaymentMode("PREPAID")} />
          <Chip label="🔄 Both" active={paymentMode === "BOTH"} onPress={() => setPaymentMode("BOTH")} />
        </Row>
      </View>
      <PhotoPicker photos={photos} onChange={setPhotos} label="Upload Event / Party Photos (optional)" emojiFallback="🎉" />
      <Note>Hosting needs a verified account. Hosting an event that actually happens earns +40 Sakhi points.</Note>
      <Button title="Create event" onPress={go} loading={loading} disabled={title.trim().length < 3 || venue.trim().length < 2} />
    </Screen>
  );
}
