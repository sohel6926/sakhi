import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { Badge, Button, Card, H2, Loading, Note, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { colors, timeAgo } from "@/lib/theme";
import type { ServiceBooking } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

export default function ServiceBookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: b, loading, reload } = useApi<ServiceBooking>(`/service-bookings/${id}`);

  if (loading && !b) return <Screen><Loading /></Screen>;
  if (!b) return <Screen><Small>Booking not found.</Small></Screen>;

  async function cancelBooking() {
    showAlert("Cancel Booking?", "Are you sure you want to cancel this service booking?", [
      { text: "Keep", style: "cancel" },
      {
        text: "Cancel Booking",
        style: "destructive",
        onPress: async () => {
          try {
            await api(`/service-bookings/${b!.id}/cancel`, { method: "POST" });
            reload();
          } catch (e) {
            handleError(e);
          }
        },
      },
    ]);
  }

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading}>
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <H2>Booking {b.id}</H2>
          <Badge label={b.status.replace(/_/g, " ")} tone={b.status === "CANCELLED" ? "red" : b.status === "COMPLETED" ? "green" : "purple"} />
        </Row>
        <Small>Booked {timeAgo(b.createdAt)}</Small>
        <Text style={{ fontWeight: "800", fontSize: 16, color: colors.ink, marginTop: 4 }}>{b.serviceName}</Text>
        <Small style={{ color: colors.pinkDark, fontWeight: "700" }}>
          {b.packageName} · {b.priceLabel}
        </Small>
      </Card>

      <Card>
        <H2>Schedule & Address</H2>
        <Small style={{ color: colors.ink }}>📅 Date: {b.dateLabel}</Small>
        <Small style={{ color: colors.ink }}>🕒 Slot: {b.timeSlot}</Small>
        <Small style={{ color: colors.ink }}>📍 Address: {b.address}</Small>
        {b.note ? <Small>📝 Note: "{b.note}"</Small> : null}
        <Small>💳 Payment: {b.paymentMode}</Small>
      </Card>

      <Note tone="green">📞 Provider Contact: {b.phoneMasked}</Note>

      <Button title="📍 Track Service Status" onPress={() => router.push({ pathname: "/service-tracking", params: { id: b.id } })} />
      {b.status !== "COMPLETED" && b.status !== "CANCELLED" ? (
        <Button title="Cancel Booking" kind="secondary" onPress={cancelBooking} />
      ) : null}
      <Button title="Back to Services" kind="ghost" onPress={() => router.replace("/services")} />
    </Screen>
  );
}
