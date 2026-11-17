import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, View } from "react-native";
import { Button, Chip, Input, Note, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { handleError } from "@/lib/useApi";
import { URGENT_CATS } from "@/lib/constants";

export default function UrgentNew() {
  const params = useLocalSearchParams<{ category?: string }>();
  const [category, setCategory] = useState(params.category ?? "GAS");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    setLoading(true);
    try {
      await api("/urgent", { body: { category, note: note.trim() } });
      router.back();
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen edges={["bottom"]}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {URGENT_CATS.map((c) => (
          <Chip key={c.key} label={`${c.emoji} ${c.label}`} active={category === c.key} onPress={() => setCategory(c.key)} />
        ))}
      </View>
      <Input label="What do you need?" value={note} onChangeText={setNote} multiline maxLength={300} placeholder="Cylinder finished mid-cooking, guests at 8. Will return tomorrow + refill cost." />
      {category === "MEDICINE" || category === "RIDE" ? (
        <Note tone="pink">🚑 For a medical emergency, call 108 first. We'll also show your society's guard room and ambulance numbers to helpers.</Note>
      ) : null}
      <Small>Goes to verified women in your community only. Your flat number stays hidden until you accept a helper.</Small>
      <Button title="🆘 Send to my society" onPress={send} loading={loading} disabled={note.trim().length < 5} />
      {category === "MEDICINE" || category === "RIDE" ? <Button title="📞 Call 108" kind="danger" onPress={() => Linking.openURL("tel:108")} /> : null}
    </Screen>
  );
}
