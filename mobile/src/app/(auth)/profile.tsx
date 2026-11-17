import { router } from "expo-router";
import { useState } from "react";
import { Avatar, Button, H1, Input, P, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { handleError } from "@/lib/useApi";

export default function Profile() {
  const { me, refresh } = useSession();
  const [name, setName] = useState(me?.name ?? "");
  const [occupation, setOccupation] = useState(me?.occupation ?? "");
  const [loading, setLoading] = useState(false);

  async function save() {
    setLoading(true);
    try {
      await api("/me", { method: "PATCH", body: { name: name.trim(), occupation: occupation.trim() || undefined } });
      await refresh();
      router.replace("/community");
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen edges={["bottom"]}>
      <H1>What should we call you?</H1>
      <P muted>This is how your neighbours will see you.</P>
      <Input label="Full name" value={name} onChangeText={setName} placeholder="Priya Sharma" autoFocus />
      <Input label="What do you do? (optional)" value={occupation} onChangeText={setOccupation} placeholder="Home baker, tailor, tutor, homemaker…" />
      <Row gap={12}>
        <Avatar name={name || "S"} size={52} />
        <Small style={{ flex: 1 }}>You can stay photo-free. Many women do at first. Your initials work fine.</Small>
      </Row>
      <Button title="Continue" onPress={save} disabled={name.trim().length < 2} loading={loading} />
    </Screen>
  );
}
