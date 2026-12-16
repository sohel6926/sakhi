import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, Image, Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HamburgerMenuButton } from "@/components/AppMenu";
import { WavyTopBackdrop } from "@/components/AuthHeader";
import { Avatar, Badge, Button, Chip, GradientCard, Note, P, Row, SectionHeader, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { URGENT_CATS } from "@/lib/constants";
import { useSession } from "@/lib/session";
import { colors, formatTower, gradients, timeAgo } from "@/lib/theme";
import type { PublicUser, Service, Urgent } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const SERVICE_CATS = [
  { key: "", label: "All", icon: "apps" as const, color: colors.ink, bg: "#F3EDF7" },
  { key: "TAILOR", label: "Tailor", icon: "cut" as const, color: "#DB2777", bg: "#FCE7F3" },
  { key: "HOUSE_HELP", label: "House help", icon: "sparkles" as const, color: "#0284C7", bg: "#E0F2FE" },
  { key: "COOK", label: "Cook", icon: "restaurant" as const, color: "#D97706", bg: "#FEF3C7" },
  { key: "IRONING", label: "Ironing", icon: "shirt" as const, color: "#7C3AED", bg: "#F3E8FF" },
  { key: "BEAUTICIAN", label: "Beauty", icon: "color-palette" as const, color: "#E11D48", bg: "#FFE4E6" },
  { key: "TUITION", label: "Tuition", icon: "book" as const, color: "#4F46E5", bg: "#E0E7FF" },
  { key: "DRIVER", label: "Driver", icon: "car" as const, color: "#059669", bg: "#D1FAE5" },
  { key: "NANNY", label: "Nanny", icon: "happy" as const, color: "#EA580C", bg: "#FFEDD5" },
] as const;

const TRUST_STRIP = [
  { icon: "shield-checkmark" as const, color: colors.pinkDark, bg: colors.pinkSoft, label: "Verified\nNeighbours" },
  { icon: "flash" as const, color: "#D97706", bg: colors.amberSoft, label: "Quick\nBooking" },
  { icon: "calendar" as const, color: colors.purple, bg: colors.purpleSoft, label: "Same-day\nHelp" },
  { icon: "lock-closed" as const, color: colors.green, bg: colors.greenSoft, label: "Masked\nContact" },
] as const;

const SPARES = [
  { key: "GAS", label: "🔥 Spare cylinder" },
  { key: "CAR", label: "🚗 Car + I drive" },
  { key: "INVERTER", label: "🔌 Inverter" },
  { key: "FIRST_AID", label: "💊 First aid" },
  { key: "BLOOD", label: "🩸 Blood donor" },
];

export default function Help() {
  const { me } = useSession();
  const params = useLocalSearchParams<{ tab?: string }>();
  const tab = params.tab === "urgent" ? "urgent" : "services";
  const setTab = (t: "services" | "urgent") => router.setParams({ tab: t });
  const [q, setQ] = useState("");

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <WavyTopBackdrop height={150} />

      {/* Fixed Top Bar */}
      <Row style={{ justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 }}>
        <Row gap={8}>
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
          <Text style={s.pageTitle}>{tab === "services" ? "SheZone Services 🛠️" : "Urgent Help 🆘"}</Text>
        </Row>
        <Row gap={8}>
          <Pressable onPress={() => router.push("/activity")} hitSlop={8}>
            <Ionicons name="clipboard-outline" size={21} color={colors.ink} />
          </Pressable>
          <Pressable onPress={() => router.push("/urgent-new")} hitSlop={8}>
            <Ionicons name="alert-circle-outline" size={22} color={colors.red} />
          </Pressable>
          <HamburgerMenuButton />
        </Row>
      </Row>

      {tab === "services" ? (
        <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
          <View style={s.searchBox}>
            <Ionicons name="search" size={18} color="#7A7486" />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Search for tailor, cook, maid, tutor..."
              placeholderTextColor="#9A93A5"
              style={s.searchInput}
            />
            {q ? (
              <Pressable onPress={() => setQ("")}>
                <Ionicons name="close-circle" size={18} color={colors.muted} />
              </Pressable>
            ) : (
              <Ionicons name="options-outline" size={18} color={colors.pink} />
            )}
          </View>
        </View>
      ) : null}

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 14, paddingBottom: 105 }} showsVerticalScrollIndicator={false}>

        {/* Clean Tab Switcher */}
        <Row gap={8}>
          <Pressable onPress={() => setTab("services")} style={{ flex: 1 }}>
            {tab === "services" ? (
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.tabActive}>
                <Ionicons name="construct" size={15} color="#fff" />
                <Text style={s.tabActiveText}>Community Help</Text>
              </LinearGradient>
            ) : (
              <View style={s.tabIdle}>
                <Ionicons name="construct-outline" size={15} color={colors.muted} />
                <Text style={s.tabIdleText}>Community Help</Text>
              </View>
            )}
          </Pressable>
          <Pressable onPress={() => setTab("urgent")} style={{ flex: 1 }}>
            {tab === "urgent" ? (
              <LinearGradient colors={gradients.urgent} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.tabActive}>
                <Ionicons name="alert-circle" size={15} color="#fff" />
                <Text style={s.tabActiveText}>Urgent Help</Text>
              </LinearGradient>
            ) : (
              <View style={s.tabIdle}>
                <Ionicons name="alert-circle-outline" size={15} color={colors.red} />
                <Text style={[s.tabIdleText, { color: colors.red }]}>Urgent Help</Text>
              </View>
            )}
          </Pressable>
        </Row>

        {tab === "services" ? <Services q={q} /> : <UrgentHelp />}
      </ScrollView>
    </SafeAreaView>
  );
}

