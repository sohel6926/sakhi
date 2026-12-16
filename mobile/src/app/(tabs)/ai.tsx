import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HamburgerMenuButton } from "@/components/AppMenu";
import { WavyTopBackdrop } from "@/components/AuthHeader";
import { Avatar, Button, Card, Chip, Input, Note, P, Row, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, gradients, rupees } from "@/lib/theme";
import { handleError } from "@/lib/useApi";

type Tool = "caption" | "price" | "ask";
const LANGS = ["English", "Hinglish", "Hindi", "Telugu"] as const;
const CHANNELS = ["WhatsApp status", "WhatsApp broadcast", "Instagram"] as const;

export default function AiStudio() {
  const { me, refresh } = useSession();
  const [tool, setTool] = useState<Tool>("caption");
  const plan = me?.plan;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <WavyTopBackdrop height={150} />

      {/* Fixed Header */}
      <Row style={{ justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 }}>
        <Row gap={10} style={{ flex: 1 }}>
          <Pressable onPress={() => router.push("/me")} hitSlop={8}>
            <Avatar name={me?.name} size={40} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 21, fontWeight: "900", color: colors.ink, letterSpacing: -0.4 }}>AI Studio 🤖</Text>
            <Small>Your free marketing team · Hindi, Telugu & English</Small>
          </View>
        </Row>
        <HamburgerMenuButton />
      </Row>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingTop: 6, gap: 14, paddingBottom: 105 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        <Pressable onPress={() => router.push("/plans")}>
          <Note tone={plan?.aiLimit && plan.aiUsed >= plan.aiLimit ? "pink" : "purple"}>
            {plan?.aiLimit == null ? `💎 ${plan?.name}: unlimited AI` : `✨ ${plan.aiUsed}/${plan.aiLimit} AI uses this month on ${plan.name}. Tap for more ›`}
          </Note>
        </Pressable>

        <Row gap={8}>
          {[
            { key: "caption" as const, icon: "create" as const, label: "Captions" },
            { key: "price" as const, icon: "calculator" as const, label: "Pricing" },
            { key: "ask" as const, icon: "chatbubbles" as const, label: "Ask SheZone" },
          ].map((item) => {
            const active = tool === item.key;
            return (
              <Pressable key={item.key} onPress={() => setTool(item.key)} style={{ flex: 1 }}>
                {active ? (
                  <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={aiS.tabActive}>
                    <Ionicons name={item.icon} size={14} color="#fff" />
                    <Text style={aiS.tabActiveText}>{item.label}</Text>
                  </LinearGradient>
                ) : (
                  <View style={aiS.tabIdle}>
                    <Ionicons name={item.icon} size={14} color={colors.pink} />
                    <Text style={aiS.tabIdleText}>{item.label}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </Row>

        {tool === "caption" ? <Caption onUsed={refresh} /> : tool === "price" ? <Price /> : <Ask onUsed={refresh} />}
      </ScrollView>
    </SafeAreaView>
  );
}

function Caption({ onUsed }: { onUsed: () => void }) {
  const [product, setProduct] = useState("");
  const [details, setDetails] = useState("");
  const [language, setLanguage] = useState<(typeof LANGS)[number]>("Hinglish");
  const [channel, setChannel] = useState<(typeof CHANNELS)[number]>("WhatsApp status");
  const [out, setOut] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function go() {
    setLoading(true);
    try {
      const r = await api<{ text: string }>("/ai/caption", { body: { product, details: details || undefined, language, channel } });
      setOut(r.text);
      onUsed();
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Input label="What are you selling?" value={product} onChangeText={setProduct} placeholder="Ragi laddus, sugar-free" />
      <Input label="Anything to mention? (optional)" value={details} onChangeText={setDetails} placeholder="₹350 for 12 · free delivery inside the gate" />
      <Row style={{ flexWrap: "wrap" }}>
        {LANGS.map((l) => (
          <Chip key={l} label={l} active={language === l} onPress={() => setLanguage(l)} />
        ))}
      </Row>
      <Row style={{ flexWrap: "wrap" }}>
        {CHANNELS.map((c) => (
          <Chip key={c} label={c} active={channel === c} onPress={() => setChannel(c)} />
        ))}
      </Row>
      <Button title="✨ Write it for me" onPress={go} loading={loading} disabled={product.trim().length < 2} />
      {out ? (
        <Card style={{ backgroundColor: colors.purpleSoft }}>
          <P>{out}</P>
          <Row>
            <Button title="Share" small onPress={() => Share.share({ message: out })} />
            <Button title="Try again" small kind="ghost" onPress={go} />
          </Row>
        </Card>
      ) : null}
      <Note tone="amber">💡 Post between 6 and 8 PM. That's when most of your neighbours are online.</Note>
    </>
  );
}

function Price() {
  const [f, setF] = useState({ ingredientCost: "400", packagingCost: "60", hours: "2", hourlyRate: "150", units: "24", marginPct: "30" });
  const [out, setOut] = useState<{ costPerUnit: number; suggestedPrice: number; youKeepPerUnit: number; youKeepPerBatch: number } | null>(null);
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v.replace(/[^\d.]/g, "") }));

  async function go() {
    try {
      const body = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, Number(v) || 0]));
      setOut(await api("/ai/price", { body }));
    } catch (e) {
      handleError(e);
    }
  }

  const fields: [keyof typeof f, string][] = [
    ["ingredientCost", "Ingredients for one batch (₹)"],
    ["packagingCost", "Packaging (₹)"],
    ["hours", "Hours you spend"],
    ["hourlyRate", "Your time is worth (₹/hour)"],
    ["units", "Pieces in one batch"],
    ["marginPct", "Profit you want (%)"],
  ];
  return (
    <>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {fields.map(([k, label]) => (
          <View key={k} style={{ width: "48%" }}>
            <Input label={label} value={f[k]} onChangeText={set(k)} keyboardType="decimal-pad" />
          </View>
        ))}
      </View>
      <Button title="Tell me what to charge" onPress={go} />
      {out ? (
        <Card>
          <Text style={{ fontSize: 13, color: colors.muted }}>Charge per piece</Text>
          <Text style={{ fontSize: 30, fontWeight: "800", color: colors.pink }}>{rupees(out.suggestedPrice)}</Text>
          <Small>Your real cost (including your time): {rupees(out.costPerUnit)}</Small>
          <Small>
            You keep {rupees(out.youKeepPerUnit)} per piece · {rupees(out.youKeepPerBatch)} per batch
          </Small>
        </Card>
      ) : null}
      <Small>Price helper is free on every plan.</Small>
    </>
  );
}

