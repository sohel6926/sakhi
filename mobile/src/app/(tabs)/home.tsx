import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Pressable, Share, Text, View } from "react-native";
import { Avatar, Badge, Button, Card, GradientCard, H1, Note, P, Row, Screen, SectionHeader, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, eventDate, formatTower, gradients, rupees, timeAgo } from "@/lib/theme";
import type { EventItem, FriendsOverview, Post, Urgent } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const QUICK = [
  { emoji: "🎉", label: "Kitty & Events", to: "/events" },
  { emoji: "🌤️", label: "Weekend Plans", to: "/events?tab=weekend" },
  { emoji: "🛍️", label: "Bazaar", to: "/bazaar" },
  { emoji: "🧵", label: "Services", to: "/help" },
  { emoji: "🆘", label: "Urgent", to: "/help?tab=urgent" },
  { emoji: "🤖", label: "AI Studio", to: "/ai" },
  { emoji: "🏆", label: "Leaderboard", to: "/leaderboard" },
  { emoji: "💎", label: "Plans", to: "/plans" },
];

const URGENT_EMOJI: Record<string, string> = { GAS: "🔥", MEDICINE: "💊", RIDE: "🚗", ESSENTIALS: "🥛", POWER: "🔌", CHILD: "👶", BLOOD: "🩸", PET: "🐕", OTHER: "🆘" };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning 🌸" : h < 17 ? "Good afternoon ☀️" : "Good evening 🌙";
}

