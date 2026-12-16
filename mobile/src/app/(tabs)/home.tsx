import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Image, Pressable, RefreshControl, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Defs, Ellipse, LinearGradient as SvgGrad, Path, Rect, Stop, Text as SvgText } from "react-native-svg";
import { HamburgerMenuButton } from "@/components/AppMenu";
import { WavyTopBackdrop } from "@/components/AuthHeader";
import { Avatar, Badge, Button, GradientCard, Note, P, Row, SectionHeader, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, eventDate, formatTower, gradients, rupees, timeAgo } from "@/lib/theme";
import type { EventItem, FriendsOverview, MemberProfile, Post, Urgent } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

type TileKey = "events" | "weekend" | "bazaar" | "services" | "urgent" | "ai";

const QUICK: { key: TileKey; label: string; to: string }[] = [
  { key: "events", label: "Kitty & Events", to: "/events" },
  { key: "weekend", label: "Weekend Plans", to: "/events?tab=weekend" },
  { key: "bazaar", label: "Bazaar", to: "/bazaar" },
  { key: "services", label: "Services", to: "/services" },
  { key: "urgent", label: "Urgent", to: "/help?tab=urgent" },
  { key: "ai", label: "AI Studio", to: "/ai" },
];

const QUICK_TILE_PHOTOS: Record<TileKey, any> = {
  events: require("../../../assets/tile-events.jpg"),
  weekend: require("../../../assets/tile-weekend.jpg"),
  bazaar: require("../../../assets/cat-fashion.jpg"),
  services: require("../../../assets/cat-maid.jpg"),
  urgent: require("../../../assets/tile-urgent.jpg"),
  ai: require("../../../assets/tile-ai.jpg"),
};

