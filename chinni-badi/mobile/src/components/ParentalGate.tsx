import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { colors, radius } from "@/lib/theme";
import { Button, H2, P, Small } from "./ui";

/**
 * Parental gate required by Apple Kids category and Google Families policy before purchases,
 * settings and external links. A multiplication with written-out numbers is hard for a young child.
 */
const WORDS = ["", "", "", "three", "four", "five", "six", "seven", "eight", "nine"];

function makeQuestion() {
  const a = 3 + Math.floor(Math.random() * 7);
  const b = 3 + Math.floor(Math.random() * 7);
  return { text: `${WORDS[a]} × ${WORDS[b]}`, answer: a * b };
}

export function ParentalGate({ onPass, onCancel, reason }: { onPass: () => void; onCancel?: () => void; reason: string }) {
  const [q, setQ] = useState(makeQuestion);
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  const check = () => {
    if (Number(value.trim()) === q.answer) onPass();
    else {
      setError(true);
      setValue("");
      setQ(makeQuestion());
    }
  };

  const digits = useMemo(() => value.replace(/\D/g, ""), [value]);

  return (
    <View style={s.wrap}>
      <View style={s.box}>
        <Text style={{ fontSize: 40, textAlign: "center" }}>👨‍👩‍👧</Text>
        <H2 style={{ textAlign: "center" }}>Grown-ups only</H2>
        <P muted style={{ textAlign: "center" }}>{reason}</P>
        <P style={{ textAlign: "center", fontWeight: "800" }}>What is {q.text}?</P>
        <TextInput
          value={digits}
          onChangeText={(t) => {
            setValue(t);
            setError(false);
          }}
          keyboardType="number-pad"
          maxLength={2}
          placeholder="Answer in numbers"
          placeholderTextColor={colors.muted}
          style={[s.input, error && { borderColor: colors.danger }]}
          onSubmitEditing={check}
          accessibilityLabel="Parental gate answer"
        />
        {error ? <Small style={{ color: colors.danger, textAlign: "center" }}>Not quite. Here's a new question.</Small> : null}
        <Button label="Continue" onPress={check} disabled={!digits} />
        {onCancel ? (
          <Pressable onPress={onCancel} style={{ alignSelf: "center", padding: 10 }}>
            <Text style={{ color: colors.purple, fontWeight: "700" }}>Go back</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center", padding: 20 },
  box: { width: "100%", maxWidth: 420, backgroundColor: colors.white, borderRadius: radius.lg, padding: 24, gap: 12 },
  input: {
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    minHeight: 56,
    fontSize: 22,
    textAlign: "center",
    color: colors.ink,
    fontWeight: "800",
  },
});
