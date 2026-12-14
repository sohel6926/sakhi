import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HamburgerMenuButton } from "@/components/AppMenu";
import { WavyTopBackdrop } from "@/components/AuthHeader";
import { Avatar, Row, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, gradients, timeAgo } from "@/lib/theme";
import type { ActivityItem, FriendsOverview } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

type MsgTab = "ALL" | "REQUESTS" | "ARCHIVED";

const CHANNEL_ROWS = [
  { id: "ch_tower", title: "Tower Residents", sub: "Meeting at 6 PM in the clubhouse lobby.", time: "10:30 AM", count: 5, icon: "people" as const, color: colors.purple, bg: colors.purpleSoft, to: "/friends" },
  { id: "ch_events", title: "Events Updates", sub: "Saree & Chai Evening + Food Fest details", time: "Yesterday", count: 0, icon: "calendar" as const, color: colors.pinkDark, bg: colors.pinkSoft, to: "/events" },
  { id: "ch_announce", title: "Community Announcements", sub: "Society maintenance & weekend updates", time: "Yesterday", count: 0, icon: "megaphone" as const, color: colors.purple, bg: "#F3E8FF", to: "/posts" },
  { id: "ch_bazaar", title: "Bazaar Deals", sub: "Fresh homestyle tiffin, cakes & handicrafts", time: "Mon", count: 0, icon: "bag-handle" as const, color: "#D97706", bg: colors.amberSoft, to: "/bazaar" },
  { id: "ch_ai", title: "AI Studio", sub: "Caption & pricing suggestions ready ✨", time: "Mon", count: 0, icon: "hardware-chip" as const, color: "#4F46E5", bg: "#E0E7FF", to: "/ai" },
];

