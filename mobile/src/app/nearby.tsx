import { router } from "expo-router";
import { Text, View } from "react-native";
import { Badge, Button, Card, GradientCard, H1, H2, Loading, Note, Row, Screen, Small } from "@/components/ui";
import { colors, gradients } from "@/lib/theme";
import type { NearbySociety } from "@/lib/types";
import { useApi } from "@/lib/useApi";

type NearbyRes = {
  societies: NearbySociety[];
  totalSocieties: number;
  openEvents: number;
  shops: number;
};

export default function NearbySocietiesScreen() {
  const { data, loading, reload } = useApi<NearbyRes>("/nearby");

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading && !data}>
      <GradientCard colors={gradients.brand}>
        <H1 style={{ color: "#fff" }}>Around you · within 5 km 📍</H1>
        <Text style={{ color: "#fff" }}>
          {data?.totalSocieties ?? 4} nearby societies · {data?.openEvents ?? 3} open events · {data?.shops ?? 23} home shops
        </Text>
      </GradientCard>

      <Row gap={10}>
        <Button title="🎉 Nearby Events" small kind="secondary" style={{ flex: 1 }} onPress={() => router.push("/events")} />
        <Button title="🛍️ Nearby Bazaar" small kind="secondary" style={{ flex: 1 }} onPress={() => router.push("/bazaar")} />
      </Row>

      <H2>Societies within 5 km</H2>
      {loading && !data ? <Loading /> : null}
      {data?.societies.map((s) => (
        <Card key={s.id}>
          <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontWeight: "700", fontSize: 15, color: colors.ink }}>{s.name}</Text>
              <Small>
                📍 {s.distanceKm.toFixed(1)} km · {s.area} · {s.sakhis} sakhis
              </Small>
            </View>
            {s.rwaPartner ? <Badge label="✔ RWA partner" tone="green" /> : null}
          </Row>
          <Row gap={10}>
            <Badge label={`${s.openEvents} open event${s.openEvents === 1 ? "" : "s"}`} tone="purple" />
            <Badge label={`${s.shops} Bazaar shops`} tone="amber" />
          </Row>
        </Card>
      ))}

      <Note>🛡️ Distance is always measured from your society gate, never from your phone. Your tower and flat are never shared with other societies.</Note>
    </Screen>
  );
}