function Ask({ onUsed }: { onUsed: () => void }) {
  const [msg, setMsg] = useState("");
  const [chat, setChat] = useState<{ me: boolean; text: string }[]>([]);
  const [loading, setLoading] = useState(false);

  async function send() {
    const text = msg.trim();
    if (!text) return;
    setChat((c) => [...c, { me: true, text }]);
    setMsg("");
    setLoading(true);
    try {
      const r = await api<{ text: string }>("/ai/ask", { body: { message: text } });
      setChat((c) => [...c, { me: false, text: r.text }]);
      onUsed();
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {chat.length === 0 ? <Small>Try: "मुझे Diwali के लिए क्या बेचना चाहिए?" or "How do I get FSSAI registration?"</Small> : null}
      {chat.map((m, i) => (
        <View
          key={i}
          style={{
            alignSelf: m.me ? "flex-end" : "flex-start",
            maxWidth: "85%",
            backgroundColor: m.me ? colors.pink : "#fff",
            borderRadius: 16,
            padding: 12,
            borderWidth: m.me ? 0 : 1,
            borderColor: colors.line,
          }}
        >
          <Text style={{ color: m.me ? "#fff" : colors.ink, lineHeight: 20 }}>{m.text}</Text>
        </View>
      ))}
      <Input value={msg} onChangeText={setMsg} placeholder="Type in your language…" multiline />
      <Button title="Send" onPress={send} loading={loading} disabled={!msg.trim()} />
    </>
  );
}

const aiS = StyleSheet.create({
  tabActive: { borderRadius: 999, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  tabActiveText: { color: "#fff", fontSize: 12.5, fontWeight: "800" },
  tabIdle: {
    borderRadius: 999,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.line,
  },
  tabIdleText: { color: colors.ink, fontSize: 12.5, fontWeight: "700" },
});