function QuickTileIcon({ k }: { k: TileKey }) {
  return (
    <View style={s.quickImgBox}>
      <Image source={QUICK_TILE_PHOTOS[k]} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
    </View>
  );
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
  const membersData = useApi<MemberProfile[]>("/members");
  const nearbyData = useApi<{ totalSocieties: number; openEvents: number; shops: number }>("/nearby");
  const [promoIdx, setPromoIdx] = useState(0);
  const [friendQ, setFriendQ] = useState("");
  const live = urgent.data?.find((u) => u.status === "OPEN" && !u.mine);
  const nextEvent = events.data?.[0];

  useFocusEffect(
    useCallback(() => {
      feed.reload();
      events.reload();
      urgent.reload();
      friendsData.reload();
      membersData.reload();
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
      membersData.reload();
    } else if (st === "RECEIVED") {
      await api(`/friends/${userId}/accept`, { method: "POST" });
      friendsData.reload();
      membersData.reload();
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

  const reloadAll = () => {
    feed.reload();
    events.reload();
    urgent.reload();
    friendsData.reload();
    membersData.reload();
    nearbyData.reload();
  };

  const friendNeedle = friendQ.trim().toLowerCase();
  const matchedPeople = friendNeedle
    ? (membersData.data ?? []).filter(
        (m) =>
          m.name.toLowerCase().includes(friendNeedle) ||
          m.tower.toLowerCase().includes(friendNeedle) ||
          (m.occupation ?? "").toLowerCase().includes(friendNeedle)
      )
    : [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FBF3F8" }} edges={["top"]}>
      <WavyTopBackdrop height={200} />

      {/* Fixed Top Header */}
      <View style={[s.headerWrap, { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6 }]}>
        <Pressable onPress={() => router.push("/me")} hitSlop={8} style={({ pressed }) => [{ flex: 1, zIndex: 2, opacity: pressed ? 0.8 : 1 }]}>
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
          <Image source={require("../../../assets/verify-woman.png")} style={{ width: 54, height: 60 }} resizeMode="contain" />
        </View>

        <Row gap={6}>
          <HamburgerMenuButton />
        </Row>
      </View>

      {/* Sticky Friend Search Bar */}
      <View style={{ paddingHorizontal: 14, paddingBottom: 8 }}>
        <View style={s.searchBox}>
          <Ionicons name="search" size={17} color="#7A7486" />
          <TextInput
            value={friendQ}
            onChangeText={setFriendQ}
            placeholder="Search members & add friends by name..."
            placeholderTextColor="#9A93A5"
            style={s.searchInput}
          />
          {friendQ ? (
            <Pressable onPress={() => setFriendQ("")} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : (
            <Pressable onPress={() => router.push("/friends")} hitSlop={8}>
              <Ionicons name="person-add-outline" size={18} color={colors.pinkDark} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 14, paddingTop: 6, gap: 11, paddingBottom: 105 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={feed.loading && !!feed.data} onRefresh={reloadAll} tintColor={colors.pink} />}
      >
        {friendNeedle ? (
          <View style={s.card}>
            <Row style={{ justifyContent: "space-between" }}>
              <Text style={{ fontWeight: "800", fontSize: 15, color: colors.ink }}>
                People matching "{friendQ.trim()}" ({matchedPeople.length})
              </Text>
              <Pressable onPress={() => setFriendQ("")}>
                <Small style={{ color: colors.pinkDark, fontWeight: "700" }}>Clear</Small>
              </Pressable>
            </Row>
            {matchedPeople.length === 0 ? (
              <Small>No SheZone members found with that name.</Small>
            ) : (
              matchedPeople.map((m) => {
                const fst = friendStatusFor(m.id);
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => router.push({ pathname: "/member-detail", params: { id: m.id } })}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      paddingVertical: 8,
                      borderTopWidth: 1,
                      borderTopColor: colors.line,
                    }}
                  >
                    <Avatar name={m.name} size={44} showPhoto />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: "800", color: colors.ink, fontSize: 14 }}>{m.name}</Text>
                      <Small>
                        {m.occupation ? `${m.occupation} · ` : ""}
                        {m.tower}
                      </Small>
                    </View>
                    {fst === "NONE" ? (
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation?.();
                          handleFriendTap(m.id);
                        }}
                        style={s.addFriendBtn}
                      >
                        <Text style={{ color: colors.pinkDark, fontWeight: "800", fontSize: 12 }}>＋ Add</Text>
                      </Pressable>
                    ) : fst === "SENT" ? (
                      <Badge label="⏳ Sent" tone="amber" />
                    ) : fst === "RECEIVED" ? (
                      <Button title="Accept" small onPress={() => handleFriendTap(m.id)} />
                    ) : (
                      <Badge label="👯‍♀️ Friend" tone="pink" />
                    )}
                  </Pressable>
                );
              })
            )}
          </View>
        ) : null}

        {/* Location Pill */}
        <View style={s.locPill}>
          <Ionicons name="location" size={16} color={colors.pink} />
          <Text style={s.locText} numberOfLines={1}>
            {me?.community?.name}, {me?.community?.area} · {me?.community?.members} members
          </Text>
        </View>

        {me?.verification !== "VERIFIED" ? (
          <Note tone="amber">⏳ Verification in progress. Selling, hosting and urgent help unlock when it's done.</Note>
        ) : null}

        {/* Subscription Promo Banners (Sell Products & Register Services at ₹10/month) */}
        <Pressable onPress={() => router.push({ pathname: "/plans", params: { type: "seller" } })}>
          <LinearGradient colors={["#DB2777", "#9333EA"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.subBanner}>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={s.subBannerTitle}>🛍️ Start selling your products at just ₹10/month</Text>
              <Text style={s.subBannerSub}>Subscribe & list your products on SheZone Bazaar with 0% commission.</Text>
            </View>
            <View style={s.subBannerCta}>
              <Text style={s.subBannerCtaTxt}>{me?.sellerSubscribed ? "Sell Now →" : "Subscribe →"}</Text>
            </View>
          </LinearGradient>
        </Pressable>

        <Pressable onPress={() => router.push({ pathname: "/plans", params: { type: "service" } })}>
          <LinearGradient colors={["#4338CA", "#7C3AED"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.subBanner}>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={s.subBannerTitle}>🛠️ Start listing your services at just ₹10/month</Text>
              <Text style={s.subBannerSub}>₹10/month service registration fee to showcase your profile on Services.</Text>
            </View>
            <View style={s.subBannerCta}>
              <Text style={s.subBannerCtaTxt}>{me?.serviceSubscribed ? "Manage →" : "Register →"}</Text>
            </View>
          </LinearGradient>
        </Pressable>

        {/* 8-Tile Quick Actions Grid (standalone rounded photo + label below, matching Bazaar) */}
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
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}>Grow with SheZone Plus & Pro 💎</Text>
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

              <View style={{ gap: 3 }}>
                <Text style={{ fontSize: 14, color: colors.ink, lineHeight: 20 }} numberOfLines={4}>
                  {p.text}
                </Text>
                {(p.text.length > 130 || p.text.split("\n").length > 3) ? (
                  <Pressable onPress={() => router.push({ pathname: "/post-detail", params: { id: p.id } })} hitSlop={6}>
                    <Text style={{ color: colors.pinkDark, fontWeight: "800", fontSize: 12.5 }}>Read more ›</Text>
                  </Pressable>
                ) : null}
              </View>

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
                <Pressable onPress={() => Share.share({ message: `${p.author.name} on SheZone: ${p.text}` })} hitSlop={8}>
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
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  headerWrap: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", position: "relative", minHeight: 54 },
  headerCenterArt: { width: 70, height: 58, alignItems: "center", justifyContent: "flex-end", marginRight: 6 },
  postPill: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 999,
    borderWidth: 1.2,
    borderColor: "#E4D7EC",
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: colors.ink, outlineStyle: "none" as any },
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
  subBanner: {
    borderRadius: 18,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  subBannerTitle: { color: "#fff", fontWeight: "900", fontSize: 13.5, lineHeight: 18 },
  subBannerSub: { color: "rgba(255,255,255,0.9)", fontSize: 11.5, lineHeight: 15 },
  subBannerCta: { backgroundColor: "#fff", borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7 },
  subBannerCtaTxt: { color: colors.pinkDark, fontWeight: "900", fontSize: 11.5 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  quickTile: {
    width: "23.2%",
    alignItems: "center",
    gap: 6,
  },
  quickImgBox: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#F9F5FC",
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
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
