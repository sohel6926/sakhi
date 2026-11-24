import { router } from "expo-router";
import { useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Button, Card, H1, Note, P, Row, Screen, Small } from "@/components/ui";
import { useStore, type Parent } from "@/lib/store";
import { colors, radius } from "@/lib/theme";

const API_URL = process.env.EXPO_PUBLIC_API_URL;
/** Without a backend the app runs in demo mode: OTP is shown on screen and nothing is sent. */
const DEMO = !API_URL;
const DEMO_OTP = "123456";

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? "Something went wrong. Please try again.");
  return data as T;
}

export default function Login() {
  const { signIn, children } = useStore();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validPhone = /^[6-9]\d{9}$/.test(phone);

  function finish(p: Omit<Parent, "consentAt">) {
    signIn({ ...p, consentAt: new Date().toISOString() });
    router.replace(children.length ? "/" : "/child");
  }

  async function sendOtp() {
    setError(null);
    setBusy(true);
    try {
      if (!DEMO) await post("/auth/otp/send", { phone: `+91${phone}` });
      setStep("otp");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp() {
    setError(null);
    setBusy(true);
    try {
      if (DEMO) {
        if (otp !== DEMO_OTP) throw new Error("That code doesn't match. Check the SMS and try again.");
      } else {
        await post("/auth/otp/verify", { phone: `+91${phone}`, code: otp });
      }
      finish({ via: "phone", phone: `+91${phone}` });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function social(via: "google" | "apple") {
    if (!agree) {
      setError("Please confirm you're a parent or guardian first.");
      return;
    }
    if (DEMO) {
      finish({ via });
      return;
    }
    // Wire up with expo-auth-session (Google) and expo-apple-authentication (Apple) in milestone M1 backend.
    Alert.alert("Coming soon", `${via === "google" ? "Google" : "Apple"} sign-in will be available shortly. Please use your phone number.`);
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <Pressable onPress={() => router.back()} style={s.back} accessibilityLabel="Go back">
        <Text style={{ fontSize: 22, color: colors.ink }}>‹</Text>
      </Pressable>
      <H1>Parent login</H1>
      <P muted>Sign in with your mobile number. We'll send a 6-digit code.</P>

      <Card style={{ gap: 14 }}>
        {step === "phone" ? (
          <>
            <Text style={s.label}>Mobile number</Text>
            <Row style={s.phoneRow}>
              <Text style={s.cc} numberOfLines={1}>+91</Text>
              <View style={{ width: 1, height: 26, backgroundColor: colors.line }} />
              <TextInput
                value={phone}
                onChangeText={(t) => setPhone(t.replace(/\D/g, "").slice(0, 10))}
                keyboardType="phone-pad"
                placeholder="98765 43210"
                placeholderTextColor={colors.muted}
                style={s.phoneInput}
                accessibilityLabel="Mobile number"
                autoComplete="tel"
              />
            </Row>
            <Pressable onPress={() => setAgree(!agree)} style={s.agreeRow} accessibilityRole="checkbox" accessibilityState={{ checked: agree }}>
              <View style={[s.box, agree && { backgroundColor: colors.purple, borderColor: colors.purple }]}>
                {agree ? <Text style={{ color: colors.white, fontWeight: "900" }}>✓</Text> : null}
              </View>
              <Text style={s.agreeText}>
                I'm the parent or guardian (18+) and I agree to the <Text style={s.link}>Terms</Text> and{" "}
                <Text style={s.link}>Privacy Policy</Text>, including my child's data being used to teach them.
              </Text>
            </Pressable>
            <Button label="Send code" onPress={sendOtp} disabled={!validPhone || !agree} loading={busy} />
          </>
        ) : (
          <>
            <Text style={s.label}>Code sent to +91 {phone}</Text>
            <TextInput
              value={otp}
              onChangeText={(t) => setOtp(t.replace(/\D/g, "").slice(0, 6))}
              keyboardType="number-pad"
              placeholder="• • • • • •"
              placeholderTextColor={colors.muted}
              style={s.otp}
              autoComplete="sms-otp"
              textContentType="oneTimeCode"
              accessibilityLabel="6-digit code"
            />
            <Button label="Verify & continue" onPress={verifyOtp} disabled={otp.length !== 6} loading={busy} />
            <Pressable onPress={() => setStep("phone")} style={{ alignSelf: "center", padding: 6 }}>
              <Text style={s.link}>Change number</Text>
            </Pressable>
          </>
        )}
        {error ? <Text style={s.error}>{error}</Text> : null}
      </Card>

      {DEMO && step === "otp" ? <Note>Demo mode: no SMS is sent. Use code {DEMO_OTP}.</Note> : null}

      <Row style={{ marginVertical: 4 }}>
        <View style={s.hr} />
        <Small>or</Small>
        <View style={s.hr} />
      </Row>

      <Button label="Continue with Google" icon="G" variant="white" onPress={() => social("google")} />
      {Platform.OS !== "android" ? (
        <Button label="Continue with Apple" icon={Platform.OS === "ios" ? "" : undefined} variant="white" onPress={() => social("apple")} />
      ) : null}
      {!agree && step === "phone" ? <Small style={{ textAlign: "center" }}>Tick the parent consent box to continue.</Small> : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  label: { fontSize: 14, fontWeight: "700", color: colors.muted },
  phoneRow: { borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: 14, minHeight: 56 },
  cc: { fontSize: 17, fontWeight: "700", color: colors.ink, flexShrink: 0, minWidth: 36 },
  phoneInput: { flex: 1, fontSize: 19, color: colors.ink, fontWeight: "700", minHeight: 54, letterSpacing: 1 },
  otp: {
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    minHeight: 60,
    fontSize: 26,
    textAlign: "center",
    letterSpacing: 10,
    color: colors.ink,
    fontWeight: "800",
  },
  agreeRow: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: colors.line, alignItems: "center", justifyContent: "center", marginTop: 1 },
  agreeText: { flex: 1, fontSize: 13, lineHeight: 19, color: colors.ink },
  link: { color: colors.purple, fontWeight: "700" },
  error: { color: colors.danger, fontSize: 14, fontWeight: "600" },
  hr: { flex: 1, height: 1, backgroundColor: colors.line },
});
