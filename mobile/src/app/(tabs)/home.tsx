import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Image, Modal, Pressable, RefreshControl, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Defs, Ellipse, LinearGradient as SvgGrad, Path, Rect, Stop, Text as SvgText } from "react-native-svg";
import { WavyTopBackdrop } from "@/components/AuthHeader";
import { Avatar, Badge, Button, GradientCard, Note, P, Row, SectionHeader, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, eventDate, formatTower, gradients, rupees, timeAgo } from "@/lib/theme";
import type { EventItem, FriendsOverview, Post, Urgent } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

type TileKey = "events" | "weekend" | "bazaar" | "services" | "urgent" | "ai" | "leaderboard" | "plans";

const QUICK: { key: TileKey; label: string; to: string }[] = [
  { key: "events", label: "Kitty & Events", to: "/events" },
  { key: "weekend", label: "Weekend Plans", to: "/events?tab=weekend" },
  { key: "bazaar", label: "Bazaar", to: "/bazaar" },
  { key: "services", label: "Services", to: "/help" },
  { key: "urgent", label: "Urgent", to: "/help?tab=urgent" },
  { key: "ai", label: "AI Studio", to: "/ai" },
  { key: "leaderboard", label: "Leaderboard", to: "/leaderboard" },
  { key: "plans", label: "Plans", to: "/plans" },
];

function QuickTileIcon({ k }: { k: TileKey }) {
  switch (k) {
    case "events":
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36" fill="none">
          <Path d="M8 28L14 11L25 22L8 28Z" fill="#F59E0B" />
          <Path d="M11 19.5L19 24" stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round" />
          <Circle cx="24" cy="9" r="2.2" fill="#EC4899" />
          <Circle cx="29" cy="14" r="2" fill="#8B5CF6" />
          <Circle cx="18" cy="6" r="1.8" fill="#3B82F6" />
          <Path d="M23 14C25 11 28 11 30 9" stroke="#F43F5E" strokeWidth="1.8" strokeLinecap="round" />
        </Svg>
      );
    case "weekend":
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36" fill="none">
          <Circle cx="16" cy="14" r="7" fill="#FBBF24" />
          <Path d="M16 4V6M16 22V24M6 14H8M24 14H26M9 7L10.5 8.5M21.5 19.5L23 21M23 7L21.5 8.5" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
          <Path d="M13 26H27C29.5 26 31 24.3 31 22C31 19.8 29.3 18.1 27.1 18C26.3 15.2 23.8 13.5 20.8 13.5C17.2 13.5 14.3 16.3 14.1 19.8C11.9 20.1 10.5 21.7 10.5 23.5C10.5 25 11.6 26 13 26Z" fill="#E2E8F0" />
          <Path d="M13 25H26.5C28.5 25 30 23.6 30 21.8C30 20 28.6 18.6 26.8 18.5C26 16.2 23.8 14.8 21.2 14.8C18.1 14.8 15.6 17.2 15.4 20.1C13.5 20.3 12.2 21.6 12.2 23.2C12.2 24.3 12.6 25 13 25Z" fill="#FFFFFF" />
        </Svg>
      );
    case "bazaar":
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36" fill="none">
          <Rect x="15" y="9" width="14" height="19" rx="2.5" fill="#FBBF24" />
          <Path d="M19 9V7C19 5.5 20.3 4.5 22 4.5C23.7 4.5 25 5.5 25 7V9" stroke="#D97706" strokeWidth="1.8" />
          <Rect x="7" y="13" width="15" height="17" rx="3" fill="#EC4899" />
          <Path d="M11 13V10.5C11 8.8 12.5 7.5 14.5 7.5C16.5 7.5 18 8.8 18 10.5V13" stroke="#9D174D" strokeWidth="2" />
        </Svg>
      );
    case "services":
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36" fill="none">
          <Rect x="9" y="7" width="18" height="4.5" rx="2" fill="#94A3B8" />
          <Rect x="11" y="11.5" width="14" height="14" rx="1.5" fill="#3B82F6" />
          <Path d="M11 15H25M11 18.5H25M11 22H25" stroke="#1D4ED8" strokeWidth="1.5" />
          <Rect x="9" y="25.5" width="18" height="4.5" rx="2" fill="#94A3B8" />
        </Svg>
      );
    case "urgent":
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36" fill="none">
          <Path d="M9 26C9 16 12.5 10 18 10C23.5 10 27 16 27 26H9Z" fill="#EF4444" />
          <Rect x="7" y="25" width="22" height="5" rx="2" fill="#B91C1C" />
          <SvgText x="18" y="21.5" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">
            SOS
          </SvgText>
        </Svg>
      );
    case "ai":
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36" fill="none">
          <Path d="M18 5V9" stroke="#6366F1" strokeWidth="2.2" strokeLinecap="round" />
          <Circle cx="18" cy="4.5" r="2.2" fill="#EC4899" />
          <Rect x="7" y="10" width="22" height="19" rx="7" fill="#60A5FA" />
          <Rect x="10.5" y="13.5" width="15" height="9.5" rx="4" fill="#1E1B4B" />
          <Circle cx="14.5" cy="18" r="2" fill="#38BDF8" />
          <Circle cx="21.5" cy="18" r="2" fill="#38BDF8" />
          <Path d="M15 26H21" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );
    case "leaderboard":
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36" fill="none">
          <Path d="M11 8H25V16C25 20.5 21.8 23.5 18 23.5C14.2 23.5 11 20.5 11 16V8Z" fill="#FBBF24" />
          <Path d="M11 10H7C7 14 8.5 16.5 11 16.5M25 10H29C29 14 27.5 16.5 25 16.5" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <Rect x="16" y="23" width="4" height="4.5" fill="#D97706" />
          <Rect x="11.5" y="27" width="13" height="4" rx="1.5" fill="#92400E" />
        </Svg>
      );
    case "plans":
      return (
        <Svg width={34} height={34} viewBox="0 0 36 36" fill="none">
          <Path d="M11 8H25L31 15L18 29L5 15L11 8Z" fill="#38BDF8" />
          <Path d="M11 8L14.5 15L18 8L21.5 15L25 8" stroke="#E0F2FE" strokeWidth="1.5" />
          <Path d="M5 15H31M14.5 15L18 29L21.5 15" stroke="#0284C7" strokeWidth="1.4" />
        </Svg>
      );
  }
}

