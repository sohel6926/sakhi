import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { Avatar, Badge, Button, Card, Chip, Empty, H2, Loading, Note, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { colors } from "@/lib/theme";
import type { FriendsOverview, MemberProfile } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

export default function FriendsScreen() {
  const [tab, setTab] = useState<"friends" | "requests" | "discover">("friends");
  const { data, loading, reload } = useApi<FriendsOverview>("/friends");

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  async function sendRequest(m: MemberProfile) {
    try {
      await api(`/friends/${m.id}/request`, { method: "POST" });
      await reload();
    } catch (e) {
      handleError(e);
    }
  }

  async function acceptRequest(m: MemberProfile) {
    try {
      await api(`/friends/${m.id}/accept`, { method: "POST" });
      showAlert("You're now friends 🎉", `You and ${m.name} are now in each other's Friends Circle.`);
      await reload();
    } catch (e) {
      handleError(e);
    }
  }

  async function declineOrCancel(m: MemberProfile) {
    try {
      await api(`/friends/${m.id}/decline`, { method: "POST" });
      await reload();
    } catch (e) {
      handleError(e);
    }
  }

  async function messageFriend(m: MemberProfile) {
    try {
      await api("/activity/contact", {
        method: "POST",
        body: {
          category: "CONTACT",
          title: `Messaged ${m.name}`,
          subtitle: `Started a chat with ${m.name} (${m.tower})`,
          withWho: m.name,
          withTower: m.tower,
          route: `/member-detail?id=${m.id}`,
        },
      });
      showAlert("Message Sent 💬", `Your message to ${m.name} has been sent.`);
    } catch (e) {
      handleError(e);
    }
  }

  const friends = data?.friends ?? [];
  const incoming = data?.incoming ?? [];
  const sent = data?.sent ?? [];
  const discover = data?.discover ?? [];
  const reqCount = incoming.length + sent.length;

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading && !data}>
      <Row style={{ flexWrap: "wrap" }}>
        <Chip label={`👯‍♀️ My Friends (${friends.length})`} active={tab === "friends"} onPress={() => setTab("friends")} />
        <Chip label={`📩 Requests (${reqCount})`} active={tab === "requests"} onPress={() => setTab("requests")} />
        <Chip label={`✨ Discover (${discover.length})`} active={tab === "discover"} onPress={() => setTab("discover")} />
      </Row>

      {loading && !data ? <Loading /> : null}

      {tab === "friends" ? (
        <>
          <Note tone="pink">Your mutual friends circle — only people who have accepted your request (or whose request you accepted) appear here.</Note>
          {friends.length === 0 ? (
            <Empty emoji="👯‍♀️" text="No friends in your circle yet. Accept a request or add neighbours you meet!" />
          ) : (
            friends.map((m) => (
              <MemberCard
                key={m.id}
                m={m}
                actions={
                  <Row gap={8}>
                    <Button title="💬 Message" small kind="secondary" onPress={() => messageFriend(m)} />
                    <Button title="View Profile" small kind="ghost" onPress={() => router.push({ pathname: "/member-detail", params: { id: m.id } })} />
                  </Row>
                }
              />
            ))
          )}
        </>
      ) : null}

      {tab === "requests" ? (
        <>
          <H2>Incoming Friend Requests ({incoming.length})</H2>
          {incoming.length === 0 ? (
            <Small>No pending incoming friend requests right now.</Small>
          ) : (
            incoming.map((m) => (
              <MemberCard
                key={m.id}
                m={m}
                actions={
                  <Row gap={8}>
                    <Button title="✓ Accept" small onPress={() => acceptRequest(m)} />
                    <Button title="Decline" small kind="ghost" onPress={() => declineOrCancel(m)} />
                  </Row>
                }
              />
            ))
          )}

          <H2 style={{ marginTop: 8 }}>Sent Requests ({sent.length})</H2>
          <Small>They will become your friend only after they accept your request.</Small>
          {sent.length === 0 ? (
            <Small>You haven't sent any pending requests.</Small>
          ) : (
            sent.map((m) => (
              <MemberCard
                key={m.id}
                m={m}
                actions={
                  <Row gap={8}>
                    <Badge label="⏳ Request Sent" tone="amber" />
                    <Button title="Cancel" small kind="ghost" onPress={() => declineOrCancel(m)} />
                  </Row>
                }
              />
            ))
          )}
        </>
      ) : null}

      {tab === "discover" ? (
        <>
          <Note tone="purple">Verified women in your society & nearby communities. See how many common friends you share!</Note>
          {discover.length === 0 ? (
            <Empty emoji="🌸" text="You've connected with everyone here! Check Requests or My Friends." />
          ) : (
            discover.map((m) => (
              <MemberCard
                key={m.id}
                m={m}
                actions={
                  <Row gap={8}>
                    <Button title="＋ Add Friend" small onPress={() => sendRequest(m)} />
                    <Button title="View Profile" small kind="ghost" onPress={() => router.push({ pathname: "/member-detail", params: { id: m.id } })} />
                  </Row>
                }
              />
            ))
          )}
        </>
      ) : null}
    </Screen>
  );
}

function MemberCard({ m, actions }: { m: MemberProfile; actions: React.ReactNode }) {
  return (
    <Card onPress={() => router.push({ pathname: "/member-detail", params: { id: m.id } })}>
      <Row gap={12} style={{ alignItems: "flex-start" }}>
        <Avatar name={m.name} size={46} tone="purple" showPhoto />
        <View style={{ flex: 1, gap: 3 }}>
          <Row gap={6}>
            <Text style={{ fontWeight: "700", fontSize: 15, color: colors.ink }}>{m.name}</Text>
            {m.verified ? <Badge label="✔ Verified" tone="green" /> : null}
          </Row>
          <Small>
            {m.occupation ? `${m.occupation} · ` : ""}
            {m.tower}, {m.community}
          </Small>
          {m.commonFriends.length > 0 ? (
            <Small style={{ color: colors.pinkDark, fontWeight: "600" }}>
              👥 {m.commonFriends.length} common friend{m.commonFriends.length > 1 ? "s" : ""}: {m.commonFriends.map((c) => c.name.split(" ")[0]).join(", ")}
            </Small>
          ) : (
            <Small>No common friends yet</Small>
          )}
          {m.hobbies?.length ? (
            <Row style={{ flexWrap: "wrap", marginTop: 2 }}>
              {m.hobbies.slice(0, 3).map((h) => (
                <Badge key={h} label={h} tone="pink" />
              ))}
            </Row>
          ) : null}
        </View>
      </Row>
      <View style={{ marginTop: 4 }}>{actions}</View>
    </Card>
  );
}
