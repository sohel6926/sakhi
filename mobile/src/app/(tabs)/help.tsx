import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, Linking, Pressable, ScrollView, Text, View } from "react-native";
import { Avatar, Badge, Button, Card, Chip, GradientCard, H1, Note, P, Row, Screen, SectionHeader, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { URGENT_CATS } from "@/lib/constants";
import { colors, formatTower, gradients, timeAgo } from "@/lib/theme";
import type { PublicUser, Service, Urgent } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const SERVICE_CATS = [
  { key: "", label: "All" },
  { key: "TAILOR", label: "🧵 Tailor" },
  { key: "HOUSE_HELP", label: "🧹 House help" },
  { key: "COOK", label: "👩‍🍳 Cook" },
  { key: "IRONING", label: "👔 Ironing" },
  { key: "BEAUTICIAN", label: "💇‍♀️ Beautician" },
  { key: "TUITION", label: "📖 Tuition" },
  { key: "DRIVER", label: "🚗 Driver" },
  { key: "NANNY", label: "👶 Nanny" },
];


const SPARES = [
  { key: "GAS", label: "🔥 Spare cylinder" },
  { key: "CAR", label: "🚗 Car + I drive" },
  { key: "INVERTER", label: "🔌 Inverter" },
  { key: "FIRST_AID", label: "💊 First aid" },
  { key: "BLOOD", label: "🩸 Blood donor" },
];

export default function Help() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const tab = params.tab === "urgent" ? "urgent" : "services";
  const setTab = (t: "services" | "urgent") => router.setParams({ tab: t });
  return (
    <Screen>
      <H1>{tab === "services" ? "Community Help 🤲" : "Urgent Help 🆘"}</H1>
      <P muted>The tailor aunty, the maid, the spare cylinder: all within your gate.</P>
      {tab === "services" ? <Services /> : <UrgentHelp />}
    </Screen>
  );
}

function Services() {
  const [cat, setCat] = useState("");
  const { data } = useApi<Service[]>(`/services${cat ? `?category=${cat}` : ""}`);
  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {SERVICE_CATS.map((c) => (
          <Chip key={c.key} label={c.label} active={cat === c.key} onPress={() => setCat(c.key)} />
        ))}
      </ScrollView>
      <Small>Ranked by distance from your door, never by who paid for ads.</Small>
      {data?.map((s) => (
        <Card key={s.id} onPress={() => router.push({ pathname: "/service-detail", params: { id: s.id } })}>
          <Row style={{ alignItems: "flex-start" }}>
            <Avatar name={s.name} size={40} tone="amber" />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontWeight: "700", fontSize: 15 }}>{s.name}</Text>
              <Small>
                {s.location} · {s.distanceM < 1000 ? `${s.distanceM} m` : `${(s.distanceM / 1000).toFixed(1)} km`}
              </Small>
              <Row style={{ flexWrap: "wrap" }}>
                <Badge label={`✔ Verified by ${s.verifiedBy} neighbours`} tone="green" />
                {s.availableNow ? <Badge label="🟢 Free this week" tone="green" /> : null}
              </Row>
              <Small>
                ⭐ {s.rating.toFixed(1)} · {s.jobs} jobs {s.priceNote ? `· ${s.priceNote}` : ""}
              </Small>
              {s.review ? <Small style={{ fontStyle: "italic" }}>💬 "{s.review}"</Small> : null}
            </View>
          </Row>
          <Row style={{ justifyContent: "space-between" }}>
            <Button
              title="Ask / book"
              small
              kind="secondary"
              onPress={() => Alert.alert("Request sent", `${s.name.split(" ")[0]} will get your request through Sakhi. Your number stays masked.`)}
            />
            <Small style={{ color: colors.pink, fontWeight: "700" }}>View details ›</Small>
          </Row>
        </Card>
      ))}
      <Card>
        <Text style={{ fontWeight: "800" }}>Can't find who you need? 📢</Text>
        <Small>Post it: everyone in your society will see it. Most needs get an answer in under 20 minutes.</Small>
        <Button title="Post my need" small onPress={() => router.push("/new-post")} style={{ alignSelf: "flex-start" }} />
      </Card>
    </>
  );
}

