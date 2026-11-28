import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Platform, Pressable, Text, View } from "react-native";
import type { PurchasesPackage } from "react-native-purchases";
import { Badge, Button, Card, Chip, H1, Loading, Note, P, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { buy, isUserCancelled, loadStorePackages, restore, storeBillingEnabled } from "@/lib/purchases";
import { useSession } from "@/lib/session";
import { colors, rupees } from "@/lib/theme";
import type { Plan, Tier } from "@/lib/types";
import { handleError } from "@/lib/useApi";

const TIER_EMOJI: Record<Tier, string> = { FREE: "🌸", PLUS: "✨", PRO: "💎" };

export default function Plans() {
  const { me, refresh } = useSession();
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [period, setPeriod] = useState<"MONTHLY" | "YEARLY">("YEARLY");
  const [packages, setPackages] = useState<Record<string, PurchasesPackage>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const current = me?.plan.tier ?? "FREE";

  useEffect(() => {
    api<{ plans: Plan[] }>("/plans").then((r) => setPlans(r.plans)).catch(handleError);
    loadStorePackages().then(setPackages).catch(() => {});
  }, []);

  async function choose(p: Plan) {
    const productId = `sakhi_${p.tier.toLowerCase()}_${period.toLowerCase()}`;
    setBusy(p.tier);
    try {
      await buy(productId, packages);
      await refresh();
      showAlert(`Welcome to ${p.name} ${TIER_EMOJI[p.tier]}`, "Your new limits are active now.", [{ text: "Great", onPress: () => router.back() }]);
    } catch (e) {
      if (!isUserCancelled(e)) handleError(e);
    } finally {
      setBusy(null);
    }
  }

  function manage() {
    const url = Platform.OS === "ios" ? "https://apps.apple.com/account/subscriptions" : "https://play.google.com/store/account/subscriptions?package=in.sakhi.app";
    Linking.openURL(url);
  }

  async function doRestore() {
    try {
      await restore();
      await refresh();
      showAlert("Purchases restored", "If you had an active plan, it's back.");
    } catch (e) {
      handleError(e);
    }
  }

  // Store price string (localized, incl. taxes) when available, else our INR list price.
  function priceLabel(p: Plan) {
    const pkg = packages[`sakhi_${p.tier.toLowerCase()}_${period.toLowerCase()}`];
    if (pkg) return pkg.product.priceString;
    return rupees(period === "YEARLY" ? p.priceYearly : p.priceMonthly);
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <Row style={{ justifyContent: "space-between" }}>
        <H1>Choose your plan</H1>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={{ fontSize: 22, color: colors.muted }}>✕</Text>
        </Pressable>
      </Row>
      <P muted>Community is free forever. Plans are for women who sell: more listings, more AI, more reach.</P>
      <Row>
        <Chip label="Monthly" active={period === "MONTHLY"} onPress={() => setPeriod("MONTHLY")} />
        <Chip label="Yearly · 2 months free" active={period === "YEARLY"} onPress={() => setPeriod("YEARLY")} />
      </Row>

      {!plans ? <Loading /> : null}
      {plans?.map((p) => {
        const isCurrent = p.tier === current;
        const popular = p.tier === "PLUS";
        return (
          <Card key={p.tier} style={[isCurrent && { borderColor: colors.green, borderWidth: 2 }, popular && !isCurrent && { borderColor: colors.pink, borderWidth: 2 }]}>
            <Row style={{ justifyContent: "space-between" }}>
              <Text style={{ fontSize: 18, fontWeight: "800" }}>
                {TIER_EMOJI[p.tier]} {p.name}
              </Text>
              {isCurrent ? <Badge label="Current plan" tone="green" /> : popular ? <Badge label="Most popular" /> : null}
            </Row>
            <Small>{p.tagline}</Small>
            {p.tier === "FREE" ? (
              <Text style={{ fontSize: 26, fontWeight: "900", color: colors.ink }}>₹0</Text>
            ) : (
              <Row gap={4} style={{ alignItems: "baseline" }}>
                <Text style={{ fontSize: 26, fontWeight: "900", color: colors.pink }}>{priceLabel(p)}</Text>
                <Small>/{period === "YEARLY" ? "year" : "month"}</Small>
                {period === "YEARLY" ? <Small style={{ color: colors.green }}> · {rupees(Math.round(p.priceYearly / 12))}/mo</Small> : null}
              </Row>
            )}
            <View style={{ gap: 4 }}>
              {p.features.map((f) => (
                <Text key={f} style={{ fontSize: 14 }}>
                  ✓ {f}
                </Text>
              ))}
            </View>
            <View style={{ backgroundColor: colors.amberSoft, borderRadius: 12, padding: 10 }}>
              <Text style={{ fontSize: 12, fontWeight: "700", color: "#9A6A00" }}>EXAMPLE · {p.example.who}</Text>
              <Text style={{ fontSize: 13, lineHeight: 18 }}>{p.example.story}</Text>
            </View>
            {p.tier !== "FREE" && !isCurrent ? <Button title={`Get ${p.name}`} onPress={() => choose(p)} loading={busy === p.tier} disabled={!!busy} /> : null}
          </Card>
        );
      })}

      {current !== "FREE" ? <Button title="Manage or cancel subscription" kind="ghost" onPress={manage} /> : null}
      {storeBillingEnabled ? <Button title="Restore purchases" kind="ghost" small onPress={doRestore} /> : <Note tone="amber">🧪 Test mode: store billing isn't configured, so purchases are simulated by the server.</Note>}
      <Small style={{ textAlign: "center" }}>
        Billed through {Platform.OS === "ios" ? "your Apple ID" : "Google Play"}. Renews automatically until cancelled; cancel anytime in {Platform.OS === "ios" ? "Settings › Subscriptions" : "Play Store › Subscriptions"} at least 24 hours before renewal. Prices include GST.{" "}
        <Text style={{ textDecorationLine: "underline" }} onPress={() => Linking.openURL("https://sakhi.in/terms")}>
          Terms
        </Text>{" "}
        ·{" "}
        <Text style={{ textDecorationLine: "underline" }} onPress={() => Linking.openURL("https://sakhi.in/privacy")}>
          Privacy
        </Text>
      </Small>
    </Screen>
  );
}
