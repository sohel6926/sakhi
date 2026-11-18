import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Bubble, Card, Chip, Progress, Row, Screen, Small } from "@/components/ui";
import { MATH_LESSONS } from "@/lib/data";
import { useStore } from "@/lib/store";
import { colors, radius } from "@/lib/theme";

const FILTERS = ["All", "Basics", "Numbers", "Shapes"];
const BG = [colors.skySoft, colors.sunSoft, colors.coralSoft, colors.mintSoft];

export default function Learn() {
  const { hasAccess } = useStore();
  const [filter, setFilter] = useState("All");
  const lessons = MATH_LESSONS.filter((l) => filter === "All" || l.tag === filter);

  return (
    <Screen>
      <Text style={s.header}>Math</Text>
      <LinearGradient colors={["#6EDCC2", "#4CC7A8"]} style={s.banner}>
        <Text style={s.bannerText}>Let's Make{"\n"}Math Fun!</Text>
        <Text style={{ fontSize: 64 }}>🧮</Text>
      </LinearGradient>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {FILTERS.map((f) => (
          <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />
        ))}
      </ScrollView>

      {lessons.map((l, i) => {
        const locked = !hasAccess && i > 0;
        return (
          <Card key={l.id} onPress={() => (locked ? router.push("/paywall") : undefined)} style={locked && { opacity: 0.75 }}>
            <Row style={{ gap: 14 }}>
              <Bubble emoji={l.emoji} bg={BG[i % BG.length]} size={72} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.title}>{l.title}</Text>
                <Small>{l.sub}</Small>
                <Row>
                  <Progress value={l.done / l.total} />
                  <Small>
                    {l.done} / {l.total}
                  </Small>
                </Row>
              </View>
              <View style={[s.go, locked && { backgroundColor: colors.muted }]}>
                <Text style={{ color: colors.white, fontSize: locked ? 18 : 30, fontWeight: "800", lineHeight: 32 }}>{locked ? "🔒" : "›"}</Text>
              </View>
            </Row>
          </Card>
        );
      })}
      {!hasAccess ? <Small style={{ textAlign: "center" }}>Free: 1 lesson per subject each day. Ask a parent to unlock all.</Small> : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  header: { fontSize: 20, fontWeight: "800", color: colors.ink, textAlign: "center" },
  banner: { borderRadius: radius.lg, padding: 20, minHeight: 140, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bannerText: { color: colors.white, fontSize: 26, lineHeight: 32, fontWeight: "800" },
  title: { fontSize: 17, fontWeight: "800", color: colors.ink },
  go: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.purple, alignItems: "center", justifyContent: "center" },
});
