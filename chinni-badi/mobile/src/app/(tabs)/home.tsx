import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Bubble, Card, H2, Progress, Row, Screen, Small } from "@/components/ui";
import { SUBJECTS, TEACHERS } from "@/lib/data";
import { useStore } from "@/lib/store";
import { colors, radius } from "@/lib/theme";

export default function Home() {
  const { child, hasAccess } = useStore();
  const teacher = TEACHERS.find((t) => t.id === child?.teacherId) ?? TEACHERS[0];

  return (
    <Screen>
      <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={s.hi}>Hi, {child?.name ?? "Champ"}! 👋</Text>
          <Text style={s.title}>Ready to learn something awesome today?</Text>
        </View>
        <Text style={{ fontSize: 76 }}>{child?.avatar ?? "🧒"}</Text>
      </Row>

      {/* Talk to teacher: voice-first entry point (voice pipeline arrives in milestone M3) */}
      <Pressable onPress={() => router.push("/learn")} accessibilityRole="button" accessibilityLabel={`Talk to ${teacher.name}`}>
        <LinearGradient colors={["#8E72FF", "#6A4CF0"]} style={s.teacher}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.tSmall}>Your teacher</Text>
            <Text style={s.tName}>{teacher.name}</Text>
            <Text style={s.tSmall}>Tap the mic and ask anything!</Text>
          </View>
          <Text style={{ fontSize: 54 }}>{teacher.emoji}</Text>
          <View style={s.mic}>
            <Text style={{ fontSize: 26 }}>🎤</Text>
          </View>
        </LinearGradient>
      </Pressable>

      <Card style={s.subjects}>
        {SUBJECTS.map((sub) => (
          <Pressable key={sub.id} onPress={() => router.push("/learn")} style={s.subject} accessibilityLabel={sub.name}>
            <Bubble emoji={sub.emoji} bg={sub.soft} size={60} />
            <Text style={s.subjectName}>{sub.name}</Text>
          </Pressable>
        ))}
      </Card>

      <Row style={{ gap: 12 }}>
        <Card style={[s.tool, { backgroundColor: colors.mintSoft }]} onPress={() => router.push("/learn")}>
          <Text style={{ fontSize: 32 }}>📷</Text>
          <Text style={s.toolTitle}>Scan homework</Text>
          <Small>Teacher checks it</Small>
        </Card>
        <Card style={[s.tool, { backgroundColor: colors.sunSoft }]} onPress={() => router.push("/learn")}>
          <Text style={{ fontSize: 32 }}>📚</Text>
          <Text style={s.toolTitle}>My schoolbooks</Text>
          <Small>Learn from your book</Small>
        </Card>
      </Row>

      <LinearGradient colors={["#8E72FF", "#7B5CF5"]} style={s.goal}>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={s.goalTitle}>Daily Goal</Text>
          <Text style={s.goalSub}>Keep it up! You're doing great.</Text>
          <Row>
            <Progress value={0.6} color={colors.white} track="rgba(255,255,255,0.3)" />
            <Text style={s.goalCount}>3 / 5 lessons</Text>
          </Row>
        </View>
        <Text style={{ fontSize: 62 }}>⭐</Text>
      </LinearGradient>

      {!hasAccess ? (
        <Card style={s.upsell} onPress={() => router.push("/paywall")}>
          <Text style={{ fontSize: 28 }}>🔓</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.toolTitle}>Unlock every lesson</Text>
            <Small>3-day trial for ₹7 · ask a parent</Small>
          </View>
          <Text style={s.arrow}>›</Text>
        </Card>
      ) : null}

      <H2>Continue Learning</H2>
      <Card onPress={() => router.push("/learn")}>
        <Row style={{ gap: 14 }}>
          <Bubble emoji="🦁" bg={colors.sunSoft} size={76} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.toolTitle}>The Jungle Adventure</Text>
            <Small>Story</Small>
            <Row>
              <Progress value={0.6} />
              <Small>60%</Small>
            </Row>
          </View>
          <View style={s.play}>
            <Text style={{ color: colors.white, fontSize: 20 }}>▶</Text>
          </View>
        </Row>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  hi: { fontSize: 16, color: colors.muted, fontWeight: "700" },
  title: { fontSize: 24, lineHeight: 30, fontWeight: "800", color: colors.ink },
  teacher: { borderRadius: radius.lg, padding: 18, flexDirection: "row", alignItems: "center", gap: 10 },
  tSmall: { color: "#EDE8FF", fontSize: 13, fontWeight: "600" },
  tName: { color: colors.white, fontSize: 22, fontWeight: "800" },
  mic: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  subjects: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 18 },
  subject: { alignItems: "center", gap: 8, flex: 1 },
  subjectName: { fontSize: 14, fontWeight: "700", color: colors.ink },
  tool: { flex: 1, gap: 4 },
  toolTitle: { fontSize: 16, fontWeight: "800", color: colors.ink },
  goal: { borderRadius: radius.lg, padding: 18, flexDirection: "row", alignItems: "center", gap: 12 },
  goalTitle: { color: colors.white, fontSize: 18, fontWeight: "800" },
  goalSub: { color: "#EDE8FF", fontSize: 14 },
  goalCount: { color: colors.white, fontSize: 13, fontWeight: "700" },
  upsell: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 2, borderColor: colors.sun },
  arrow: { fontSize: 30, color: colors.purple, fontWeight: "800" },
  play: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.purple, alignItems: "center", justifyContent: "center" },
});
