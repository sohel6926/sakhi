import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { AiAssistBar } from "@/components/AiAssistBar";
import { PhotoPicker } from "@/components/PhotoPicker";
import { Badge, Button, Card, Chip, H2, Input, Note, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { colors, timeAgo } from "@/lib/theme";
import type { PaymentMode, Post as PostType, StorePhoto } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const EVENT_CATS = ["KITTY", "WORKSHOP", "FESTIVAL", "NETWORKING", "KIDS"] as const;

/** Post to the community feed, or (mode=event) host a kitty / event. */
export default function NewPost() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  return mode === "event" ? <NewEvent /> : <Post />;
}

function Post() {
  const [text, setText] = useState("");
  const [kind, setKind] = useState<"GENERAL" | "GROUP">("GENERAL");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const myPosts = useApi<PostType[]>("/posts/mine");

  async function go() {
    setLoading(true);
    try {
      if (editingId) {
        await api(`/posts/${editingId}`, { method: "PATCH", body: { text: text.trim(), kind } });
        setEditingId(null);
        setText("");
        await myPosts.reload();
      } else {
        await api("/posts", { body: { text: text.trim(), kind } });
        setText("");
        await myPosts.reload();
        router.back();
      }
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  async function removePost(id: string) {
    try {
      await api(`/posts/${id}`, { method: "DELETE" });
      if (editingId === id) {
        setEditingId(null);
        setText("");
      }
      await myPosts.reload();
    } catch (e) {
      handleError(e);
    }
  }

  const prev = myPosts.data ?? [];

  return (
    <Screen edges={["bottom"]} onRefresh={myPosts.reload} refreshing={myPosts.loading}>
      <Row>
        <Chip label="💬 Post" active={kind === "GENERAL"} onPress={() => setKind("GENERAL")} />
        <Chip label="🤝 Start a group" active={kind === "GROUP"} onPress={() => setKind("GROUP")} />
      </Row>
      <Input value={text} onChangeText={setText} multiline maxLength={1000} placeholder="Share an update, ask for recommendations, or connect with women across SheZone 🌸" autoFocus />
      <AiAssistBar mode="post" draft={text} onApply={setText} />
      <Small>Only verified women on SheZone see this.</Small>
      <Row gap={8}>
        <Button
          title={editingId ? "Save Changes" : "Post to SheZone"}
          onPress={go}
          loading={loading}
          disabled={text.trim().length < 2}
          style={{ flex: 1 }}
        />
        {editingId ? (
          <Button
            title="Cancel"
            kind="ghost"
            onPress={() => {
              setEditingId(null);
              setText("");
            }}
          />
        ) : null}
      </Row>

      <H2 style={{ marginTop: 8 }}>My Previous Posts ({prev.length})</H2>
      {prev.length === 0 ? (
        <Small>You haven't posted yet. Your previous posts will appear here so you can view or edit them anytime.</Small>
      ) : (
        prev.map((p) => (
          <Card key={p.id}>
            <Row style={{ justifyContent: "space-between" }}>
              <Badge label={p.kind} tone="purple" />
              <Small>{timeAgo(p.createdAt)}</Small>
            </Row>
            <Text style={{ color: colors.ink, lineHeight: 20 }}>{p.text}</Text>
            <Row style={{ justifyContent: "space-between", alignItems: "center" }}>
              <Small>❤️ {p.likes} · 💬 {p.comments}</Small>
              <Row gap={8}>
                <Button
                  title="✏️ Edit"
                  small
                  kind="secondary"
                  onPress={() => {
                    setEditingId(p.id);
                    setText(p.text);
                    setKind(p.kind === "GROUP" ? "GROUP" : "GENERAL");
                  }}
                />
                <Pressable onPress={() => removePost(p.id)} hitSlop={6}>
                  <Small style={{ color: colors.red, fontWeight: "700" }}>Delete</Small>
                </Pressable>
              </Row>
            </Row>
          </Card>
        ))
      )}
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
      <Note>Hosting needs a verified account. Hosting an event that actually happens earns +40 SheZone points.</Note>
      <Button title="Create event" onPress={go} loading={loading} disabled={title.trim().length < 3 || venue.trim().length < 2} />
    </Screen>
  );
}
