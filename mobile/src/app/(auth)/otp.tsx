import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Button, H1, Input, P, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { nextRoute, useSession } from "@/lib/session";
import { handleError } from "@/lib/useApi";

export default function Otp() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const { signIn } = useSession();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(24);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function verify() {
    setLoading(true);
    try {
      const r = await api<{ token: string }>("/auth/otp/verify", { body: { phone, code } });
      const me = await signIn(r.token);
      router.replace(nextRoute({ token: r.token, me }) as any);
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    try {
      await api("/auth/otp/request", { body: { phone } });
      setWait(24);
    } catch (e) {
      handleError(e);
    }
  }

  return (
    <Screen edges={["bottom"]}>
      <H1>Enter the code</H1>
      <P muted>Sent to +91 {phone}</P>
      <Input
        value={code}
        onChangeText={(t) => setCode(t.replace(/\D/g, "").slice(0, 6))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        placeholder="••••••"
        autoFocus
        style={{ fontSize: 28, letterSpacing: 12, textAlign: "center" }}
      />
      <Button title="Verify" onPress={verify} disabled={code.length !== 6} loading={loading} />
      {wait > 0 ? <Small style={{ textAlign: "center" }}>Resend code in 00:{String(wait).padStart(2, "0")}</Small> : <Button title="Resend code" kind="ghost" small onPress={resend} />}
    </Screen>
  );
}
