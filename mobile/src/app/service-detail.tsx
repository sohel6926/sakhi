import { useLocalSearchParams } from "expo-router";
import { Share, Text, View } from "react-native";
import { Avatar, Badge, Button, Card, GradientCard, H1, H2, Loading, Note, P, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { colors, gradients } from "@/lib/theme";
import type { Service } from "@/lib/types";
import { useApi } from "@/lib/useApi";

export default function ServiceDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: s, loading, reload } = useApi<Service>(`/services/${id}`);

  if (loading && !s) return <Screen><Loading /></Screen>;
  if (!s) return <Screen><P muted>Service provider not found.</P></Screen>;

  const distLabel = s.distanceM < 1000 ? `${s.distanceM} m away` : `${(s.distanceM / 1000).toFixed(1)} km away`;

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading}>
      <GradientCard colors={gradients.gold}>
        <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <Avatar name={s.name} size={56} tone="amber" showPhoto />
          <Row>
            <Badge label={s.category} tone="purple" />
            <Badge label={s.availableNow ? "🟢 Available Now" : "🔴 Unavailable"} tone={s.availableNow ? "green" : "red"} />
          </Row>
        </Row>
        <H1 style={{ color: "#fff" }}>{s.name}</H1>
        <Text style={{ color: "#fff", fontWeight: "600" }}>📍 {s.location} · {distLabel}</Text>
        <Text style={{ color: "#fff" }}>
          ⭐ {s.rating.toFixed(1)} · {s.jobs} jobs completed · ✔ Verified by {s.verifiedBy} neighbours
        </Text>
      </GradientCard>

      <Card>
        <H2>About & Availability</H2>
        <P>{s.about ?? "Trusted, neighbour-verified local service provider serving your society."}</P>
        {s.hours ? <Small>🕒 Available Hours: {s.hours}</Small> : null}
        {s.unavailableDays ? <Small style={{ color: "#B45309", fontWeight: "700" }}>⛔ Not Available: {s.unavailableDays}</Small> : null}
        {s.languages?.length ? <Small>🗣️ Languages: {s.languages.join(", ")}</Small> : null}
        {s.priceNote ? <Small style={{ color: colors.pink, fontWeight: "700" }}>💰 Service Charge: {s.priceNote}</Small> : null}
        {s.paymentMode ? (
          <Small>💳 Payment: {s.paymentMode === "COD" ? "Cash on Service" : s.paymentMode === "PREPAID" ? "Pre-payment / UPI" : "Cash & UPI both accepted"}</Small>
        ) : null}
      </Card>

      {s.servicesList?.length ? (
        <Card>
          <H2>Services & Rate Card</H2>
          {s.servicesList.map((item) => (
            <View
              key={item.name}
              style={{
                padding: 12,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.line,
                backgroundColor: colors.bg,
                gap: 4,
              }}
            >
              <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                <Text style={{ fontWeight: "700", fontSize: 14, flex: 1, color: colors.ink }}>{item.name}</Text>
                <Text style={{ fontWeight: "800", fontSize: 14, color: colors.pink }}>{item.price}</Text>
              </Row>
              {item.detail ? <Small>{item.detail}</Small> : null}
            </View>
          ))}
        </Card>
      ) : null}

      <Card>
        <H2>Contact & Booking</H2>
        <Small style={{ color: colors.ink }}>📞 Phone: {s.contact?.phoneMasked ?? "+91 98490 •••• 00 (Verified)"}</Small>
        <Small style={{ color: colors.ink }}>💬 {s.contact?.bookingNote ?? "Request via Sakhi — your phone number stays masked until confirmed."}</Small>
        <Small style={{ color: colors.green }}>⚡ {s.contact?.responseTime ?? "Usually replies within 20 mins"}</Small>
      </Card>

      {s.reviewsList?.length ? (
        <Card>
          <H2>Neighbour Reviews ({s.verifiedBy})</H2>
          {s.reviewsList.map((r, i) => (
            <View key={`${r.author}-${i}`} style={{ paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 2 }}>
              <Row style={{ justifyContent: "space-between" }}>
                <Text style={{ fontWeight: "700", fontSize: 13 }}>{r.author} · {r.tower}</Text>
                <Small style={{ color: "#B9770E", fontWeight: "700" }}>{"⭐".repeat(r.rating)}</Small>
              </Row>
              <Small style={{ color: colors.ink }}>"{r.comment}"</Small>
            </View>
          ))}
        </Card>
      ) : s.review ? (
        <Card>
          <H2>Top Review</H2>
          <Small style={{ fontStyle: "italic", color: colors.ink }}>"{s.review}"</Small>
        </Card>
      ) : null}

      <Note tone="green">🛡️ Ranked purely by distance from your door & neighbour ratings — never by paid ads.</Note>

      <Row gap={10}>
        <Button
          title="Ask / Book Now"
          onPress={async () => {
            await api("/activity/contact", {
              method: "POST",
              body: {
                category: "SERVICE",
                title: `Contacted ${s.name}`,
                subtitle: `Sent booking / inquiry request (${s.location})`,
                withWho: s.name,
                withTower: s.location,
                route: `/service-detail?id=${s.id}`,
              },
            }).catch(() => {});
            showAlert("Request sent 🎉", `${s.name.split(" ")[0]} will get your request through Sakhi. Your number stays masked.`);
          }}
          style={{ flex: 1 }}
        />
        <Button
          title="Share"
          kind="ghost"
          onPress={() => Share.share({ message: `Recommended on Sakhi: ${s.name} (${s.location}) · Verified by ${s.verifiedBy} neighbours.` })}
        />
      </Row>
    </Screen>
  );
}
