import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button, Card, H1, Note, P, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors } from "@/lib/theme";
import { handleError } from "@/lib/useApi";

const IDS = [
  { key: "AADHAAR_DIGILOCKER", label: "Aadhaar via DigiLocker", note: "Instant · we never see your Aadhaar number" },
  { key: "VOTER_ID", label: "Voter ID", note: "Photo of the card" },
  { key: "DRIVING_LICENCE", label: "Driving licence", note: "Photo of the card" },
  { key: "PASSPORT", label: "Passport", note: "Photo page" },
  { key: "VIDEO_CALL", label: "Video call with a woman trust officer", note: "If you'd rather not use the camera check" },
] as const;

/**
 * Face liveness + government ID.
 * Production: launch your KYC vendor's SDK here (DigiLocker + a liveness/face-match provider)
 * and send the vendor reference to /me/verification. The backend never stores ID numbers or images.
 */
export default function Verify() {
  const { refresh } = useSession();
  const [idType, setIdType] = useState<(typeof IDS)[number]["key"]>("AADHAAR_DIGILOCKER");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      await api("/me/verification", { body: { idType } });
      await refresh();
      router.replace("/pending");
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen edges={["bottom"]}>
      <H1>Keep Sakhi women-only 🛡️</H1>
      <P muted>A quick face check (just blink) and one government ID. This is what makes Sakhi safe for every woman here.</P>
      <Card>
        <Row>
          <Text style={{ fontSize: 26 }}>👁️</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: "700" }}>1. Blink check</Text>
            <Small>Proves a real person is holding the phone. Takes 5 seconds.</Small>
          </View>
        </Row>
        <Row>
          <Text style={{ fontSize: 26 }}>🪪</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: "700" }}>2. Government ID</Text>
            <Small>Your face is matched to the ID photo. PAN isn't accepted because it has no gender.</Small>
          </View>
        </Row>
      </Card>
      {IDS.map((o) => (
        <Card key={o.key} onPress={() => setIdType(o.key)} style={idType === o.key ? { borderColor: colors.pink, borderWidth: 2 } : undefined}>
          <Text style={{ fontWeight: "700" }}>
            {idType === o.key ? "◉ " : "○ "}
            {o.label}
          </Text>
          <Small>{o.note}</Small>
        </Card>
      ))}
      <Note tone="green">You can start browsing right away. Selling, hosting, urgent help and messages unlock when the check completes (usually 2–4 hours).</Note>
      <Button title="Start verification" onPress={submit} loading={loading} />
    </Screen>
  );
}
