import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { Badge, Button, Card, GradientCard, H1, Loading, P, Row, Screen, Small } from "@/components/ui";
import { colors, gradients, rupees } from "@/lib/theme";
import type { OrderRecord } from "@/lib/types";
import { useApi } from "@/lib/useApi";

export default function OrderConfirmedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: ord, loading } = useApi<OrderRecord>(`/orders/${id}`);

  if (loading && !ord) return <Screen><Loading /></Screen>;

  return (
    <Screen edges={["bottom"]}>
      <GradientCard colors={gradients.brand}>
        <View style={{ alignItems: "center", gap: 8, paddingVertical: 10 }}>
          <Ionicons name="checkmark-circle" size={58} color="#fff" />
          <H1 style={{ color: "#fff", textAlign: "center" }}>Order Confirmed! 🎉</H1>
          <Text style={{ color: "rgba(255,255,255,0.92)", fontWeight: "700" }}>Order ID: {ord?.id ?? id}</Text>
        </View>
      </GradientCard>

      {ord ? (
        <Card>
          <Row style={{ justifyContent: "space-between" }}>
            <Small style={{ fontWeight: "700" }}>ESTIMATED DELIVERY</Small>
            <Badge label={ord.eta} tone="green" />
          </Row>
          <Text style={{ fontWeight: "800", fontSize: 16, color: colors.ink }}>
            {ord.sellerName} ({ord.sellerTower})
          </Text>
          <P muted>Delivering to: {ord.address}</P>
          <Text style={{ fontWeight: "900", fontSize: 17, color: colors.pinkDark }}>Total: {rupees(ord.total)}</Text>
        </Card>
      ) : null}

      <Button title="📍 Track Order Live →" onPress={() => router.replace({ pathname: "/order-tracking", params: { id } })} />
      <Button title="📄 View Order Details" kind="secondary" onPress={() => router.replace({ pathname: "/order-detail", params: { id } })} />
      <Button title="Back to Bazaar" kind="ghost" onPress={() => router.replace("/bazaar")} />
    </Screen>
  );
}
