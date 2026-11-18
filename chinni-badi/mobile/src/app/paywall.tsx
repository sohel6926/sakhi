import { router } from "expo-router";
import { useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { ParentalGate } from "@/components/ParentalGate";
import { Button, Card, H1, H2, Note, P, Row, Screen, Small } from "@/components/ui";
import {
  availableMethods,
  demoMode,
  formatDate,
  isUserCancelled,
  PaymentPending,
  restorePurchases,
  subscribe,
  trialPriceFor,
} from "@/lib/billing";
import { PAY_METHODS, PLANS, type PayMethod, type PlanId } from "@/lib/plans";
import { useStore } from "@/lib/store";
import { colors, radius, rupees } from "@/lib/theme";

const DAY = 24 * 60 * 60 * 1000;

export default function Paywall() {
  const { parent, child, subscription, hasAccess, setSubscription, markPaywallSeen } = useStore();
  const methods = availableMethods();
  // Trial is for first-time subscribers only; decided once when the screen opens.
  const [usedTrial] = useState(() => !!subscription);
  const plans = PLANS.filter((p) => !(usedTrial && p.id === "trial"));

  const [gated, setGated] = useState(true);
  const [planId, setPlanId] = useState<PlanId>(usedTrial ? "yearly" : "trial");
  const [method, setMethod] = useState<PayMethod>(methods[0]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  // Captured once per visit so render stays pure.
  const [now] = useState(() => Date.now());

  const plan = plans.find((p) => p.id === planId) ?? plans[0];
  const isTrial = plan.id === "trial";
  const dueToday = isTrial ? trialPriceFor(method) : plan.price;

  const periodDays = plan.id === "monthly" ? 30 : plan.id === "quarterly" ? 91 : 365;
  const summary = isTrial
    ? `Auto-pay ${rupees(69)}/month starts on ${formatDate(new Date(now + 3 * DAY).toISOString())} unless you cancel before.`
    : `Auto-pay ${rupees(plan.price)} every ${plan.period}. Next charge on ${formatDate(new Date(now + periodDays * DAY).toISOString())}.`;

  function close() {
    markPaywallSeen();
    if (router.canGoBack()) router.back();
    else router.replace("/home");
  }

  async function pay() {
    setBusy(true);
    try {
      const sub = await subscribe(plan.id, method, parent?.phone ?? child?.id ?? "parent");
      setSubscription(sub);
      setDone(true);
    } catch (e) {
      if (e instanceof PaymentPending) Alert.alert("Almost done", e.message);
      else if (!isUserCancelled(e)) Alert.alert("Payment didn't go through", (e as Error).message ?? "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function restore() {
    try {
      await restorePurchases();
      Alert.alert("Restore purchases", "If you had an active plan on this store account, it's back now.");
    } catch (e) {
      Alert.alert("Couldn't restore", (e as Error).message);
    }
  }

  if (gated) {
    return (
      <ParentalGate
        reason="Ask a parent to open plans and payments."
        onPass={() => setGated(false)}
        onCancel={close}
      />
    );
  }

  if (done) {
    return (
      <Screen edges={["top", "bottom"]} style={{ flexGrow: 1, justifyContent: "center" }}>
        <Card style={{ alignItems: "center", gap: 12, paddingVertical: 32 }}>
          <Text style={{ fontSize: 72 }}>🌟</Text>
          <H1 style={{ textAlign: "center" }}>You're all set!</H1>
          <P muted style={{ textAlign: "center" }}>
            {isTrial ? "Your 3-day trial has started." : `${plan.name} plan is active.`} {child?.name ?? "Your child"} can use every lesson,
            the voice teacher and homework help.
          </P>
          <Small style={{ textAlign: "center" }}>You can stop auto-pay any time in Profile → Parent area → Subscription.</Small>
          <Button label="Let's learn!" onPress={() => router.replace("/home")} style={{ alignSelf: "stretch" }} />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <Row style={{ justifyContent: "space-between" }}>
        <H1 style={{ flex: 1 }}>Unlock all learning</H1>
        <Pressable onPress={close} hitSlop={12} accessibilityLabel="Close" style={s.close}>
          <Text style={{ fontSize: 18, color: colors.muted }}>✕</Text>
        </Pressable>
      </Row>
      <P muted>One plan for all your children. Voice teacher, Schoolbook Sync, homework scanning, quizzes and reports.</P>
      {hasAccess && subscription ? <Note>You already have an active plan until {formatDate(subscription.accessUntil)}. Choosing a new one replaces it.</Note> : null}

      {plans.map((p) => {
        const on = p.id === plan.id;
        const price = p.id === "trial" ? trialPriceFor(method) : p.price;
        return (
          <Pressable
            key={p.id}
            onPress={() => setPlanId(p.id)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            style={[s.plan, on && s.planOn]}
          >
            <View style={[s.radio, on && { borderColor: colors.purple }]}>{on ? <View style={s.radioDot} /> : null}</View>
            <View style={{ flex: 1, gap: 2 }}>
              <Row style={{ gap: 8, flexWrap: "wrap" }}>
                <H2>{p.name}</H2>
                {p.badge ? (
                  <View style={[s.badge, p.id === "yearly" && { backgroundColor: colors.sun }]}>
                    <Text style={s.badgeText}>{p.badge}</Text>
                  </View>
                ) : null}
              </Row>
              <Small>{p.id === "trial" && price === 0 ? "Free for 3 days, then ₹69/month." : p.renews}</Small>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={s.price}>{price === 0 ? "Free" : rupees(price)}</Text>
              <Small>{p.perMonth ?? `/${p.period}`}</Small>
            </View>
          </Pressable>
        );
      })}

      <H2 style={{ marginTop: 6 }}>Pay with</H2>
      <Card style={{ padding: 6 }}>
        {methods.map((m, i) => {
          const on = m === method;
          const info = PAY_METHODS[m];
          return (
            <Pressable
              key={m}
              onPress={() => setMethod(m)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              style={[s.method, i > 0 && { borderTopWidth: 1, borderTopColor: colors.line }]}
            >
              <View style={s.methodIcon}>
                <Text style={{ fontSize: 20 }}>{info.emoji || "💳"}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.methodLabel}>{info.label}</Text>
                <Small>{info.sub}</Small>
              </View>
              <View style={[s.radio, on && { borderColor: colors.purple }]}>{on ? <View style={s.radioDot} /> : null}</View>
            </Pressable>
          );
        })}
      </Card>
      {Platform.OS === "ios" ? (
        <Small>On iPhone, subscriptions are billed to your Apple ID. The trial is free for 3 days.</Small>
      ) : null}

      <Card style={s.summary}>
        <Row style={{ justifyContent: "space-between" }}>
          <Text style={s.sumLabel}>Pay today</Text>
          <Text style={s.sumValue}>{dueToday === 0 ? "₹0" : rupees(dueToday)}</Text>
        </Row>
        <Row style={{ alignItems: "flex-start" }}>
          <Text style={{ fontSize: 16 }}>🔁</Text>
          <Small style={{ flex: 1, color: colors.ink }}>{summary}</Small>
        </Row>
        <Row style={{ alignItems: "flex-start" }}>
          <Text style={{ fontSize: 16 }}>🔔</Text>
          <Small style={{ flex: 1, color: colors.ink }}>We remind you at least 24 hours before every auto-debit.</Small>
        </Row>
        <Row style={{ alignItems: "flex-start" }}>
          <Text style={{ fontSize: 16 }}>✋</Text>
          <Small style={{ flex: 1, color: colors.ink }}>Cancel auto-pay any time from the Parent area. You keep access until the paid period ends.</Small>
        </Row>
      </Card>

      <Button
        label={dueToday === 0 ? "Start free trial" : `Pay ${rupees(dueToday)} & turn on auto-pay`}
        onPress={pay}
        loading={busy}
      />
      {demoMode ? <Note tone="warn">Demo mode: no money is charged. Add RevenueCat / Razorpay keys for real payments.</Note> : null}

      <Row style={{ justifyContent: "center", gap: 20 }}>
        <Pressable onPress={close} style={{ padding: 8 }}>
          <Text style={s.link}>Maybe later · try free lessons</Text>
        </Pressable>
      </Row>
      {methods.includes("play") || methods.includes("appstore") ? (
        <Pressable onPress={restore} style={{ alignSelf: "center", padding: 4 }}>
          <Text style={[s.link, { color: colors.muted }]}>Restore purchases</Text>
        </Pressable>
      ) : null}
      <Small style={{ textAlign: "center" }}>
        Prices include GST. Subscriptions renew automatically until cancelled. By paying you agree to the Terms, Privacy Policy and Refund Policy.
      </Small>
    </Screen>
  );
}

const s = StyleSheet.create({
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  plan: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: 16,
    borderWidth: 2.5,
    borderColor: "transparent",
  },
  planOn: { borderColor: colors.purple, backgroundColor: "#FBFAFF" },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.purple },
  badge: { backgroundColor: colors.mintSoft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: "800", color: colors.ink },
  price: { fontSize: 22, fontWeight: "800", color: colors.ink },
  method: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, minHeight: 64 },
  methodIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.purpleSoft, alignItems: "center", justifyContent: "center" },
  methodLabel: { fontSize: 16, fontWeight: "800", color: colors.ink },
  summary: { gap: 10, backgroundColor: colors.purpleSoft },
  sumLabel: { fontSize: 16, fontWeight: "700", color: colors.ink },
  sumValue: { fontSize: 24, fontWeight: "800", color: colors.purpleDark },
  link: { color: colors.purple, fontWeight: "700", fontSize: 15 },
});
