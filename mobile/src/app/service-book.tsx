import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Avatar, Badge, Button, Card, Chip, H2, Input, Loading, Row, Screen, Small } from "@/components/ui";
import { colors } from "@/lib/theme";
import type { Service } from "@/lib/types";
import { useApi } from "@/lib/useApi";

const DATES = ["Today", "Tomorrow", "Sat", "Sun", "Mon"];
const SLOTS = ["Morning · 8–11 AM", "Midday · 11 AM–2 PM", "Afternoon · 2–5 PM", "Evening · 5–8 PM"];

export default function ServiceBookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: svc, loading } = useApi<Service>(`/services/${id}`);
  const [selectedPkgIdx, setSelectedPkgIdx] = useState(0);
  const [dateLabel, setDateLabel] = useState("Tomorrow");
  const [timeSlot, setTimeSlot] = useState(SLOTS[0]);
  const [note, setNote] = useState("");

  if (loading && !svc) return <Screen><Loading /></Screen>;
  if (!svc) return <Screen><Small>Service not found.</Small></Screen>;

  const packages = svc.servicesList?.length
    ? svc.servicesList
    : [{ name: svc.name, price: svc.priceNote ?? "₹350 / visit", detail: svc.about }];
  const picked = packages[selectedPkgIdx] ?? packages[0];

  function goCheckout() {
    router.push({
      pathname: "/service-checkout",
      params: {
        id: svc!.id,
        packageName: picked.name,
        priceLabel: picked.price,
        dateLabel,
        timeSlot,
        note: note.trim(),
      },
    });
  }

  return (
    <Screen edges={["bottom"]}>
      <Card>
        <Row gap={12}>
          <Avatar name={svc.name} size={48} showPhoto />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontWeight: "800", fontSize: 16, color: colors.ink }}>{svc.name}</Text>
            <Small>
              {svc.category} · {svc.location}
            </Small>
            <Badge label={svc.availableNow ? "🟢 Available Now" : "🔴 Limited Slots"} tone={svc.availableNow ? "green" : "amber"} />
          </View>
        </Row>
      </Card>

      <Card>
        <H2>1. Choose Service Package</H2>
        {packages.map((p, idx) => {
          const active = idx === selectedPkgIdx;
          return (
            <Pressable
              key={p.name}
              onPress={() => setSelectedPkgIdx(idx)}
              style={{
                padding: 12,
                borderRadius: 14,
                borderWidth: 1.5,
                borderColor: active ? colors.pink : colors.line,
                backgroundColor: active ? "#FEF6FA" : "#fff",
                gap: 3,
              }}
            >
              <Row style={{ justifyContent: "space-between" }}>
                <Text style={{ fontWeight: "700", flex: 1, color: colors.ink }}>{p.name}</Text>
                <Text style={{ fontWeight: "800", color: colors.pinkDark }}>{p.price}</Text>
              </Row>
              {p.detail ? <Small>{p.detail}</Small> : null}
            </Pressable>
          );
        })}
      </Card>

      <Card>
        <H2>2. Pick Date & Time Slot</H2>
        <Small style={{ fontWeight: "700", color: colors.ink }}>Preferred Day</Small>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {DATES.map((d) => (
            <Chip key={d} label={d} active={dateLabel === d} onPress={() => setDateLabel(d)} />
          ))}
        </View>
        <Small style={{ fontWeight: "700", color: colors.ink, marginTop: 4 }}>Preferred Time Slot</Small>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {SLOTS.map((sl) => (
            <Chip key={sl} label={sl} active={timeSlot === sl} onPress={() => setTimeSlot(sl)} />
          ))}
        </View>
        <Input label="Notes for Helper (optional)" value={note} onChangeText={setNote} placeholder="e.g. Ring Tower B doorbell, bring extra tools…" multiline />
      </Card>

      <Button title="Continue to Booking Checkout →" onPress={goCheckout} />
    </Screen>
  );
}
