import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/lib/theme";

const POINTS = [
  { icon: "people" as const, iconBg: ["#F472B6", "#C084FC"] as const, text: "Meet the women in your own apartment", urgent: false },
  { icon: "sparkles" as const, iconBg: ["#FB923C", "#F43F5E"] as const, text: "Kitty parties, events & weekend plans", urgent: false },
  { icon: "bag-handle" as const, iconBg: ["#EC4899", "#F59E0B"] as const, text: "Buy & sell inside your gate", urgent: false },
  { icon: "alert" as const, iconBg: ["#EF4444", "#DC2626"] as const, text: "Urgent help in minutes", urgent: true },
  { icon: "hardware-chip" as const, iconBg: ["#38BDF8", "#8B5CF6"] as const, text: "AI that runs your business for you", urgent: false },
] as const;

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
              <Text style={s.tag}>Your society. Your sisterhood.{"\n"}Your business.</Text>
              <View style={s.underline} />
            </View>
            <View style={s.avatarRing}>
              <Image source={require("../../../assets/welcome-women.jpg")} style={s.heroImg} resizeMode="cover" />
            </View>
          </View>

          <View style={{ gap: 11, marginVertical: 14 }}>
            {POINTS.map((p) => (
              <View key={p.text} style={s.pillCard}>
                <LinearGradient colors={p.iconBg} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.iconBox}>
                  {p.urgent ? (
                    <Text style={s.sosText}>SOS</Text>
                  ) : (
                    <Ionicons name={p.icon} size={21} color="#fff" />
                  )}
                </LinearGradient>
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
    width: 142,
    height: 142,
    borderRadius: 71,
    borderWidth: 3.5,
    borderColor: "rgba(255,255,255,0.45)",
    overflow: "hidden",
    backgroundColor: "#FBD5E5",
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
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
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
