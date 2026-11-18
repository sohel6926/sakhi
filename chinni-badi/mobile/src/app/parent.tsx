import { router } from "expo-router";
import { useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { ParentalGate } from "@/components/ParentalGate";
import { Button, Card, H1, H2, Note, Progress, Row, Screen, Small } from "@/components/ui";
import { cancelAutoPay, formatDate } from "@/lib/billing";
import { PAY_METHODS, planById } from "@/lib/plans";
import { useStore } from "@/lib/store";
import { colors, radius, rupees } from "@/lib/theme";

const WEEK = [
  { subject: "Maths", minutes: 74, score: 0.82 },
  { subject: "English", minutes: 51, score: 0.9 },
  { subject: "Science", minutes: 38, score: 0.64 },
  { subject: "Telugu", minutes: 29, score: 0.55 },
];
const WEAK = ["Subtraction with borrowing", "Telugu ఒత్తులు (vattulu)", "Parts of a plant"];

/** Cross-platform confirm: Alert buttons don't work on react-native-web. */
function confirm(title: string, message: string, ok: string): Promise<boolean> {
  if (Platform.OS === "web") return Promise.resolve(globalThis.confirm?.(`${title}\n\n${message}`) ?? false);
  return new Promise((resolve) =>
    Alert.alert(title, message, [
      { text: "Keep it", style: "cancel", onPress: () => resolve(false) },
      { text: ok, style: "destructive", onPress: () => resolve(true) },
    ]),
  );
}

export default function ParentArea() {
  const { children, activeChildId, subscription, hasAccess, setSubscription, signOut } = useStore();
  const [gated, setGated] = useState(true);
  const [busy, setBusy] = useState(false);

  if (gated) {
    return <ParentalGate reason="Reports, payments and settings are for grown-ups." onPass={() => setGated(false)} onCancel={() => router.back()} />;
  }

  const totalMin = WEEK.reduce((a, w) => a + w.minutes, 0);

  async function stopAutoPay() {
    if (!subscription) return;
    const store = subscription.method === "play" || subscription.method === "appstore";
    const yes = await confirm(
      "Stop auto-pay?",
      store && !subscription.demo
        ? `We'll open your ${subscription.method === "play" ? "Google Play" : "App Store"} subscriptions page, where you can cancel.`
        : `No more charges. Learning stays unlocked until ${formatDate(subscription.accessUntil)}.`,
      "Stop auto-pay",
    );
    if (!yes) return;
    setBusy(true);
    try {
      setSubscription(await cancelAutoPay(subscription));
    } catch (e) {
      Alert.alert("Couldn't stop auto-pay", (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    if (await confirm("Log out?", "You'll need your phone number to log back in.", "Log out")) {
      signOut();
      router.replace("/welcome");
    }
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <Row style={{ justifyContent: "space-between" }}>
        <H1 style={{ flex: 1 }}>Parent area</H1>
        <Pressable onPress={() => router.back()} style={s.close} accessibilityLabel="Close parent area">
          <Text style={{ fontSize: 18, color: colors.muted }}>✕</Text>
        </Pressable>
      </Row>

      {/* Subscription */}
      <Card style={{ gap: 12 }}>
        <Row style={{ justifyContent: "space-between" }}>
          <H2>Subscription</H2>
          <View style={[s.pill, { backgroundColor: hasAccess ? colors.mintSoft : colors.coralSoft }]}>
            <Text style={s.pillText}>
              {!subscription ? "Free plan" : !hasAccess ? "Expired" : subscription.status === "trial" ? "Trial" : subscription.status === "cancelled" ? "Auto-pay off" : "Active"}
            </Text>
          </View>
        </Row>
        {subscription ? (
          <>
            <Line k="Plan" v={planById(subscription.planId).name} />
            <Line k="Paid with" v={PAY_METHODS[subscription.method].label} />
            <Line k="Access until" v={formatDate(subscription.accessUntil)} />
            <Line
              k="Next auto-debit"
              v={subscription.nextChargeAt && subscription.nextChargeAmount ? `${rupees(subscription.nextChargeAmount)} on ${formatDate(subscription.nextChargeAt)}` : "None (auto-pay off)"}
            />
            {subscription.autoPay ? (
              <>
                <Small>We'll remind you 24 hours before each auto-debit.</Small>
                <Button label="Stop auto-pay" variant="white" onPress={stopAutoPay} loading={busy} />
              </>
            ) : (
              <Note>Auto-pay is off. You won't be charged again. Pick a plan below to continue after {formatDate(subscription.accessUntil)}.</Note>
            )}
            <Button label={subscription.autoPay ? "Change plan" : "Choose a plan"} onPress={() => router.push("/paywall")} />
          </>
        ) : (
          <>
            <Small>Free: 1 lesson per subject per day. Unlock everything from ₹7.</Small>
            <Button label="See plans" onPress={() => router.push("/paywall")} />
          </>
        )}
        {subscription?.demo ? <Small style={{ color: colors.muted }}>Demo subscription: no real money was charged.</Small> : null}
      </Card>

      {/* This week */}
      <Card style={{ gap: 12 }}>
        <H2>This week</H2>
        <Row style={{ justifyContent: "space-between" }}>
          <Stat label="Minutes" value={String(totalMin)} />
          <Stat label="Lessons" value="24" />
          <Stat label="Quiz avg" value="74%" />
          <Stat label="Streak" value="7🔥" />
        </Row>
        {WEEK.map((w) => (
          <View key={w.subject} style={{ gap: 4 }}>
            <Row style={{ justifyContent: "space-between" }}>
              <Text style={s.subj}>{w.subject}</Text>
              <Small>
                {w.minutes} min · {Math.round(w.score * 100)}%
              </Small>
            </Row>
            <Progress value={w.score} color={w.score < 0.6 ? colors.coral : colors.purple} />
          </View>
        ))}
      </Card>

      <Card style={{ gap: 8 }}>
        <H2>Needs practice</H2>
        {WEAK.map((t) => (
          <Row key={t}>
            <Text style={{ fontSize: 16 }}>🎯</Text>
            <Text style={s.subj}>{t}</Text>
          </Row>
        ))}
        <Small>The teacher brings these back in short revision sessions.</Small>
      </Card>

      {/* Children */}
      <Card style={{ gap: 10 }}>
        <H2>Children</H2>
        {children.map((c) => (
          <Pressable key={c.id} onPress={() => router.push({ pathname: "/child", params: { id: c.id } })} style={s.childRow}>
            <Text style={{ fontSize: 30 }}>{c.avatar}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.subj}>
                {c.name} {c.id === activeChildId ? "· active" : ""}
              </Text>
              <Small>
                {c.classLevel === "UKG" ? "UKG" : `Class ${c.classLevel}`} · {c.board}
              </Small>
            </View>
            <Text style={{ color: colors.purple, fontWeight: "700" }}>Edit</Text>
          </Pressable>
        ))}
        {children.length < 3 ? <Button label="Add another child" variant="white" icon="➕" onPress={() => router.push("/child?new=1")} /> : null}
      </Card>

      <Button label="Log out" variant="ghost" onPress={logout} />
      <Small style={{ textAlign: "center" }}>Data stays private to your family. Delete account and data from Settings (coming in M7).</Small>
    </Screen>
  );
}

function Line({ k, v }: { k: string; v: string }) {
  return (
    <Row style={{ justifyContent: "space-between" }}>
      <Small>{k}</Small>
      <Text style={{ fontSize: 15, fontWeight: "700", color: colors.ink, flexShrink: 1, textAlign: "right" }}>{v}</Text>
    </Row>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ alignItems: "center", flex: 1 }}>
      <Text style={{ fontSize: 20, fontWeight: "800", color: colors.ink }}>{value}</Text>
      <Small>{label}</Small>
    </View>
  );
}

const s = StyleSheet.create({
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  pill: { borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 4 },
  pillText: { fontSize: 12, fontWeight: "800", color: colors.ink },
  subj: { fontSize: 15, fontWeight: "700", color: colors.ink },
  childRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 6 },
});
