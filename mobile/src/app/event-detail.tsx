import { router, useLocalSearchParams } from "expo-router";
import { Image, Pressable, ScrollView, Share, Text, View } from "react-native";
import { Avatar, Badge, Button, Card, GradientCard, H1, H2, Loading, Note, P, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, eventDate, gradients, rupees } from "@/lib/theme";
import type { EventItem } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

export default function EventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { me } = useSession();
  const { data: ev, loading, reload } = useApi<EventItem>(`/events/${id}`);

  if (loading && !ev) return <Screen><Loading /></Screen>;
  if (!ev) return <Screen><P muted>Event not found.</P></Screen>;

  const d = eventDate(ev.startsAt);
  const totalSeats = ev.going + Math.max(0, ev.seatsLeft);
  const fillPct = totalSeats > 0 ? Math.min(100, Math.round((ev.going / totalSeats) * 100)) : 0;
  const attendees = ev.attendees ?? [];
  const extraCount = Math.max(0, ev.going - attendees.length);

  async function toggleRsvp() {
    if (!ev) return;
    try {
      await api(`/events/${ev.id}/rsvp`, { method: "POST" });
      await reload();
    } catch (e) {
      handleError(e);
    }
  }

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading}>
      <GradientCard colors={gradients.brand}>
        <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <Text style={{ fontSize: 38 }}>{ev.emoji}</Text>
          <Badge label={ev.category} tone="purple" />
        </Row>
        <H1 style={{ color: "#fff" }}>{ev.title}</H1>
        <Text style={{ color: "#fff", fontWeight: "600" }}>
          📅 {d.weekday}, {d.day} {d.month} · {d.time}
        </Text>
        <Text style={{ color: "#fff" }}>
          📍 {ev.venue} · {ev.pricePerHead ? `${rupees(ev.pricePerHead)} / person` : "Free entry"}
        </Text>
        {ev.theme ? <Text style={{ color: "#fff" }}>✨ Theme / Dress code: {ev.theme}</Text> : null}
      </GradientCard>

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <H2>Availability & Slots</H2>
          <Badge label={ev.seatsLeft > 0 ? `${ev.seatsLeft} slots left` : "Full"} tone={ev.seatsLeft > 3 ? "green" : ev.seatsLeft > 0 ? "amber" : "red"} />
        </Row>
        <View style={{ height: 8, backgroundColor: colors.line, borderRadius: 4, overflow: "hidden" }}>
          <View style={{ width: `${fillPct}%`, height: "100%", backgroundColor: colors.pink, borderRadius: 4 }} />
        </View>
        <Row style={{ justifyContent: "space-between" }}>
          <Small>✅ {ev.going} confirmed going</Small>
          <Small>🎟️ {ev.seatsLeft} remaining out of {totalSeats} seats</Small>
        </Row>
      </Card>

      {ev.host ? (
        <Card>
          <H2>Hosted by</H2>
          <Row gap={12}>
            <Avatar name={ev.host.name} size={46} tone="purple" />
            <View style={{ flex: 1, gap: 2 }}>
              <Row>
                <Text style={{ fontWeight: "700", fontSize: 15 }}>{ev.host.name}</Text>
                {ev.host.verified ? <Badge label="✔ Verified Host" tone="green" /> : null}
              </Row>
              <Small>
                {ev.host.occupation ? `${ev.host.occupation} · ` : ""}
                From {ev.host.tower}{ev.host.community ? `, ${ev.host.community}` : ""}
              </Small>
            </View>
          </Row>
        </Card>
      ) : null}

      {ev.photos?.length ? (
        <View style={{ gap: 8 }}>
          <H2>Event Photos</H2>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {ev.photos.map((ph, idx) => (
              <View key={`${ph.caption}-${idx}`} style={{ width: 156, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: colors.line, backgroundColor: ph.bg }}>
                {ph.imageUri ? <Image source={{ uri: ph.imageUri }} style={{ width: 156, height: 112 }} resizeMode="cover" /> : null}
                <Small style={{ padding: 8, textAlign: "center", fontWeight: "700", color: colors.ink }}>{ph.caption}</Small>
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}

      <Card>
        <H2>About this Event</H2>
        <P>{ev.description ?? "A warm neighbourhood gathering exclusively for verified women in your community."}</P>
        {ev.pricePerHead > 0 ? (
          <Small style={{ fontWeight: "700", color: colors.ink }}>
            💳 Payment accepted: {ev.paymentMode === "COD" ? "Pay at venue (COD)" : ev.paymentMode === "PREPAID" ? "Pre-payment only" : "COD & Pre-payment"}
          </Small>
        ) : null}
        {ev.highlights?.length ? (
          <View style={{ gap: 6, marginTop: 4 }}>
            <Small style={{ fontWeight: "700", color: colors.ink }}>What's included</Small>
            {ev.highlights.map((h) => (
              <Small key={h} style={{ color: colors.ink }}>• {h}</Small>
            ))}
          </View>
        ) : null}
      </Card>

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <H2>Who's Coming ({ev.going})</H2>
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
        {extraCount > 0 ? <Small>+ {extraCount} other verified neighbours from nearby towers are also attending</Small> : null}
      </Card>

      <Note tone="purple">🛡️ Women-only verified event · Exact host flat number is shared on confirmation · Zero-drama cancellations anytime.</Note>

      <Row gap={10}>
        <Button
          title={ev.rsvpd ? "✓ You're Going (Tap to Cancel)" : `RSVP Now${ev.pricePerHead ? ` · ${rupees(ev.pricePerHead)}` : ""}`}
          kind={ev.rsvpd ? "secondary" : "primary"}
          onPress={toggleRsvp}
          style={{ flex: 1 }}
        />
        <Button
          title="Share"
          kind="ghost"
          onPress={() => Share.share({ message: `Join me at ${ev.title} (${ev.venue}) on SheZone! ${ev.seatsLeft} slots left.` })}
        />
      </Row>
    </Screen>
  );
}
