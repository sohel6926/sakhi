import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlendedArt, SheZoneTopBar, WavyFooter, WavyTopBackdrop } from "@/components/AuthHeader";
import { Button, Card, H1, Note, P, Small } from "@/components/ui";
import { useSession } from "@/lib/session";
import { colors, gradients } from "@/lib/theme";

const HIGHLIGHTS = [
  { icon: "people" as const, color: colors.purple, bg: colors.purpleSoft, label: "Meet\nneighbours" },
  { icon: "shield-checkmark" as const, color: colors.pinkDark, bg: colors.pinkSoft, label: "A safe & women-\nonly space" },
  { icon: "business" as const, color: colors.purple, bg: "#F4ECF9", label: "Discover\nyour society" },
];

export default function Pending() {
  const { me } = useSession();
  const v = me?.verification;
  const isVerified = v === "VERIFIED";

  if (v === "HOLD") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
        <SheZoneTopBar showBack={false} />
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between", paddingTop: 6 }} showsVerticalScrollIndicator={false}>
          <View style={{ gap: 14 }}>
            <View style={{ paddingHorizontal: 18, gap: 14 }}>
              <Ionicons name="pause-circle" size={48} color={colors.amber} />
              <H1>Your account is on hold</H1>
              <Card>
                <Text style={{ fontWeight: "700", color: colors.ink }}>Why</Text>
                <P>{me?.holdReason ?? "We couldn't complete your check."}</P>
              </Card>
              <P muted>Three ways back:</P>
              <Button title="Re-upload a clearer ID (2 min)" onPress={() => router.replace("/verify")} />
              <Button title="Video call a woman trust officer" kind="secondary" onPress={() => router.replace("/verify")} />
              <Button title="Ask my RWA to confirm me" kind="ghost" onPress={() => router.replace("/verify")} />
              <Note>Your account is paused, not deleted. Nothing you wrote is public. Data is kept 30 days for appeal, then removed.</Note>
            </View>
          </View>
          <WavyFooter />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
      <WavyTopBackdrop height={210} />
      <SheZoneTopBar showBack={false} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between", paddingTop: 6 }} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 12 }}>

          <View style={{ paddingHorizontal: 20, alignItems: "center", gap: 12, marginTop: 4 }}>
            <BlendedArt source={require("../../../assets/verified-shield.png")} style={{ width: 176, height: 158 }} />

            <View style={{ alignItems: "center", gap: 6 }}>
              <Text style={s.title}>
                {isVerified ? "You're Verified! 🎉" : `Welcome, ${me?.name?.split(" ")[0] ?? "SheZone"}! 🌸`}
              </Text>
              <View style={s.pinkLine} />
            </View>

            <Text style={s.sub}>
              {isVerified
                ? `Welcome to ${me?.community?.name ?? "your society"} — your sisterhood awaits!`
                : "Your check is being reviewed (usually 2–4 hours). You can start exploring your society now."}
            </Text>

            {!isVerified ? (
              <View style={s.reviewCard}>
                <Small>✅ Browse the feed, events, weekend plans, Bazaar and services</Small>
                <Small>✅ Comment, RSVP and buy from verified sellers</Small>
                <Small>🔒 Selling, hosting, urgent help & DMs unlock after verification</Small>
              </View>
            ) : null}

            <View style={s.stripRow}>
              {HIGHLIGHTS.map((h, i) => (
                <View key={h.label} style={[s.stripItem, i < 2 && s.stripBorder]}>
                  <View style={[s.stripIcon, { backgroundColor: h.bg }]}>
                    <Ionicons name={h.icon} size={22} color={h.color} />
                  </View>
                  <Text style={s.stripLabel}>{h.label}</Text>
                </View>
              ))}
            </View>

            <Pressable onPress={() => router.replace("/home")} style={({ pressed }) => [{ width: "100%", marginTop: 6, opacity: pressed ? 0.9 : 1 }]}>
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.ctaBtn}>
                <Text style={s.ctaText}>Take Me In →</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>

        <WavyFooter showHomesFooter />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 27, fontWeight: "900", color: colors.ink, textAlign: "center", letterSpacing: -0.5 },
  pinkLine: { width: 120, height: 3, borderRadius: 2, backgroundColor: "#F472B6" },
  sub: { fontSize: 15, lineHeight: 22, color: "#4A4458", textAlign: "center", paddingHorizontal: 10 },
  reviewCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 13,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.line,
  },
  stripRow: {
    width: "100%",
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: colors.line,
    marginTop: 4,
  },
  stripItem: { flex: 1, alignItems: "center", gap: 6, paddingHorizontal: 4 },
  stripBorder: { borderRightWidth: 1, borderRightColor: colors.line },
  stripIcon: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  stripLabel: { fontSize: 11.5, fontWeight: "600", color: colors.ink, textAlign: "center", lineHeight: 15 },
  ctaBtn: { borderRadius: 999, paddingVertical: 16, alignItems: "center", justifyContent: "center" },
  ctaText: { color: "#fff", fontSize: 17, fontWeight: "800" },
});
