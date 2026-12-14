import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HamburgerMenuButton } from "@/components/AppMenu";
import { WavyTopBackdrop } from "@/components/AuthHeader";
import { ServiceCategoryIcon } from "@/components/CategoryIcons";
import { Avatar, Badge, Button, Chip, Input, Note, Row, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, gradients } from "@/lib/theme";
import type { PaymentMode, Service } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const SERVICE_CATS = [
  { key: "", label: "All", icon: "apps" as const, color: colors.ink, bg: "#F3EDF7" },
  { key: "MAID", label: "Maid", icon: "sparkles" as const, color: "#0284C7", bg: "#E0F2FE" },
  { key: "AYA", label: "Aya", icon: "happy" as const, color: "#EA580C", bg: "#FFEDD5" },
  { key: "BEAUTICIAN", label: "Beautician", icon: "color-palette" as const, color: "#E11D48", bg: "#FFE4E6" },
  { key: "TAILOR", label: "Tailor", icon: "cut" as const, color: "#DB2777", bg: "#FCE7F3" },
  { key: "COOK", label: "Cook", icon: "restaurant" as const, color: "#D97706", bg: "#FEF3C7" },
  { key: "IRONING", label: "Ironing", icon: "shirt" as const, color: "#7C3AED", bg: "#F3E8FF" },
  { key: "TUITION", label: "Tuition", icon: "book" as const, color: "#4F46E5", bg: "#E0E7FF" },
] as const;

