import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { api } from "@/lib/api";
import { colors, gradients } from "@/lib/theme";
import { handleError } from "@/lib/useApi";

export type AiAssistMode = "post" | "comment" | "product" | "service";

const SUGGESTIONS: Record<AiAssistMode, string[]> = {
  post: ["Weekend meetup", "Recommend tailor", "Festive greeting", "Polish my draft"],
  comment: ["Helpful reply", "Ask details", "Warm appreciation"],
  product: ["Highlight homemade quality", "Add pricing & pickup", "Polish description"],
  service: ["Trust & experience", "Timings & availability", "Polish service bio"],
};

export function AiAssistBar({
  mode,
  draft,
  context,
  onApply,
}: {
  mode: AiAssistMode;
  draft?: string;
  context?: Record<string, string | number | undefined>;
  onApply: (text: string) => void;
}) {
  const [busy, setBusy] = useState(false);

  async function generate(promptHint?: string) {
    if (busy) return;
    setBusy(true);
    try {
      const res = await api<{ text: string }>("/ai/assist", {
        method: "POST",
        body: { mode, prompt: promptHint, draft, context },
      });
      if (res?.text) onApply(res.text);
    } catch (e) {
      handleError(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={s.box}>
      <View style={s.topRow}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1 }}>
          <LinearGradient colors={gradients.brand} style={s.sparkIcon}>
            <Ionicons name="sparkles" size={13} color="#fff" />
          </LinearGradient>
          <Text style={s.title}>SheZone AI Studio</Text>
        </View>
        <Pressable onPress={() => generate()} disabled={busy} style={({ pressed }) => [s.mainBtn, pressed && { opacity: 0.85 }]}>
          <Ionicons name="sparkles" size={13} color="#fff" />
          <Text style={s.mainBtnTxt}>
            {busy ? "Writing..." : draft?.trim() ? "Polish with AI" : "Write with AI"}
          </Text>
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {SUGGESTIONS[mode].map((chip) => (
          <Pressable
            key={chip}
            onPress={() => generate(chip)}
            disabled={busy}
            style={({ pressed }) => [s.chip, pressed && { opacity: 0.75 }]}
          >
            <Text style={s.chipTxt}>✨ {chip}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  box: {
    backgroundColor: "#FDF4FF",
    borderRadius: 16,
    padding: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: "#F3D9FA",
  },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  sparkIcon: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  title: { fontWeight: "800", fontSize: 12.5, color: colors.purple },
  mainBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.pinkDark,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  mainBtnTxt: { color: "#fff", fontWeight: "800", fontSize: 11.5 },
  chip: {
    backgroundColor: "#fff",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E9D5FF",
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipTxt: { fontSize: 11.5, fontWeight: "700", color: colors.purple },
});