export default function Home() {
  const { me } = useSession();
  const feed = useApi<Post[]>("/feed");
  const events = useApi<EventItem[]>("/events");
  const urgent = useApi<Urgent[]>("/urgent");
  const friendsData = useApi<FriendsOverview>("/friends");
  const nearbyData = useApi<{ totalSocieties: number; openEvents: number; shops: number }>("/nearby");
  const [promoIdx, setPromoIdx] = useState(0);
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

  return (
    <Screen onRefresh={() => (feed.reload(), events.reload(), urgent.reload())} refreshing={feed.loading && !!feed.data}>
      <Row style={{ justifyContent: "space-between" }}>
        <Pressable onPress={() => router.push("/me")} style={({ pressed }) => [{ opacity: pressed ? 0.75 : 1 }]}>
          <Row gap={10}>
            <Avatar name={me?.name} size={44} />
            <View>
              <Small>{greeting()}</Small>
              <H1 style={{ fontSize: 20 }}>{me?.name}</H1>
            </View>
          </Row>
        </Pressable>
        <Pressable onPress={() => router.push("/new-post")} style={{ backgroundColor: colors.pink, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 }}>
          <Text style={{ color: "#fff", fontWeight: "700" }}>＋ Post</Text>
        </Pressable>
      </Row>

      <Note tone="pink">📍 {me?.community?.name}, {me?.community?.area} · {me?.community?.sakhis} sakhis</Note>

      {me?.verification !== "VERIFIED" ? (
        <Note tone="amber">⏳ Verification in progress. Selling, hosting and urgent help unlock when it's done.</Note>
      ) : null}

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {QUICK.map((q) => (
          <Pressable key={q.label} onPress={() => router.push(q.to as any)} style={{ width: "22.6%", alignItems: "center", gap: 4, backgroundColor: "#fff", borderRadius: 16, paddingVertical: 12, borderWidth: 1, borderColor: colors.line }}>
            <Text style={{ fontSize: 24 }}>{q.emoji}</Text>
            <Text style={{ fontSize: 11, fontWeight: "600", color: colors.ink }}>{q.label}</Text>
          </Pressable>
        ))}
      </View>

      <Row gap={10}>
        <Button
          title={`👯‍♀️ Friends Circle${friendsData.data?.incoming.length ? ` (${friendsData.data.incoming.length} new)` : ""}`}
          small
          kind="secondary"
          style={{ flex: 1 }}
          onPress={() => router.push("/friends")}
        />
        <Button
          title="📋 My Activity"
          small
          kind="secondary"
          style={{ flex: 1 }}
          onPress={() => router.push("/activity")}
        />
      </Row>

      {live ? (
        <Card style={{ borderColor: colors.red, borderWidth: 1.5 }}>
          <Badge label={`🔴 LIVE · ${timeAgo(live.createdAt)}`} tone="red" />
          <Text style={{ fontWeight: "700", fontSize: 15 }}>
            {live.requester.name} ({formatTower(live.requester.tower)}) needs help {URGENT_EMOJI[live.category]}
          </Text>
          <P muted>"{live.note}"</P>
          <Row>
            <Button title="I can help" small onPress={() => help(live)} />
            <Small>{live.responders} responding</Small>
          </Row>
        </Card>
      ) : (
        <GradientCard colors={gradients.urgent} onPress={() => router.push("/help?tab=urgent")}>
          <Text style={{ color: "#fff", fontWeight: "800", fontSize: 16 }}>🆘 Need something urgently?</Text>
          <Text style={{ color: "#fff" }}>Gas cylinder · Medicine · Ride · Milk · Inverter</Text>
        </GradientCard>
      )}

      {nextEvent ? (
        <Card onPress={() => router.push({ pathname: "/event-detail", params: { id: nextEvent.id } })}>
          <Row gap={12}>
            <View style={{ backgroundColor: colors.pinkSoft, borderRadius: 12, padding: 8, alignItems: "center", width: 54 }}>
              <Text style={{ fontWeight: "800", fontSize: 18, color: colors.pink }}>{eventDate(nextEvent.startsAt).day}</Text>
              <Text style={{ fontSize: 11, fontWeight: "700", color: colors.pink }}>{eventDate(nextEvent.startsAt).month}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "700", fontSize: 15 }}>
                {nextEvent.title} {nextEvent.emoji}
              </Text>
              <Small>
                {nextEvent.venue} · {eventDate(nextEvent.startsAt).time} · {nextEvent.pricePerHead ? `${rupees(nextEvent.pricePerHead)}/head` : "Free"}
              </Small>
              <Small style={{ color: colors.green }}>
                {nextEvent.going} going · {nextEvent.seatsLeft} seats left
              </Small>
            </View>
          </Row>
        </Card>
      ) : null}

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

      <Card style={{ backgroundColor: colors.purpleSoft, borderColor: "#E5D5F2" }} onPress={() => router.push("/nearby")}>
        <Row style={{ justifyContent: "space-between" }}>
          <Text style={{ fontWeight: "800", fontSize: 14, color: colors.ink }}>🏘️ Around you · within 5 km</Text>
          <Small style={{ color: colors.pink, fontWeight: "700" }}>See all ›</Small>
        </Row>
        <Row gap={8}>
          <View style={{ flex: 1, backgroundColor: "#fff", borderRadius: 12, paddingVertical: 10, alignItems: "center" }}>
            <Text style={{ fontWeight: "800", fontSize: 16, color: colors.purple }}>{nearbyData.data?.totalSocieties ?? 4}</Text>
            <Small>societies</Small>
          </View>
          <View style={{ flex: 1, backgroundColor: "#fff", borderRadius: 12, paddingVertical: 10, alignItems: "center" }}>
            <Text style={{ fontWeight: "800", fontSize: 16, color: colors.purple }}>{nearbyData.data?.openEvents ?? 3}</Text>
            <Small>open events</Small>
          </View>
          <View style={{ flex: 1, backgroundColor: "#fff", borderRadius: 12, paddingVertical: 10, alignItems: "center" }}>
            <Text style={{ fontWeight: "800", fontSize: 16, color: colors.purple }}>{nearbyData.data?.shops ?? 23}</Text>
            <Small>shops</Small>
          </View>
        </Row>
      </Card>

      <SectionHeader title="From your neighbours" />
      {feed.data?.map((p) => {
        const fst = p.author.id !== me?.id ? friendStatusFor(p.author.id) : null;
        return (
          <Card key={p.id} onPress={() => router.push({ pathname: "/post-detail", params: { id: p.id } })}>
            <Row>
              <Pressable onPress={() => p.author.id !== me?.id && router.push({ pathname: "/member-detail", params: { id: p.author.id } })}>
                <Avatar name={p.author.name} size={36} tone="purple" />
              </Pressable>
              <Pressable style={{ flex: 1 }} onPress={() => p.author.id !== me?.id && router.push({ pathname: "/member-detail", params: { id: p.author.id } })}>
                <Row gap={6}>
                  <Text style={{ fontWeight: "700" }}>{p.author.name}</Text>
                  {p.kind === "SELL" ? <Badge label="Seller" /> : null}
                  {p.author.verified ? <Text style={{ color: colors.green }}>✔</Text> : null}
                </Row>
                <Small>
                  {p.author.tower ? `${p.author.tower} · ` : ""}
                  {timeAgo(p.createdAt)}
                </Small>
              </Pressable>
              {fst === "NONE" ? (
                <Button title="＋ Add Friend" small kind="secondary" onPress={() => handleFriendTap(p.author.id)} />
              ) : fst === "SENT" ? (
                <Badge label="⏳ Sent" tone="amber" />
              ) : fst === "RECEIVED" ? (
                <Button title="✓ Accept" small onPress={() => handleFriendTap(p.author.id)} />
              ) : fst === "FRIEND" ? (
                <Badge label="👯‍♀️ Friend" tone="pink" />
              ) : null}
            </Row>
            <P>{p.text}</P>
            {p.emoji ? <Text style={{ fontSize: 48, textAlign: "center", backgroundColor: colors.amberSoft, borderRadius: 14, paddingVertical: 14 }}>{p.emoji}</Text> : null}
            <Row gap={16}>
              <Pressable onPress={() => like(p)} hitSlop={8}>
                <Text>
                  {p.likedByMe ? "❤️" : "🤍"} {p.likes}
                </Text>
              </Pressable>
              <Pressable onPress={() => router.push({ pathname: "/post-detail", params: { id: p.id } })} hitSlop={8}>
                <Text>💬 {p.comments}</Text>
              </Pressable>
              {p.price ? <Text style={{ color: colors.pink, fontWeight: "700" }}>🛍️ {rupees(p.price)}</Text> : null}
              <Pressable onPress={() => Share.share({ message: `${p.author.name} on Sakhi: ${p.text}` })} hitSlop={8} style={{ marginLeft: "auto" }}>
                <Text>↗ Share</Text>
              </Pressable>
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
