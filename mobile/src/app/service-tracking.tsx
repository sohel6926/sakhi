import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { Badge, Button, Card, H2, Loading, Note, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { colors } from "@/lib/theme";
import type { ServiceBooking, ServiceBookingStatus } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const STEPS: { key: ServiceBookingStatus; title: string; sub: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "CONFIRMED", title: "Booking Confirmed", sub: "Provider accepted your slot", icon: "checkmark-circle" },
  { key: "ASSIGNED", title: "Helper Ready", sub: "Gate pass approved for your tower", icon: "person-circle" },
  { key: "ON_THE_WAY", title: "On the Way", sub: "Heading to your flat now", icon: "walk" },
  { key: "COMPLETED", title: "Service Completed", sub: "Thank you for supporting local SheZones", icon: "sparkles" },
];

export default function ServiceTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: b, loading, reload } = useApi<ServiceBooking>(`/service-bookings/${id}`);

  if (loading && !b) return <Screen><Loading /></Screen>;
  if (!b) return <Screen><Small>Booking not found.</Small></Screen>;

  const activeIdx = b.status === "CANCELLED" ? -1 : STEPS.findIndex((s) => s.key === b.status);

  async function advanceDemo() {
    try {
      await api(`/service-bookings/${b!.id}/advance`, { method: "POST" });
      reload();
    } catch (e) {
      handleError(e);
    }
  }

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading}>
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <H2>Booking {b.id}</H2>
          <Badge label={b.status.replace(/_/g, " ")} tone={b.status === "CANCELLED" ? "red" : "green"} />
        </Row>
        <Text style={{ fontWeight: "700", color: colors.ink }}>{b.serviceName}</Text>
        <Small>
          📅 {b.dateLabel} · {b.timeSlot} · {b.priceLabel}
        </Small>
      </Card>

      <Card>
        <H2>Live Service Status</H2>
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
                    backgroundColor: done ? colors.purple : "#F1EAF5",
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

      <Note tone="purple">📞 Provider Contact: {b.phoneMasked}</Note>
      {b.status !== "COMPLETED" && b.status !== "CANCELLED" ? (
        <Button title="Simulate Next Step (Demo)" kind="secondary" onPress={advanceDemo} />
      ) : null}
      <Button title="📄 View Booking Details" onPress={() => router.push({ pathname: "/service-booking-detail", params: { id: b.id } })} />
    </Screen>
  );
}
