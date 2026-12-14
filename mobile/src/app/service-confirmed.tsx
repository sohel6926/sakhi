import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { Badge, Button, Card, GradientCard, H1, Loading, P, Row, Screen, Small } from "@/components/ui";
import { colors, gradients } from "@/lib/theme";
import type { ServiceBooking } from "@/lib/types";
import { useApi } from "@/lib/useApi";

export default function ServiceConfirmedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: b, loading } = useApi<ServiceBooking>(`/service-bookings/${id}`);

  if (loading && !b) return <Screen><Loading /></Screen>;

  return (
    <Screen edges={["bottom"]}>
      <GradientCard colors={gradients.brand}>
        <View style={{ alignItems: "center", gap: 8, paddingVertical: 10 }}>
          <Ionicons name="checkmark-circle" size={58} color="#fff" />
          <H1 style={{ color: "#fff", textAlign: "center" }}>Service Booked! 🎉</H1>
          <Text style={{ color: "rgba(255,255,255,0.92)", fontWeight: "700" }}>Booking ID: {b?.id ?? id}</Text>
        </View>
      </GradientCard>

      {b ? (
        <Card>
          <Row style={{ justifyContent: "space-between" }}>
            <Badge label={b.category} tone="purple" />
            <Badge label={b.status} tone="green" />
          </Row>
          <Text style={{ fontWeight: "800", fontSize: 16, color: colors.ink }}>{b.serviceName}</Text>
          <Small style={{ color: colors.pinkDark, fontWeight: "700" }}>
            {b.packageName} · {b.priceLabel}
          </Small>
          <P muted>
            📅 {b.dateLabel} · {b.timeSlot}
          </P>
          <Small>📍 {b.address}</Small>
        </Card>
      ) : null}

      <Button title="📍 Track Service Status →" onPress={() => router.replace({ pathname: "/service-tracking", params: { id } })} />
      <Button title="📄 Booking Details" kind="secondary" onPress={() => router.replace({ pathname: "/service-booking-detail", params: { id } })} />
      <Button title="Back to Services" kind="ghost" onPress={() => router.replace("/services")} />
    </Screen>
  );
}
