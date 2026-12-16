import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HamburgerMenuButton } from "@/components/AppMenu";
import { WavyTopBackdrop } from "@/components/AuthHeader";
import { Avatar, Badge, Row, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, eventDate, formatTower, rupees, timeAgo } from "@/lib/theme";
import type { EventItem, FriendsOverview, Listing, MemberProfile, Post, Urgent } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

type FilterTab = "ALL" | "HELP" | "EVENTS" | "UPDATES" | "GENERAL";

const FILTERS: { key: FilterTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "ALL", label: "All Posts", icon: "layers" },
  { key: "HELP", label: "Help", icon: "help-circle-outline" },
  { key: "EVENTS", label: "Events", icon: "calendar-outline" },
  { key: "UPDATES", label: "Updates", icon: "megaphone-outline" },
  { key: "GENERAL", label: "General", icon: "grid-outline" },
];

const PHOTOS = {
  cookies: require("../../../assets/post-cookies.jpg"),
  cab: require("../../../assets/post-cab.jpg"),
  gratitude: require("../../../assets/post-gratitude.jpg"),
  tiffin: require("../../../assets/bazaar-tiffin.jpg"),
  cake: require("../../../assets/bazaar-cake.jpg"),
  earrings: require("../../../assets/bazaar-earrings.jpg"),
  planter: require("../../../assets/bazaar-planter.jpg"),
};

function postThumb(text: string, emoji?: string | null) {
  const t = `${text} ${emoji ?? ""}`.toLowerCase();
  if (t.includes("cookie") || t.includes("bake") || emoji === "🍪") return PHOTOS.cookies;
  if (t.includes("cab") || t.includes("ikea") || t.includes("ride") || emoji === "🚗") return PHOTOS.cab;
  if (t.includes("cake") || t.includes("truffle")) return PHOTOS.cake;
  if (t.includes("tiffin") || t.includes("idli")) return PHOTOS.tiffin;
  if (t.includes("jhumka") || t.includes("earring")) return PHOTOS.earrings;
  if (t.includes("plant") || t.includes("terracotta")) return PHOTOS.planter;
  return PHOTOS.gratitude;
}

