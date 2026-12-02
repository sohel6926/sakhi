import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button, H1, Input, Note, P, Row, Screen } from "@/components/ui";
import { api } from "@/lib/api";
import { handleError } from "@/lib/useApi";
import { colors } from "@/lib/theme";

export default function Phone() {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const valid = /^[6-9]\d{9}$/.test(phone);

  async function send() {
    setLoading(true);
    try {
      const res = await api<{ ok?: boolean; existingMember?: boolean }>("/auth/otp/request", { body: { phone } });
      router.push({ pathname: "/otp", params: { phone, existing: res?.existingMember ? "1" : "0" } });
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen edges={["bottom"]}>
      <H1>Your mobile number</H1>
      <P muted>We'll send a 6-digit code to confirm it's you.</P>
      <Row>
        <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: colors.line, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12 }}>
          <Text style={{ fontSize: 16, fontWeight: "600" }}>🇮🇳 +91</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Input value={phone} onChangeText={(t) => setPhone(t.replace(/\D/g, "").slice(0, 10))} keyboardType="phone-pad" placeholder="98490 12345" autoFocus />
        </View>
      </Row>
      <Note>🔒 Your number is never shown to anyone in the app: not to neighbours, not to buyers.</Note>
      <Note tone="pink">👩 Already registered? Verify your mobile number to log in immediately. New members will continue to add their details.</Note>
      <Button title="Send OTP" onPress={send} disabled={!valid} loading={loading} />
    </Screen>
  );
}
