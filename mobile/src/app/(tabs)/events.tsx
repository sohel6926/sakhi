import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HamburgerMenuButton } from "@/components/AppMenu";
import { WavyTopBackdrop } from "@/components/AuthHeader";
import { Avatar, Badge, Button, Card, Chip, GradientCard, Note, Row, SectionHeader, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, eventDate, gradients, rupees } from "@/lib/theme";
import type { EventItem, Kitty, Outing } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const SLOTS = [
  { key: "SAT_MORNING", label: "Sat morning" },
  { key: "SAT_EVENING", label: "Sat evening" },
  { key: "SUN_BRUNCH", label: "Sun brunch" },
  { key: "SUN_EVENING", label: "Sun evening" },
] as const;

export default function Events() {
  const { me } = useSession();
  const params = useLocalSearchParams<{ tab?: string }>();
  const tab = params.tab === "weekend" ? "weekend" : "kitty";
  const setTab = (t: "kitty" | "weekend") => router.setParams({ tab: t });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <WavyTopBackdrop height={150} />

      {/* Fixed Header */}
      <Row style={{ justifyContent: "space-between", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 }}>
        <Row gap={8} style={{ flex: 1 }}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
            hitSlop={8}
            style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#F3E8F6" }}
          >
            <Ionicons name="chevron-back" size={18} color={colors.pinkDark} />
          </Pressable>
          <Pressable onPress={() => router.push("/me")} hitSlop={8}>
            <Avatar name={me?.name} size={38} />
          </Pressable>
          <Text style={s.pageTitle} numberOfLines={1}>
            {tab === "kitty" ? "Kitty & Events 🎉" : "Weekend Plans 🌤️"}
          </Text>
        </Row>
        <Row gap={6}>
          {tab === "kitty" ? (
            <Pressable onPress={() => router.push("/new-post?mode=event")}>
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.createPill}>
                <Ionicons name="add" size={15} color="#fff" />
                <Text style={{ color: "#fff", fontWeight: "800", fontSize: 12 }}>Create</Text>
              </LinearGradient>
            </Pressable>
          ) : null}
          <HamburgerMenuButton />
        </Row>
      </Row>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingTop: 6, gap: 14, paddingBottom: 105 }} showsVerticalScrollIndicator={false}>

        <Small>Host it, split it, remember it: without one WhatsApp fight.</Small>

        <Row gap={8}>
          <Pressable onPress={() => setTab("kitty")} style={{ flex: 1 }}>
            {tab === "kitty" ? (
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.tabActive}>
                <Ionicons name="sparkles" size={14} color="#fff" />
                <Text style={s.tabActiveText}>Kitty & Events</Text>
              </LinearGradient>
            ) : (
              <View style={s.tabIdle}>
                <Ionicons name="sparkles-outline" size={14} color={colors.muted} />
                <Text style={s.tabIdleText}>Kitty & Events</Text>
              </View>
            )}
          </Pressable>
          <Pressable onPress={() => setTab("weekend")} style={{ flex: 1 }}>
            {tab === "weekend" ? (
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.tabActive}>
                <Ionicons name="sunny" size={14} color="#fff" />
                <Text style={s.tabActiveText}>Weekend Plans</Text>
              </LinearGradient>
            ) : (
              <View style={s.tabIdle}>
                <Ionicons name="sunny-outline" size={14} color={colors.muted} />
                <Text style={s.tabIdleText}>Weekend Plans</Text>
              </View>
            )}
          </Pressable>
        </Row>

        {tab === "kitty" ? <KittyAndEvents /> : <Weekend />}
      </ScrollView>
    </SafeAreaView>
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
    <View style={{ gap: 14 }}>
      <Row gap={8}>
        {[
          { key: "SOCIETY" as const, icon: "home" as const, label: "My society" },
          { key: "NEARBY" as const, icon: "location" as const, label: "Nearby · 5 km" },
          { key: "CITY" as const, icon: "business" as const, label: "City" },
        ].map((item) => {
          const active = scope === item.key;
          return (
            <Pressable key={item.key} onPress={() => setScope(item.key)} style={{ flex: 1 }}>
              {active ? (
                <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.tabActive}>
                  <Ionicons name={item.icon} size={13} color="#fff" />
                  <Text style={s.tabActiveText} numberOfLines={1}>{item.label}</Text>
                </LinearGradient>
              ) : (
                <View style={s.tabIdle}>
                  <Ionicons name={item.icon} size={13} color={colors.pink} />
                  <Text style={s.tabIdleText} numberOfLines={1}>{item.label}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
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
              <View style={{ backgroundColor: colors.pinkSoft, borderRadius: 14, padding: 8, alignItems: "center", width: 54 }}>
                <Text style={{ fontWeight: "900", fontSize: 18, color: colors.pink }}>{d.day}</Text>
                <Text style={{ fontSize: 11, fontWeight: "800", color: colors.pinkDark }}>{d.month}</Text>
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ fontWeight: "800", fontSize: 15.5, color: colors.ink }}>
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
                  <Small style={{ color: colors.green, fontWeight: "700" }}>
                    {e.going} going · {e.seatsLeft} left
                  </Small>
                </Row>
              </View>
            </Row>
            <Row style={{ justifyContent: "space-between" }}>
              <Button title={e.rsvpd ? "✓ You're going" : "RSVP"} small kind={e.rsvpd ? "secondary" : "primary"} onPress={() => rsvp(e)} />
              <Small style={{ color: colors.pinkDark, fontWeight: "700" }}>View details ›</Small>
            </Row>
          </Card>
        );
      })}
    </View>
  );
}

