import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { Badge, Button, Card, Chip, GradientCard, H1, Note, P, Row, Screen, SectionHeader, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { colors, eventDate, rupees } from "@/lib/theme";
import type { EventItem, Kitty, Outing } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const SLOTS = [
  { key: "SAT_MORNING", label: "Sat morning" },
  { key: "SAT_EVENING", label: "Sat evening" },
  { key: "SUN_BRUNCH", label: "Sun brunch" },
  { key: "SUN_EVENING", label: "Sun evening" },
] as const;

export default function Events() {
  // Tab lives in the URL, so Home's "Weekend" shortcut and the chips stay in sync.
  const params = useLocalSearchParams<{ tab?: string }>();
  const tab = params.tab === "weekend" ? "weekend" : "kitty";
  const setTab = (t: "kitty" | "weekend") => router.setParams({ tab: t });

  return (
    <Screen>
      <Row style={{ justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <H1 style={{ flex: 1 }}>{tab === "kitty" ? "Kitty & Events 🎉" : "Weekend Plans 🌤️"}</H1>
        {tab === "kitty" ? (
          <Button title="＋ Create an Event" small kind="primary" onPress={() => router.push("/new-post?mode=event")} />
        ) : null}
      </Row>
      <P muted>Host it, split it, remember it: without one WhatsApp fight.</P>
      {tab === "kitty" ? <KittyAndEvents /> : <Weekend />}
    </Screen>
  );
}

function KittyAndEvents() {
  const [scope, setScope] = useState<"SOCIETY" | "NEARBY" | "CITY">("NEARBY");
  const kitties = useApi<Kitty[]>("/kitties/mine");
  const events = useApi<EventItem[]>(`/events?scope=${scope}`);

  useFocusEffect(
    useCallback(() => {
      events.reload();
    }, [scope])
  );

  async function rsvp(e: EventItem) {
    try {
      await api(`/events/${e.id}/rsvp`, { method: "POST" });
      events.reload();
    } catch (err) {
      handleError(err);
    }
  }

  return (
    <>
      <Row style={{ flexWrap: "wrap" }}>
        <Chip label="🏠 My society" active={scope === "SOCIETY"} onPress={() => setScope("SOCIETY")} />
        <Chip label="📍 Nearby · 5 km" active={scope === "NEARBY"} onPress={() => setScope("NEARBY")} />
        <Chip label="🏙️ City" active={scope === "CITY"} onPress={() => setScope("CITY")} />
      </Row>
      <Small>
        {scope === "SOCIETY"
          ? "Showing your society only"
          : scope === "NEARBY"
            ? "Showing your society + 4 societies within 5 km"
            : "Showing open events across your city"}
      </Small>

      {kitties.data?.map((k) => (
        <GradientCard key={k.id} onPress={() => router.push({ pathname: "/kitty", params: { id: k.id } })}>
          <Text style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}>👑 {k.name}</Text>
          <Text style={{ color: "#fff" }}>{k.isHost ? "You are the host this month" : k.roundLabel} · 🔒 Members only</Text>
          <Row gap={18}>
            <View>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 20 }}>{rupees(k.collected)}</Text>
              <Text style={{ color: "#fff", fontSize: 12 }}>Pot collected</Text>
            </View>
            <View>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 20 }}>
                {k.paid}/{k.total}
              </Text>
              <Text style={{ color: "#fff", fontSize: 12 }}>Paid</Text>
            </View>
            <View>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 20 }}>{k.total - k.paid}</Text>
              <Text style={{ color: "#fff", fontSize: 12 }}>Pending</Text>
            </View>
          </Row>
          <Text style={{ color: "#fff", fontWeight: "700" }}>Open pot tracker ›</Text>
        </GradientCard>
      ))}

      <SectionHeader title="Upcoming near you" />
      {events.data?.map((e) => {
        const d = eventDate(e.startsAt);
        return (
          <Card key={e.id} onPress={() => router.push({ pathname: "/event-detail", params: { id: e.id } })}>
            <Row gap={12} style={{ alignItems: "flex-start" }}>
              <View style={{ backgroundColor: colors.pinkSoft, borderRadius: 12, padding: 8, alignItems: "center", width: 54 }}>
                <Text style={{ fontWeight: "800", fontSize: 18, color: colors.pink }}>{d.day}</Text>
                <Text style={{ fontSize: 11, fontWeight: "700", color: colors.pink }}>{d.month}</Text>
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ fontWeight: "700", fontSize: 15 }}>
                  {e.title} {e.emoji}
                </Text>
                <Small style={{ color: e.distanceKm ? colors.purple : colors.ink, fontWeight: "600" }}>
                  {e.distanceKm ? `📍 ${e.societyName ?? e.venue} · ${e.distanceKm.toFixed(1)} km` : "🏠 Your society"}
                </Small>
                <Small>
                  {e.venue} · {d.time} · {e.pricePerHead ? rupees(e.pricePerHead) : "Free"}
                </Small>
                {e.host ? (
                  <Small>
                    Hosted by {e.host.name} ({e.host.community && e.distanceKm ? e.host.community : e.host.tower})
                  </Small>
                ) : null}
                {e.theme ? <Small>Theme: {e.theme}</Small> : null}
                <Row style={{ flexWrap: "wrap" }}>
                  <Badge label={e.category.toLowerCase()} tone="purple" />
                  {e.openToNearby ? <Badge label="Open to nearby" tone="green" /> : null}
                  <Small style={{ color: colors.green }}>
                    {e.going} going · {e.seatsLeft} left
                  </Small>
                </Row>
              </View>
            </Row>
            <Row style={{ justifyContent: "space-between" }}>
              <Button title={e.rsvpd ? "✓ You're going" : "RSVP"} small kind={e.rsvpd ? "secondary" : "primary"} onPress={() => rsvp(e)} />
              <Small style={{ color: colors.pink, fontWeight: "700" }}>View details ›</Small>
            </Row>
          </Card>
        );
      })}
    </>
  );
}

