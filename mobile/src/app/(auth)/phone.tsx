import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthHeader } from "@/components/AuthHeader";
import { api } from "@/lib/api";
import { colors, gradients } from "@/lib/theme";
import { handleError } from "@/lib/useApi";

const FOOTER_HIGHLIGHTS = [
  { emoji: "👭", label: "Meet women\nin your society", bg: colors.purpleSoft },
  { emoji: "🎉", label: "Kitty parties\n& events", bg: colors.pinkSoft },
  { emoji: "🛍️", label: "Buy & sell\ninside your gate", bg: colors.amberSoft },
  { emoji: "🆘", label: "Urgent help\nin minutes", bg: colors.redSoft },
];

export default function Phone() {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const valid = /^[6-9]\d{9}$/.test(phone);

  async function send() {
    if (!valid || loading) return;
    setLoading(true);
    try {
      const res = await api<{ ok?: boolean; existingMember?: boolean }>("/auth/otp/request", { body: { phone } });
      router.push({ pathname: "/otp", params: { phone, existing: res?.existingMember ? "1" : "0" } });
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between" }} keyboardShouldPersistTaps="handled">
        <View>
          <AuthHeader />

          <View style={s.card}>
            <View style={s.titleRow}>
              <LinearGradient colors={gradients.brand} style={s.iconBadge}>
                <Text style={{ fontSize: 20 }}>📞</Text>
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={s.title}>Your Mobile Number</Text>
                <Text style={s.sub}>We'll send a 6-digit code to confirm it's you.</Text>
              </View>
            </View>

            <View style={s.inputBox}>
              <View style={s.ccWrap}>
                <Text style={{ fontSize: 16 }}>🇮🇳</Text>
                <Text style={s.ccText}>+91</Text>
              </View>
              <View style={s.vLine} />
              <TextInput
                value={phone}
                onChangeText={(t) => setPhone(t.replace(/\D/g, "").slice(0, 10))}
                keyboardType="phone-pad"
                placeholder="98490 12345"
                placeholderTextColor="#B3ACBD"
                autoFocus
                style={s.input}
                onSubmitEditing={send}
              />
            </View>

            <View style={[s.infoBox, { backgroundColor: colors.purpleSoft }]}>
              <Text style={{ fontSize: 16 }}>🔒</Text>
              <Text style={s.infoText}>Your number is never shown to anyone in the app: not to neighbours, not to buyers.</Text>
            </View>

            <View style={[s.infoBox, { backgroundColor: colors.pinkSoft }]}>
              <Text style={{ fontSize: 16 }}>👩</Text>
              <Text style={s.infoText}>
                <Text style={{ fontWeight: "700", color: colors.pinkDark }}>Already registered?</Text> Verify your mobile number to log in immediately. New members will continue to add their details.
              </Text>
            </View>

            <Pressable onPress={send} disabled={!valid || loading} style={({ pressed }) => [{ opacity: !valid || loading ? 0.5 : pressed ? 0.9 : 1 }]}>
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.ctaBtn}>
                <Text style={s.ctaText}>{loading ? "Sending..." : "Send OTP →"}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>

        <View style={{ paddingTop: 22 }}>
          <View style={s.highlightsRow}>
            {FOOTER_HIGHLIGHTS.map((h) => (
              <View key={h.label} style={s.hlItem}>
                <View style={[s.hlIcon, { backgroundColor: h.bg }]}>
                  <Text style={{ fontSize: 20 }}>{h.emoji}</Text>
                </View>
                <Text style={s.hlLabel}>{h.label}</Text>
              </View>
            ))}
          </View>
          <LinearGradient colors={["#FCE4EE", "#E0407B", "#9B3FA8"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 14, marginTop: 14, borderTopLeftRadius: 24, borderTopRightRadius: 24 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconBadge: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontWeight: "800", color: colors.ink },
  sub: { fontSize: 12.5, color: colors.muted, marginTop: 2 },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#B76BB8",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: "#fff",
    gap: 10,
  },
  ccWrap: { flexDirection: "row", alignItems: "center", gap: 6 },
  ccText: { fontSize: 15, fontWeight: "700", color: colors.ink },
  vLine: { width: 1, height: 22, backgroundColor: colors.line },
  input: { flex: 1, fontSize: 17, fontWeight: "600", color: colors.ink, outlineStyle: "none" as any },
  infoBox: { flexDirection: "row", alignItems: "flex-start", gap: 10, padding: 12, borderRadius: 14 },
  infoText: { flex: 1, fontSize: 12.5, lineHeight: 18, color: colors.ink },
  ctaBtn: { borderRadius: 999, paddingVertical: 15, alignItems: "center", justifyContent: "center" },
  ctaText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  highlightsRow: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 14, gap: 6 },
  hlItem: { flex: 1, alignItems: "center", gap: 6 },
  hlIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  hlLabel: { fontSize: 11, textAlign: "center", color: colors.ink, fontWeight: "600", lineHeight: 14 },
});
