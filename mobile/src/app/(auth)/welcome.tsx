import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/lib/theme";

const POINTS = [
  { emoji: "👭", text: "Meet the women in your own apartment", urgent: false },
  { emoji: "🎉", text: "Kitty parties, events & weekend plans", urgent: false },
  { emoji: "🛍️", text: "Buy & sell inside your gate", urgent: false },
  { emoji: "SOS", text: "Urgent help in minutes", urgent: true },
  { emoji: "🤖", text: "AI that runs your business for you", urgent: false },
] as const;

export default function Welcome() {
  return (
    <LinearGradient colors={["#E03E7E", "#A4339C", "#78208A"]} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
          <View style={s.heroRow}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={s.hindi}>सखी ♡</Text>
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
                <View style={[s.iconBox, p.urgent && { backgroundColor: "#E5383B" }]}>
                  <Text style={p.urgent ? s.sosText : { fontSize: 20 }}>{p.emoji}</Text>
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
  container: { flexGrow: 1, paddingHorizontal: 22, paddingVertical: 20, justifyContent: "space-between", gap: 16 },
  heroRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 10 },
  hindi: { color: "rgba(255,255,255,0.92)", fontSize: 22, fontWeight: "700" },
  brand: { color: "#fff", fontSize: 44, fontWeight: "900", letterSpacing: -1, lineHeight: 48 },
  tag: { color: "rgba(255,255,255,0.94)", fontSize: 15, lineHeight: 21, marginTop: 4, fontWeight: "500" },
  underline: { width: 88, height: 3, borderRadius: 2, backgroundColor: "rgba(255,190,220,0.65)", marginTop: 6 },
  avatarRing: {
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.4)",
    overflow: "hidden",
    backgroundColor: "#FBD5E5",
  },
  heroImg: { width: "100%", height: "100%" },
  pillCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.24)",
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 12,
    gap: 12,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  sosText: { color: "#fff", fontSize: 11, fontWeight: "900", letterSpacing: 0.4 },
  divider: { width: 1, height: 22, backgroundColor: "rgba(255,255,255,0.25)" },
  point: { flex: 1, color: "#fff", fontSize: 15, fontWeight: "600", lineHeight: 20 },
  ctaBtn: {
    backgroundColor: "#fff",
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  ctaText: { color: colors.pinkDark, fontSize: 16, fontWeight: "800" },
  legal: { color: "rgba(255,255,255,0.88)", fontSize: 12, textAlign: "center", lineHeight: 18 },
});
