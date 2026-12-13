import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Image, Modal, Pressable, RefreshControl, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Defs, LinearGradient as SvgGrad, Path, Rect, Stop } from "react-native-svg";
import { WavyTopBackdrop } from "@/components/AuthHeader";
import { Avatar, Badge, Button, GradientCard, Note, P, Row, SectionHeader, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, eventDate, formatTower, gradients, rupees, timeAgo } from "@/lib/theme";
import type { EventItem, FriendsOverview, Post, Urgent } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const QUICK = [
  { icon: "sparkles" as const, color: "#EC4899", bg: "#FCE7F3", label: "Kitty & Events", to: "/events", sos: false },
  { icon: "sunny" as const, color: "#EA580C", bg: "#FFEDD5", label: "Weekend Plans", to: "/events?tab=weekend", sos: false },
  { icon: "bag-handle" as const, color: "#DB2777", bg: "#FDF2F8", label: "Bazaar", to: "/bazaar", sos: false },
  { icon: "cut" as const, color: "#7C3AED", bg: "#F3E8FF", label: "Services", to: "/help", sos: false },
  { icon: "alert" as const, color: "#fff", bg: "#EF4444", label: "Urgent", to: "/help?tab=urgent", sos: true },
  { icon: "hardware-chip" as const, color: "#6366F1", bg: "#EEF2FF", label: "AI Studio", to: "/ai", sos: false },
  { icon: "trophy" as const, color: "#D97706", bg: "#FEF3C7", label: "Leaderboard", to: "/leaderboard", sos: false },
  { icon: "diamond" as const, color: "#0284C7", bg: "#E0F2FE", label: "Plans", to: "/plans", sos: false },
] as const;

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
    <View style={{ height: 34, borderRadius: 12, overflow: "hidden", marginTop: 8 }}>
      <Svg width="100%" height={34} viewBox="0 0 360 34" preserveAspectRatio="none">
        <Defs>
          <SvgGrad id="lightsBg" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0%" stopColor="#9A3412" />
            <Stop offset="50%" stopColor="#C2410C" />
            <Stop offset="100%" stopColor="#7C2D12" />
          </SvgGrad>
        </Defs>
        <Rect x="0" y="0" width="360" height="34" fill="url(#lightsBg)" />
        <Path d="M0 4 Q45 20 90 6 T180 6 T270 6 T360 6" stroke="rgba(254,240,138,0.55)" strokeWidth="1.5" fill="none" />
        {[18, 45, 72, 108, 135, 162, 198, 225, 252, 288, 315, 342].map((cx, i) => (
          <Circle key={cx} cx={cx} cy={i % 2 === 0 ? 15 : 10} r={4.2} fill={i % 3 === 0 ? "#FEF08A" : "#FDE047"} fillOpacity="0.92" />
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
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <WavyTopBackdrop height={190} />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 88 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={feed.loading && !!feed.data} onRefresh={reloadAll} tintColor={colors.pink} />}
      >
        {/* Top Greeting Header */}
        <Row style={{ justifyContent: "space-between" }}>
          <Pressable onPress={() => router.push("/me")} style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
            <Row gap={10}>
              <Avatar name={me?.name} size={46} showPhoto />
              <View>
                <Text style={{ fontSize: 12.5, color: "#5E556B", fontWeight: "600" }}>{greeting()}</Text>
                <Text style={{ fontSize: 21, fontWeight: "900", color: colors.ink, letterSpacing: -0.4 }}>{me?.name}</Text>
              </View>
            </Row>
          </Pressable>
        </Row>

        {/* Society Location Pill */}
        <View style={s.locPill}>
          <Ionicons name="location" size={16} color={colors.pink} />
          <Text style={s.locText} numberOfLines={1}>
            {me?.community?.name}, {me?.community?.area} · {me?.community?.sakhis} sakhis
          </Text>
        </View>

        {me?.verification !== "VERIFIED" ? (
          <Note tone="amber">⏳ Verification in progress. Selling, hosting and urgent help unlock when it's done.</Note>
        ) : null}

        {/* Around you 5 km Stats (matches Reference Image 3!) */}
        <Pressable onPress={() => router.push("/nearby")} style={s.aroundCard}>
          <Row style={{ justifyContent: "space-between", marginBottom: 8 }}>
            <Row gap={6}>
              <Ionicons name="home" size={16} color={colors.pinkDark} />
              <Text style={{ fontWeight: "800", fontSize: 14.5, color: colors.ink }}>Around you · within 5 km</Text>
            </Row>
            <Text style={{ color: colors.pinkDark, fontWeight: "700", fontSize: 12.5 }}>See all ›</Text>
          </Row>
          <Row gap={8}>
            <View style={s.statTile}>
              <Text style={s.statNum}>{nearbyData.data?.totalSocieties ?? 4}</Text>
              <Small>societies</Small>
            </View>
            <View style={s.statTile}>
              <Text style={s.statNum}>{nearbyData.data?.openEvents ?? 4}</Text>
              <Small>open events</Small>
            </View>
            <View style={s.statTile}>
              <Text style={s.statNum}>{nearbyData.data?.shops ?? 26}</Text>
              <Small>shops</Small>
            </View>
          </Row>
        </Pressable>

        {/* 8-Tile Quick Actions Grid */}
        <View style={s.quickGrid}>
          {QUICK.map((q) => (
            <Pressable key={q.label} onPress={() => router.push(q.to as any)} style={({ pressed }) => [s.quickTile, pressed && { opacity: 0.8 }]}>
              <View style={[s.quickIconBox, { backgroundColor: q.bg }]}>
                {q.sos ? (
                  <Text style={{ color: "#fff", fontWeight: "900", fontSize: 12.5 }}>SOS</Text>
                ) : (
                  <Ionicons name={q.icon} size={22} color={q.color} />
                )}
              </View>
              <Text style={s.quickLabel} numberOfLines={2}>
                {q.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Friends / Nearby / Activity Pills */}
        <Row gap={8}>
          <Pressable onPress={() => router.push("/friends")} style={[s.midPill, { backgroundColor: colors.pinkSoft, flex: 1 }]}>
            <Ionicons name="people" size={16} color={colors.pinkDark} />
            <Text style={[s.midPillText, { color: colors.pinkDark }]}>
              Friends{friendsData.data?.incoming.length ? ` (${friendsData.data.incoming.length})` : ""}
            </Text>
          </Pressable>
          <Pressable onPress={() => router.push("/nearby")} style={{ flex: 1 }}>
            <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.midPill}>
              <Ionicons name="business" size={15} color="#fff" />
              <Text style={[s.midPillText, { color: "#fff" }]}>Nearby</Text>
            </LinearGradient>
          </Pressable>
          <Pressable onPress={() => router.push("/activity")} style={[s.midPill, { backgroundColor: colors.pinkSoft, flex: 1 }]}>
            <Ionicons name="clipboard" size={15} color={colors.pinkDark} />
            <Text style={[s.midPillText, { color: colors.pinkDark }]}>Activity</Text>
          </Pressable>
        </Row>

        {/* Live Urgent Help Card with Kettle Illustration */}
        {live ? (
          <View style={s.liveCard}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={s.liveBadge}>
                <View style={s.liveDot} />
                <Text style={s.liveBadgeText}>LIVE · {timeAgo(live.createdAt)}</Text>
              </View>
            </View>
            <Text style={{ fontWeight: "800", fontSize: 15.5, color: colors.ink }}>
              {live.requester.name} ({formatTower(live.requester.tower)}) needs help {URGENT_EMOJI[live.category]}
            </Text>
            <Text style={{ fontSize: 13.5, lineHeight: 19, color: "#4A4458", paddingRight: 64 }}>"{live.note}"</Text>
            <Row style={{ marginTop: 4 }}>
              <Pressable onPress={() => help(live)}>
                <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.helpCta}>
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

        {/* Next Event Card with Festive Fairy Lights */}
        {nextEvent ? (
          <Pressable onPress={() => router.push({ pathname: "/event-detail", params: { id: nextEvent.id } })} style={s.card}>
            <Row gap={12}>
              <View style={s.datePill}>
                <Text style={{ fontWeight: "900", fontSize: 18, color: colors.pink }}>{eventDate(nextEvent.startsAt).day}</Text>
                <Text style={{ fontSize: 10.5, fontWeight: "800", color: colors.pinkDark }}>{eventDate(nextEvent.startsAt).month}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "800", fontSize: 15.5, color: colors.ink }}>
                  {nextEvent.title} {nextEvent.emoji}
                </Text>
                <Small>
                  {nextEvent.venue} · {eventDate(nextEvent.startsAt).time} · {nextEvent.pricePerHead ? `${rupees(nextEvent.pricePerHead)}/head` : "Free"}
                </Small>
                <Small style={{ color: colors.green, fontWeight: "700" }}>
                  {nextEvent.going} going · {nextEvent.seatsLeft} seats left
                </Small>
              </View>
            </Row>
            <FestiveLightsStrip />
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

      {/* Floating + Action Button */}
      <Pressable
        onPress={() => setFabOpen(true)}
        style={({ pressed }) => [s.fab, pressed && { opacity: 0.85 }]}
      >
        <LinearGradient colors={gradients.brand} style={s.fabGrad}>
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
  postPill: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  locPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FCEEF5",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#F8D7E8",
  },
  locText: { flex: 1, fontSize: 13, fontWeight: "600", color: colors.ink },
  aroundCard: {
    backgroundColor: "#F6EFFA",
    borderRadius: 20,
    padding: 13,
    borderWidth: 1,
    borderColor: "#EADCF2",
  },
  statTile: { flex: 1, backgroundColor: "#fff", borderRadius: 14, paddingVertical: 9, alignItems: "center" },
  statNum: { fontWeight: "900", fontSize: 17, color: colors.purple },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  quickTile: {
    width: "23.1%",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  quickIconBox: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  quickLabel: { fontSize: 11, fontWeight: "700", color: colors.ink, textAlign: "center", lineHeight: 13.5 },
  midPill: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10, borderRadius: 999 },
  midPillText: { fontSize: 12.5, fontWeight: "800" },
  liveCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 15,
    gap: 8,
    borderWidth: 1.5,
    borderColor: "#FCA5A5",
    position: "relative",
    overflow: "hidden",
  },
  liveBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#FEE2E2", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.red },
  liveBadgeText: { color: colors.red, fontSize: 11, fontWeight: "800" },
  helpCta: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9 },
  kettleArt: { position: "absolute", right: 10, bottom: 8, width: 62, height: 62 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  datePill: { backgroundColor: colors.pinkSoft, borderRadius: 14, paddingVertical: 8, alignItems: "center", width: 54 },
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
  fab: { position: "absolute", bottom: 14, right: 16 },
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
