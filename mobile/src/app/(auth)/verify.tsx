import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlendedArt, SheZoneTopBar, WavyFooter, WavyTopBackdrop } from "@/components/AuthHeader";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, gradients } from "@/lib/theme";
import { handleError } from "@/lib/useApi";

export default function Verify() {
  const { refresh } = useSession();
  const [aadhaar, setAadhaar] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit() {
    setSaving(true);
    try {
      await api("/me/verification", { body: { idType: "AADHAAR_API", aadhaarNumber: aadhaar.replace(/\D/g, "") || undefined } });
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
      <SheZoneTopBar />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between", paddingTop: 6 }} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 16 }}>
          <View style={{ paddingHorizontal: 18, gap: 10 }}>
            <View style={s.heroRow}>
              <View style={{ flex: 1, gap: 6 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text style={s.h1}>Keep SheZone{"\n"}women-only</Text>
                  <LinearGradient colors={["#F472B6", "#7B3FA0"]} style={s.lockBadge}>
                    <Ionicons name="lock-closed" size={16} color="#fff" />
                  </LinearGradient>
                </View>
                <View style={s.pinkLine} />
              </View>
              <BlendedArt source={require("../../../assets/verify-woman.png")} style={{ width: 148, height: 134, marginRight: -12 }} />
            </View>

            <Text style={s.sub}>
              Instant verification via Aadhaar API keeps SheZone safe and trusted for every woman across India.
            </Text>
          </View>

          <View style={{ paddingHorizontal: 16, gap: 12 }}>
            <View style={s.aadhaarCard}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={s.iconBox}>
                  <Ionicons name="finger-print" size={24} color="#D97706" />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Text style={s.optTitle}>Aadhaar Verification</Text>
                    <View style={s.recPill}>
                      <Text style={s.recText}>Instant API</Text>
                    </View>
                  </View>
                  <Text style={s.optSub}>Verified directly via Aadhaar API · we never store your Aadhaar number</Text>
                </View>
              </View>

              <View style={s.inputBox}>
                <Ionicons name="shield-checkmark-outline" size={18} color="#9A8FA8" />
                <TextInput
                  value={aadhaar}
                  onChangeText={(t) => setAadhaar(t.replace(/\D/g, "").slice(0, 12))}
                  keyboardType="number-pad"
                  placeholder="Enter 12-digit Aadhaar number (optional for demo)"
                  placeholderTextColor="#B3ACBD"
                  style={s.input}
                />
              </View>

              <View style={s.safeNote}>
                <Ionicons name="lock-closed" size={15} color={colors.green} />
                <Text style={{ flex: 1, fontSize: 12, color: colors.ink, lineHeight: 17 }}>
                  100% encrypted Aadhaar verification — no video call or blink check needed.
                </Text>
              </View>
            </View>

            <Pressable onPress={submit} disabled={saving} style={({ pressed }) => [{ opacity: saving ? 0.6 : pressed ? 0.9 : 1, marginTop: 4 }]}>
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.ctaBtn}>
                <Text style={s.ctaText}>{saving ? "Verifying Aadhaar..." : "Verify with Aadhaar →"}</Text>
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
  heroRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  h1: { fontSize: 30, fontWeight: "900", color: colors.ink, letterSpacing: -0.6, lineHeight: 35 },
  lockBadge: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  pinkLine: { width: 80, height: 3.5, borderRadius: 2, backgroundColor: "#F472B6" },
  sub: { fontSize: 13.5, color: "#4A4458", lineHeight: 19 },
  aadhaarCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 16,
    gap: 14,
    borderWidth: 1.5,
    borderColor: colors.pink,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  iconBox: { width: 46, height: 46, borderRadius: 15, backgroundColor: "#FEF3C7", alignItems: "center", justifyContent: "center" },
  optTitle: { fontSize: 16.5, fontWeight: "900", color: colors.ink },
  optSub: { fontSize: 12.5, color: colors.muted, lineHeight: 17 },
  recPill: { backgroundColor: colors.pinkSoft, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  recText: { fontSize: 10.5, fontWeight: "800", color: colors.pinkDark },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FBF7FA",
    borderRadius: 16,
    borderWidth: 1.2,
    borderColor: "#E4D7EC",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  input: { flex: 1, fontSize: 14.5, fontWeight: "600", color: colors.ink, outlineStyle: "none" as any },
  safeNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.greenSoft,
    borderRadius: 12,
    padding: 10,
  },
  ctaBtn: {
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: "center",
    shadowColor: colors.pink,
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  ctaText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
