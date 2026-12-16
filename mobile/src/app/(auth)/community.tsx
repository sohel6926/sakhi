import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlendedArt, SheZoneTopBar, WavyFooter, WavyTopBackdrop } from "@/components/AuthHeader";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, gradients } from "@/lib/theme";
import { handleError } from "@/lib/useApi";

type Community = {
  id: string;
  name: string;
  area: string;
  city: string;
  pin: string;
  rwaPartner: boolean;
  distanceKm?: number;
  members: number;
};

export default function CommunityScreen() {
  const { refresh } = useSession();
  const [q, setQ] = useState("");
  const [list, setList] = useState<Community[]>([]);
  const [locating, setLocating] = useState(false);
  const [locatedNote, setLocatedNote] = useState(false);
  const [picked, setPicked] = useState<Community | null>(null);
  const [tower, setTower] = useState("");
  const [flat, setFlat] = useState("");
  const [resident, setResident] = useState<"owner" | "tenant">("owner");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      api<Community[]>(`/communities?q=${encodeURIComponent(q)}`)
        .then(setList)
        .catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  function useMyLocation() {
    setLocating(true);
    setQ("");
    const done = () => {
      api<Community[]>("/communities")
        .then((res) => {
          setList(res);
          setLocatedNote(true);
        })
        .catch(() => {})
        .finally(() => setLocating(false));
    };
    const geo = (globalThis as any)?.navigator?.geolocation;
    if (geo?.getCurrentPosition) {
      geo.getCurrentPosition(done, done, { timeout: 3000 });
    } else {
      done();
    }
  }

  async function submit() {
    if (!picked || !tower.trim() || !flat.trim()) return;
    setSaving(true);
    try {
      await api("/me/community", {
        body: { communityId: picked.id, tower: tower.trim(), flat: flat.trim(), residentType: resident },
      });
      await refresh();
      router.replace("/verify");
    } catch (e) {
      handleError(e);
    } finally {
      setSaving(false);
    }
  }

  if (picked) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
        <WavyTopBackdrop height={210} />
        <SheZoneTopBar onBack={() => setPicked(null)} />
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between", paddingTop: 6 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={{ gap: 14 }}>

            <View style={{ paddingHorizontal: 18 }}>
              <View style={s.heroRow}>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={s.h1}>Your Flat</Text>
                  <View style={s.pinkLine} />
                  <Text style={s.sub}>Add your flat details so your neighbours can recognize you in your society.</Text>
                </View>
                <BlendedArt source={require("../../../assets/apartment-hero.png")} style={{ width: 124, height: 106 }} />
              </View>
            </View>

            <View style={s.societyPickCard}>
              <Image source={require("../../../assets/society-thumb.jpg")} style={s.thumbLarge} resizeMode="cover" />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.socTitle}>{picked.name}</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Ionicons name="location" size={14} color={colors.pink} />
                  <Text style={s.socMeta}>
                    {picked.area}, {picked.city} · {picked.members} members
                  </Text>
                </View>
                <Pressable onPress={() => setPicked(null)} style={s.changeBtn}>
                  <Ionicons name="swap-horizontal" size={14} color={colors.pinkDark} />
                  <Text style={s.changeBtnText}>Change community</Text>
                </Pressable>
              </View>
            </View>

            <View style={{ paddingHorizontal: 18, gap: 14 }}>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <View style={{ flex: 1, gap: 6 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                    <Ionicons name="business-outline" size={15} color={colors.purple} />
                    <Text style={s.fieldLabel}>Tower / Block</Text>
                  </View>
                  <View style={s.fieldBox}>
                    <TextInput
                      value={tower}
                      onChangeText={setTower}
                      placeholder="B"
                      placeholderTextColor="#B3ACBD"
                      style={s.fieldInput}
                    />
                  </View>
                </View>

                <View style={{ flex: 1, gap: 6 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                    <Ionicons name="home-outline" size={15} color={colors.pinkDark} />
                    <Text style={s.fieldLabel}>Flat number</Text>
                  </View>
                  <View style={s.fieldBox}>
                    <Ionicons name="home-outline" size={16} color="#7A7486" />
                    <TextInput
                      value={flat}
                      onChangeText={setFlat}
                      placeholder="1104"
                      placeholderTextColor="#B3ACBD"
                      style={s.fieldInput}
                    />
                  </View>
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 10 }}>
                <Pressable onPress={() => setResident("owner")} style={{ flex: 1 }}>
                  {resident === "owner" ? (
                    <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.pillActive}>
                      <Ionicons name="checkmark" size={16} color="#fff" />
                      <Text style={s.pillActiveText}>I own it</Text>
                    </LinearGradient>
                  ) : (
                    <View style={s.pillIdle}>
                      <Ionicons name="checkmark" size={16} color={colors.muted} />
                      <Text style={s.pillIdleText}>I own it</Text>
                    </View>
                  )}
                </Pressable>

                <Pressable onPress={() => setResident("tenant")} style={{ flex: 1 }}>
                  {resident === "tenant" ? (
                    <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.pillActive}>
                      <Ionicons name="key" size={15} color="#fff" />
                      <Text style={s.pillActiveText}>I rent</Text>
                    </LinearGradient>
                  ) : (
                    <View style={s.pillIdle}>
                      <Ionicons name="key-outline" size={15} color={colors.muted} />
                      <Text style={s.pillIdleText}>I rent</Text>
                    </View>
                  )}
                </Pressable>
              </View>

              <View style={s.lockBanner}>
                <Ionicons name="lock-closed" size={18} color={colors.purple} />
                <Text style={s.lockText}>Your flat number is never shown to anyone. Neighbours only see your tower.</Text>
              </View>

              <Pressable
                onPress={submit}
                disabled={!tower.trim() || !flat.trim() || saving}
                style={({ pressed }) => [{ opacity: !tower.trim() || !flat.trim() || saving ? 0.5 : pressed ? 0.9 : 1 }]}
              >
                <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.ctaBtn}>
                  <Text style={s.ctaText}>{saving ? "Saving..." : "Continue →"}</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>

          <WavyFooter showCityscape />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
      <WavyTopBackdrop height={210} />
      <SheZoneTopBar />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between", paddingTop: 6 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={{ gap: 14 }}>

          <View style={{ paddingHorizontal: 18, gap: 10 }}>
            <View style={s.heroRow}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.h1}>Where do you live?</Text>
                <View style={s.pinkLine} />
              </View>
              <BlendedArt source={require("../../../assets/apartment-hero.png")} style={{ width: 118, height: 98 }} />
            </View>
            <Text style={s.sub}>SheZone works apartment by apartment. Search your gated community, area or PIN code.</Text>

            <Pressable onPress={useMyLocation} disabled={locating} style={({ pressed }) => [{ opacity: locating ? 0.65 : pressed ? 0.9 : 1 }]}>
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.ctaBtn}>
                <Ionicons name="locate" size={18} color="#fff" />
                <Text style={s.ctaText}>{locating ? "Locating..." : locatedNote ? "Location active" : "Use my location"}</Text>
              </LinearGradient>
            </Pressable>

            <View style={s.lockBanner}>
              <Ionicons name="lock-closed" size={18} color={colors.purple} />
              <Text style={s.lockText}>We check your location once to find your society. We never save it.</Text>
            </View>

            <View style={s.searchBox}>
              <Ionicons name="search" size={18} color="#7A7486" />
              <TextInput
                value={q}
                onChangeText={setQ}
                placeholder="Or search by name, area or PIN code"
                placeholderTextColor="#9A93A5"
                style={s.searchInput}
              />
            </View>

            <View style={s.listHeader}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Ionicons name="business" size={18} color={colors.pink} />
                <Text style={s.listTitle}>{q.trim() ? "Matches" : "Societies near you"}</Text>
              </View>
              <View style={s.foundBadge}>
                <Text style={s.foundText}>{`${list.length} Found`}</Text>
              </View>
            </View>

            <View style={{ gap: 10 }}>
              {list.map((c) => (
                <Pressable key={c.id} onPress={() => setPicked(c)} style={({ pressed }) => [s.socCard, pressed && { opacity: 0.88 }]}>
                  <Image source={require("../../../assets/society-thumb.jpg")} style={s.thumb} resizeMode="cover" />
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                      <Text style={s.socCardName} numberOfLines={1}>
                        {c.name}
                      </Text>
                      {c.rwaPartner ? (
                        <View style={s.rwaBadge}>
                          <Ionicons name="checkmark" size={12} color={colors.green} />
                          <Text style={s.rwaText}>RWA partner</Text>
                        </View>
                      ) : null}
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                      <Ionicons name="location" size={13} color={colors.pink} />
                      <Text style={s.socCardMeta} numberOfLines={1}>
                        {c.distanceKm != null ? `${c.distanceKm.toFixed(1)} km · ` : ""}
                        {c.area} · {c.members} members
                      </Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.pink} />
                </Pressable>
              ))}
            </View>

            <View style={s.helpCard}>
              <Text style={{ fontWeight: "700", color: colors.ink, fontSize: 13.5 }}>Can't find yours?</Text>
              <Text style={{ color: colors.muted, fontSize: 12.5, lineHeight: 17 }}>
                Write to hello@shezone.in with your community name. We onboard new RWAs in about a day.
              </Text>
            </View>
          </View>
        </View>

        <WavyFooter showCityscape />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  heroRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  h1: { fontSize: 26, fontWeight: "900", color: colors.ink, letterSpacing: -0.5 },
  pinkLine: { width: 96, height: 3, borderRadius: 2, backgroundColor: "#F472B6" },
  sub: { fontSize: 13.5, lineHeight: 19, color: "#4A4458" },
  ctaBtn: { borderRadius: 999, paddingVertical: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  ctaText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  lockBanner: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.purpleSoft, padding: 12, borderRadius: 14 },
  lockText: { flex: 1, fontSize: 12.5, lineHeight: 17, color: "#4A4458" },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: "#B76BB8",
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  searchInput: { flex: 1, fontSize: 14.5, color: colors.ink, outlineStyle: "none" as any },
  listHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  listTitle: { fontSize: 16.5, fontWeight: "800", color: colors.ink },
  foundBadge: { backgroundColor: colors.pinkSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  foundText: { color: colors.pinkDark, fontSize: 12, fontWeight: "700" },
  socCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  thumb: { width: 64, height: 54, borderRadius: 12, backgroundColor: "#F9EEF4" },
  socCardName: { flex: 1, fontSize: 14.5, fontWeight: "800", color: colors.ink },
  rwaBadge: { flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: colors.greenSoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  rwaText: { color: colors.green, fontSize: 11, fontWeight: "700" },
  socCardMeta: { fontSize: 12, color: colors.muted },
  helpCard: { backgroundColor: "#fff", borderRadius: 16, padding: 13, gap: 3, borderWidth: 1, borderColor: colors.line },
  societyPickCard: {
    marginHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  thumbLarge: { width: 82, height: 78, borderRadius: 14, backgroundColor: "#F9EEF4" },
  socTitle: { fontSize: 16, fontWeight: "800", color: colors.ink },
  socMeta: { fontSize: 12, color: colors.muted, flex: 1 },
  changeBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1.2,
    borderColor: colors.pink,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 4,
  },
  changeBtnText: { color: colors.pinkDark, fontSize: 12, fontWeight: "700" },
  fieldLabel: { fontSize: 13.5, fontWeight: "700", color: colors.ink },
  fieldBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: "#E4D7EC",
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  fieldInput: { flex: 1, fontSize: 15.5, fontWeight: "600", color: colors.ink, outlineStyle: "none" as any },
  pillActive: { borderRadius: 999, paddingVertical: 11, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  pillActiveText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  pillIdle: {
    borderRadius: 999,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#fff",
    borderWidth: 1.2,
    borderColor: colors.line,
  },
  pillIdleText: { color: colors.ink, fontWeight: "600", fontSize: 14 },
});