function UrgentHelp() {
  const list = useApi<Urgent[]>("/urgent");
  const spares = useApi<{ mine: string[]; nearby: Record<string, number> }>("/spares");
  const [pending, setPending] = useState<string[] | null>(null);
  const mine = pending ?? spares.data?.mine ?? [];

  async function toggleSpare(k: string) {
    const next = mine.includes(k) ? mine.filter((x) => x !== k) : [...mine, k];
    setPending(next);
    try {
      await api("/spares", { method: "PUT", body: { kinds: next } });
      await spares.reload();
    } catch (e) {
      handleError(e);
    } finally {
      setPending(null);
    }
  }

  async function respond(u: Urgent) {
    try {
      await api(`/urgent/${u.id}/respond`, { method: "POST" });
      Alert.alert("Thank you 💛", "She'll see you're coming. Her flat number is shared once she accepts you.");
      list.reload();
    } catch (e) {
      handleError(e);
    }
  }

  async function resolve(u: Urgent) {
    try {
      const helpers = await api<PublicUser[]>(`/urgent/${u.id}/responders`);
      Alert.alert("Who helped you?", "Confirming gives her +50 Sakhi points.", [
        ...helpers.slice(0, 3).map((h) => ({
          text: `${h.name} (T${h.tower})`,
          onPress: async () => {
            await api(`/urgent/${u.id}/resolve`, { body: { helperId: h.id } });
            list.reload();
          },
        })),
        {
          text: "Sorted, no one from Sakhi",
          onPress: async () => {
            await api(`/urgent/${u.id}/resolve`, { body: {} });
            list.reload();
          },
        },
      ]);
    } catch (e) {
      handleError(e);
    }
  }

  return (
    <>
      <GradientCard colors={gradients.urgent}>
        <Text style={{ color: "#fff", fontWeight: "800", fontSize: 17 }}>🆘 Ask your society for help, right now</Text>
        <Text style={{ color: "#fff" }}>Goes only to verified women in your own community.</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
          {URGENT_CATS.map((c) => (
            <Pressable
              key={c.key}
              onPress={() => router.push({ pathname: "/urgent-new", params: { category: c.key } })}
              style={{ backgroundColor: "rgba(255,255,255,0.22)", borderRadius: 14, paddingVertical: 10, width: "31%", alignItems: "center" }}
            >
              <Text style={{ fontSize: 22 }}>{c.emoji}</Text>
              <Text style={{ color: "#fff", fontSize: 11, fontWeight: "700", textAlign: "center" }}>{c.label}</Text>
            </Pressable>
          ))}
        </View>
      </GradientCard>

      <Card>
        <Text style={{ fontWeight: "800" }}>🔥 Spare register in your society</Text>
        <Row gap={20}>
          <View>
            <Text style={{ fontSize: 22, fontWeight: "800", color: colors.pink }}>{spares.data?.nearby.GAS ?? 0}</Text>
            <Small>Spare cylinders</Small>
          </View>
          <View>
            <Text style={{ fontSize: 22, fontWeight: "800", color: colors.pink }}>{spares.data?.nearby.CAR ?? 0}</Text>
            <Small>Cars on call</Small>
          </View>
        </Row>
        <Small>🔁 Borrow & return is logged, so nobody has to awkwardly ask twice.</Small>
        <Button title="📞 Gas agency emergency line" small kind="ghost" style={{ alignSelf: "flex-start" }} onPress={() => Linking.openURL("tel:1906")} />
      </Card>

      <SectionHeader title="🙋‍♀️ Mark what you can spare" />
      <Small>Neighbours only see it when someone is actually in trouble.</Small>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {SPARES.map((s) => (
          <Chip key={s.key} label={s.label} active={mine.includes(s.key)} onPress={() => toggleSpare(s.key)} />
        ))}
      </View>

      <SectionHeader title="Requests right now" />
      {list.data?.map((u) => {
        const cat = URGENT_CATS.find((c) => c.key === u.category);
        return (
          <Card key={u.id} style={u.status === "OPEN" ? { borderColor: colors.red } : undefined}>
            <Badge label={u.status === "OPEN" ? `🔴 LIVE · ${timeAgo(u.createdAt)}` : `✅ ${timeAgo(u.createdAt)}`} tone={u.status === "OPEN" ? "red" : "green"} />
            <Text style={{ fontWeight: "700" }}>
              {cat?.emoji} {u.mine ? "Your request" : `${u.requester.name}, ${formatTower(u.requester.tower)}`}: {cat?.label.toLowerCase()}
            </Text>
            <P muted>"{u.note}"</P>
            {u.status === "RESOLVED" && u.resolvedBy ? (
              <Small style={{ color: colors.green }}>
                ✅ Resolved by {u.resolvedBy.name} ({formatTower(u.resolvedBy.tower)}) in {u.minutesToResolve} min
              </Small>
            ) : null}
            {u.status === "OPEN" ? (
              <Row>
                {u.mine ? <Button title="Mark resolved" small onPress={() => resolve(u)} /> : <Button title="I can help" small onPress={() => respond(u)} />}
                <Small>{u.responders} responding</Small>
              </Row>
            ) : null}
          </Card>
        );
      })}
      <Note>🛡️ Verified residents only · max 3 urgent posts a week · helpers rated after each request · medical emergencies: call 108.</Note>
    </>
  );
}