const TRUST_STRIP = [
  { icon: "shield-checkmark" as const, color: colors.pinkDark, bg: colors.pinkSoft, label: "Verified\nNeighbours" },
  { icon: "flash" as const, color: "#D97706", bg: colors.amberSoft, label: "Quick\nBooking" },
  { icon: "calendar" as const, color: colors.purple, bg: colors.purpleSoft, label: "Same-day\nService" },
  { icon: "lock-closed" as const, color: colors.green, bg: colors.greenSoft, label: "Masked\nContact" },
] as const;

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function ServicesTab() {
  const { me, refresh } = useSession();
  const [view, setView] = useState<"explore" | "dashboard">("explore");
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const { data, loading, reload } = useApi<Service[]>(`/services${cat ? `?category=${cat}` : ""}`);

  useFocusEffect(
    useCallback(() => {
      reload();
      refresh();
    }, [cat])
  );

  const sp = me?.serviceProvider;
  const isApproved = sp?.status === "APPROVED";
  const isPending = sp?.status === "PENDING";

  const filtered = data?.filter((item) => {
    if (!q.trim()) return true;
    const needle = q.trim().toLowerCase();
    return (
      item.name.toLowerCase().includes(needle) ||
      item.category.toLowerCase().includes(needle) ||
      item.location.toLowerCase().includes(needle) ||
      (item.about ?? "").toLowerCase().includes(needle)
    );
  });

  async function demoApprove() {
    try {
      await api("/service-applications/approve", { method: "POST" });
      await refresh();
      await reload();
      showAlert("Approved! 🎉", "Your Service Business Profile is live. You now have the My Dashboard tab at the top!");
      setView("dashboard");
    } catch (e) {
      handleError(e);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <WavyTopBackdrop height={155} />

      {/* Fixed Header with Top Register CTA & Hamburger */}
      <Row style={{ justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 }}>
        <Row gap={10} style={{ flex: 1 }}>
          <Pressable onPress={() => router.push("/me")} hitSlop={8}>
            <Avatar name={me?.name} size={40} />
          </Pressable>
          <Text style={s.pageTitle} numberOfLines={1}>Sakhi Services 🛠️</Text>
        </Row>

        <Row gap={6}>
          {isApproved ? (
            <Pressable onPress={() => setView(view === "dashboard" ? "explore" : "dashboard")}>
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.topRegisterBtn}>
                <Ionicons name={view === "dashboard" ? "compass" : "briefcase"} size={14} color="#fff" />
                <Text style={{ color: "#fff", fontWeight: "800", fontSize: 12 }}>
                  {view === "dashboard" ? "Explore" : "My Dashboard"}
                </Text>
              </LinearGradient>
            </Pressable>
          ) : isPending ? (
            <View style={[s.topRegisterBtn, { backgroundColor: colors.amberSoft }]}>
              <Ionicons name="time" size={14} color="#B45309" />
              <Text style={{ color: "#B45309", fontWeight: "800", fontSize: 12 }}>Pending</Text>
            </View>
          ) : (
            <Pressable onPress={() => router.push("/service-register")}>
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.topRegisterBtn}>
                <Ionicons name="add-circle" size={15} color="#fff" />
                <Text style={{ color: "#fff", fontWeight: "800", fontSize: 12 }}>Register</Text>
              </LinearGradient>
            </Pressable>
          )}
          <HamburgerMenuButton />
        </Row>
      </Row>

      {/* Top Dashboard Tab — ONLY visible once Admin approves registration */}
      {isApproved ? (
        <Row gap={8} style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
          <Pressable onPress={() => setView("explore")} style={{ flex: 1 }}>
            {view === "explore" ? (
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.tabActive}>
                <Ionicons name="search" size={14} color="#fff" />
                <Text style={s.tabActiveText}>Explore Services</Text>
              </LinearGradient>
            ) : (
              <View style={s.tabIdle}>
                <Ionicons name="search-outline" size={14} color={colors.ink} />
                <Text style={s.tabIdleText}>Explore Services</Text>
              </View>
            )}
          </Pressable>
          <Pressable onPress={() => setView("dashboard")} style={{ flex: 1 }}>
            {view === "dashboard" ? (
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.tabActive}>
                <Ionicons name="briefcase" size={14} color="#fff" />
                <Text style={s.tabActiveText}>My Dashboard</Text>
              </LinearGradient>
            ) : (
              <View style={s.tabIdle}>
                <Ionicons name="briefcase-outline" size={14} color={colors.pinkDark} />
                <Text style={[s.tabIdleText, { color: colors.pinkDark }]}>My Dashboard</Text>
              </View>
            )}
          </Pressable>
        </Row>
      ) : null}

      {/* Sticky Search Bar */}
      {(!isApproved || view === "explore") ? (
        <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
          <View style={s.searchBox}>
            <Ionicons name="search" size={18} color="#7A7486" />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Search maid, aya, beautician, tailor..."
              placeholderTextColor="#9A93A5"
              style={s.searchInput}
            />
            {q ? (
              <Pressable onPress={() => setQ("")}>
                <Ionicons name="close-circle" size={18} color={colors.muted} />
              </Pressable>
            ) : (
              <Ionicons name="options-outline" size={18} color={colors.pink} />
            )}
          </View>
        </View>
      ) : null}

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 14, paddingBottom: 105 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading && !!data} onRefresh={reload} tintColor={colors.pink} />}
      >
        {isApproved && view === "dashboard" ? (
          <ProviderDashboard onSaved={() => (refresh(), reload())} />
        ) : (
          <>
            {isPending ? (
              <View style={s.pendingCard}>
                <Row style={{ justifyContent: "space-between" }}>
                  <Badge label="⏳ Pending Admin Approval" tone="amber" />
                  <Small>{sp?.category}</Small>
                </Row>
                <Text style={{ fontWeight: "800", fontSize: 15, color: colors.ink }}>{sp?.businessName}</Text>
                <Small>
                  Your application is under Admin review. Once approved, your Business Profile and My Dashboard tab will unlock automatically.
                </Small>
                <Button title="Approve Now (Demo Admin Preview)" small kind="secondary" onPress={demoApprove} />
              </View>
            ) : null}

            {/* 4-Column Trust Strip */}
            <View style={s.trustRow}>
              {TRUST_STRIP.map((t) => (
                <View key={t.label} style={{ flex: 1, alignItems: "center", gap: 4 }}>
                  <View style={[s.trustIcon, { backgroundColor: t.bg }]}>
                    <Ionicons name={t.icon} size={17} color={t.color} />
                  </View>
                  <Text style={s.trustLabel}>{t.label}</Text>
                </View>
              ))}
            </View>

            {/* Hero Banner with Register CTA on Top */}
            <LinearGradient colors={["#4338CA", "#7C3AED", "#9333EA"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.heroBanner}>
              <View style={{ flex: 1, gap: 6, paddingRight: 102 }}>
                <Text style={{ color: "#fff", fontWeight: "900", fontSize: 17, lineHeight: 22 }}>
                  Home Services{"\n"}at Your Doorstep
                </Text>
                <Text style={{ color: "rgba(255,255,255,0.9)", fontSize: 12, lineHeight: 16 }}>
                  Maid, Aya, Beautician & Tailor — verified by neighbours in your gate.
                </Text>
                <Pressable
                  onPress={() => (isApproved ? setView("dashboard") : router.push("/service-register"))}
                  style={s.heroCta}
                >
                  <Text style={{ color: "#fff", fontWeight: "800", fontSize: 12 }}>
                    {isApproved ? "Open My Dashboard →" : isPending ? "Application Pending ⏳" : "Register as Provider →"}
                  </Text>
                </Pressable>
              </View>
              <Image source={require("../../../assets/services-helper.png")} style={s.heroHelperImg} resizeMode="contain" />
            </LinearGradient>

            {/* Browse Services by Category */}
            <Row style={{ justifyContent: "space-between" }}>
              <Row gap={6}>
                <Ionicons name="grid" size={16} color={colors.pink} />
                <Text style={s.secTitle}>Browse Services by Category</Text>
              </Row>
              <Pressable onPress={() => setCat("")}>
                <Text style={{ color: colors.pinkDark, fontWeight: "700", fontSize: 12.5 }}>See All ›</Text>
              </Pressable>
            </Row>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {SERVICE_CATS.map((c) => {
                const active = cat === c.key;
                return (
                  <Pressable key={c.key} onPress={() => setCat(c.key)} style={[s.catTile, active && s.catTileActive]}>
                    <View style={[s.catBadge, { backgroundColor: c.bg }]}>
                      <ServiceCategoryIcon category={c.key} size={80} />
                    </View>
                    <View style={s.catLabelWrap}>
                      <Text style={[s.catLabel, active && { color: colors.pinkDark, fontWeight: "800" }]} numberOfLines={1}>
                        {c.label}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Small>Ranked by distance from your door, never by who paid for ads.</Small>

            {/* Service Cards */}
            {filtered?.map((srv) => (
              <Pressable
                key={srv.id}
                onPress={() => router.push({ pathname: "/service-detail", params: { id: srv.id } })}
                style={s.card}
              >
                <Row style={{ alignItems: "flex-start" }} gap={12}>
                  <Avatar name={srv.name} size={48} tone="amber" showPhoto />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                      <Text style={{ fontWeight: "800", fontSize: 15.5, color: colors.ink, flex: 1 }}>{srv.name}</Text>
                      <Badge label={srv.category} tone="purple" />
                    </Row>
                    <Small>
                      {srv.location} · {srv.distanceM < 1000 ? `${srv.distanceM} m` : `${(srv.distanceM / 1000).toFixed(1)} km`}
                    </Small>
                    <Row style={{ flexWrap: "wrap" }} gap={6}>
                      <Badge label={`✔ Verified by ${srv.verifiedBy} neighbours`} tone="green" />
                      <Badge label={srv.availableNow ? "🟢 Available" : "🔴 Unavailable"} tone={srv.availableNow ? "green" : "red"} />
                    </Row>
                    {srv.hours ? <Small>🕒 {srv.hours}</Small> : null}
                    {srv.unavailableDays ? <Small style={{ color: "#B45309" }}>⛔ Off: {srv.unavailableDays}</Small> : null}
                    <Small>
                      ⭐ {srv.rating.toFixed(1)} · {srv.jobs} jobs {srv.priceNote ? `· ${srv.priceNote}` : ""}
                    </Small>
                    {srv.review ? <Small style={{ fontStyle: "italic" }}>💬 "{srv.review}"</Small> : null}
                  </View>
                </Row>
                <Row style={{ justifyContent: "space-between", marginTop: 4 }}>
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation?.();
                      router.push({ pathname: "/service-book", params: { id: srv.id } });
                    }}
                    style={s.bookPill}
                  >
                    <Text style={{ color: colors.pinkDark, fontWeight: "800", fontSize: 12.5 }}>Ask / Book</Text>
                  </Pressable>
                  <Row gap={3}>
                    <Text style={{ color: colors.pinkDark, fontWeight: "700", fontSize: 12.5 }}>View details</Text>
                    <Ionicons name="chevron-forward" size={14} color={colors.pinkDark} />
                  </Row>
                </Row>
              </Pressable>
            ))}

            {/* Register Banner BELOW the Service Cards */}
            <LinearGradient colors={["#FFF7ED", "#FDF2F8"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.providerCard}>
              <View style={{ flex: 1, gap: 5, paddingRight: 88 }}>
                <Text style={{ fontWeight: "900", fontSize: 15.5, color: colors.ink }}>
                  {isApproved ? "Manage Your Service Business" : "Become a Service Provider"}
                </Text>
                <Small style={{ lineHeight: 17 }}>
                  {isApproved
                    ? "Update your rates, available timings, or off days anytime from My Dashboard."
                    : "Offer Maid, Aya, Beautician or Tailoring services to neighbours in your society. Personal details are pre-filled!"}
                </Small>
                <Pressable
                  onPress={() => (isApproved ? setView("dashboard") : router.push("/service-register"))}
                  style={{ alignSelf: "flex-start", marginTop: 4 }}
                >
                  <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 }}>
                    <Text style={{ color: "#fff", fontWeight: "800", fontSize: 12.5 }}>
                      {isApproved ? "My Dashboard →" : isPending ? "Pending Approval ⏳" : "Register Now →"}
                    </Text>
                  </LinearGradient>
                </Pressable>
              </View>
              <Image source={require("../../../assets/provider-shop.png")} style={s.providerImg} resizeMode="contain" />
            </LinearGradient>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ProviderDashboard({ onSaved }: { onSaved: () => void }) {
  const { me } = useSession();
  const sp = me?.serviceProvider;
  const [businessName, setBusinessName] = useState(sp?.businessName ?? "");
  const [serviceCharge, setServiceCharge] = useState(sp?.serviceCharge ?? "");
  const [hours, setHours] = useState(sp?.hours ?? "9:00 AM – 6:00 PM");
  const [availableDays, setAvailableDays] = useState<string[]>(sp?.availableDays ?? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
  const [unavailableDays, setUnavailableDays] = useState(sp?.unavailableDays ?? "Sundays");
  const [about, setAbout] = useState(sp?.about ?? "");
  const [availableNow, setAvailableNow] = useState(sp?.availableNow ?? true);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(sp?.paymentMode ?? "BOTH");
  const [upiId, setUpiId] = useState(sp?.upiId ?? "");
  const [saving, setSaving] = useState(false);

  if (!sp) return null;

  function toggleDay(d: string) {
    setAvailableDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  }

  async function save() {
    setSaving(true);
    try {
      await api("/service-provider", {
        method: "PATCH",
        body: {
          businessName: businessName.trim(),
          serviceCharge: serviceCharge.trim(),
          hours: hours.trim(),
          availableDays,
          unavailableDays: unavailableDays.trim(),
          about: about.trim(),
          availableNow,
          paymentMode,
          upiId: upiId.trim(),
        },
      });
      await onSaved();
      showAlert("Saved ✔", "Your business profile, rates & availability are live for neighbours.");
    } catch (e) {
      handleError(e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={{ gap: 14 }}>
      <LinearGradient colors={gradients.brand} style={{ borderRadius: 20, padding: 16, gap: 6 }}>
        <Row style={{ justifyContent: "space-between" }}>
          <Badge label={`✔ Approved · ${sp.category}`} tone="green" />
          <Row gap={8}>
            <Text style={{ color: "#fff", fontWeight: "700", fontSize: 12.5 }}>{availableNow ? "Available" : "Paused"}</Text>
            <Switch value={availableNow} onValueChange={setAvailableNow} trackColor={{ false: "#FBCFE8", true: "#86EFAC" }} thumbColor="#fff" />
          </Row>
        </Row>
        <Text style={{ color: "#fff", fontSize: 19, fontWeight: "900" }}>{businessName || sp.businessName}</Text>
        <Text style={{ color: "rgba(255,255,255,0.92)", fontSize: 13 }}>
          {serviceCharge} · {hours}
        </Text>
      </LinearGradient>

      <View style={s.card}>
        <Text style={{ fontWeight: "800", fontSize: 16, color: colors.ink }}>Business Profile & Availability</Text>
        <Input label="Business / Service Name" value={businessName} onChangeText={setBusinessName} />
        <Input label="Service Charge / Rate" value={serviceCharge} onChangeText={setServiceCharge} placeholder="e.g. ₹450 / visit or ₹3,500 / month" />

        <View style={{ gap: 6 }}>
          <Small style={{ fontWeight: "700", color: colors.ink }}>Available Days</Small>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {DAYS.map((d) => (
              <Chip key={d} label={d} active={availableDays.includes(d)} onPress={() => toggleDay(d)} />
            ))}
          </View>
        </View>

        <Input label="Working Hours" value={hours} onChangeText={setHours} placeholder="e.g. 9:00 AM – 6:00 PM" />
        <Input
          label="When Not Available (Off days / Leave dates)"
          value={unavailableDays}
          onChangeText={setUnavailableDays}
          placeholder="e.g. Sundays, 20–22 Dec, or afternoons 1–3 PM"
        />
        <Input label="About Your Service & Packages" value={about} onChangeText={setAbout} multiline />

        <View style={{ gap: 6 }}>
          <Small style={{ fontWeight: "700", color: colors.ink }}>Accepted Payment Mode</Small>
          <Row gap={8}>
            {(["COD", "PREPAID", "BOTH"] as const).map((pm) => (
              <Chip key={pm} label={pm === "COD" ? "Cash" : pm === "PREPAID" ? "Pre-pay" : "Both"} active={paymentMode === pm} onPress={() => setPaymentMode(pm)} />
            ))}
          </Row>
        </View>
        <Input label="UPI ID (optional)" value={upiId} onChangeText={setUpiId} placeholder="name@okbank" autoCapitalize="none" />

        <Button title="Save Business Updates" onPress={save} loading={saving} />
      </View>

      <View style={s.card}>
        <Text style={{ fontWeight: "800", fontSize: 15.5, color: colors.ink }}>Post Updates & Engage</Text>
        <Small>Share festive offers, open slots, or community updates just like any Sakhi member.</Small>
        <Row gap={8}>
          <Button title="📝 Post to Feed" small style={{ flex: 1 }} onPress={() => router.push("/new-post")} />
          <Button
            title="👁️ View Public Card"
            small
            kind="secondary"
            style={{ flex: 1 }}
            onPress={() => sp.serviceId && router.push({ pathname: "/service-detail", params: { id: sp.serviceId } })}
          />
        </Row>
      </View>

      <Note tone="purple">💡 Your personal profile details stay intact on Me, and you can explore services or post anytime.</Note>
    </View>
  );
}

const s = StyleSheet.create({
  pageTitle: { fontSize: 20, fontWeight: "900", color: colors.ink, letterSpacing: -0.4 },
  topRegisterBtn: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  tabActive: { borderRadius: 999, paddingVertical: 9, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  tabActiveText: { color: "#fff", fontSize: 12.5, fontWeight: "800" },
  tabIdle: {
    borderRadius: 999,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.line,
  },
  tabIdleText: { color: colors.ink, fontSize: 12.5, fontWeight: "700" },
  pendingCard: {
    backgroundColor: "#FFFBEB",
    borderRadius: 18,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 999,
    borderWidth: 1.2,
    borderColor: "#E4D7EC",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.ink, outlineStyle: "none" as any },
  trustRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: colors.line,
  },
  trustIcon: { width: 34, height: 34, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  trustLabel: { fontSize: 10.5, fontWeight: "700", color: colors.ink, textAlign: "center", lineHeight: 13 },
  heroBanner: { borderRadius: 22, padding: 16, minHeight: 136, justifyContent: "center", position: "relative", overflow: "hidden" },
  heroCta: { backgroundColor: colors.pink, alignSelf: "flex-start", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, marginTop: 4 },
  heroHelperImg: { position: "absolute", right: 2, bottom: -6, width: 108, height: 140 },
  secTitle: { fontSize: 15.5, fontWeight: "800", color: colors.ink },
  catTile: {
    width: "23.1%",
    backgroundColor: "#fff",
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
  },
  catTileActive: { borderColor: colors.pink, backgroundColor: "#FDF2F8" },
  catBadge: { width: "100%", height: 60, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  catLabelWrap: { paddingVertical: 6, paddingHorizontal: 4, width: "100%", alignItems: "center" },
  catLabel: { fontSize: 11, fontWeight: "700", color: colors.ink, textAlign: "center" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
    position: "relative",
    overflow: "hidden",
  },
  bookPill: { backgroundColor: colors.pinkSoft, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999 },
  providerCard: { borderRadius: 20, padding: 16, borderWidth: 1, borderColor: "#F3DFEA", position: "relative", overflow: "hidden", minHeight: 118, justifyContent: "center" },
  providerImg: { position: "absolute", right: 8, bottom: 4, width: 86, height: 86 },
});