export default function MessagesTab() {
  const { me } = useSession();
  const [tab, setTab] = useState<MsgTab>("ALL");
  const [q, setQ] = useState("");
  const friends = useApi<FriendsOverview>("/friends");
  const activity = useApi<{ items: ActivityItem[] }>("/activity");

  useFocusEffect(
    useCallback(() => {
      friends.reload();
      activity.reload();
    }, [])
  );

  async function accept(id: string, name: string) {
    try {
      await api(`/friends/${id}/accept`, { method: "POST" });
      showAlert("Connected 🎉", `${name} added to your chats & Friends Circle.`);
      friends.reload();
    } catch (e) {
      handleError(e);
    }
  }

  const friendList = friends.data?.friends ?? [];
  const incoming = friends.data?.incoming ?? [];
  const needle = q.trim().toLowerCase();

  const chats = [
    ...friendList.map((f, idx) => ({
      id: f.id,
      name: f.name,
      sub: f.occupation ? `${f.occupation} · ${f.tower}` : `${f.tower}, ${f.community}`,
      time: idx === 0 ? "2:36 PM" : "1:20 PM",
      unread: idx === 0 ? 2 : idx === 1 ? 1 : 0,
      online: idx < 2,
    })),
    ...(activity.data?.items ?? [])
      .filter((i) => i.category === "CONTACT" && i.withWho && !friendList.some((f) => f.name === i.withWho))
      .slice(0, 3)
      .map((i) => ({
        id: i.id,
        name: i.withWho!,
        sub: i.subtitle ?? i.title,
        time: timeAgo(i.createdAt),
        unread: 0,
        online: false,
      })),
  ].filter((c) => !needle || c.name.toLowerCase().includes(needle) || c.sub.toLowerCase().includes(needle));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FBF3F8" }} edges={["top"]}>
      <WavyTopBackdrop height={145} />

      {/* Fixed Header */}
      <Row style={{ justifyContent: "space-between", paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6 }}>
        <Row gap={10}>
          <Pressable onPress={() => router.push("/me")} hitSlop={8}>
            <Avatar name={me?.name} size={42} />
          </Pressable>
          <Text style={{ fontSize: 22, fontWeight: "900", color: colors.ink, letterSpacing: -0.4 }}>Messages</Text>
        </Row>
        <Row gap={8}>
          <Pressable onPress={() => router.push("/friends")} hitSlop={8}>
            <Ionicons name="person-add-outline" size={22} color={colors.ink} />
          </Pressable>
          <Pressable onPress={() => router.push("/activity")} hitSlop={8}>
            <Ionicons name="notifications-outline" size={22} color={colors.ink} />
          </Pressable>
          <HamburgerMenuButton />
        </Row>
      </Row>

      {/* Sticky Search */}
      <View style={{ paddingHorizontal: 14, paddingBottom: 8 }}>
        <View style={s.searchBox}>
          <Ionicons name="search" size={18} color="#7A7486" />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search messages, people..."
            placeholderTextColor="#9A93A5"
            style={s.searchInput}
          />
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 14, paddingTop: 4, gap: 12, paddingBottom: 105 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={friends.loading && !friends.data} onRefresh={() => (friends.reload(), activity.reload())} tintColor={colors.pink} />}
      >

        {/* Filter Pills */}
        <Row gap={8}>
          {[
            { key: "ALL" as const, icon: "chatbubbles" as const, label: "All Chats", count: 0 },
            { key: "REQUESTS" as const, icon: "person-add-outline" as const, label: "Requests", count: incoming.length },
            { key: "ARCHIVED" as const, icon: "archive-outline" as const, label: "Channels", count: 0 },
          ].map((item) => {
            const active = tab === item.key;
            return (
              <Pressable key={item.key} onPress={() => setTab(item.key)} style={{ flex: 1 }}>
                {active ? (
                  <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.pillActive}>
                    <Ionicons name={item.icon} size={14} color="#fff" />
                    <Text style={s.pillActiveText}>{item.label}</Text>
                  </LinearGradient>
                ) : (
                  <View style={s.pillIdle}>
                    <Ionicons name={item.icon} size={14} color={colors.ink} />
                    <Text style={s.pillIdleText}>{item.label}</Text>
                    {item.count > 0 ? (
                      <View style={s.countDot}>
                        <Text style={s.countDotText}>{item.count}</Text>
                      </View>
                    ) : null}
                  </View>
                )}
              </Pressable>
            );
          })}
        </Row>

        {tab === "REQUESTS" ? (
          <View style={s.listCard}>
            {incoming.length === 0 ? (
              <Small style={{ textAlign: "center", padding: 18 }}>No pending chat/friend requests right now.</Small>
            ) : (
              incoming.map((m) => (
                <View key={m.id} style={s.chatRow}>
                  <Avatar name={m.name} size={46} showPhoto />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={s.chatName}>{m.name}</Text>
                    <Small>
                      {m.tower} · {m.community}
                    </Small>
                  </View>
                  <Pressable onPress={() => accept(m.id, m.name)}>
                    <LinearGradient colors={gradients.brand} style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999 }}>
                      <Text style={{ color: "#fff", fontWeight: "800", fontSize: 12 }}>Accept</Text>
                    </LinearGradient>
                  </Pressable>
                </View>
              ))
            )}
          </View>
        ) : (
          <View style={s.listCard}>
            {tab === "ALL" &&
              chats.map((c, idx) => (
                <Pressable
                  key={c.id}
                  onPress={() => router.push({ pathname: "/member-detail", params: { id: c.id } })}
                  style={[s.chatRow, idx === 0 && { backgroundColor: "#FEF3F8" }]}
                >
                  <View style={{ position: "relative" }}>
                    <Avatar name={c.name} size={46} showPhoto />
                    <View style={[s.onlineDot, { backgroundColor: c.online ? colors.green : "#CBD5E1" }]} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={s.chatName}>{c.name}</Text>
                    <Small numberOfLines={1}>{c.sub}</Small>
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 4 }}>
                    <Small style={{ fontSize: 11 }}>{c.time}</Small>
                    {c.unread > 0 ? (
                      <View style={s.unreadBadge}>
                        <Text style={s.unreadText}>{c.unread}</Text>
                      </View>
                    ) : null}
                  </View>
                </Pressable>
              ))}

            {CHANNEL_ROWS.map((ch) => (
              <Pressable key={ch.id} onPress={() => router.push(ch.to as any)} style={s.chatRow}>
                <View style={[s.chIcon, { backgroundColor: ch.bg }]}>
                  <Ionicons name={ch.icon} size={22} color={ch.color} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={s.chatName}>{ch.title}</Text>
                  <Small numberOfLines={1}>{ch.sub}</Small>
                </View>
                <View style={{ alignItems: "flex-end", gap: 4 }}>
                  <Small style={{ fontSize: 11 }}>{ch.time}</Small>
                  {ch.count > 0 ? (
                    <View style={s.unreadBadge}>
                      <Text style={s.unreadText}>{ch.count}</Text>
                    </View>
                  ) : null}
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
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
  pillActive: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, borderRadius: 999, paddingVertical: 9 },
  pillActiveText: { color: "#fff", fontSize: 12, fontWeight: "800" },
  pillIdle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderRadius: 999,
    paddingVertical: 9,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: colors.line,
  },
  pillIdleText: { color: colors.ink, fontSize: 12, fontWeight: "700" },
  countDot: { backgroundColor: colors.pink, minWidth: 17, height: 17, borderRadius: 9, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  countDotText: { color: "#fff", fontSize: 10, fontWeight: "800" },
  listCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
  },
  chatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F7EFFA",
  },
  onlineDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#fff",
  },
  chatName: { fontSize: 14.5, fontWeight: "800", color: colors.ink },
  unreadBadge: { backgroundColor: colors.pink, width: 20, height: 20, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  unreadText: { color: "#fff", fontSize: 11, fontWeight: "800" },
  chIcon: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
});
