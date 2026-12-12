import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthHeader } from "@/components/AuthHeader";
import { api } from "@/lib/api";
import { nextRoute, useSession } from "@/lib/session";
import { colors, gradients } from "@/lib/theme";
import { handleError } from "@/lib/useApi";

export default function Otp() {
  const { phone, existing } = useLocalSearchParams<{ phone: string; existing?: string }>();
  const { signIn } = useSession();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(24);
  const inputRef = useRef<any>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function verify() {
    if (code.length !== 6 || loading) return;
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
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between" }} keyboardShouldPersistTaps="handled">
        <View>
          <AuthHeader />

          <View style={s.card}>
            <View style={s.titleRow}>
              <LinearGradient colors={gradients.brand} style={s.iconBadge}>
                <Ionicons name="shield-checkmark" size={20} color="#fff" />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={s.title}>Enter the Code</Text>
                <Text style={s.sub}>
                  Sent to <Text style={{ color: colors.pinkDark, fontWeight: "700" }}>+91 {phone}</Text>
                </Text>
              </View>
            </View>

            {existing === "1" ? (
              <View style={[s.banner, { backgroundColor: colors.greenSoft }]}>
                <Ionicons name="checkmark-circle" size={18} color={colors.green} style={{ marginTop: 1 }} />
                <Text style={s.bannerText}>Welcome back! You're already a registered member — verify your OTP to log in immediately.</Text>
              </View>
            ) : (
              <View style={[s.banner, { backgroundColor: colors.pinkSoft }]}>
                <Ionicons name="sparkles" size={18} color={colors.pinkDark} style={{ marginTop: 1 }} />
                <Text style={s.bannerText}>New number — verify your OTP to continue setting up your profile & community details.</Text>
              </View>
            )}

            <Pressable onPress={() => inputRef.current?.focus()} style={s.otpRow}>
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const char = code[i];
                const isActive = code.length === i || (i === 5 && code.length === 6);
                return (
                  <View key={i} style={[s.otpBox, isActive && s.otpBoxActive, char && s.otpBoxFilled]}>
                    <Text style={[s.otpDigit, !char && { color: "#C5BECF" }]}>{char ?? "•"}</Text>
                  </View>
                );
              })}
            </Pressable>

            <TextInput
              ref={inputRef}
              value={code}
              onChangeText={(t) => setCode(t.replace(/\D/g, "").slice(0, 6))}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              autoFocus
              maxLength={6}
              onSubmitEditing={verify}
              style={s.hiddenInput}
            />

            <Pressable onPress={verify} disabled={code.length !== 6 || loading} style={({ pressed }) => [{ opacity: code.length !== 6 || loading ? 0.5 : pressed ? 0.9 : 1 }]}>
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.ctaBtn}>
                <Text style={s.ctaText}>{loading ? "Verifying..." : "Verify OTP →"}</Text>
              </LinearGradient>
            </Pressable>

            {wait > 0 ? (
              <Text style={s.resendText}>
                Resend code in <Text style={{ color: colors.pinkDark, fontWeight: "700" }}>00:{String(wait).padStart(2, "0")}</Text>
              </Text>
            ) : (
              <Pressable onPress={resend} style={{ alignItems: "center", paddingVertical: 4 }}>
                <Text style={{ color: colors.pinkDark, fontWeight: "700", fontSize: 13.5 }}>Resend OTP</Text>
              </Pressable>
            )}

            <View style={{ alignItems: "center", marginTop: 4 }}>
              <Image source={require("../../../assets/otp-shield.jpg")} style={{ width: 120, height: 112 }} resizeMode="contain" />
            </View>
          </View>
        </View>

        <LinearGradient colors={["#FCE4EE", "#E0407B", "#9B3FA8"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 14, marginTop: 20, borderTopLeftRadius: 24, borderTopRightRadius: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconBadge: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontWeight: "800", color: colors.ink },
  sub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  banner: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 11, borderRadius: 12 },
  bannerText: { flex: 1, fontSize: 12.5, lineHeight: 18, color: colors.ink },
  otpRow: { flexDirection: "row", justifyContent: "space-between", gap: 8, marginTop: 4 },
  otpBox: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  otpBoxActive: { borderColor: colors.pink, borderWidth: 2 },
  otpBoxFilled: { borderColor: "#B76BB8", backgroundColor: "#FDF9FC" },
  otpDigit: { fontSize: 22, fontWeight: "800", color: colors.ink },
  hiddenInput: { position: "absolute", opacity: 0, width: 1, height: 1 },
  ctaBtn: { borderRadius: 999, paddingVertical: 15, alignItems: "center", justifyContent: "center" },
  ctaText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  resendText: { textAlign: "center", fontSize: 13, color: colors.muted },
});
