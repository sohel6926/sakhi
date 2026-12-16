import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button, Card, Chip, H2, Input, Loading, Note, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors } from "@/lib/theme";
import type { PaymentMode, Service, ServiceBooking } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

export default function ServiceCheckoutScreen() {
  const { me } = useSession();
  const params = useLocalSearchParams<{
    id: string;
    packageName?: string;
    priceLabel?: string;
    dateLabel?: string;
    timeSlot?: string;
    note?: string;
  }>();
  const { data: svc, loading } = useApi<Service>(`/services/${params.id}`);
  const defaultAddress = `${me?.community?.name ?? "My Home Bhooja"} · ${me?.tower ?? "Tower B"}, ${me?.flat ?? "Flat B-1204"}`;
  const [address, setAddress] = useState(defaultAddress);
  const [note, setNote] = useState(params.note ?? "");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(svc?.paymentMode ?? "BOTH");
  const [saving, setSaving] = useState(false);

  if (loading && !svc) return <Screen><Loading /></Screen>;

  async function confirmBooking() {
    if (saving) return;
    setSaving(true);
    try {
      const b = await api<ServiceBooking>("/service-bookings", {
        method: "POST",
        body: {
          serviceId: params.id,
          serviceName: svc?.name,
          category: svc?.category,
          packageName: params.packageName || svc?.name || "Standard Service",
          priceLabel: params.priceLabel || svc?.priceNote || "₹350",
          dateLabel: params.dateLabel || "Tomorrow",
          timeSlot: params.timeSlot || "Morning · 8–11 AM",
          address: address.trim(),
          note: note.trim() || undefined,
          paymentMode,
        },
      });
      router.replace({ pathname: "/service-confirmed", params: { id: b.id } });
    } catch (e) {
      handleError(e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen edges={["bottom"]}>
      <Card>
        <H2>Booking Summary</H2>
        <Text style={{ fontWeight: "800", fontSize: 16, color: colors.ink }}>{svc?.name ?? "SheZone Service"}</Text>
        <Small style={{ color: colors.purple, fontWeight: "700" }}>{params.packageName ?? svc?.name}</Small>
        <Row style={{ justifyContent: "space-between", marginTop: 4 }}>
          <Small>
            📅 {params.dateLabel ?? "Tomorrow"} · {params.timeSlot ?? "Morning"}
          </Small>
          <Text style={{ fontWeight: "900", fontSize: 16, color: colors.pinkDark }}>{params.priceLabel ?? svc?.priceNote ?? "₹350"}</Text>
        </Row>
      </Card>

      <Card>
        <H2>Your Flat & Instructions</H2>
        <Input label="Service Address" value={address} onChangeText={setAddress} />
        <Input label="Instructions (optional)" value={note} onChangeText={setNote} placeholder="Gate entry or timing notes…" />
      </Card>

      <Card>
        <H2>Payment Mode</H2>
        <Row gap={8} style={{ flexWrap: "wrap" }}>
          <Chip label="💵 Cash after Service" active={paymentMode === "COD"} onPress={() => setPaymentMode("COD")} />
          <Chip label="⚡ UPI Pre-pay" active={paymentMode === "PREPAID"} onPress={() => setPaymentMode("PREPAID")} />
          <Chip label="🤝 Cash or UPI" active={paymentMode === "BOTH"} onPress={() => setPaymentMode("BOTH")} />
        </Row>
      </Card>

      <Note tone="green">🔒 Gate pass & masked contact shared only with your verified provider.</Note>
      <Button title="Confirm Service Booking →" onPress={confirmBooking} loading={saving} />
    </Screen>
  );
}
