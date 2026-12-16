import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { AiAssistBar } from "@/components/AiAssistBar";
import { Avatar, Badge, Button, Card, Chip, H2, Input, Note, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors } from "@/lib/theme";
import type { PaymentMode } from "@/lib/types";
import { handleError } from "@/lib/useApi";

const CATS = [
  { key: "MAID", label: "🧹 Maid" },
  { key: "AYA", label: "👶 Aya / Care" },
  { key: "BEAUTICIAN", label: "💅 Beautician" },
  { key: "TAILOR", label: "🧵 Tailor" },
  { key: "COOK", label: "👩‍🍳 Cook" },
  { key: "IRONING", label: "👔 Ironing" },
  { key: "TUITION", label: "📖 Tuition" },
  { key: "OTHER", label: "🛠️ Other" },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function ServiceRegister() {
  const { me, refresh } = useSession();
  const [category, setCategory] = useState("MAID");
  const [businessName, setBusinessName] = useState(() => (me?.name ? `${me.name.split(" ")[0]}'s Home Services` : ""));
  const [serviceCharge, setServiceCharge] = useState("");
  const [availableDays, setAvailableDays] = useState<string[]>(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
  const [hours, setHours] = useState("9:00 AM – 6:00 PM");
  const [unavailableDays, setUnavailableDays] = useState("Sundays");
  const [about, setAbout] = useState("");
  const [scope, setScope] = useState<"SOCIETY" | "NEARBY">("SOCIETY");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("BOTH");
  const [upiId, setUpiId] = useState("");
  const [saving, setSaving] = useState(false);

  function toggleDay(d: string) {
    setAvailableDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  }

  async function submit() {
    if (businessName.trim().length < 2 || serviceCharge.trim().length < 2 || saving) return;
    if (!me?.serviceSubscribed) {
      router.push({ pathname: "/plans", params: { type: "service", redirect: "/service-register" } });
      return;
    }
    setSaving(true);
    try {
      await api("/service-applications", {
        method: "POST",
        body: {
          category,
          businessName: businessName.trim(),
          serviceCharge: serviceCharge.trim(),
          availableDays,
          hours: hours.trim(),
          unavailableDays: unavailableDays.trim(),
          about: about.trim() || `Verified ${category.toLowerCase()} service inside ${me?.community?.name ?? "your society"}.`,
          scope,
          paymentMode,
          upiId: upiId.trim() || undefined,
        },
      });
      await refresh();
      showAlert(
        "Application Submitted 🎉",
        "Your service registration has been sent for Admin approval. Once approved, your Business Profile and My Dashboard tab will unlock!"
      );
      router.back();
    } catch (e) {
      handleError(e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen edges={["bottom"]}>
      {/* Pre-filled Personal Details Card */}
      <Card style={{ backgroundColor: "#F6EFFA", borderColor: "#E5D5F2" }}>
        <Row style={{ justifyContent: "space-between" }}>
          <Small style={{ fontWeight: "800", color: colors.purple }}>YOUR PERSONAL DETAILS (PRE-FILLED)</Small>
          <Badge label="✔ Verified SheZone" tone="green" />
        </Row>
        <Row gap={12}>
          <Avatar name={me?.name} size={46} showPhoto />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontWeight: "800", fontSize: 15.5, color: colors.ink }}>{me?.name ?? "SheZone Member"}</Text>
            <Small>
              {me?.tower ?? "Tower"} · {me?.community?.name ?? "Your Society"}
            </Small>
            <Small style={{ color: colors.green }}>
              <Ionicons name="lock-closed" size={12} color={colors.green} /> Personal & flat details are already linked
            </Small>
          </View>
        </Row>
      </Card>

      <Card>
        <H2>What service do you want to offer?</H2>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {CATS.map((c) => (
            <Chip key={c.key} label={c.label} active={category === c.key} onPress={() => setCategory(c.key)} />
          ))}
        </View>

        <Input label="Service / Display Title *" value={businessName} onChangeText={setBusinessName} placeholder="e.g. Priya Tailoring & Blouse Studio" />
        <Input label="Service Charge / Starting Rate *" value={serviceCharge} onChangeText={setServiceCharge} placeholder="e.g. ₹450 / visit or ₹3,500 / month" />
        <Input label="Experience & What You Offer" value={about} onChangeText={setAbout} placeholder="Describe your skills, specialties & what's included…" multiline />
        <AiAssistBar
          mode="service"
          draft={about}
          context={{ businessName, category, serviceCharge }}
          onApply={setAbout}
        />
      </Card>

      <Card>
        <H2>Availability & Off Days</H2>
        <Small style={{ fontWeight: "700", color: colors.ink }}>Days you are available</Small>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {DAYS.map((d) => (
            <Chip key={d} label={d} active={availableDays.includes(d)} onPress={() => toggleDay(d)} />
          ))}
        </View>
        <Input label="Working Hours" value={hours} onChangeText={setHours} placeholder="e.g. 9:00 AM – 6:00 PM" />
        <Input label="When Not Available (Off days / Leave)" value={unavailableDays} onChangeText={setUnavailableDays} placeholder="e.g. Sundays, or afternoons 1–3 PM" />
      </Card>

      <Card>
        <H2>Service Area & Payments</H2>
        <Row gap={8}>
          <Chip label="🏠 My Society only" active={scope === "SOCIETY"} onPress={() => setScope("SOCIETY")} />
          <Chip label="📍 Nearby · 5 km" active={scope === "NEARBY"} onPress={() => setScope("NEARBY")} />
        </Row>
        <Small style={{ fontWeight: "700", color: colors.ink, marginTop: 4 }}>Payment Options</Small>
        <Row gap={8}>
          {(["COD", "PREPAID", "BOTH"] as const).map((pm) => (
            <Chip key={pm} label={pm === "COD" ? "Cash" : pm === "PREPAID" ? "Pre-pay" : "Both"} active={paymentMode === pm} onPress={() => setPaymentMode(pm)} />
          ))}
        </Row>
        <Input label="Direct UPI ID (optional)" value={upiId} onChangeText={setUpiId} placeholder="name@okbank" autoCapitalize="none" />
      </Card>

      <Note tone="amber">
        ⏳ After submitting, Admin reviews your application. Once approved, your Profile updates with your Business Profile and the My Dashboard tab unlocks on the Services page.
      </Note>

      <Button
        title={me?.serviceSubscribed ? "Submit for Admin Approval" : "Subscribe ₹10/month & Register →"}
        onPress={submit}
        disabled={businessName.trim().length < 2 || serviceCharge.trim().length < 2}
        loading={saving}
      />
    </Screen>
  );
}
