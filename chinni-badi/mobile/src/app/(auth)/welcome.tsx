import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Button, Card, P, Row, Screen, Small } from "@/components/ui";
import { colors, radius } from "@/lib/theme";

const POINTS = [
  { emoji: "🗣️", text: "Talks with your child in Telugu and English" },
  { emoji: "📚", text: "Teaches from your child's own school books" },
  { emoji: "📷", text: "Checks homework from a photo" },
  { emoji: "📈", text: "Weekly reports for parents" },
];

export default function Welcome() {
  return (
    <Screen edges={["top", "bottom"]}>
      <LinearGradient colors={["#8E72FF", "#6A4CF0"]} style={s.hero}>
        <Text style={s.mascot}>🧒</Text>
        <Text style={s.hello}>Hi, Champ! 👋</Text>
        <Text style={s.title}>Your own kind{"\n"}AI teacher</Text>
        <Text style={s.sub}>చిన్ని బడి · UKG to Class 5</Text>
      </LinearGradient>

      <Card style={{ gap: 14 }}>
        {POINTS.map((p) => (
          <Row key={p.text}>
            <View style={s.dot}>
              <Text style={{ fontSize: 20 }}>{p.emoji}</Text>
            </View>
            <P style={{ flex: 1 }}>{p.text}</P>
          </Row>
        ))}
      </Card>

      <Button label="Get started" onPress={() => router.push("/login")} />
      <Small style={{ textAlign: "center" }}>For parents: you'll create the account, then set up your child.</Small>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { borderRadius: radius.lg, padding: 24, paddingTop: 28, minHeight: 260, justifyContent: "flex-end", overflow: "hidden" },
  mascot: { position: "absolute", right: 16, top: 12, fontSize: 96 },
  hello: { color: "#EDE8FF", fontSize: 16, fontWeight: "700" },
  title: { color: colors.white, fontSize: 32, lineHeight: 38, fontWeight: "800", marginTop: 6 },
  sub: { color: "#EDE8FF", fontSize: 15, marginTop: 8, fontWeight: "600" },
  dot: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.purpleSoft, alignItems: "center", justifyContent: "center" },
});
