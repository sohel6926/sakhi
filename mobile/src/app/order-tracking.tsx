import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { Badge, Button, Card, H2, Loading, Note, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { colors, rupees } from "@/lib/theme";
import type { OrderRecord, OrderStatus } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const STEPS: { key: OrderStatus; title: string; sub: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "PLACED", title: "Order Placed", sub: "Sent to seller inside your society", icon: "checkmark-circle" },
  { key: "PREPARING", title: "Seller Preparing", sub: "Freshly packed for gate delivery", icon: "restaurant" },
  { key: "OUT_FOR_DELIVERY", title: "Out for Delivery", sub: "On the way to your tower", icon: "bicycle" },
  { key: "DELIVERED", title: "Delivered", sub: "Handed over safely", icon: "home" },
];

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: ord, loading, reload } = useApi<OrderRecord>(`/orders/${id}`);

  if (loading && !ord) return <Screen><Loading /></Screen>;
  if (!ord) return <Screen><Small>Order not found.</Small></Screen>;

  const activeIdx = STEPS.findIndex((s) => s.key === ord.status);

  async function advanceDemo() {
    try {
      await api(`/orders/${ord!.id}/advance`, { method: "POST" });
      reload();
    } catch (e) {
      handleError(e);
    }
  }

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading}>
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <H2>Order {ord.id}</H2>
          <Badge label={`ETA: ${ord.eta}`} tone="green" />
        </Row>
        <Small>
          Seller: {ord.sellerName} ({ord.sellerTower}) · {rupees(ord.total)}
        </Small>
      </Card>

      <Card>
        <H2>Live Tracking</H2>
        <View style={{ gap: 14, marginTop: 4 }}>
          {STEPS.map((st, idx) => {
            const done = idx <= activeIdx;
            return (
              <Row key={st.key} gap={12} style={{ alignItems: "flex-start" }}>
                <View
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    backgroundColor: done ? colors.pink : "#F1EAF5",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name={st.icon} size={18} color={done ? "#fff" : colors.muted} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: done ? "800" : "600", fontSize: 14.5, color: done ? colors.ink : colors.muted }}>{st.title}</Text>
                  <Small>{st.sub}</Small>
                </View>
                {done ? <Ionicons name="checkmark" size={16} color={colors.green} /> : null}
              </Row>
            );
          })}
        </View>
      </Card>

      <Note tone="purple">📞 Seller Contact: {ord.phoneMasked}</Note>
      {ord.status !== "DELIVERED" ? (
        <Button title="Simulate Next Step (Demo)" kind="secondary" onPress={advanceDemo} />
      ) : null}
      <Button title="📄 View Full Order Details" onPress={() => router.push({ pathname: "/order-detail", params: { id: ord.id } })} />
    </Screen>
  );
}
