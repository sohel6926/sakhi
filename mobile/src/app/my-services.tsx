import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Text, View } from "react-native";
import { Badge, Button, Card, Empty, H2, Loading, Note, Row, Screen, Small } from "@/components/ui";
import { useSession } from "@/lib/session";
import { colors } from "@/lib/theme";
import type { Service, ServiceBooking } from "@/lib/types";
import { useApi } from "@/lib/useApi";

export default function MyServicesScreen() {
  const { me, refresh } = useSession();
  const servicesApi = useApi<Service[]>("/services/mine");
  const bookingsApi = useApi<ServiceBooking[]>("/service-bookings");

  useFocusEffect(
    useCallback(() => {
      refresh();
      servicesApi.reload();
      bookingsApi.reload();
    }, [])
  );

  const sp = me?.serviceProvider;
  const myServices = servicesApi.data ?? [];
  const bookings = bookingsApi.data ?? [];

  return (
    <Screen edges={["bottom"]} onRefresh={() => (refresh(), servicesApi.reload(), bookingsApi.reload())} refreshing={servicesApi.loading}>
      {!me?.serviceSubscribed ? (
        <Note tone="amber">💡 Service Provider Registration is ₹10/month. Subscribe to showcase your profile on SheZone Services.</Note>
      ) : (
        <Note tone="green">✔ Service Provider Subscription Active (₹10/month)</Note>
      )}

      <Button
        title={sp ? "✏️ Update Service Profile" : "＋ Register as Service Provider"}
        onPress={() => router.push("/service-register")}
      />

      {sp ? (
        <Card>
          <Row style={{ justifyContent: "space-between" }}>
            <H2>{sp.businessName}</H2>
            <Badge
              label={sp.status === "APPROVED" ? "✔ Approved" : sp.status === "PENDING" ? "⏳ Pending" : sp.status}
              tone={sp.status === "APPROVED" ? "green" : "amber"}
            />
          </Row>
          <Small>{sp.category} · {sp.serviceCharge}</Small>
          <Small>🕒 {sp.hours}</Small>
          {sp.serviceId ? (
            <Button
              title="View Public Service Page"
              small
              kind="secondary"
              onPress={() => router.push({ pathname: "/service-detail", params: { id: sp.serviceId! } })}
            />
          ) : null}
        </Card>
      ) : null}

      {myServices.length === 0 && !sp && !servicesApi.loading ? (
        <Empty emoji="🛠️" text="You haven't registered any services yet." />
      ) : null}

      <H2>Recent Service Bookings ({bookings.length})</H2>
      {bookingsApi.loading && !bookingsApi.data ? <Loading /> : null}
      {bookings.length === 0 ? (
        <Small>No service bookings yet.</Small>
      ) : (
        bookings.map((b) => (
          <Card key={b.id}>
            <Row style={{ justifyContent: "space-between" }}>
              <Text style={{ fontWeight: "800", color: colors.ink }}>{b.serviceName}</Text>
              <Badge label={b.status} tone={b.status === "COMPLETED" ? "green" : "purple"} />
            </Row>
            <Small>{b.packageName} · {b.dateLabel} · {b.timeSlot}</Small>
            <Row gap={8}>
              <Button
                title="Track"
                small
                kind="secondary"
                style={{ flex: 1 }}
                onPress={() => router.push({ pathname: "/service-tracking", params: { id: b.id } })}
              />
              <Button
                title="Details"
                small
                kind="ghost"
                style={{ flex: 1 }}
                onPress={() => router.push({ pathname: "/service-booking-detail", params: { id: b.id } })}
              />
            </Row>
          </Card>
        ))
      )}
    </Screen>
  );
}