const POST_PHOTOS = {
  cookies: require("../../../assets/post-cookies.jpg"),
  cab: require("../../../assets/post-cab.jpg"),
  gratitude: require("../../../assets/post-gratitude.jpg"),
  tiffin: require("../../../assets/bazaar-tiffin.jpg"),
  cake: require("../../../assets/bazaar-cake.jpg"),
  earrings: require("../../../assets/bazaar-earrings.jpg"),
  planter: require("../../../assets/bazaar-planter.jpg"),
};

function photoForPost(p: Post) {
  const t = `${p.text} ${p.emoji ?? ""}`.toLowerCase();
  if (t.includes("cookie") || t.includes("bake") || t.includes("oven") || p.emoji === "🍪") return POST_PHOTOS.cookies;
  if (t.includes("cab") || t.includes("ikea") || t.includes("inorbit") || t.includes("ride") || p.emoji === "🚗") return POST_PHOTOS.cab;
  if (t.includes("cake") || t.includes("truffle")) return POST_PHOTOS.cake;
  if (t.includes("tiffin") || t.includes("idli") || t.includes("dosa")) return POST_PHOTOS.tiffin;
  if (t.includes("jhumka") || t.includes("jewel") || t.includes("earring")) return POST_PHOTOS.earrings;
  if (t.includes("plant") || t.includes("terracotta")) return POST_PHOTOS.planter;
  return POST_PHOTOS.gratitude;
}

