import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Linking, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui";
import { gradients } from "@/lib/theme";

const POINTS = [
  "👭  Meet the women in your own apartment",
  "🎉  Kitty parties, events & weekend plans",
  "🛍️  Buy & sell inside your gate",
  "🆘  Urgent help in minutes",
  "🤖  AI that runs your business for you",
];

export default function Welcome() {
  return (
    <LinearGradient colors={gradients.brand} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, padding: 24, justifyContent: "space-between" }}>
        <View style={{ marginTop: 40, gap: 6 }}>
          <Text style={s.hindi}>सखी</Text>
          <Text style={s.brand}>Sakhi</Text>
          <Text style={s.tag}>Your society. Your sisterhood.{"\n"}Your business.</Text>
        </View>
        <View style={{ gap: 12 }}>
          {POINTS.map((p) => (
            <Text key={p} style={s.point}>
              {p}
            </Text>
          ))}
        </View>
        <View style={{ gap: 12 }}>
          <Button title="Continue with mobile number" kind="white" onPress={() => router.push("/phone")} />
          <Text style={s.legal}>
            Women-only community. By continuing you agree to our{" "}
            <Text style={{ textDecorationLine: "underline" }} onPress={() => Linking.openURL("https://sakhi.in/terms")}>
              Terms
            </Text>{" "}
            &{" "}
            <Text style={{ textDecorationLine: "underline" }} onPress={() => Linking.openURL("https://sakhi.in/privacy")}>
              Privacy Policy
            </Text>
            .
          </Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  hindi: { color: "rgba(255,255,255,0.85)", fontSize: 26, fontWeight: "700" },
  brand: { color: "#fff", fontSize: 48, fontWeight: "900", letterSpacing: -1 },
  tag: { color: "rgba(255,255,255,0.92)", fontSize: 18, lineHeight: 26, marginTop: 6 },
  point: { color: "#fff", fontSize: 16, fontWeight: "600" },
  legal: { color: "rgba(255,255,255,0.85)", fontSize: 12, textAlign: "center", lineHeight: 18 },
});
