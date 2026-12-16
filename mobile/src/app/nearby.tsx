import { router } from "expo-router";
import { useState } from "react";
import { Share, Text, View } from "react-native";
import { Badge, Button, Card, Chip, H1, Loading, Note, P, Row, Screen, Small } from "@/components/ui";
import { useSession } from "@/lib/session";
import { colors } from "@/lib/theme";
import type { NearbySociety } from "@/lib/types";
import { useApi } from "@/lib/useApi";

const RADII = [1, 3, 5, 10] as const;

type NearbyItem = NearbySociety & { nextEvent?: string | null };
type NotOnSheZone = { id: string; name: string; area: string; distanceKm: number };

type NearbyRes = {
  radius: number;
  societies: NearbyItem[];
  notOnSheZone: NotOnSheZone[];
  totalSocieties: number;
  openEvents: number;
  shops: number;
};

const PIN_POSITIONS = [
  { top: 24, left: 16 },
  { top: 24, right: 16 },
  { bottom: 26, right: 18 },
  { bottom: 26, left: 16 },
] as const;

export default function NearbySocietiesScreen() {
  const { me } = useSession();
  const [radius, setRadius] = useState<number>(5);
  const { data, loading, reload } = useApi<NearbyRes>(`/nearby?radius=${radius}`);

  const societies = data?.societies ?? [];
  const notOnSheZone = data?.notOnSheZone ?? [];

  const mapPins = [
    ...societies.slice(0, 3).map((s) => ({ id: s.id, label: `${s.name.split(" ")[0]} · ${s.distanceKm.toFixed(1)} km`, active: true })),
    ...notOnSheZone.slice(0, 1).map((s) => ({ id: s.id, label: `${s.name} · ${s.distanceKm.toFixed(1)} km`, active: false })),
  ];

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading && !data}>
      <H1>Nearby societies 🏘️</H1>
      <P muted>
        Societies within {radius} km of {me?.community?.name ?? "My Home Bhooja"}. Join their open events and shop from their sellers.
      </P>

      <Row style={{ flexWrap: "wrap" }}>
        {RADII.map((r) => (
          <Chip key={r} label={`${r} km`} active={radius === r} onPress={() => setRadius(r)} />
        ))}
      </Row>

      <View
        style={{
          height: 186,
          borderRadius: 20,
          backgroundColor: "#F6E9F3",
          borderWidth: 1,
          borderColor: "#E8D2E3",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <View
          style={{
            position: "absolute",
            width: 240,
            height: 240,
            borderRadius: 120,
            borderWidth: 1.5,
            borderStyle: "dashed",
            borderColor: "#D9B4D0",
          }}
        />
        <View
          style={{
            position: "absolute",
            width: 136,
            height: 136,
            borderRadius: 68,
            borderWidth: 1.5,
            borderStyle: "dashed",
            borderColor: "#DFC0D8",
          }}
        />

        <View style={{ alignItems: "center", gap: 2 }}>
          <Text style={{ fontSize: 28 }}>🏠</Text>
          <Small style={{ fontWeight: "800", color: colors.pinkDark }}>You</Small>
        </View>

        {mapPins.map((pin, idx) => {
          const pos = PIN_POSITIONS[idx % PIN_POSITIONS.length];
          return (
            <View
              key={pin.id}
              style={{
                position: "absolute",
                ...pos,
                alignItems: "center",
                gap: 2,
              }}
            >
              <Text style={{ fontSize: 16 }}>{pin.active ? "📍" : "🏢"}</Text>
              <View style={{ backgroundColor: "#fff", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: colors.line }}>
                <Text style={{ fontSize: 11, fontWeight: "700", color: pin.active ? colors.ink : colors.muted }}>{pin.label}</Text>
              </View>
            </View>
          );
        })}

        <View style={{ position: "absolute", bottom: 8, right: 10, backgroundColor: "#fff", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}>
          <Small style={{ fontWeight: "700" }}>{radius} km</Small>
        </View>
      </View>

      {loading && !data ? <Loading /> : null}

      {societies.map((s) => (
        <Card key={s.id}>
          <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontWeight: "800", fontSize: 15, color: colors.ink }}>{s.name}</Text>
              <Small>
                📍 {s.distanceKm.toFixed(1)} km · {s.area} · {s.members} members
              </Small>
            </View>
            {s.rwaPartner ? <Badge label="✔ RWA partner" tone="green" /> : null}
          </Row>
          <Row style={{ flexWrap: "wrap" }}>
            <Badge label={`🎉 ${s.openEvents} open event${s.openEvents === 1 ? "" : "s"}`} tone="purple" />
            <Badge label={`🛍️ ${s.shops} shops`} tone="amber" />
          </Row>
          {s.nextEvent ? <Small style={{ color: colors.ink }}>Next: {s.nextEvent}</Small> : null}
          <Row gap={10} style={{ marginTop: 2 }}>
            <Button title="See events" small kind="secondary" onPress={() => router.push("/events")} />
            <Button title="See shops" small kind="ghost" onPress={() => router.push("/bazaar")} />
          </Row>
        </Card>
      ))}

      {notOnSheZone.map((s) => (
        <Card key={s.id}>
          <Row style={{ justifyContent: "space-between", alignItems: "center" }}>
            <View style={{ flex: 1, gap: 2 }}>
              <Row gap={6}>
                <Text style={{ fontWeight: "700", fontSize: 15, color: colors.ink }}>{s.name}</Text>
                <Badge label="Not on SheZone yet" tone="grey" />
              </Row>
              <Small>
                📍 {s.distanceKm.toFixed(1)} km · {s.area}
              </Small>
            </View>
            <Button
              title="Invite"
              small
              kind="secondary"
              onPress={() =>
                Share.share({
                  message: `Join our neighbourhood women's circle on SheZone 🌸 — connecting ${me?.community?.name ?? "our society"} with ${s.name}! https://shezone.in/app`,
                })
              }
            />
          </Row>
        </Card>
      ))}

      <Note>🛡️ Others see only your first name and society — never your tower or flat.</Note>
    </Screen>
  );
}
