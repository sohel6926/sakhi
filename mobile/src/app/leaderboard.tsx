import { useState } from "react";
import { Text, View } from "react-native";
import { Avatar, Card, Chip, GradientCard, Loading, Note, Row, Screen, Small } from "@/components/ui";
import { colors, gradients } from "@/lib/theme";
import { useApi } from "@/lib/useApi";

type Board = {
  scope: string;
  city: string | null;
  entries: { rank: number; userId: string; name: string; area: string; points: number; helps: number; isMe: boolean }[];
};

const MEDAL = ["🥇", "🥈", "🥉"];

export default function Leaderboard() {
  const [scope, setScope] = useState<"city" | "society">("city");
  const { data, loading } = useApi<Board>(`/leaderboard?scope=${scope}`);
  const leader = data?.entries[0];
  const mine = data?.entries.find((e) => e.isMe);

  return (
    <Screen edges={["bottom"]}>
      <GradientCard colors={gradients.gold}>
        <Text style={{ color: "#fff", fontWeight: "700", fontSize: 12 }}>🏆 SAKHI OF THE WEEK · {data?.city?.toUpperCase()}</Text>
        <Text style={{ color: "#fff", fontWeight: "800", fontSize: 18 }}>₹5,000 cash · featured city-wide · 💎 badge</Text>
        <Text style={{ color: "#fff" }}>Next winner announced Monday, 8 PM. Plus 🌱 Rising SheZone, ₹1,000 for women in their first 30 days.</Text>
      </GradientCard>
      <Row>
        <Chip label="🏙️ My city" active={scope === "city"} onPress={() => setScope("city")} />
        <Chip label="🏢 My society" active={scope === "society"} onPress={() => setScope("society")} />
      </Row>
      {loading && !data ? <Loading /> : null}
      {data?.entries.map((e) => (
        <Card key={e.userId} style={e.isMe ? { borderColor: colors.pink, borderWidth: 2 } : undefined}>
          <Row gap={10}>
            <Text style={{ width: 28, fontSize: 18, fontWeight: "800", textAlign: "center" }}>{MEDAL[e.rank - 1] ?? e.rank}</Text>
            <Avatar name={e.name} size={38} tone={e.isMe ? "pink" : "purple"} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "700" }}>{e.isMe ? `You · ${e.name}` : e.name}</Text>
              <Small>
                {e.area} · {e.helps} helps
              </Small>
            </View>
            <Text style={{ fontWeight: "800", fontSize: 16, color: colors.pink }}>{e.points}</Text>
          </Row>
        </Card>
      ))}
      {leader && mine && mine.rank > 1 ? (
        <Note tone="amber">
          🔥 {leader.points - mine.points} more points to reach #1. That's {Math.ceil((leader.points - mine.points) / 50)} urgent help
          {Math.ceil((leader.points - mine.points) / 50) === 1 ? "" : "s"}.
        </Note>
      ) : null}
      <Note>
        📜 How the winner is picked: 80% weekly SheZone Score, 20% peer nominations. Every top-10 entry is checked by a person. Points only count when the woman you helped confirms it. A winner can't win again for 8 weeks. Paid to her UPI within 48 hours. No purchase, no entry fee, ever.
      </Note>
    </Screen>
  );
}
