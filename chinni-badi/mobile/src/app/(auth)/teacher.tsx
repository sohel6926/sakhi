import * as Speech from "expo-speech";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Bubble, Button, Card, H1, H2, P, Row, Screen, Small } from "@/components/ui";
import { TEACHERS } from "@/lib/data";
import { useStore } from "@/lib/store";
import { colors, radius } from "@/lib/theme";

export default function TeacherPicker() {
  const { childId } = useLocalSearchParams<{ childId?: string }>();
  const { children, child: active, setTeacher, paywallSeen } = useStore();
  const child = children.find((c) => c.id === childId) ?? active;
  const [picked, setPicked] = useState(child?.teacherId ?? "anu");
  const [speaking, setSpeaking] = useState<string | null>(null);

  useEffect(() => () => void Speech.stop(), []);

  // Preview uses the device voice. Production uses streamed neural TTS from the backend (see BUILD_PROMPT M3).
  function hear(id: string) {
    const t = TEACHERS.find((x) => x.id === id)!;
    Speech.stop();
    const useTelugu = child?.lang !== "en";
    setSpeaking(id);
    Speech.speak(useTelugu ? t.hello.te : t.hello.en, {
      language: useTelugu ? "te-IN" : "en-IN",
      rate: 0.9,
      onDone: () => setSpeaking(null),
      onStopped: () => setSpeaking(null),
      onError: () => setSpeaking(null),
    });
  }

  function done() {
    if (!child) return router.replace("/child");
    Speech.stop();
    setTeacher(child.id, picked);
    router.replace(paywallSeen ? "/home" : "/paywall");
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <H1>Pick {child?.name ? `${child.name}'s` : "a"} teacher</H1>
      <P muted>Tap 🔊 to hear them say hello. Every teacher is kind and patient, and never scolds.</P>

      {TEACHERS.map((t) => {
        const on = picked === t.id;
        return (
          <Card key={t.id} onPress={() => setPicked(t.id)} style={[s.card, on && { borderColor: t.color }]}>
            <Row style={{ alignItems: "flex-start" }}>
              <Bubble emoji={t.emoji} bg={t.soft} size={68} />
              <View style={{ flex: 1, gap: 2 }}>
                <H2>{t.name}</H2>
                <Text style={[s.subject, { color: t.color }]}>{t.subject}</Text>
                <Small>{t.about}</Small>
              </View>
              <Pressable
                onPress={() => hear(t.id)}
                style={[s.speak, { backgroundColor: t.soft }]}
                accessibilityLabel={`Hear ${t.name}`}
                hitSlop={6}
              >
                <Text style={{ fontSize: 20 }}>{speaking === t.id ? "🔉" : "🔊"}</Text>
              </Pressable>
            </Row>
            {on ? (
              <View style={[s.quote, { backgroundColor: t.soft }]}>
                <Text style={s.quoteText}>“{child?.lang === "en" ? t.hello.en : t.hello.te}”</Text>
              </View>
            ) : null}
          </Card>
        );
      })}

      <Button label="Start learning" onPress={done} />
    </Screen>
  );
}

const s = StyleSheet.create({
  card: { borderWidth: 2.5, borderColor: "transparent", gap: 12 },
  subject: { fontSize: 13, fontWeight: "800" },
  speak: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  quote: { borderRadius: radius.md, padding: 12 },
  quoteText: { fontSize: 15, lineHeight: 22, color: colors.ink, fontWeight: "600" },
});
