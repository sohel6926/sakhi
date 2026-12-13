import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { Avatar, Badge, Button, Card, GradientCard, H1, H2, Loading, Note, P, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { colors, gradients } from "@/lib/theme";
import type { MemberProfile } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

export default function MemberDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: m, loading, reload } = useApi<MemberProfile>(`/members/${id}`);

  if (loading && !m) return <Screen><Loading /></Screen>;
  if (!m) return <Screen><P muted>Member profile not found.</P></Screen>;

  async function sendRequest() {
    if (!m) return;
    try {
      await api(`/friends/${m.id}/request`, { method: "POST" });
      showAlert("Friend Request Sent 💌", `${m.name} will see your request. You'll become friends once she accepts.`);
      await reload();
    } catch (e) {
      handleError(e);
    }
  }

  async function accept() {
    if (!m) return;
    try {
      await api(`/friends/${m.id}/accept`, { method: "POST" });
      showAlert("You're now friends 🎉", `${m.name} is now in your Friends Circle.`);
      await reload();
    } catch (e) {
      handleError(e);
    }
  }

  async function declineOrCancel() {
    if (!m) return;
    try {
      await api(`/friends/${m.id}/decline`, { method: "POST" });
      await reload();
    } catch (e) {
      handleError(e);
    }
  }

  async function messageMember() {
    if (!m) return;
    try {
      await api("/activity/contact", {
        method: "POST",
        body: {
          category: "CONTACT",
          title: `Messaged ${m.name}`,
          subtitle: `Started a conversation with ${m.name} (${m.tower})`,
          withWho: m.name,
          withTower: m.tower,
          route: `/member-detail?id=${m.id}`,
        },
      });
      showAlert("Message Sent 💬", `Your message to ${m.name} has been delivered.`);
    } catch (e) {
      handleError(e);
    }
  }

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading}>
      <GradientCard colors={gradients.brand}>
        <Row gap={14}>
          <Avatar name={m.name} size={62} tone="amber" showPhoto />
          <View style={{ flex: 1, gap: 4 }}>
            <H1 style={{ color: "#fff" }}>{m.name}</H1>
            <Text style={{ color: "#fff", fontWeight: "600" }}>
              {m.occupation ? `${m.occupation} · ` : ""}
              {m.tower}
            </Text>
            <Text style={{ color: "#fff" }}>📍 {m.community}</Text>
          </View>
        </Row>
        <Row style={{ marginTop: 4 }}>
          {m.verified ? <Badge label="✔ Verified Resident" tone="green" /> : null}
          {m.friendStatus === "FRIEND" ? <Badge label="👯‍♀️ In Your Friends Circle" tone="amber" /> : null}
          {m.friendStatus === "SENT" ? <Badge label="⏳ Request Sent" tone="amber" /> : null}
          {m.friendStatus === "RECEIVED" ? <Badge label="📩 Sent You a Request" tone="purple" /> : null}
        </Row>
      </GradientCard>

      {m.bio ? (
        <Card>
          <H2>About {m.name.split(" ")[0]}</H2>
          <P>{m.bio}</P>
        </Card>
      ) : null}

      {m.hobbies?.length ? (
        <Card>
          <H2>Hobbies & Interests</H2>
          <Row style={{ flexWrap: "wrap" }}>
            {m.hobbies.map((h) => (
              <Badge key={h} label={h} tone="pink" />
            ))}
          </Row>
        </Card>
      ) : null}

      <Card>
        <H2>Common Friends ({m.commonFriends.length})</H2>
        {m.commonFriends.length === 0 ? (
          <Small>No mutual friends yet — be the first to connect!</Small>
        ) : (
          m.commonFriends.map((cf) => (
            <Row key={cf.id} gap={10} style={{ paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.line }}>
              <Avatar name={cf.name} size={34} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "600" }}>{cf.name}</Text>
                <Small>{cf.tower}</Small>
              </View>
              <Button title="View" small kind="ghost" onPress={() => router.push({ pathname: "/member-detail", params: { id: cf.id } })} />
            </Row>
          ))
        )}
      </Card>

      {m.friendStatus === "NONE" ? (
        <Row gap={10}>
          <Button title="＋ Add Friend" onPress={sendRequest} style={{ flex: 1 }} />
          <Button title="💬 Message" kind="secondary" onPress={messageMember} />
        </Row>
      ) : null}

      {m.friendStatus === "SENT" ? (
        <Card>
          <Note tone="amber">⏳ Friend request sent! You both become friends once {m.name.split(" ")[0]} accepts your request.</Note>
          <Row gap={10}>
            <Button title="Cancel Request" kind="ghost" onPress={declineOrCancel} style={{ flex: 1 }} />
            <Button title="💬 Message" kind="secondary" onPress={messageMember} />
          </Row>
        </Card>
      ) : null}

      {m.friendStatus === "RECEIVED" ? (
        <Card>
          <Note tone="purple">📩 {m.name} sent you a friend request. Accept to add each other to your Friends Circle!</Note>
          <Row gap={10}>
            <Button title="✓ Accept Friend Request" onPress={accept} style={{ flex: 1 }} />
            <Button title="Decline" kind="ghost" onPress={declineOrCancel} />
          </Row>
        </Card>
      ) : null}

      {m.friendStatus === "FRIEND" ? (
        <Row gap={10}>
          <Button title="💬 Message Friend" onPress={messageMember} style={{ flex: 1 }} />
          <Button title="Friends Circle" kind="secondary" onPress={() => router.push("/friends")} />
        </Row>
      ) : null}
    </Screen>
  );
}
