import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Avatar, Badge, Card, Chip, Empty, H2, Loading, Row, Screen, Small } from "@/components/ui";
import { colors, eventDate, timeAgo } from "@/lib/theme";
import type { ActivityCategory, ActivityItem, EventItem, Outing } from "@/lib/types";
import { useApi } from "@/lib/useApi";

type ActivityRes = {
  items: ActivityItem[];
  eventsRegistered: EventItem[];
  outingsJoined: Outing[];
  friendsCount: number;
};

const FILTERS = [
  { key: "ALL", label: "All Activity" },
  { key: "EVENTS", label: "🎉 Events & Plans" },
  { key: "CONTACT", label: "💬 Contacts & Chats" },
  { key: "FRIEND", label: "👯‍♀️ Friends" },
  { key: "BAZAAR", label: "🛍️ Orders & Help" },
] as const;

const CAT_BADGE: Record<ActivityCategory, { label: string; emoji: string; tone: "pink" | "purple" | "green" | "amber" }> = {
  EVENT: { label: "Event", emoji: "🎉", tone: "pink" },
  OUTING: { label: "Weekend Plan", emoji: "🌤️", tone: "amber" },
  CONTACT: { label: "Contacted", emoji: "💬", tone: "purple" },
  FRIEND: { label: "Friends", emoji: "👯‍♀️", tone: "pink" },
  ORDER: { label: "Bazaar Order", emoji: "🛍️", tone: "green" },
  SERVICE: { label: "Service", emoji: "🧵", tone: "amber" },
};

export default function ActivityScreen() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("ALL");
  const { data, loading, reload } = useApi<ActivityRes>("/activity");

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  const items = (data?.items ?? []).filter((item) => {
    if (filter === "ALL") return true;
    if (filter === "EVENTS") return item.category === "EVENT" || item.category === "OUTING";
    if (filter === "CONTACT") return item.category === "CONTACT";
    if (filter === "FRIEND") return item.category === "FRIEND";
    if (filter === "BAZAAR") return item.category === "ORDER" || item.category === "SERVICE";
    return true;
  });

  const contactCount = (data?.items ?? []).filter((i) => i.category === "CONTACT" || i.category === "ORDER" || i.category === "SERVICE").length;

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading && !data}>
      {loading && !data ? <Loading /> : null}

      <Row gap={10}>
        <Card style={{ flex: 1, alignItems: "center" }} onPress={() => setFilter("EVENTS")}>
          <Text style={{ fontSize: 22, fontWeight: "900", color: colors.pink }}>{(data?.eventsRegistered.length ?? 0) + (data?.outingsJoined.length ?? 0)}</Text>
          <Small style={{ textAlign: "center" }}>Registered Events & Plans</Small>
        </Card>
        <Card style={{ flex: 1, alignItems: "center" }} onPress={() => setFilter("CONTACT")}>
          <Text style={{ fontSize: 22, fontWeight: "900", color: colors.purple }}>{contactCount}</Text>
          <Small style={{ textAlign: "center" }}>People Contacted</Small>
        </Card>
        <Card style={{ flex: 1, alignItems: "center" }} onPress={() => router.push("/friends")}>
          <Text style={{ fontSize: 22, fontWeight: "900", color: colors.green }}>{data?.friendsCount ?? 0}</Text>
          <Small style={{ textAlign: "center" }}>Friends Circle</Small>
        </Card>
      </Row>

      {(data?.eventsRegistered.length || data?.outingsJoined.length) ? (
        <Card>
          <H2>Your Upcoming Registrations</H2>
          {data.eventsRegistered.map((e) => {
            const d = eventDate(e.startsAt);
            return (
              <Row
                key={e.id}
                gap={10}
                style={{ paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.line }}
              >
                <Text style={{ fontSize: 24 }}>{e.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "700" }}>{e.title}</Text>
                  <Small>
                    {d.weekday}, {d.day} {d.month} · {e.venue}
                  </Small>
                </View>
                <Chip label="View" onPress={() => router.push({ pathname: "/event-detail", params: { id: e.id } })} />
              </Row>
            );
          })}
          {data.outingsJoined.map((o) => {
            const d = eventDate(o.startsAt);
            return (
              <Row
                key={o.id}
                gap={10}
                style={{ paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.line }}
              >
                <Text style={{ fontSize: 24 }}>{o.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "700" }}>{o.title}</Text>
                  <Small>
                    {d.weekday}, {d.day} {d.month} · {o.place}
                  </Small>
                </View>
                <Chip label="View" onPress={() => router.push({ pathname: "/outing-detail", params: { id: o.id } })} />
              </Row>
            );
          })}
        </Card>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {FILTERS.map((f) => (
          <Chip key={f.key} label={f.label} active={filter === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </ScrollView>

      <H2>Activity & Communication History</H2>
      {items.length === 0 ? (
        <Empty emoji="📋" text="No activity in this category yet." />
      ) : (
        items.map((item) => {
          const meta = CAT_BADGE[item.category];
          return (
            <Card key={item.id} onPress={item.route ? () => router.push(item.route as any) : undefined}>
              <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                <Row gap={8}>
                  <Text style={{ fontSize: 20 }}>{meta.emoji}</Text>
                  <Badge label={meta.label} tone={meta.tone} />
                </Row>
                <Small>{timeAgo(item.createdAt)}</Small>
              </Row>
              <Text style={{ fontWeight: "700", fontSize: 15, color: colors.ink }}>{item.title}</Text>
              {item.subtitle ? <Small style={{ color: colors.ink }}>{item.subtitle}</Small> : null}
              {item.withWho ? (
                <Row gap={8} style={{ marginTop: 2 }}>
                  <Avatar name={item.withWho} size={24} showPhoto />
                  <Small style={{ color: colors.pinkDark, fontWeight: "600" }}>
                    With {item.withWho}
                    {item.withTower ? ` (${item.withTower})` : ""}
                  </Small>
                </Row>
              ) : null}
            </Card>
          );
        })
      )}
    </Screen>
  );
}
