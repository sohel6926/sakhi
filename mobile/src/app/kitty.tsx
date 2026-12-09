import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Avatar, Button, Card, H2, Note, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { colors, formatTower, rupees } from "@/lib/theme";
import type { Kitty } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

export default function KittyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, reload } = useApi<Kitty[]>("/kitties/mine");
  const k = data?.find((x) => x.id === id);
  const [busy, setBusy] = useState(false);

  if (!k) return <Screen edges={[]}>{null}</Screen>;

  async function togglePaid(userId: string, paid: boolean) {
    try {
      await api(`/kitties/${k!.id}/members/${userId}/paid`, { body: { paid: !paid } });
      reload();
    } catch (e) {
      handleError(e);
    }
  }

  async function remind() {
    try {
      const r = await api<{ reminded: number }>(`/kitties/${k!.id}/remind`, { method: "POST" });
      showAlert("Reminders sent 📩", `${r.reminded} member(s) got a gentle UPI reminder.`);
    } catch (e) {
      handleError(e);
    }
  }

  async function draw() {
    setBusy(true);
    try {
      const r = await api<{ winner: { name: string }; pot: number; draw: { seedHash: string } }>(`/kitties/${k!.id}/draw`, { method: "POST" });
      showAlert("🎲 We have a winner!", `${r.winner.name} wins ${rupees(r.pot)}.\n\nTamper-proof code: ${r.draw.seedHash.slice(0, 16)}…`);
      reload();
    } catch (e) {
      handleError(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen edges={["bottom"]}>
      <H2>{k.name}</H2>
      <Small>
        {rupees(k.monthlyAmount)} per member · {rupees(k.collected)} of {rupees(k.monthlyAmount * k.total)} collected
      </Small>
      <View style={{ height: 10, backgroundColor: colors.line, borderRadius: 5, overflow: "hidden" }}>
        <View style={{ width: `${(k.paid / Math.max(1, k.total)) * 100}%`, height: 10, backgroundColor: colors.green }} />
      </View>
      {k.members.map((m) => (
        <Card key={m.id}>
          <Row>
            <Avatar name={m.name} size={36} tone="purple" />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "700" }}>
                {m.name} {m.hasWon ? "🏆" : ""}
              </Text>
              <Small>{formatTower(m.tower)}</Small>
            </View>
            {k.isHost ? (
              <Pressable onPress={() => togglePaid(m.id, m.paid)} style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: m.paid ? colors.greenSoft : colors.amberSoft }}>
                <Text style={{ fontWeight: "700", color: m.paid ? colors.green : "#B9770E" }}>{m.paid ? "✓ Paid" : "Pending"}</Text>
              </Pressable>
            ) : (
              <Text style={{ fontWeight: "700", color: m.paid ? colors.green : "#B9770E" }}>{m.paid ? "✓ Paid" : "Pending"}</Text>
            )}
          </Row>
        </Card>
      ))}
      {k.isHost ? (
        <Row>
          <Button title="Send UPI reminder" kind="secondary" onPress={remind} style={{ flex: 1 }} />
          <Button title="Draw winner 🎲" onPress={draw} loading={busy} disabled={k.paid < k.total} style={{ flex: 1 }} />
        </Row>
      ) : null}
      <Note>🔐 The draw uses a sealed random code: anyone in the kitty can check the result was fair. No more "who picked the chit?"</Note>
    </Screen>
  );
}
