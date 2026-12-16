import { router, useLocalSearchParams } from "expo-router";
import { Image, Pressable, ScrollView, Share, Text, View } from "react-native";
import { Avatar, Badge, Button, Card, GradientCard, H1, H2, Loading, Note, P, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, eventDate, gradients } from "@/lib/theme";
import type { Outing } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

export default function OutingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { me } = useSession();
  const { data: o, loading, reload } = useApi<Outing>(`/outings/${id}`);

  if (loading && !o) return <Screen><Loading /></Screen>;
  if (!o) return <Screen><P muted>Weekend plan not found.</P></Screen>;

  const d = eventDate(o.startsAt);
  const totalSlots = Math.max(o.going, o.capacity ?? 12);
  const slotsLeft = Math.max(0, totalSlots - o.going);
  const fillPct = totalSlots > 0 ? Math.min(100, Math.round((o.going / totalSlots) * 100)) : 0;
  const attendees = o.attendees ?? [];
  const extraCount = Math.max(0, o.going - attendees.length);

  async function toggleJoin() {
    if (!o) return;
    try {
      await api(`/outings/${o.id}/join`, { method: "POST" });
      await reload();
    } catch (e) {
      handleError(e);
    }
  }

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading}>
      <GradientCard colors={gradients.gold}>
        <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <Text style={{ fontSize: 38 }}>{o.emoji}</Text>
          <Badge label={o.dayTrip ? "Day Trip" : "Weekend Plan"} tone="amber" />
        </Row>
        <H1 style={{ color: "#fff" }}>{o.title}</H1>
        <Text style={{ color: "#fff", fontWeight: "600" }}>
          📅 {d.weekday}, {d.day} {d.month} · {d.time}
        </Text>
        <Text style={{ color: "#fff" }}>📍 {o.place} · {o.cost}</Text>
        {o.pickupPoint ? <Text style={{ color: "#fff" }}>🚕 Pickup: {o.pickupPoint}</Text> : null}
      </GradientCard>

      <Row style={{ flexWrap: "wrap" }}>
        {o.tags.map((t) => (
          <Badge key={t} label={t} tone="purple" />
        ))}
        {o.cabPool ? <Badge label="🚗 Cab pool from gate" tone="green" /> : null}
      </Row>

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <H2>Spots & Availability</H2>
          <Badge label={slotsLeft > 0 ? `${slotsLeft} slots left` : "Group Full"} tone={slotsLeft > 2 ? "green" : slotsLeft > 0 ? "amber" : "red"} />
        </Row>
        <View style={{ height: 8, backgroundColor: colors.line, borderRadius: 4, overflow: "hidden" }}>
          <View style={{ width: `${fillPct}%`, height: "100%", backgroundColor: colors.pink, borderRadius: 4 }} />
        </View>
        <Row style={{ justifyContent: "space-between" }}>
          <Small>🙋‍♀️ {o.going} members going</Small>
          <Small>🎟️ {slotsLeft} spots remaining out of {totalSlots}</Small>
        </Row>
      </Card>

      {o.host ? (
        <Card>
          <H2>Organised by</H2>
          <Row gap={12}>
            <Avatar name={o.host.name} size={46} tone="amber" />
            <View style={{ flex: 1, gap: 2 }}>
              <Row>
                <Text style={{ fontWeight: "700", fontSize: 15 }}>{o.host.name}</Text>
                {o.host.verified ? <Badge label="✔ Verified" tone="green" /> : null}
              </Row>
              <Small>
                {o.host.occupation ? `${o.host.occupation} · ` : ""}
                From {o.host.tower}{o.host.community ? `, ${o.host.community}` : ""}
              </Small>
            </View>
          </Row>
        </Card>
      ) : null}

      {o.photos?.length ? (
        <View style={{ gap: 8 }}>
          <H2>Plan Photos</H2>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {o.photos.map((ph, idx) => (
              <View key={`${ph.caption}-${idx}`} style={{ width: 156, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: colors.line, backgroundColor: ph.bg }}>
                {ph.imageUri ? <Image source={{ uri: ph.imageUri }} style={{ width: 156, height: 112 }} resizeMode="cover" /> : null}
                <Small style={{ padding: 8, textAlign: "center", fontWeight: "700", color: colors.ink }}>{ph.caption}</Small>
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}

      <Card>
        <H2>Plan & Highlights</H2>
        <P>{o.description ?? "Join verified neighbours for an easygoing weekend outing with coordinated pickup and return."}</P>
        {o.highlights?.length ? (
          <View style={{ gap: 6, marginTop: 4 }}>
            <Small style={{ fontWeight: "700", color: colors.ink }}>Good to know</Small>
            {o.highlights.map((h) => (
              <Small key={h} style={{ color: colors.ink }}>• {h}</Small>
            ))}
          </View>
        ) : null}
      </Card>

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <H2>Who's Coming ({o.going})</H2>
          <Small>Verified residents</Small>
        </Row>
        {attendees.map((a) => (
          <Pressable
            key={a.id}
            onPress={() => a.id !== me?.id && router.push({ pathname: "/member-detail", params: { id: a.id } })}
          >
            <Row gap={10} style={{ paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.line }}>
              <Avatar name={a.name} size={36} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "600", fontSize: 14 }}>{a.name}</Text>
                <Small>
                  {a.occupation ? `${a.occupation} · ` : ""}
                  From {a.tower}{a.community ? `, ${a.community}` : ""}
                </Small>
              </View>
              {a.id !== me?.id ? <Small style={{ color: colors.pink, fontWeight: "700" }}>Profile ›</Small> : <Badge label="You" tone="pink" />}
            </Row>
          </Pressable>
        ))}
        {extraCount > 0 ? <Small>+ {extraCount} other verified neighbours joining from your society</Small> : null}
      </Card>

      <Note>🛡️ Verified residents only · live location shared with the group · "reached home" check-in · one-tap SOS to 3 society contacts.</Note>

      <Row gap={10}>
        <Button
          title={o.joined ? "✓ You're in (Tap to Leave)" : "Count Me In"}
          kind={o.joined ? "secondary" : "primary"}
          onPress={toggleJoin}
          style={{ flex: 1 }}
        />
        <Button
          title="Share"
          kind="ghost"
          onPress={() => Share.share({ message: `Come along for ${o.title} (${o.place}) on SheZone! ${slotsLeft} spots left.` })}
        />
      </Row>
    </Screen>
  );
}
