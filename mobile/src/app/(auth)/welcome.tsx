import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colors } from "@/lib/theme";

const POINTS = [
  { key: "women" as const, text: "Connect with women across India" },
  { key: "events" as const, text: "Kitty parties, events & weekend plans" },
  { key: "shop" as const, text: "Shop from trusted ones" },
  { key: "sos" as const, text: "Urgent help in minutes" },
  { key: "ai" as const, text: "AI that runs your business for you" },
];

function WelcomePointIcon({ k }: { k: (typeof POINTS)[number]["key"] }) {
  switch (k) {
    case "women":
      return (
        <Svg width={28} height={28} viewBox="0 0 36 36">
          <Circle cx="13" cy="11" r="4" fill="#FDE68A" />
          <Path d="M7 29 L9 18 C9 16, 17 16, 17 18 L19 29 Z" fill="#EC4899" />
          <Circle cx="24" cy="11.5" r="3.8" fill="#FDBA74" />
          <Path d="M18 29 L20 18.5 C20 16.5, 28 16.5, 28 18.5 L30 29 Z" fill="#F59E0B" />
        </Svg>
      );
    case "events":
      return (
        <Svg width={28} height={28} viewBox="0 0 36 36">
          <Path d="M7 29 L14 11 L25 22 Z" fill="#FBBF24" />
          <Path d="M10.5 20 L19.5 24.5" stroke="#EC4899" strokeWidth="2.6" strokeLinecap="round" />
          <Circle cx="24" cy="9" r="2.3" fill="#F472B6" />
          <Circle cx="29" cy="14" r="2" fill="#A78BFA" />
          <Circle cx="19" cy="6" r="1.8" fill="#38BDF8" />
          <Path d="M22 14 Q26 10 30 9" stroke="#FB7185" strokeWidth="2" fill="none" strokeLinecap="round" />
        </Svg>
      );
    case "shop":
      return (
        <Svg width={28} height={28} viewBox="0 0 36 36">
          <Rect x="15" y="10" width="14" height="19" rx="2.5" fill="#FACC15" />
          <Path d="M19 10 V7.5 C19 5.5, 25 5.5, 25 7.5 V10" stroke="#D97706" strokeWidth="2" fill="none" />
          <Rect x="7" y="13" width="15" height="17" rx="3" fill="#F43F85" />
          <Path d="M11 13 V10 C11 8, 18 8, 18 10 V13" stroke="#9D174D" strokeWidth="2" fill="none" />
        </Svg>
      );
    case "sos":
      return (
        <View style={{ backgroundColor: "#EF4444", borderRadius: 10, width: 34, height: 34, alignItems: "center", justifyContent: "center" }}>
          <Text style={s.sosText}>SOS</Text>
        </View>
      );
    case "ai":
      return (
        <Svg width={28} height={28} viewBox="0 0 36 36">
          <Path d="M18 5 V9" stroke="#E0F2FE" strokeWidth="2.2" strokeLinecap="round" />
          <Circle cx="18" cy="4.5" r="2.2" fill="#F472B6" />
          <Rect x="7" y="10" width="22" height="19" rx="7" fill="#38BDF8" />
          <Rect x="10.5" y="13.5" width="15" height="9.5" rx="4" fill="#1E1B4B" />
          <Circle cx="14.5" cy="18" r="2" fill="#67E8F9" />
          <Circle cx="21.5" cy="18" r="2" fill="#67E8F9" />
          <Path d="M14.5 25.5 H21.5" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );
  }
}

