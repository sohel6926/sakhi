import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { Badge, Button, Card, H2, Loading, Row, Screen, Small } from "@/components/ui";
import { colors, rupees, timeAgo } from "@/lib/theme";
import type { OrderRecord } from "@/lib/types";
import { useApi } from "@/lib/useApi";

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: ord, loading, reload } = useApi<OrderRecord>(`/orders/${id}`);

  if (loading && !ord) return <Screen><Loading /></Screen>;
  if (!ord) return <Screen><Small>Order not found.</Small></Screen>;

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading}>
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <H2>Order {ord.id}</H2>
          <Badge label={ord.status.replace(/_/g, " ")} tone={ord.status === "DELIVERED" ? "green" : "pink"} />
        </Row>
        <Small>Placed {timeAgo(ord.createdAt)}</Small>
        <Small style={{ color: colors.ink }}>
          Seller: {ord.sellerName} ({ord.sellerTower})
        </Small>
        <Small>Delivery Address: {ord.address}</Small>
        {ord.note ? <Small>Note: "{ord.note}"</Small> : null}
      </Card>

      <Card>
        <H2>Items Ordered</H2>
        {ord.items.map((it) => (
          <Row key={it.id} style={{ justifyContent: "space-between", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.line }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "700", color: colors.ink }}>{it.title}</Text>
              <Small>
                {it.qty} × {rupees(it.price)}
              </Small>
            </View>
            <Text style={{ fontWeight: "800", color: colors.ink }}>{rupees(it.price * it.qty)}</Text>
          </Row>
        ))}
        <Row style={{ justifyContent: "space-between", marginTop: 6 }}>
          <Text style={{ fontWeight: "900", fontSize: 16 }}>Total Paid</Text>
          <Text style={{ fontWeight: "900", fontSize: 18, color: colors.pinkDark }}>{rupees(ord.total)}</Text>
        </Row>
        <Small>Payment Mode: {ord.paymentMode}</Small>
      </Card>

      <Button title="📍 Track Order" onPress={() => router.push({ pathname: "/order-tracking", params: { id: ord.id } })} />
      <Button title="Browse Bazaar" kind="secondary" onPress={() => router.replace("/bazaar")} />
    </Screen>
  );
}