export default function PostsTab() {
  const { me } = useSession();
  const [filter, setFilter] = useState<FilterTab>("ALL");
  const [q, setQ] = useState("");
  const feed = useApi<Post[]>("/feed");
  const urgent = useApi<Urgent[]>("/urgent");
  const events = useApi<EventItem[]>("/events?scope=NEARBY");
  const listings = useApi<Listing[]>("/listings?scope=SOCIETY");
  const membersData = useApi<MemberProfile[]>("/members");
  const friendsData = useApi<FriendsOverview>("/friends");

  useFocusEffect(
    useCallback(() => {
      feed.reload();
      urgent.reload();
      events.reload();
      listings.reload();
      membersData.reload();
      friendsData.reload();
    }, [])
  );

  const reloadAll = () => {
    feed.reload();
    urgent.reload();
    events.reload();
    listings.reload();
    membersData.reload();
    friendsData.reload();
  };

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
      Alert.alert("Thank you 💛", `${u.requester.name?.split(" ")[0]} will see you're coming.`);
    } catch (e) {
      handleError(e);
    }
  }

  async function rsvp(e: EventItem) {
    try {
      await api(`/events/${e.id}/rsvp`, { method: "POST" });
      events.reload();
    } catch (err) {
      handleError(err);
    }
  }

  const needle = q.trim().toLowerCase();
  const matchedPeople = needle
    ? (membersData.data ?? []).filter(
        (m) =>
          m.name.toLowerCase().includes(needle) ||
          m.tower.toLowerCase().includes(needle) ||
          (m.occupation ?? "").toLowerCase().includes(needle)
      )
    : [];
  const liveUrgent = (urgent.data ?? []).filter(
    (u) => u.status === "OPEN" && (!needle || u.note.toLowerCase().includes(needle) || (u.requester.name ?? "").toLowerCase().includes(needle))
  );
  const openEvents = (events.data ?? []).filter(
    (e) => !needle || e.title.toLowerCase().includes(needle) || e.venue.toLowerCase().includes(needle)
  );
  const allPosts = (feed.data ?? []).filter(
    (p) => !needle || p.text.toLowerCase().includes(needle) || (p.author.name ?? "").toLowerCase().includes(needle)
  );
  const sellItems = (listings.data ?? []).slice(0, 2).filter(
    (l) => !needle || l.title.toLowerCase().includes(needle) || (l.description ?? "").toLowerCase().includes(needle)
  );

  const showHelp = filter === "ALL" || filter === "HELP";
  const showEvents = filter === "ALL" || filter === "EVENTS";
  const showUpdates = filter === "ALL" || filter === "UPDATES";
  const showGeneral = filter === "ALL" || filter === "GENERAL";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FBF3F8" }} edges={["top"]}>
      <WavyTopBackdrop height={155} />

      {/* Fixed Top Avatar, Notification Bell & Hamburger */}
      <Row style={{ justifyContent: "space-between", paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6 }}>
        <Pressable onPress={() => router.push("/me")} hitSlop={8} style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
          <Avatar name={me?.name} size={42} />
        </Pressable>
        <Row gap={8}>
          <Pressable onPress={() => router.push("/activity")} style={s.bellBtn} hitSlop={8}>
            <Ionicons name="notifications-outline" size={22} color={colors.ink} />
            <View style={s.bellDot} />
          </Pressable>
          <HamburgerMenuButton />
        </Row>
      </Row>

      {/* Sticky Search Bar */}
      <View style={{ paddingHorizontal: 14, paddingBottom: 8 }}>
        <View style={s.searchBox}>
          <Ionicons name="search" size={18} color="#7A7486" />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search people by name, posts, events..."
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

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 14, paddingTop: 4, gap: 12, paddingBottom: 105 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={feed.loading && !!feed.data} onRefresh={reloadAll} tintColor={colors.pink} />}
      >
        {needle ? (
          <View style={s.postCard}>
            <Row style={{ justifyContent: "space-between" }}>
              <Text style={{ fontWeight: "800", fontSize: 15, color: colors.ink }}>
                People & SheZones ({matchedPeople.length})
              </Text>
              <Pressable onPress={() => router.push("/friends")}>
                <Small style={{ color: colors.pinkDark, fontWeight: "700" }}>Friends Circle ›</Small>
              </Pressable>
            </Row>
            {matchedPeople.length === 0 ? (
              <Small>No SheZone members match "{q.trim()}".</Small>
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
                    <Avatar name={m.name} size={42} showPhoto />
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
                        style={{ backgroundColor: colors.pinkSoft, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 }}
                      >
                        <Text style={{ color: colors.pinkDark, fontWeight: "800", fontSize: 12 }}>＋ Add</Text>
                      </Pressable>
                    ) : fst === "SENT" ? (
                      <Badge label="⏳ Sent" tone="amber" />
                    ) : fst === "RECEIVED" ? (
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation?.();
                          handleFriendTap(m.id);
                        }}
                        style={{ backgroundColor: colors.pinkDark, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 }}
                      >
                        <Text style={{ color: "#fff", fontWeight: "800", fontSize: 12 }}>Accept</Text>
                      </Pressable>
                    ) : (
                      <Badge label="👯‍♀️ Friend" tone="pink" />
                    )}
                  </Pressable>
                );
              })
            )}
          </View>
        ) : null}

        {/* Horizontal 5 Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <Pressable key={f.key} onPress={() => setFilter(f.key)}>
                {active ? (
                  <LinearGradient colors={["#F43F85", "#9B2D9B"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.filterActive}>
                    <Ionicons name={f.icon} size={14} color="#fff" />
                    <Text style={s.filterActiveText}>{f.label}</Text>
                  </LinearGradient>
                ) : (
                  <View style={s.filterIdle}>
                    <Ionicons name={f.icon} size={14} color="#5E556B" />
                    <Text style={s.filterIdleText}>{f.label}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* 1. Urgent Help Posts */}
        {showHelp &&
          liveUrgent.map((u) => (
            <View key={u.id} style={s.postCard}>
              <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                <Row gap={10} style={{ flex: 1 }}>
                  <Avatar name={u.requester.name} size={42} showPhoto />
                  <View style={{ flex: 1 }}>
                    <Text style={s.authorName}>
                      {u.requester.name} ({formatTower(u.requester.tower)})
                    </Text>
                    <Small>
                      {timeAgo(u.createdAt)} · {formatTower(u.requester.tower)}
                    </Small>
                  </View>
                </Row>
                <View style={{ alignItems: "flex-end", gap: 4 }}>
                  <Ionicons name="ellipsis-horizontal" size={16} color={colors.muted} />
                  <View style={s.liveBadge}>
                    <View style={s.liveDot} />
                    <Text style={s.liveBadgeText}>LIVE</Text>
                  </View>
                </View>
              </Row>

              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[s.headline, { color: "#E11D48" }]}>Needs help 🔥</Text>
                  <Text style={s.bodyText}>"{u.note}"</Text>
                </View>
                <Image source={require("../../../assets/home-kettle.png")} style={{ width: 64, height: 64 }} resizeMode="contain" />
              </View>

              <Row style={{ justifyContent: "space-between", marginTop: 2 }}>
                <Row gap={10}>
                  <Pressable onPress={() => help(u)}>
                    <LinearGradient colors={["#D82B7D", "#8B2D9B"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.ctaPill}>
                      <Ionicons name="hand-left" size={13} color="#fff" />
                      <Text style={s.ctaPillText}>I can help</Text>
                    </LinearGradient>
                  </Pressable>
                  <Small style={{ fontWeight: "600" }}>{u.responders} responding</Small>
                </Row>
                <Row gap={6}>
                  <View style={s.reactionPill}>
                    <Ionicons name="heart-outline" size={14} color={colors.pink} />
                    <Text style={s.reactionText}>12</Text>
                  </View>
                  <View style={s.reactionPill}>
                    <Ionicons name="chatbubble-outline" size={13} color="#5E556B" />
                    <Text style={s.reactionText}>{u.responders + 3}</Text>
                  </View>
                </Row>
              </Row>
            </View>
          ))}

        {/* 2. Event Cards */}
        {showEvents &&
          openEvents.slice(0, 2).map((e) => {
            const d = eventDate(e.startsAt);
            return (
              <Pressable key={e.id} onPress={() => router.push({ pathname: "/event-detail", params: { id: e.id } })} style={s.postCard}>
                <Row style={{ justifyContent: "space-between" }}>
                  <Row gap={10} style={{ flex: 1 }}>
                    <Avatar name={e.host?.name ?? "Priya Sharma"} size={42} showPhoto />
                    <View style={{ flex: 1 }}>
                      <Text style={s.authorName}>{e.host?.name ?? "Society Event"}</Text>
                      <Small>
                        {e.host?.tower ?? "Community"} · Events
                      </Small>
                    </View>
                  </Row>
                  <Ionicons name="ellipsis-horizontal" size={16} color={colors.muted} />
                </Row>

                <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={[s.headline, { color: colors.purple }]}>
                      {e.title} {e.emoji}
                    </Text>
                    <Text style={s.bodyText} numberOfLines={3}>
                      {e.theme ? `Theme: ${e.theme}. ` : ""}
                      {e.pricePerHead ? `₹${e.pricePerHead}/head` : "Open to verified society women."}
                    </Text>
                    <View style={s.metaPill}>
                      <Ionicons name="calendar-outline" size={13} color={colors.pinkDark} />
                      <Text style={s.metaPillText} numberOfLines={1}>
                        {d.weekday}, {d.day} {d.month} · {d.time} · {e.venue}
                      </Text>
                    </View>
                  </View>
                  <Image source={PHOTOS.tiffin} style={s.sideThumb} resizeMode="cover" />
                </View>

                <Row style={{ justifyContent: "space-between", marginTop: 2 }}>
                  <Row gap={10}>
                    <Pressable onPress={() => rsvp(e)}>
                      <LinearGradient colors={["#E0407B", "#9B2D9B"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.ctaPill}>
                        <Ionicons name={e.rsvpd ? "checkmark" : "calendar"} size={13} color="#fff" />
                        <Text style={s.ctaPillText}>{e.rsvpd ? "Going" : "RSVP"}</Text>
                      </LinearGradient>
                    </Pressable>
                    <Small style={{ fontWeight: "600" }}>{e.going} interested</Small>
                  </Row>
                  <Row gap={6}>
                    <View style={s.reactionPill}>
                      <Ionicons name="heart-outline" size={14} color={colors.pink} />
                      <Text style={s.reactionText}>{e.going + 9}</Text>
                    </View>
                    <View style={s.reactionPill}>
                      <Ionicons name="chatbubble-outline" size={13} color="#5E556B" />
                      <Text style={s.reactionText}>{Math.max(4, Math.floor(e.going / 2))}</Text>
                    </View>
                  </Row>
                </Row>
              </Pressable>
            );
          })}

        {/* 3. Neighbour Feed & Updates */}
        {(showUpdates || showGeneral) &&
          allPosts
            .filter((p) => (filter === "UPDATES" ? p.kind === "UPDATE" || p.kind === "GRATITUDE" : filter === "GENERAL" ? p.kind === "SELL" || p.kind === "UPDATE" : true))
            .map((p) => (
              <Pressable key={p.id} onPress={() => router.push({ pathname: "/post-detail", params: { id: p.id } })} style={s.postCard}>
                <Row style={{ justifyContent: "space-between" }}>
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation?.();
                      router.push({ pathname: "/member-detail", params: { id: p.author.id } });
                    }}
                    style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}
                  >
                    <Avatar name={p.author.name} size={42} showPhoto />
                    <View style={{ flex: 1 }}>
                      <Text style={s.authorName}>{p.author.name}</Text>
                      <Small>
                        {timeAgo(p.createdAt)} · {p.kind === "SELL" ? "Bazaar" : p.kind === "GRATITUDE" ? "Gratitude" : p.author.tower ?? "Updates"}
                      </Small>
                    </View>
                  </Pressable>
                  {friendStatusFor(p.author.id) === "NONE" ? (
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation?.();
                        handleFriendTap(p.author.id);
                      }}
                      style={{ backgroundColor: colors.pinkSoft, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 }}
                    >
                      <Text style={{ color: colors.pinkDark, fontWeight: "800", fontSize: 11.5 }}>＋ Add</Text>
                    </Pressable>
                  ) : friendStatusFor(p.author.id) === "SENT" ? (
                    <Badge label="⏳ Sent" tone="amber" />
                  ) : friendStatusFor(p.author.id) === "FRIEND" ? (
                    <Badge label="👯‍♀️ Friend" tone="pink" />
                  ) : (
                    <Ionicons name="ellipsis-horizontal" size={16} color={colors.muted} />
                  )}
                </Row>

                <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={[s.headline, { color: p.kind === "GRATITUDE" ? colors.pinkDark : "#D97706" }]}>
                      {p.kind === "GRATITUDE" ? "Sisterhood Shoutout 🌸" : p.emoji === "🍪" ? "Homemade Cookies Available 🍪" : "Neighbour Update ✨"}
                    </Text>
                    <Text style={s.bodyText} numberOfLines={4}>{p.text}</Text>
                    {(p.text.length > 130 || p.text.split("\n").length > 3) ? (
                      <Pressable onPress={() => router.push({ pathname: "/post-detail", params: { id: p.id } })} hitSlop={6}>
                        <Text style={{ color: colors.pinkDark, fontWeight: "800", fontSize: 12 }}>Read more ›</Text>
                      </Pressable>
                    ) : null}
                  </View>
                  <Image source={postThumb(p.text, p.emoji)} style={s.sideThumb} resizeMode="cover" />
                </View>

                <Row style={{ justifyContent: "space-between", marginTop: 2 }}>
                  <Row gap={8}>
                    {p.price ? (
                      <View style={s.pricePill}>
                        <Text style={s.pricePillText}>{rupees(p.price)}</Text>
                      </View>
                    ) : null}
                    <Pressable onPress={() => router.push({ pathname: "/post-detail", params: { id: p.id } })}>
                      <LinearGradient colors={["#F43F85", "#9B2D9B"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.ctaPill}>
                        <Ionicons name="chatbubble-ellipses" size={13} color="#fff" />
                        <Text style={s.ctaPillText}>{p.price ? "Order Now" : "Reply"}</Text>
                      </LinearGradient>
                    </Pressable>
                  </Row>
                  <Row gap={6}>
                    <Pressable onPress={() => like(p)} style={s.reactionPill} hitSlop={6}>
                      <Ionicons name={p.likedByMe ? "heart" : "heart-outline"} size={14} color={colors.pink} />
                      <Text style={s.reactionText}>{p.likes}</Text>
                    </Pressable>
                    <Pressable onPress={() => router.push({ pathname: "/post-detail", params: { id: p.id } })} style={s.reactionPill} hitSlop={6}>
                      <Ionicons name="chatbubble-outline" size={13} color="#5E556B" />
                      <Text style={s.reactionText}>{p.comments}</Text>
                    </Pressable>
                  </Row>
                </Row>
              </Pressable>
            ))}

        {/* 4. Featured Bazaar Seller Posts */}
        {showGeneral &&
          sellItems.map((l) => (
            <Pressable key={l.id} onPress={() => router.push({ pathname: "/listing-detail", params: { id: l.id } })} style={s.postCard}>
              <Row style={{ justifyContent: "space-between" }}>
                <Row gap={10} style={{ flex: 1 }}>
                  <Avatar name={l.seller.name} size={42} showPhoto />
                  <View style={{ flex: 1 }}>
                    <Text style={s.authorName}>{l.seller.name}</Text>
                    <Small>{l.seller.tower} · Bazaar</Small>
                  </View>
                </Row>
                <Ionicons name="ellipsis-horizontal" size={16} color={colors.muted} />
              </Row>

              <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[s.headline, { color: "#D97706" }]}>{l.title}</Text>
                  <Text style={s.bodyText} numberOfLines={3}>
                    {l.description}
                  </Text>
                </View>
                <Image
                  source={l.category === "FASHION" ? PHOTOS.earrings : l.title.toLowerCase().includes("cake") ? PHOTOS.cake : PHOTOS.tiffin}
                  style={s.sideThumb}
                  resizeMode="cover"
                />
              </View>

              <Row style={{ justifyContent: "space-between", marginTop: 2 }}>
                <Row gap={8}>
                  <View style={s.pricePill}>
                    <Text style={s.pricePillText}>
                      {rupees(l.price)}
                      {l.unit ? ` / ${l.unit}` : ""}
                    </Text>
                  </View>
                  <Pressable onPress={() => router.push({ pathname: "/listing-detail", params: { id: l.id } })}>
                    <LinearGradient colors={["#F43F85", "#9B2D9B"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.ctaPill}>
                      <Ionicons name="cart" size={13} color="#fff" />
                      <Text style={s.ctaPillText}>Order Now</Text>
                    </LinearGradient>
                  </Pressable>
                </Row>
                <Row gap={6}>
                  <View style={s.reactionPill}>
                    <Ionicons name="heart-outline" size={14} color={colors.pink} />
                    <Text style={s.reactionText}>{l.ratingCount + 6}</Text>
                  </View>
                  <View style={s.reactionPill}>
                    <Ionicons name="chatbubble-outline" size={13} color="#5E556B" />
                    <Text style={s.reactionText}>11</Text>
                  </View>
                </Row>
              </Row>
            </Pressable>
          ))}
      </ScrollView>

      {/* Floating Gradient "✎ Post" Pill above dock */}
      <Pressable onPress={() => router.push("/new-post")} style={({ pressed }) => [s.fabPillWrap, pressed && { opacity: 0.88 }]}>
        <LinearGradient colors={["#F43F85", "#8B2D9B"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.fabPill}>
          <Ionicons name="pencil" size={15} color="#fff" />
          <Text style={{ color: "#fff", fontWeight: "800", fontSize: 14 }}>Post</Text>
        </LinearGradient>
      </Pressable>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  bellBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", position: "relative" },
  bellDot: { position: "absolute", top: 8, right: 9, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.pink },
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
  filterActive: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  filterActiveText: { color: "#fff", fontSize: 12.5, fontWeight: "800" },
  filterIdle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 8,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.line,
  },
  filterIdleText: { color: colors.ink, fontSize: 12.5, fontWeight: "700" },
  postCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 14,
    gap: 9,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  authorName: { fontSize: 14.5, fontWeight: "800", color: colors.ink },
  liveBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: colors.pink, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#fff" },
  liveBadgeText: { color: "#fff", fontSize: 10.5, fontWeight: "800" },
  headline: { fontSize: 15.5, fontWeight: "900", letterSpacing: -0.2 },
  bodyText: { fontSize: 13, lineHeight: 18.5, color: "#3A3347" },
  sideThumb: { width: 88, height: 76, borderRadius: 14, backgroundColor: "#F6EFF8" },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FBF7FC",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginTop: 2,
  },
  metaPillText: { fontSize: 11.5, fontWeight: "700", color: colors.ink, flex: 1 },
  ctaPill: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  ctaPillText: { color: "#fff", fontSize: 12.5, fontWeight: "800" },
  pricePill: { backgroundColor: "#FFF3E0", paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999 },
  pricePillText: { color: "#C2410C", fontSize: 12.5, fontWeight: "800" },
  reactionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#FAF7FC",
  },
  reactionText: { fontSize: 12.5, fontWeight: "700", color: colors.ink },
  fabPillWrap: { position: "absolute", bottom: 92, right: 16 },
  fabPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