export default function Welcome() {
  return (
    <LinearGradient colors={["#E23E7E", "#A8339C", "#761E89"]} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={{ flex: 1, overflow: "hidden" }}>
      {/* Soft ambient background waves */}
      <View style={s.blobTopLeft} />
      <View style={s.blobTopRight} />
      <View style={s.blobBottom} />

      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
          <View style={s.heroRow}>
            <View style={{ flex: 1, gap: 4 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text style={s.hindi}>सखी</Text>
                <Ionicons name="heart" size={18} color="rgba(255,215,235,0.95)" />
              </View>
              <Text style={s.brand}>Sakhi</Text>
              <Text style={s.tag}>Your community. Your sisterhood.{"\n"}Your business.</Text>
              <View style={s.underline} />
            </View>
            <View style={s.avatarRing}>
              <Image source={require("../../../assets/welcome-women.jpg")} style={s.heroImg} resizeMode="cover" />
            </View>
          </View>

          <View style={{ gap: 11, marginVertical: 14 }}>
            {POINTS.map((p) => (
              <View key={p.text} style={s.pillCard}>
                <View style={s.iconBox}>
                  <WelcomePointIcon k={p.key} />
                </View>
                <View style={s.divider} />
                <Text style={s.point}>{p.text}</Text>
              </View>
            ))}
          </View>

          <View style={{ gap: 12 }}>
            <Pressable
              onPress={() => router.push("/phone")}
              style={({ pressed }) => [s.ctaBtn, pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] }]}
            >
              <Text style={s.ctaText}>Continue with mobile number</Text>
            </Pressable>
            <Text style={s.legal}>
              Women-only community. By continuing you agree to our{" "}
              <Text style={{ textDecorationLine: "underline", fontWeight: "700" }} onPress={() => Linking.openURL("https://sakhi.in/terms")}>
                Terms
              </Text>{" "}
              &{" "}
              <Text style={{ textDecorationLine: "underline", fontWeight: "700" }} onPress={() => Linking.openURL("https://sakhi.in/privacy")}>
                Privacy Policy
              </Text>
              .
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  blobTopLeft: { position: "absolute", top: -60, left: -60, width: 220, height: 220, borderRadius: 110, backgroundColor: "rgba(255,190,225,0.14)" },
  blobTopRight: { position: "absolute", top: 110, right: -50, width: 240, height: 240, borderRadius: 120, backgroundColor: "rgba(255,150,210,0.15)" },
  blobBottom: { position: "absolute", bottom: -90, left: -40, right: -40, height: 210, borderRadius: 120, backgroundColor: "rgba(255,170,220,0.12)" },
  container: { flexGrow: 1, paddingHorizontal: 22, paddingVertical: 20, justifyContent: "space-between", gap: 16 },
  heroRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 8 },
  hindi: { color: "rgba(255,255,255,0.95)", fontSize: 23, fontWeight: "700" },
  brand: { color: "#fff", fontSize: 48, fontWeight: "900", letterSpacing: -1, lineHeight: 52 },
  tag: { color: "rgba(255,255,255,0.94)", fontSize: 15.5, lineHeight: 22, marginTop: 4, fontWeight: "500" },
  underline: { width: 96, height: 3.5, borderRadius: 2, backgroundColor: "rgba(255,190,225,0.75)", marginTop: 6 },
  avatarRing: {
    width: 148,
    height: 148,
    borderRadius: 74,
    borderWidth: 2,
    borderColor: "rgba(255,215,235,0.45)",
    overflow: "hidden",
    backgroundColor: "#E86DA4",
    shadowColor: "#4A0E4E",
    shadowOpacity: 0.25,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  heroImg: { width: "100%", height: "100%" },
  pillCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.26)",
    borderRadius: 18,
    paddingVertical: 11,
    paddingHorizontal: 12,
    gap: 12,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  sosText: { color: "#fff", fontSize: 12, fontWeight: "900", letterSpacing: 0.5 },
  divider: { width: 1, height: 24, backgroundColor: "rgba(255,255,255,0.28)" },
  point: { flex: 1, color: "#fff", fontSize: 15.5, fontWeight: "600", lineHeight: 21 },
  ctaBtn: {
    backgroundColor: "#fff",
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  ctaText: { color: colors.pinkDark, fontSize: 16.5, fontWeight: "800" },
  legal: { color: "rgba(255,255,255,0.9)", fontSize: 12, textAlign: "center", lineHeight: 18 },
});
