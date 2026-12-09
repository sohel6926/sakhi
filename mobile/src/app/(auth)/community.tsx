import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { Badge, Button, Card, Chip, H1, H2, Input, Note, P, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors } from "@/lib/theme";
import { handleError } from "@/lib/useApi";

type Community = { id: string; name: string; area: string; city: string; pin: string; rwaPartner: boolean; distanceKm?: number; sakhis: number };

export default function CommunityPick() {
  const { refresh } = useSession();
  const [q, setQ] = useState("");
  const [list, setList] = useState<Community[]>([]);
  const [locating, setLocating] = useState(false);
  const [locatedNote, setLocatedNote] = useState(false);
  const [picked, setPicked] = useState<Community | null>(null);
  const [tower, setTower] = useState("");
  const [flat, setFlat] = useState("");
  const [resident, setResident] = useState<"owner" | "tenant">("owner");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      api<Community[]>(`/communities?q=${encodeURIComponent(q)}`).then(setList).catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  function useMyLocation() {
    setLocating(true);
    setQ("");
    const done = () => {
      api<Community[]>("/communities")
        .then((res) => {
          setList(res);
          setLocatedNote(true);
        })
        .catch(() => {})
        .finally(() => setLocating(false));
    };
    const geo = (globalThis as any)?.navigator?.geolocation;
    if (geo?.getCurrentPosition) {
      geo.getCurrentPosition(done, done, { timeout: 3000 });
    } else {
      done();
    }
  }

  async function save() {
    if (!picked) return;
    setLoading(true);
    try {
      await api("/me/community", { body: { communityId: picked.id, tower: tower.trim(), flat: flat.trim(), residentType: resident } });
      await refresh();
      router.replace("/verify");
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  if (picked) {
    return (
      <Screen edges={["bottom"]}>
        <H1>Your flat</H1>
        <Card>
          <H2>{picked.name}</H2>
          <Small>
            {picked.area}, {picked.city} · {picked.sakhis} sakhis
          </Small>
          <Button title="Change community" kind="ghost" small onPress={() => setPicked(null)} style={{ alignSelf: "flex-start" }} />
        </Card>
        <Row gap={12}>
          <View style={{ flex: 1 }}>
            <Input label="Tower / Block" value={tower} onChangeText={setTower} placeholder="B" autoCapitalize="characters" />
          </View>
          <View style={{ flex: 1 }}>
            <Input label="Flat number" value={flat} onChangeText={setFlat} placeholder="1104" />
          </View>
        </Row>
        <Row>
          <Chip label="I own it" active={resident === "owner"} onPress={() => setResident("owner")} />
          <Chip label="I rent" active={resident === "tenant"} onPress={() => setResident("tenant")} />
        </Row>
        <Note>🔒 Your flat number is never shown to anyone. Neighbours only see your tower.</Note>
        <Button title="Continue" onPress={save} loading={loading} disabled={!tower.trim() || !flat.trim()} />
      </Screen>
    );
  }

  return (
    <Screen edges={["bottom"]}>
      <H1>Where do you live?</H1>
      <P muted>Sakhi works apartment by apartment. Search your gated community, area or PIN code.</P>
      <Button title="📍 Use my location" onPress={useMyLocation} loading={locating} />
      <Small style={{ textAlign: "center" }}>
        {locatedNote ? "Showing closest societies first. Location was not saved." : "We check your location once to find your society. We never save it."}
      </Small>
      <Input value={q} onChangeText={setQ} placeholder="Or search by name, area or PIN code" />
      <H2>Societies near you</H2>
      {list.map((c) => (
        <Card key={c.id} onPress={() => setPicked(c)}>
          <Row style={{ justifyContent: "space-between" }}>
            <Text style={{ fontWeight: "700", fontSize: 15, color: colors.ink, flex: 1 }}>{c.name}</Text>
            {c.rwaPartner ? <Badge label="✔ RWA partner" tone="green" /> : null}
          </Row>
          <Small>
            {c.distanceKm != null ? `📍 ${c.distanceKm.toFixed(1)} km · ` : ""}
            {c.area} · {c.sakhis} sakhis
          </Small>
        </Card>
      ))}
      <Card>
        <Text style={{ fontWeight: "700" }}>Can't find yours?</Text>
        <Small>Write to hello@sakhi.in with your community name. We onboard new RWAs in about a day.</Small>
      </Card>
    </Screen>
  );
}