function Weekend() {
  const avail = useApi<{ mySlots: string[]; freeBySlot: Record<string, number> }>("/availability");
  const outings = useApi<Outing[]>("/outings");
  const [pending, setPending] = useState<string[] | null>(null);
  const slots = pending ?? avail.data?.mySlots ?? [];

  useFocusEffect(
    useCallback(() => {
      outings.reload();
    }, [])
  );

  async function toggle(slot: string) {
    const next = slots.includes(slot) ? slots.filter((x) => x !== slot) : [...slots, slot];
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

  const matched = slots.reduce((n, slotKey) => Math.max(n, (avail.data?.freeBySlot[slotKey] ?? 1) - 1), 0);
  const upcoming = outings.data?.filter((o) => !o.dayTrip) ?? [];
  const trips = outings.data?.filter((o) => o.dayTrip) ?? [];

  return (
    <View style={{ gap: 14 }}>
      <Card>
        <Text style={{ fontWeight: "800", fontSize: 16 }}>Say when you're free 🙋‍♀️</Text>
        <Small>No planning, no 40-message group chat. Mark your slots and we'll match you with neighbours.</Small>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {SLOTS.map((sl) => (
            <Chip key={sl.key} label={`${sl.label} · ${avail.data?.freeBySlot[sl.key] ?? 0}`} active={slots.includes(sl.key)} onPress={() => toggle(sl.key)} />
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
    </View>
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
          <Text style={{ fontWeight: "800", fontSize: 15, color: colors.ink }}>{o.title}</Text>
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
            <Small style={{ color: colors.green, fontWeight: "700" }}>
              {o.going} going · {slotsLeft} left
            </Small>
          </Row>
        </View>
      </Row>
      <Row style={{ justifyContent: "space-between" }}>
        <Button title={o.joined ? "✓ You're in" : "I'm in"} small kind={o.joined ? "secondary" : "primary"} onPress={onJoin} />
        <Small style={{ color: colors.pinkDark, fontWeight: "700" }}>View details ›</Small>
      </Row>
    </Card>
  );
}

const s = StyleSheet.create({
  pageTitle: { fontSize: 20, fontWeight: "900", color: colors.ink, letterSpacing: -0.4 },
  createPill: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  tabActive: { borderRadius: 999, paddingVertical: 9, paddingHorizontal: 8, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  tabActiveText: { color: "#fff", fontSize: 12, fontWeight: "800" },
  tabIdle: {
    borderRadius: 999,
    paddingVertical: 9,
    paddingHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.line,
  },
  tabIdleText: { color: colors.ink, fontSize: 12, fontWeight: "700" },
});