const URGENT_EMOJI: Record<string, string> = { GAS: "🔥", MEDICINE: "💊", RIDE: "🚗", ESSENTIALS: "🥛", POWER: "🔌", CHILD: "👶", BLOOD: "🩸", PET: "🐕", OTHER: "🆘" };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning 🌸" : h < 17 ? "Good afternoon ☀️" : "Good evening 🌙";
}

function FestiveLightsStrip() {
  return (
    <View style={{ height: 34, borderRadius: 12, overflow: "hidden", marginTop: 2 }}>
      <Svg width="100%" height={34} viewBox="0 0 360 34" preserveAspectRatio="none">
        <Defs>
          <SvgGrad id="lightsBg" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0%" stopColor="#9A3412" />
            <Stop offset="50%" stopColor="#D97706" />
            <Stop offset="100%" stopColor="#7C2D12" />
          </SvgGrad>
        </Defs>
        <Rect x="0" y="0" width="360" height="34" fill="url(#lightsBg)" />
        <Path d="M0 5 Q45 21 90 7 T180 7 T270 7 T360 7" stroke="rgba(254,240,138,0.6)" strokeWidth="1.5" fill="none" />
        {[18, 45, 72, 108, 135, 162, 198, 225, 252, 288, 315, 342].map((cx, i) => (
          <Circle key={cx} cx={cx} cy={i % 2 === 0 ? 16 : 11} r={4.4} fill={i % 3 === 0 ? "#FEF08A" : "#FDE047"} fillOpacity="0.95" />
        ))}
      </Svg>
    </View>
  );
}

