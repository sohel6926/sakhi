import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlendedArt, SakhiTopBar, WavyFooter, WavyTopBackdrop } from "@/components/AuthHeader";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, gradients } from "@/lib/theme";
import { handleError } from "@/lib/useApi";

const IDS = [
  {
    key: "AADHAAR_DIGILOCKER",
    label: "Aadhaar via DigiLocker",
    sub: "Instant · we never see your Aadhaar number",
    recommended: true,
    icon: "finger-print" as const,
    iconColor: "#D97706",
    iconBg: "#FEF3C7",
  },
  {
    key: "VOTER_ID",
    label: "Voter ID",
    sub: "Photo of the card",
    recommended: false,
    icon: "card" as const,
    iconColor: "#2563EB",
    iconBg: "#DBEAFE",
  },
  {
    key: "DRIVING_LICENCE",
    label: "Driving licence",
    sub: "Photo of the card",
    recommended: false,
    icon: "car" as const,
    iconColor: "#7C3AED",
    iconBg: "#EDE9FE",
  },
  {
    key: "PASSPORT",
    label: "Passport",
    sub: "Photo page",
    recommended: false,
    icon: "book" as const,
    iconColor: "#1E3A8A",
    iconBg: "#E0E7FF",
  },
  {
    key: "VIDEO_CALL",
    label: "Video call with a woman trust officer",
    sub: "A short verification call for extra assurance.",
    recommended: false,
    icon: "videocam" as const,
    iconColor: colors.pink,
    iconBg: colors.pinkSoft,
  },
] as const;

export default function Verify() {
  const { refresh } = useSession();
  const [idType, setIdType] = useState<string>("AADHAAR_DIGILOCKER");
  const [saving, setSaving] = useState(false);

  async function submit() {
    setSaving(true);
    try {
      await api("/me/verification", { body: { idType } });
      await refresh();
      router.replace("/pending");
    } catch (e) {
      handleError(e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
      <WavyTopBackdrop height={210} />
      <SakhiTopBar />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between", paddingTop: 6 }} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 14 }}>

          <View style={{ paddingHorizontal: 18, gap: 10 }}>
            <View style={s.heroRow}>
              <View style={{ flex: 1, gap: 6 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text style={s.h1}>Keep Sakhi{"\n"}women-only</Text>
                  <LinearGradient colors={["#F472B6", "#7B3FA0"]} style={s.lockBadge}>
                    <Ionicons name="lock-closed" size={16} color="#fff" />
                  </LinearGradient>
                </View>
                <View style={s.pinkLine} />
              </View>
              <BlendedArt source={require("../../../assets/verify-woman.png")} style={{ width: 134, height: 122, marginRight: -12 }} />
            </View>

            <Text style={s.sub}>
              A quick face check (just blink) and one government ID. This is what makes Sakhi safe for every woman{" "}
              <Text style={{ fontWeight: "700", color: colors.ink }}>here.</Text>
            </Text>

            <View style={s.twoColCard}>
              <View style={s.colHalf}>
                <View style={s.colHead}>
                  <View style={[s.miniIcon, { backgroundColor: "#F3E8FF" }]}>
                    <Ionicons name="eye" size={16} color={colors.purple} />
                  </View>
                  <Text style={s.colTitle}>1. Blink check</Text>
                </View>
                <Text style={s.colDesc}>Proves a real person is holding the phone. Takes 5 seconds.</Text>
              </View>

              <View style={s.colDivider} />

              <View style={s.colHalf}>
                <View style={s.colHead}>
                  <View style={[s.miniIcon, { backgroundColor: colors.pinkSoft }]}>
                    <Ionicons name="id-card" size={16} color={colors.pinkDark} />
                  </View>
                  <Text style={s.colTitle}>2. Government ID</Text>
                </View>
                <Text style={s.colDesc}>Your face is matched to the ID photo. PAN isn't accepted because it has no gender.</Text>
              </View>
            </View>

            <View style={{ gap: 10, marginTop: 2 }}>
              {IDS.map((item) => {
                const selected = idType === item.key;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => setIdType(item.key)}
                    style={[s.radioCard, selected && s.radioCardActive]}
                  >
                    <View style={[s.radioOuter, selected && s.radioOuterActive]}>
                      {selected ? <View style={s.radioInner} /> : null}
                    </View>

                    <View style={[s.idIconBox, { backgroundColor: item.iconBg }]}>
                      <Ionicons name={item.icon} size={22} color={item.iconColor} />
                    </View>

                    <View style={{ flex: 1, gap: 2 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                        <Text style={s.idLabel}>{item.label}</Text>
                        {item.recommended ? (
                          <View style={s.recBadge}>
                            <Text style={s.recText}>Recommended</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={s.idSub}>{item.sub}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Pressable onPress={submit} disabled={saving} style={({ pressed }) => [{ marginTop: 4, opacity: saving ? 0.6 : pressed ? 0.9 : 1 }]}>
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.ctaBtn}>
                <Text style={s.ctaText}>{saving ? "Submitting..." : "Continue →"}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>

        <WavyFooter />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  heroRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  h1: { fontSize: 25, fontWeight: "900", color: colors.ink, letterSpacing: -0.5, lineHeight: 29 },
  lockBadge: { width: 32, height: 34, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  pinkLine: { width: 110, height: 3, borderRadius: 2, backgroundColor: "#F472B6" },
  sub: { fontSize: 13.5, lineHeight: 19, color: "#4A4458" },
  twoColCard: {
    flexDirection: "row",
    backgroundColor: "#F6EFFA",
    borderRadius: 18,
    padding: 13,
    gap: 10,
    borderWidth: 1,
    borderColor: "#EEDFF5",
  },
  colHalf: { flex: 1, gap: 5 },
  colDivider: { width: 1, backgroundColor: "#E2D2EC" },
  colHead: { flexDirection: "row", alignItems: "center", gap: 6 },
  miniIcon: { width: 26, height: 26, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  colTitle: { fontSize: 13, fontWeight: "800", color: colors.ink },
  colDesc: { fontSize: 11.5, lineHeight: 15.5, color: "#4A4458" },
  radioCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 13,
    borderWidth: 1.2,
    borderColor: colors.line,
  },
  radioCardActive: {
    borderColor: colors.pink,
    borderWidth: 1.6,
    backgroundColor: "#FEF7FA",
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.8,
    borderColor: "#C8BFD2",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterActive: { borderColor: colors.pinkDark },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.pinkDark },
  idIconBox: { width: 42, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  idLabel: { flex: 1, fontSize: 14, fontWeight: "800", color: colors.ink },
  idSub: { fontSize: 12, color: colors.muted, lineHeight: 16 },
  recBadge: { backgroundColor: colors.pinkSoft, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  recText: { color: colors.pinkDark, fontSize: 11, fontWeight: "700" },
  ctaBtn: { borderRadius: 999, paddingVertical: 15, alignItems: "center", justifyContent: "center" },
  ctaText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
