import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HamburgerMenuButton } from "@/components/AppMenu";
import { WavyTopBackdrop } from "@/components/AuthHeader";
import { Avatar, Badge, Button, Card, H2, Note, Row, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, gradients, rupees } from "@/lib/theme";
import type { Plan } from "@/lib/types";
import { handleError } from "@/lib/useApi";

export default function PlansTab() {
  const { me, refresh } = useSession();
  const params = useLocalSearchParams<{ type?: string; redirect?: string }>();
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    api<{ plans: Plan[] }>("/plans").then((r) => setPlans(r.plans)).catch(() => {});
  }, []);

  async function subscribeMonthly(type: "seller" | "service") {
    if (busy) return;
    setBusy(type);
    try {
      await api("/subscriptions/subscribe", { method: "POST", body: { type } });
      await refresh();
      const label = type === "seller" ? "Bazaar Seller Plan (₹10/month)" : "Service Provider Plan (₹10/month)";
      if (params.redirect) {
        showAlert("Subscription Active 🎉", `${label} is now active! Continuing to your listing.`, [
          { text: "Continue", onPress: () => router.replace(params.redirect as any) },
        ]);
      } else {
        showAlert("Subscription Active 🎉", `${label} is now active!`);
      }
    } catch (e) {
      handleError(e);
    } finally {
      setBusy(null);
    }
  }

  const sellerActive = Boolean(me?.sellerSubscribed);
  const serviceActive = Boolean(me?.serviceSubscribed);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <WavyTopBackdrop height={155} />

      {/* Fixed Header */}
      <Row style={{ justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8 }}>
        <Row gap={10}>
          <Pressable onPress={() => router.push("/me")} hitSlop={8}>
            <Avatar name={me?.name} size={40} />
          </Pressable>
          <View>
            <Text style={s.pageTitle}>Subscriptions 💎</Text>
            <Small>Sell products & register services for ₹10/mo</Small>
          </View>
        </Row>
        <HamburgerMenuButton />
      </Row>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 110 }} showsVerticalScrollIndicator={false}>
        {params.type ? (
          <Note tone="purple">
            Complete your ₹10/month {params.type === "service" ? "Service Provider" : "Bazaar Seller"} subscription below to publish your listing.
          </Note>
        ) : null}

        {/* 1. Bazaar Seller Subscription ₹10/month */}
        <LinearGradient
          colors={["#DB2777", "#9333EA"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[s.planHero, params.type === "seller" && { borderWidth: 2.5, borderColor: "#FDE047" }]}
        >
          <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Badge label="🛍️ BAZAAR SELLER" tone="amber" />
              <Text style={s.heroTitle}>Sell Your Products on SheZone Bazaar</Text>
            </View>
            <View style={s.pricePill}>
              <Text style={s.priceAmt}>₹10</Text>
              <Text style={s.pricePer}>/ month</Text>
            </View>
          </Row>

          <Text style={s.heroDesc}>
            List unlimited homemade food, jewellery, fashion, crafts & boutique items. Zero commission on your sales.
          </Text>

          <Row gap={8}>
            {sellerActive ? (
              <>
                <Badge label="✔ Active Plan" tone="green" />
                <Button title="＋ List a Product" small kind="secondary" onPress={() => router.push("/new-listing")} style={{ flex: 1 }} />
              </>
            ) : (
              <Pressable onPress={() => subscribeMonthly("seller")} disabled={busy === "seller"} style={s.whiteBtn}>
                <Text style={s.whiteBtnText}>{busy === "seller" ? "Activating..." : "Subscribe at ₹10/month →"}</Text>
              </Pressable>
            )}
          </Row>
        </LinearGradient>

        {/* 2. Service Provider Subscription ₹10/month */}
        <LinearGradient
          colors={["#4338CA", "#7C3AED"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[s.planHero, params.type === "service" && { borderWidth: 2.5, borderColor: "#FDE047" }]}
        >
          <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Badge label="🛠️ SERVICE PROVIDER" tone="purple" />
              <Text style={s.heroTitle}>List Your Services on SheZone</Text>
            </View>
            <View style={s.pricePill}>
              <Text style={s.priceAmt}>₹10</Text>
              <Text style={s.pricePer}>/ month</Text>
            </View>
          </Row>

          <Text style={s.heroDesc}>
            Monthly registration fee of ₹10 to display your Maid, Aya, Beautician, Tailor, Cook or Tuition profile on SheZone Services.
          </Text>

          <Row gap={8}>
            {serviceActive ? (
              <>
                <Badge label="✔ Active Plan" tone="green" />
                <Button title="Manage My Service" small kind="secondary" onPress={() => router.push("/service-register")} style={{ flex: 1 }} />
              </>
            ) : (
              <Pressable onPress={() => subscribeMonthly("service")} disabled={busy === "service"} style={s.whiteBtn}>
                <Text style={s.whiteBtnText}>{busy === "service" ? "Activating..." : "Subscribe at ₹10/month →"}</Text>
              </Pressable>
            )}
          </Row>
        </LinearGradient>

        {/* Membership Tiers */}
        <H2>All SheZone Plans</H2>
        {plans?.map((p) => {
          const isCurrent = me?.plan.tier === p.tier;
          return (
            <Card key={p.tier} style={isCurrent ? { borderColor: colors.pink, borderWidth: 1.5 } : undefined}>
              <Row style={{ justifyContent: "space-between" }}>
                <Text style={{ fontWeight: "900", fontSize: 16, color: colors.ink }}>{p.name}</Text>
                <Text style={{ fontWeight: "900", fontSize: 16, color: colors.pinkDark }}>
                  {p.priceMonthly === 0 ? "Free" : `${rupees(p.priceMonthly)}/mo`}
                </Text>
              </Row>
              <Small>{p.tagline}</Small>
              <View style={{ gap: 4 }}>
                {p.features.map((f) => (
                  <Row key={f} gap={6}>
                    <Ionicons name="checkmark-circle" size={14} color={colors.green} />
                    <Small style={{ color: colors.ink }}>{f}</Small>
                  </Row>
                ))}
              </View>
            </Card>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  pageTitle: { fontSize: 21, fontWeight: "900", color: colors.ink, letterSpacing: -0.4 },
  planHero: { borderRadius: 22, padding: 18, gap: 10 },
  heroTitle: { color: "#fff", fontSize: 17.5, fontWeight: "900", lineHeight: 22 },
  heroDesc: { color: "rgba(255,255,255,0.92)", fontSize: 13, lineHeight: 18 },
  pricePill: {
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
  },
  priceAmt: { color: "#fff", fontSize: 20, fontWeight: "900" },
  pricePer: { color: "rgba(255,255,255,0.9)", fontSize: 10.5, fontWeight: "700" },
  whiteBtn: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 999,
    paddingVertical: 11,
    alignItems: "center",
  },
  whiteBtnText: { color: colors.pinkDark, fontWeight: "900", fontSize: 13.5 },
});