function Weekend() {
  const avail = useApi<{ mySlots: string[]; freeBySlot: Record<string, number> }>("/availability");
  const outings = useApi<Outing[]>("/outings");
  // Optimistic selection while saving; otherwise the server's copy.
  const [pending, setPending] = useState<string[] | null>(null);
  const slots = pending ?? avail.data?.mySlots ?? [];

  useFocusEffect(
    useCallback(() => {
      outings.reload();
    }, [])
  );

  async function toggle(slot: string) {
    const next = slots.includes(slot) ? slots.filter((s) => s !== slot) : [...slots, slot];
    setPending(next);
    try {
      await api("/availability", { method: "PUT", body: { slots: next } });
      await avail.reload();
    } catch (e) {
      handleError(e);
    } finally {
      setPending(null);
    }
  }

  async function join(o: Outing) {
    try {
      await api(`/outings/${o.id}/join`, { method: "POST" });
      outings.reload();
    } catch (e) {
      handleError(e);
    }
  }

  const matched = slots.reduce((n, s) => Math.max(n, (avail.data?.freeBySlot[s] ?? 1) - 1), 0);
  const upcoming = outings.data?.filter((o) => !o.dayTrip) ?? [];
  const trips = outings.data?.filter((o) => o.dayTrip) ?? [];

  return (
    <>
      <Card>
        <Text style={{ fontWeight: "800", fontSize: 16 }}>Say when you're free 🙋‍♀️</Text>
        <Small>No planning, no 40-message group chat. Mark your slots and we'll match you with neighbours.</Small>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {SLOTS.map((s) => (
            <Chip key={s.key} label={`${s.label} · ${avail.data?.freeBySlot[s.key] ?? 0}`} active={slots.includes(s.key)} onPress={() => toggle(s.key)} />
          ))}
        </View>
        {slots.length ? (
          <Note tone="green">
            {matched > 0 ? `${matched} sakhi${matched > 1 ? "s are" : " is"} free at the same time as you. Pick a plan below and we'll group you.` : "You're the first one free. We'll ping you when neighbours match."}
          </Note>
        ) : null}
      </Card>

      <Row style={{ justifyContent: "space-between", alignItems: "center" }}>
        <SectionHeader title="Suggested this weekend" />
        <Button title="＋ Plan a Weekend" small kind="secondary" onPress={() => router.push("/new-outing")} />
      </Row>
      {upcoming.map((o) => (
        <OutingCard key={o.id} o={o} onJoin={() => join(o)} />
      ))}
      <SectionHeader title="Day trips: plan ahead" />
      {trips.map((o) => (
        <OutingCard key={o.id} o={o} onJoin={() => join(o)} />
      ))}
      <Note>🛡️ Every outing: verified residents only · live location shared with the group · "reached home" check-in · one-tap SOS to 3 society contacts.</Note>
    </>
  );
}

function OutingCard({ o, onJoin }: { o: Outing; onJoin: () => void }) {
  const d = eventDate(o.startsAt);
  const totalSlots = Math.max(o.going, o.capacity ?? 12);
  const slotsLeft = Math.max(0, totalSlots - o.going);
  return (
    <Card onPress={() => router.push({ pathname: "/outing-detail", params: { id: o.id } })}>
      <Row gap={12}>
        <Text style={{ fontSize: 34 }}>{o.emoji}</Text>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontWeight: "700", fontSize: 15 }}>{o.title}</Text>
          <Small>
            {d.weekday} · {d.time} · {o.place} · {o.cost}
          </Small>
          {o.host ? (
            <Small>
              Organised by {o.host.name} ({o.host.tower})
            </Small>
          ) : null}
          <Row style={{ flexWrap: "wrap" }}>
            {o.tags.map((t) => (
              <Badge key={t} label={t} tone="purple" />
            ))}
            {o.cabPool ? <Badge label="🚗 Cab pool from gate" tone="green" /> : null}
            <Small style={{ color: colors.green }}>
              {o.going} going · {slotsLeft} left
            </Small>
          </Row>
        </View>
      </Row>
      <Row style={{ justifyContent: "space-between" }}>
        <Button title={o.joined ? "✓ You're in" : "I'm in"} small kind={o.joined ? "secondary" : "primary"} onPress={onJoin} />
        <Small style={{ color: colors.pink, fontWeight: "700" }}>View details ›</Small>
      </Row>
    </Card>
  );
}
