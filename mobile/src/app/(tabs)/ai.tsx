import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Share, Text, View } from "react-native";
import { Button, Card, Chip, H1, Input, Note, P, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, rupees } from "@/lib/theme";
import { handleError } from "@/lib/useApi";

type Tool = "caption" | "price" | "ask";
const LANGS = ["English", "Hinglish", "Hindi", "Telugu"] as const;
const CHANNELS = ["WhatsApp status", "WhatsApp broadcast", "Instagram"] as const;

export default function AiStudio() {
  const { me, refresh } = useSession();
  const [tool, setTool] = useState<Tool>("caption");
  const plan = me?.plan;

  return (
    <Screen>
      <H1>AI Studio 🤖</H1>
      <P muted>Your free marketing team. Speaks Hindi, Telugu & English.</P>
      <Pressable onPress={() => router.push("/plans")}>
        <Note tone={plan?.aiLimit && plan.aiUsed >= plan.aiLimit ? "pink" : "purple"}>
          {plan?.aiLimit == null ? `💎 ${plan?.name}: unlimited AI` : `✨ ${plan.aiUsed}/${plan.aiLimit} AI uses this month on ${plan.name}. Tap for more ›`}
        </Note>
      </Pressable>
      <Row style={{ flexWrap: "wrap" }}>
        <Chip label="✍️ Caption writer" active={tool === "caption"} onPress={() => setTool("caption")} />
        <Chip label="💰 Price helper" active={tool === "price"} onPress={() => setTool("price")} />
        <Chip label="💬 Ask Sakhi" active={tool === "ask"} onPress={() => setTool("ask")} />
      </Row>
      {tool === "caption" ? <Caption onUsed={refresh} /> : tool === "price" ? <Price /> : <Ask onUsed={refresh} />}
    </Screen>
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
