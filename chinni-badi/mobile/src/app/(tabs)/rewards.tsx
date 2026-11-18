import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import { Bubble, Card, H2, Progress, Row, Screen, Small } from "@/components/ui";
import { BADGES } from "@/lib/data";
import { useStore } from "@/lib/store";
import { colors, radius } from "@/lib/theme";

const STATS = [
  { label: "Lessons\nCompleted", value: 24, emoji: "📘" },
  { label: "Current\nStreak", value: 7, emoji: "🔥" },
  { label: "Badges\nEarned", value: 5, emoji: "🏅" },
];

export default function Rewards() {
  const { child } = useStore();
  return (
    <Screen>
      <Row style={{ justifyContent: "flex-end" }}>
        <View style={s.coins}>
          <Text style={s.coinsText}>🪙 120</Text>
        </View>
      </Row>
      <LinearGradient colors={["#E4DBFF", "#CFC2FF"]} style={s.hero}>
        <View style={{ flex: 1, gap: 8 }}>
          <Text style={s.heroTitle}>Great Job, {child?.name ?? "Champ"}!{"\n"}You're a Star! ⭐</Text>
          <Text style={s.heroSub}>Keep learning and earn awesome rewards.</Text>
        </View>
        <Text style={{ fontSize: 70 }}>🏆</Text>
      </LinearGradient>

      <H2>Your Progress</H2>
      <Card style={{ flexDirection: "row" }}>
        {STATS.map((st, i) => (
          <View key={st.label} style={[s.stat, i > 0 && { borderLeftWidth: 1, borderLeftColor: colors.line }]}>
            <Small style={{ color: colors.ink }}>{st.label}</Small>
            <Row>
              <Text style={s.statValue}>{st.value}</Text>
              <Text style={{ fontSize: 26 }}>{st.emoji}</Text>
            </Row>
          </View>
        ))}
      </Card>

      <H2>Badges</H2>
      <Row style={{ justifyContent: "space-between" }}>
        {BADGES.map((b) => (
          <View key={b.id} style={{ alignItems: "center", gap: 6, flex: 1 }}>
            <Bubble emoji={b.emoji} bg={b.soft} size={66} />
            <Small style={{ color: colors.ink, textAlign: "center" }}>{b.name}</Small>
          </View>
        ))}
      </Row>

      <H2>Weekly Challenge</H2>
      <Card>
        <Row style={{ gap: 14 }}>
          <Text style={{ fontSize: 52 }}>👾</Text>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={s.chTitle}>Complete 10 lessons this week</Text>
            <Row>
              <Progress value={0.6} />
              <Small>6 / 10</Small>
            </Row>
          </View>
          <Text style={{ fontSize: 40 }}>🎁</Text>
        </Row>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  coins: { backgroundColor: colors.white, borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 8 },
  coinsText: { fontSize: 18, fontWeight: "800", color: colors.ink },
  hero: { borderRadius: radius.lg, padding: 20, flexDirection: "row", alignItems: "center", minHeight: 160 },
  heroTitle: { fontSize: 22, lineHeight: 28, fontWeight: "800", color: colors.ink },
  heroSub: { fontSize: 14, color: colors.ink },
  stat: { flex: 1, gap: 10, paddingHorizontal: 10 },
  statValue: { fontSize: 26, fontWeight: "800", color: colors.ink },
  chTitle: { fontSize: 15, fontWeight: "700", color: colors.ink },
});