function Services({ q }: { q: string }) {
  const [cat, setCat] = useState("");
  const { data } = useApi<Service[]>(`/services${cat ? `?category=${cat}` : ""}`);
  const filtered = data?.filter((item) => {
    if (!q.trim()) return true;
    const needle = q.trim().toLowerCase();
    return item.name.toLowerCase().includes(needle) || item.location.toLowerCase().includes(needle) || (item.review ?? "").toLowerCase().includes(needle);
  });

  return (
    <View style={{ gap: 14 }}>
      {/* 4-column Trust Strip */}
      <View style={s.trustRow}>
        {TRUST_STRIP.map((t) => (
          <View key={t.label} style={{ flex: 1, alignItems: "center", gap: 4 }}>
            <View style={[s.trustIcon, { backgroundColor: t.bg }]}>
              <Ionicons name={t.icon} size={17} color={t.color} />
            </View>
            <Text style={s.trustLabel}>{t.label}</Text>
          </View>
        ))}
      </View>

      {/* Purple-Indigo Hero Banner with Real Smiling Helper Photo */}
      <LinearGradient colors={["#4338CA", "#7C3AED", "#9333EA"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.heroBanner}>
        <View style={{ flex: 1, gap: 6, paddingRight: 102 }}>
          <Text style={{ color: "#fff", fontWeight: "900", fontSize: 17, lineHeight: 22 }}>
            Home Services{"\n"}at Your Doorstep
          </Text>
          <Text style={{ color: "rgba(255,255,255,0.9)", fontSize: 12, lineHeight: 16 }}>
            Find trusted & verified local helpers inside your gate.
          </Text>
          <Pressable onPress={() => router.push("/new-post")} style={s.heroCta}>
            <Text style={{ color: "#fff", fontWeight: "800", fontSize: 12 }}>Post a Need →</Text>
          </Pressable>
        </View>
        <Image source={require("../../../assets/services-helper.png")} style={s.heroHelperImg} resizeMode="contain" />
      </LinearGradient>

      {/* Browse Services by Category Grid */}
      <Row style={{ justifyContent: "space-between" }}>
        <Row gap={6}>
          <Ionicons name="grid" size={16} color={colors.pink} />
          <Text style={s.secTitle}>Browse Services by Category</Text>
        </Row>
        <Pressable onPress={() => setCat("")}>
          <Text style={{ color: colors.pinkDark, fontWeight: "700", fontSize: 12.5 }}>See All ›</Text>
        </Pressable>
      </Row>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {SERVICE_CATS.map((c) => {
          const active = cat === c.key;
          return (
            <Pressable key={c.key} onPress={() => setCat(c.key)} style={[s.catTile, active && s.catTileActive]}>
              <View style={[s.catBadge, { backgroundColor: c.bg }]}>
                <Ionicons name={c.icon} size={20} color={c.color} />
              </View>
              <Text style={[s.catLabel, active && { color: colors.pinkDark, fontWeight: "800" }]} numberOfLines={1}>
                {c.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Small>Ranked by distance from your door, never by who paid for ads.</Small>

      {/* Service Provider Cards */}
      {filtered?.map((srv) => (
        <Pressable key={srv.id} onPress={() => router.push({ pathname: "/service-detail", params: { id: srv.id } })} style={s.card}>
          <Row style={{ alignItems: "flex-start" }} gap={12}>
            <Avatar name={srv.name} size={46} tone="amber" showPhoto />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontWeight: "800", fontSize: 15.5, color: colors.ink }}>{srv.name}</Text>
              <Small>
                {srv.location} · {srv.distanceM < 1000 ? `${srv.distanceM} m` : `${(srv.distanceM / 1000).toFixed(1)} km`}
              </Small>
              <Row style={{ flexWrap: "wrap" }} gap={6}>
                <Badge label={`✔ Verified by ${srv.verifiedBy} neighbours`} tone="green" />
                {srv.availableNow ? <Badge label="🟢 Free this week" tone="green" /> : null}
              </Row>
              <Small>
                ⭐ {srv.rating.toFixed(1)} · {srv.jobs} jobs {srv.priceNote ? `· ${srv.priceNote}` : ""}
              </Small>
              {srv.review ? <Small style={{ fontStyle: "italic" }}>💬 "{srv.review}"</Small> : null}
            </View>
          </Row>
          <Row style={{ justifyContent: "space-between", marginTop: 4 }}>
            <Pressable
              onPress={() => Alert.alert("Request sent", `${srv.name.split(" ")[0]} will get your request through SheZone. Your number stays masked.`)}
              style={s.bookPill}
            >
              <Text style={{ color: colors.pinkDark, fontWeight: "800", fontSize: 12.5 }}>Ask / book</Text>
            </Pressable>
            <Row gap={3}>
              <Text style={{ color: colors.pinkDark, fontWeight: "700", fontSize: 12.5 }}>View details</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.pinkDark} />
            </Row>
          </Row>
        </Pressable>
      ))}

      {/* Become a Service Provider / Post Need Banner matching Reference */}
      <LinearGradient colors={["#FFF7ED", "#FDF2F8"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.providerCard}>
        <View style={{ flex: 1, gap: 5, paddingRight: 84 }}>
          <Text style={{ fontWeight: "900", fontSize: 15.5, color: colors.ink }}>Can't find who you need?</Text>
          <Small style={{ lineHeight: 17 }}>
            Post it to your society and reach verified neighbours in under 20 minutes.
          </Small>
          <Pressable onPress={() => router.push("/new-post")} style={{ alignSelf: "flex-start", marginTop: 4 }}>
            <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 }}>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 12.5 }}>Post my need →</Text>
            </LinearGradient>
          </Pressable>
        </View>
        <Image source={require("../../../assets/provider-shop.png")} style={s.providerImg} resizeMode="contain" />
      </LinearGradient>
    </View>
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
      Alert.alert("Who helped you?", "Confirming gives her +50 SheZone points.", [
        ...helpers.slice(0, 3).map((h) => ({
          text: `${h.name} (T${h.tower})`,
          onPress: async () => {
            await api(`/urgent/${u.id}/resolve`, { body: { helperId: h.id } });
            list.reload();
          },
        })),
        {
          text: "Sorted, no one from SheZone",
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
    <View style={{ gap: 14 }}>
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

      <View style={s.card}>
        <Text style={{ fontWeight: "800", fontSize: 15.5, color: colors.ink }}>🔥 Spare register in your society</Text>
        <Row gap={24}>
          <View>
            <Text style={{ fontSize: 24, fontWeight: "900", color: colors.pink }}>{spares.data?.nearby.GAS ?? 0}</Text>
            <Small>Spare cylinders</Small>
          </View>
          <View>
            <Text style={{ fontSize: 24, fontWeight: "900", color: colors.purple }}>{spares.data?.nearby.CAR ?? 0}</Text>
            <Small>Cars on call</Small>
          </View>
        </Row>
        <Small>🔁 Borrow & return is logged, so nobody has to awkwardly ask twice.</Small>
        <Button title="📞 Gas agency emergency line" small kind="ghost" style={{ alignSelf: "flex-start" }} onPress={() => Linking.openURL("tel:1906")} />
      </View>

      <SectionHeader title="🙋‍♀️ Mark what you can spare" />
      <Small>Neighbours only see it when someone is actually in trouble.</Small>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {SPARES.map((sp) => (
          <Chip key={sp.key} label={sp.label} active={mine.includes(sp.key)} onPress={() => toggleSpare(sp.key)} />
        ))}
      </View>

      <SectionHeader title="Requests right now" />
      {list.data?.map((u) => {
        const cat = URGENT_CATS.find((c) => c.key === u.category);
        return (
          <View key={u.id} style={[s.card, u.status === "OPEN" && { borderColor: "#FCA5A5", borderWidth: 1.5 }]}>
            <Badge label={u.status === "OPEN" ? `🔴 LIVE · ${timeAgo(u.createdAt)}` : `✅ ${timeAgo(u.createdAt)}`} tone={u.status === "OPEN" ? "red" : "green"} />
            <Text style={{ fontWeight: "800", fontSize: 15, color: colors.ink }}>
              {cat?.emoji} {u.mine ? "Your request" : `${u.requester.name}, ${formatTower(u.requester.tower)}`}: {cat?.label.toLowerCase()}
            </Text>
            <P muted style={{ paddingRight: u.status === "OPEN" ? 58 : 0 }}>"{u.note}"</P>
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
            {u.status === "OPEN" ? (
              <Image source={require("../../../assets/home-kettle.png")} style={{ position: "absolute", right: 10, bottom: 10, width: 52, height: 52 }} resizeMode="contain" />
            ) : null}
          </View>
        );
      })}
      <Note>🛡️ Verified residents only · max 3 urgent posts a week · helpers rated after each request · medical emergencies: call 108.</Note>
    </View>
  );
}

const s = StyleSheet.create({
  pageTitle: { fontSize: 21, fontWeight: "900", color: colors.ink, letterSpacing: -0.4 },
  tabActive: { borderRadius: 999, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  tabActiveText: { color: "#fff", fontSize: 13, fontWeight: "800" },
  tabIdle: {
    borderRadius: 999,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.line,
  },
  tabIdleText: { color: colors.ink, fontSize: 13, fontWeight: "700" },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 999,
    borderWidth: 1.2,
    borderColor: "#E4D7EC",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.ink, outlineStyle: "none" as any },
  trustRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: colors.line,
  },
  trustIcon: { width: 34, height: 34, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  trustLabel: { fontSize: 10.5, fontWeight: "700", color: colors.ink, textAlign: "center", lineHeight: 13 },
  heroBanner: { borderRadius: 22, padding: 16, minHeight: 134, justifyContent: "center", position: "relative", overflow: "hidden" },
  heroCta: { backgroundColor: colors.pink, alignSelf: "flex-start", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, marginTop: 4 },
  heroHelperImg: { position: "absolute", right: 2, bottom: -6, width: 108, height: 140 },
  secTitle: { fontSize: 15.5, fontWeight: "800", color: colors.ink },
  catTile: {
    width: "23.1%",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: colors.line,
  },
  catTileActive: { borderColor: colors.pink, backgroundColor: "#FDF2F8" },
  catBadge: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  catLabel: { fontSize: 11, fontWeight: "700", color: colors.ink, textAlign: "center" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
    position: "relative",
    overflow: "hidden",
  },
  bookPill: { backgroundColor: colors.pinkSoft, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999 },
  providerCard: { borderRadius: 20, padding: 16, borderWidth: 1, borderColor: "#F3DFEA", position: "relative", overflow: "hidden", minHeight: 112, justifyContent: "center" },
  providerImg: { position: "absolute", right: 8, bottom: 4, width: 86, height: 86 },
});