export default function Home() {
  const { me } = useSession();
  const feed = useApi<Post[]>("/feed");
  const events = useApi<EventItem[]>("/events");
  const urgent = useApi<Urgent[]>("/urgent");
  const friendsData = useApi<FriendsOverview>("/friends");
  const nearbyData = useApi<{ totalSocieties: number; openEvents: number; shops: number }>("/nearby");
  const [promoIdx, setPromoIdx] = useState(0);
  const [fabOpen, setFabOpen] = useState(false);
  const live = urgent.data?.find((u) => u.status === "OPEN" && !u.mine);
  const nextEvent = events.data?.[0];

  useFocusEffect(
    useCallback(() => {
      feed.reload();
      events.reload();
      urgent.reload();
      friendsData.reload();
      nearbyData.reload();
    }, [])
  );

  function friendStatusFor(userId: string) {
    if (friendsData.data?.friends.some((f) => f.id === userId)) return "FRIEND";
    if (friendsData.data?.sent.some((f) => f.id === userId)) return "SENT";
    if (friendsData.data?.incoming.some((f) => f.id === userId)) return "RECEIVED";
    return "NONE";
  }

  async function handleFriendTap(userId: string) {
    const st = friendStatusFor(userId);
    if (st === "NONE") {
      await api(`/friends/${userId}/request`, { method: "POST" });
      friendsData.reload();
    } else if (st === "RECEIVED") {
      await api(`/friends/${userId}/accept`, { method: "POST" });
      friendsData.reload();
    } else {
      router.push({ pathname: "/member-detail", params: { id: userId } });
    }
  }

  async function like(p: Post) {
    feed.setData((d) => d?.map((x) => (x.id === p.id ? { ...x, likedByMe: !x.likedByMe, likes: x.likes + (x.likedByMe ? -1 : 1) } : x)) ?? d);
    api(`/posts/${p.id}/like`, { method: "POST" }).catch(() => feed.reload());
  }

  async function help(u: Urgent) {
    try {
      await api(`/urgent/${u.id}/respond`, { method: "POST" });
      urgent.reload();
      Alert.alert("Thank you 💛", `${u.requester.name?.split(" ")[0]} will see you're coming. Her flat number is shared once she accepts.`);
    } catch (e) {
      handleError(e);
    }
  }

  const PLUS_ACTIONS = [
    { icon: "create" as const, color: colors.purple, title: "Post", subtitle: "Share news or ask your neighbours", to: "/new-post", bg: colors.purpleSoft, urgent: false },
    { icon: "bag-handle" as const, color: "#D97706", title: "Sell something", subtitle: "List an item or open your shop", to: "/new-listing", bg: colors.amberSoft, urgent: false },
    { icon: "sparkles" as const, color: colors.pinkDark, title: "Host an event", subtitle: "Kitty party, chai evening, workshop", to: "/new-post?mode=event", bg: colors.pinkSoft, urgent: false },
    { icon: "sunny" as const, color: colors.green, title: "Plan a weekend", subtitle: "Outings and trips with sakhis", to: "/new-outing", bg: colors.greenSoft, urgent: false },
    { icon: "alert-circle" as const, color: colors.red, title: "Urgent help", subtitle: "Gas, medicine, ride, milk", to: "/urgent-new", bg: colors.redSoft, urgent: true },
  ];

  const reloadAll = () => {
    feed.reload();
    events.reload();
    urgent.reload();
    friendsData.reload();
    nearbyData.reload();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FBF3F8" }} edges={["top"]}>
      <WavyTopBackdrop height={200} />
      <ScrollView
        contentContainerStyle={{ padding: 14, gap: 11, paddingBottom: 105 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={feed.loading && !!feed.data} onRefresh={reloadAll} tintColor={colors.pink} />}
      >
        {/* Top Header matching exact reference layout */}
        <View style={s.headerWrap}>
          <Pressable onPress={() => router.push("/me")} style={({ pressed }) => [{ flex: 1, opacity: pressed ? 0.8 : 1 }]}>
            <Row gap={10}>
              <Avatar name={me?.name} size={46} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12.5, color: "#5E556B", fontWeight: "600" }}>{greeting()}</Text>
                <Text style={{ fontSize: 20, fontWeight: "900", color: colors.ink, letterSpacing: -0.4 }} numberOfLines={1}>
                  {me?.name}
                </Text>
              </View>
            </Row>
          </Pressable>

          {/* Decorative seamless woman + botanical leaf accent */}
          <View style={s.headerCenterArt} pointerEvents="none">
            <Svg width={94} height={56} viewBox="0 0 94 56" style={{ position: "absolute", bottom: -4, left: -12 }}>
              <Ellipse cx="18" cy="40" rx="10" ry="4" transform="rotate(-35 18 40)" fill="#86EFAC" fillOpacity="0.65" />
              <Ellipse cx="12" cy="48" rx="8" ry="3.5" transform="rotate(-15 12 48)" fill="#4ADE80" fillOpacity="0.5" />
              <Ellipse cx="76" cy="40" rx="10" ry="4" transform="rotate(35 76 40)" fill="#86EFAC" fillOpacity="0.65" />
              <Ellipse cx="82" cy="48" rx="8" ry="3.5" transform="rotate(15 82 48)" fill="#4ADE80" fillOpacity="0.5" />
            </Svg>
            <Image source={require("../../../assets/verify-woman.png")} style={{ width: 58, height: 64 }} resizeMode="contain" />
          </View>

          <Pressable onPress={() => router.push("/new-post")} style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}>
            <LinearGradient colors={["#F43F85", "#D82B7D"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.postPill}>
              <Ionicons name="add" size={16} color="#fff" />
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 13.5 }}>Post</Text>
            </LinearGradient>
          </Pressable>
        </View>

        {/* Location Pill */}
        <View style={s.locPill}>
          <Ionicons name="location" size={16} color={colors.pink} />
          <Text style={s.locText} numberOfLines={1}>
            {me?.community?.name}, {me?.community?.area} · {me?.community?.sakhis} sakhis
          </Text>
        </View>

        {me?.verification !== "VERIFIED" ? (
          <Note tone="amber">⏳ Verification in progress. Selling, hosting and urgent help unlock when it's done.</Note>
        ) : null}

        {/* Around you · within 5 km */}
        <Pressable onPress={() => router.push("/nearby")} style={s.aroundCard}>
          <Row style={{ justifyContent: "space-between", marginBottom: 8 }}>
            <Row gap={6}>
              <Ionicons name="home" size={16} color={colors.pinkDark} />
              <Text style={{ fontWeight: "800", fontSize: 14, color: colors.ink }}>Around you · within 5 km</Text>
            </Row>
            <Text style={{ color: colors.pinkDark, fontWeight: "700", fontSize: 12.5 }}>See all ›</Text>
          </Row>
          <Row gap={8}>
            <View style={s.statTile}>
              <Text style={s.statNum}>{nearbyData.data?.totalSocieties ?? 4}</Text>
              <Small style={{ fontSize: 11.5 }}>societies</Small>
            </View>
            <View style={s.statTile}>
              <Text style={s.statNum}>{nearbyData.data?.openEvents ?? 4}</Text>
              <Small style={{ fontSize: 11.5 }}>open events</Small>
            </View>
            <View style={s.statTile}>
              <Text style={s.statNum}>{nearbyData.data?.shops ?? 26}</Text>
              <Small style={{ fontSize: 11.5 }}>shops</Small>
            </View>
          </Row>
        </Pressable>

        {/* 8-Tile Quick Actions Grid (colorful 3D-style icons directly on white cards) */}
        <View style={s.quickGrid}>
          {QUICK.map((q) => (
            <Pressable key={q.label} onPress={() => router.push(q.to as any)} style={({ pressed }) => [s.quickTile, pressed && { opacity: 0.8 }]}>
              <QuickTileIcon k={q.key} />
              <Text style={s.quickLabel} numberOfLines={2}>
                {q.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Friends / Nearby / Activity Pills */}
        <Row gap={8}>
          <Pressable onPress={() => router.push("/friends")} style={[s.midPill, { backgroundColor: "#FFF5F9", borderColor: "#F9D6E6", borderWidth: 1, flex: 1 }]}>
            <Ionicons name="people" size={16} color="#D97706" />
            <Text style={[s.midPillText, { color: colors.pinkDark }]}>
              Friends{friendsData.data?.incoming.length ? ` (${friendsData.data.incoming.length})` : ""}
            </Text>
          </Pressable>
          <Pressable onPress={() => router.push("/nearby")} style={{ flex: 1 }}>
            <LinearGradient colors={["#F43F85", "#9B2D9B"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.midPill}>
              <Ionicons name="home" size={15} color="#fff" />
              <Text style={[s.midPillText, { color: "#fff" }]}>Nearby</Text>
            </LinearGradient>
          </Pressable>
          <Pressable onPress={() => router.push("/activity")} style={[s.midPill, { backgroundColor: "#FFF5F9", borderColor: "#F9D6E6", borderWidth: 1, flex: 1 }]}>
            <Ionicons name="clipboard" size={15} color="#F59E0B" />
            <Text style={[s.midPillText, { color: colors.pinkDark }]}>Activity</Text>
          </Pressable>
        </Row>

        {/* Live Urgent Help Card with bottom-right Pink Wave + Kettle Illustration */}
        {live ? (
          <View style={s.liveCard}>
            <View style={s.liveCornerWave} pointerEvents="none" />
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={s.liveBadge}>
                <View style={s.liveDot} />
                <Text style={s.liveBadgeText}>LIVE · {timeAgo(live.createdAt)}</Text>
              </View>
            </View>
            <Text style={{ fontWeight: "800", fontSize: 15.5, color: colors.ink }}>
              {live.requester.name} ({formatTower(live.requester.tower)}) needs help {URGENT_EMOJI[live.category]}
            </Text>
            <Text style={{ fontSize: 13.5, lineHeight: 19, color: "#4A4458", paddingRight: 72 }}>"{live.note}"</Text>
            <Row style={{ marginTop: 4 }}>
              <Pressable onPress={() => help(live)}>
                <LinearGradient colors={["#E0407B", "#8B2D9B"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.helpCta}>
                  <Text style={{ color: "#fff", fontWeight: "800", fontSize: 13 }}>I can help</Text>
                </LinearGradient>
              </Pressable>
              <Small style={{ fontWeight: "600" }}>{live.responders} responding</Small>
            </Row>
            <Image source={require("../../../assets/home-kettle.png")} style={s.kettleArt} resizeMode="contain" />
          </View>
        ) : (
          <GradientCard colors={gradients.urgent} onPress={() => router.push("/help?tab=urgent")}>
            <Text style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}>🆘 Need something urgently?</Text>
            <Text style={{ color: "#fff" }}>Gas cylinder · Medicine · Ride · Milk · Inverter</Text>
          </GradientCard>
        )}

        {/* Next Event Card matching Reference (inline pink pill + title + warm fairy lights) */}
        {nextEvent ? (
          <Pressable onPress={() => router.push({ pathname: "/event-detail", params: { id: nextEvent.id } })} style={s.card}>
            <Row gap={10}>
              <View style={s.eventNumPill}>
                <Text style={{ fontWeight: "900", fontSize: 14, color: colors.pink }}>{eventDate(nextEvent.startsAt).day}</Text>
              </View>
              <Text style={{ fontWeight: "800", fontSize: 15.5, color: colors.ink, flex: 1 }} numberOfLines={1}>
                {nextEvent.title} {nextEvent.emoji}
              </Text>
            </Row>
            <FestiveLightsStrip />
            <Small style={{ color: colors.green, fontWeight: "700" }}>
              {nextEvent.venue} · {eventDate(nextEvent.startsAt).time} · {nextEvent.going} going · {nextEvent.seatsLeft} seats left
            </Small>
          </Pressable>
        ) : null}

        {/* Promo Carousel */}
        <View style={{ gap: 8 }}>
          {promoIdx === 0 ? (
            <GradientCard colors={gradients.gold} onPress={() => router.push("/leaderboard")}>
              <Text style={{ color: "#fff", fontWeight: "700", fontSize: 12 }}>🏆 SAKHI OF THE WEEK · {me?.community?.city?.toUpperCase()}</Text>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}>₹5,000 to the most helpful woman in your city</Text>
              <Text style={{ color: "#fff" }}>
                Your score: {me?.score.score} · {me?.score.tier.emoji} {me?.score.tier.name}. See the leaderboard ›
              </Text>
              <Row style={{ justifyContent: "center", marginTop: 4 }} gap={6}>
                {[0, 1, 2].map((i) => (
                  <Pressable key={i} onPress={() => setPromoIdx(i)} hitSlop={8}>
                    <View style={{ width: promoIdx === i ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: promoIdx === i ? "#fff" : "rgba(255,255,255,0.45)" }} />
                  </Pressable>
                ))}
              </Row>
            </GradientCard>
          ) : promoIdx === 1 ? (
            <GradientCard onPress={() => router.push("/bazaar")}>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}>Your first ₹10,000 from home 💰</Text>
              <Text style={{ color: "#fff" }}>AI writes your catalogue and posts. Find your first customers in your own society.</Text>
              <Button title="Open my shop →" kind="white" small style={{ alignSelf: "flex-start" }} onPress={() => router.push("/new-listing")} />
              <Row style={{ justifyContent: "center", marginTop: 4 }} gap={6}>
                {[0, 1, 2].map((i) => (
                  <Pressable key={i} onPress={() => setPromoIdx(i)} hitSlop={8}>
                    <View style={{ width: promoIdx === i ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: promoIdx === i ? "#fff" : "rgba(255,255,255,0.45)" }} />
                  </Pressable>
                ))}
              </Row>
            </GradientCard>
          ) : (
            <GradientCard colors={gradients.warm} onPress={() => router.push("/plans")}>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}>Grow with Sakhi Plus & Pro 💎</Text>
              <Text style={{ color: "#fff" }}>Unlock 15–unlimited Bazaar listings, monthly boosts, and AI marketing studio.</Text>
              <Row style={{ justifyContent: "center", marginTop: 4 }} gap={6}>
                {[0, 1, 2].map((i) => (
                  <Pressable key={i} onPress={() => setPromoIdx(i)} hitSlop={8}>
                    <View style={{ width: promoIdx === i ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: promoIdx === i ? "#fff" : "rgba(255,255,255,0.45)" }} />
                  </Pressable>
                ))}
              </Row>
            </GradientCard>
          )}
        </View>

        <SectionHeader title="From your neighbours" />
        {feed.data?.map((p) => {
          const fst = p.author.id !== me?.id ? friendStatusFor(p.author.id) : null;
          return (
            <Pressable key={p.id} onPress={() => router.push({ pathname: "/post-detail", params: { id: p.id } })} style={s.card}>
              <Row>
                <Pressable onPress={() => p.author.id !== me?.id && router.push({ pathname: "/member-detail", params: { id: p.author.id } })}>
                  <Avatar name={p.author.name} size={40} tone="purple" showPhoto />
                </Pressable>
                <Pressable style={{ flex: 1 }} onPress={() => p.author.id !== me?.id && router.push({ pathname: "/member-detail", params: { id: p.author.id } })}>
                  <Row gap={5}>
                    <Text style={{ fontWeight: "800", color: colors.ink, fontSize: 14.5 }}>{p.author.name}</Text>
                    {p.kind === "SELL" ? <Badge label="Seller" /> : null}
                    {p.author.verified ? <Ionicons name="checkmark-circle" size={14} color={colors.green} /> : null}
                  </Row>
                  <Small>
                    {p.author.tower ? `${p.author.tower} · ` : ""}
                    {timeAgo(p.createdAt)}
                  </Small>
                </Pressable>
                {fst === "NONE" ? (
                  <Pressable onPress={() => handleFriendTap(p.author.id)} style={s.addFriendBtn}>
                    <Text style={{ color: colors.pinkDark, fontWeight: "700", fontSize: 12 }}>＋ Add Friend</Text>
                  </Pressable>
                ) : fst === "SENT" ? (
                  <Badge label="⏳ Sent" tone="amber" />
                ) : fst === "RECEIVED" ? (
                  <Button title="✓ Accept" small onPress={() => handleFriendTap(p.author.id)} />
                ) : fst === "FRIEND" ? (
                  <Badge label="👯‍♀️ Friend" tone="pink" />
                ) : null}
              </Row>

              <P>{p.text}</P>

              {(p.emoji || p.kind === "GRATITUDE" || p.kind === "SELL") ? (
                <Image
                  source={photoForPost(p)}
                  style={{ width: "100%", height: 168, borderRadius: 14, backgroundColor: "#F5EFF8" }}
                  resizeMode="cover"
                />
              ) : null}

              <Row style={{ justifyContent: "space-between", marginTop: 2 }}>
                <Row gap={8}>
                  <Pressable onPress={() => like(p)} style={s.feedReactionPill} hitSlop={6}>
                    <Ionicons name={p.likedByMe ? "heart" : "heart-outline"} size={15} color={colors.pink} />
                    <Text style={s.feedReactionText}>{p.likes}</Text>
                  </Pressable>
                  <Pressable onPress={() => router.push({ pathname: "/post-detail", params: { id: p.id } })} style={s.feedReactionPill} hitSlop={6}>
                    <Ionicons name="chatbubble-outline" size={14} color="#5E556B" />
                    <Text style={s.feedReactionText}>{p.comments}</Text>
                  </Pressable>
                  {p.price ? (
                    <View style={[s.feedReactionPill, { backgroundColor: colors.amberSoft, borderColor: "#FDE68A" }]}>
                      <Text style={{ color: "#B45309", fontWeight: "800", fontSize: 12.5 }}>{rupees(p.price)}</Text>
                    </View>
                  ) : null}
                </Row>
                <Pressable onPress={() => Share.share({ message: `${p.author.name} on Sakhi: ${p.text}` })} hitSlop={8}>
                  <Row gap={4}>
                    <Ionicons name="share-social-outline" size={15} color={colors.muted} />
                    <Small>Share</Small>
                  </Row>
                </Pressable>
              </Row>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Floating + Action Button seated cleanly above floating pill dock */}
      <Pressable onPress={() => setFabOpen(true)} style={({ pressed }) => [s.fab, pressed && { opacity: 0.85 }]}>
        <LinearGradient colors={["#F43F85", "#8B2D9B"]} style={s.fabGrad}>
          <Ionicons name="add" size={28} color="#fff" />
        </LinearGradient>
      </Pressable>

      <Modal visible={fabOpen} transparent animationType="fade" onRequestClose={() => setFabOpen(false)}>
        <Pressable onPress={() => setFabOpen(false)} style={{ flex: 1, backgroundColor: "rgba(30,27,38,0.45)", justifyContent: "flex-end" }}>
          <Pressable
            onPress={() => {}}
            style={{ backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, paddingBottom: 28, gap: 10 }}
          >
            <View style={{ width: 38, height: 4, borderRadius: 2, backgroundColor: colors.line, alignSelf: "center", marginBottom: 4 }} />
            <Text style={{ fontWeight: "800", fontSize: 18, color: colors.ink, marginBottom: 4 }}>What do you want to do?</Text>
            {PLUS_ACTIONS.map((act) => (
              <Pressable
                key={act.title}
                onPress={() => {
                  setFabOpen(false);
                  router.push(act.to as any);
                }}
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  paddingVertical: 10,
                  paddingHorizontal: 8,
                  borderRadius: 14,
                  backgroundColor: pressed ? colors.bg : "transparent",
                })}
              >
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: act.bg, alignItems: "center", justifyContent: "center" }}>
                  <Ionicons name={act.icon} size={22} color={act.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "700", fontSize: 15, color: act.urgent ? colors.red : colors.ink }}>{act.title}</Text>
                  <Small>{act.subtitle}</Small>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  headerWrap: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", position: "relative", minHeight: 54 },
  headerCenterArt: { width: 70, height: 58, alignItems: "center", justifyContent: "flex-end", marginRight: 6 },
  postPill: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  locPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FCEEF5",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#F8D7E8",
  },
  locText: { flex: 1, fontSize: 13, fontWeight: "600", color: colors.ink },
  aroundCard: {
    backgroundColor: "#F6EFFA",
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: "#EADCF2",
  },
  statTile: { flex: 1, backgroundColor: "#fff", borderRadius: 14, paddingVertical: 8, alignItems: "center" },
  statNum: { fontWeight: "900", fontSize: 17, color: colors.purple },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  quickTile: {
    width: "23.2%",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 11,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  quickLabel: { fontSize: 11, fontWeight: "700", color: colors.ink, textAlign: "center", lineHeight: 13.5 },
  midPill: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 9, borderRadius: 999 },
  midPillText: { fontSize: 12.5, fontWeight: "800" },
  liveCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 14,
    gap: 7,
    borderWidth: 1.5,
    borderColor: "#FCA5A5",
    position: "relative",
    overflow: "hidden",
  },
  liveCornerWave: {
    position: "absolute",
    right: -18,
    bottom: -24,
    width: 128,
    height: 76,
    borderTopLeftRadius: 64,
    backgroundColor: "#FCE7F3",
  },
  liveBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#FEE2E2", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.red },
  liveBadgeText: { color: colors.red, fontSize: 11, fontWeight: "800" },
  helpCta: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8.5 },
  kettleArt: { position: "absolute", right: 10, bottom: 8, width: 64, height: 64 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 13,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  eventNumPill: { backgroundColor: colors.pinkSoft, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 5, alignItems: "center", justifyContent: "center" },
  addFriendBtn: { backgroundColor: colors.pinkSoft, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  feedReactionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#FAF7FC",
  },
  feedReactionText: { fontSize: 12.5, fontWeight: "700", color: colors.ink },
  fab: { position: "absolute", bottom: 92, right: 16 },
  fabGrad: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
