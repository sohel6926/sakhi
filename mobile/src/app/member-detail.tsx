import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";
import { Avatar, Badge, Button, Card, GradientCard, H1, H2, Loading, Note, P, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { colors, gradients, rupees, timeAgo } from "@/lib/theme";
import type { Listing, MemberProfile } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const BAZAAR_PHOTOS = {
  tiffin: require("../../assets/bazaar-tiffin.jpg"),
  earrings: require("../../assets/bazaar-earrings.jpg"),
  cake: require("../../assets/bazaar-cake.jpg"),
  pickle: require("../../assets/bazaar-pickle.jpg"),
  planter: require("../../assets/bazaar-planter.jpg"),
  tuition: require("../../assets/bazaar-tuition.jpg"),
};

function photoForListing(l: Listing) {
  const t = `${l.title} ${l.category}`.toLowerCase();
  if (t.includes("cake") || t.includes("bakery") || t.includes("cookie")) return BAZAAR_PHOTOS.cake;
  if (t.includes("pickle") || t.includes("avakaya") || t.includes("jar")) return BAZAAR_PHOTOS.pickle;
  if (t.includes("kundan") || t.includes("earring") || t.includes("jewel") || l.category === "FASHION") return BAZAAR_PHOTOS.earrings;
  if (t.includes("tuition") || t.includes("maths") || l.category === "TUITION") return BAZAAR_PHOTOS.tuition;
  if (t.includes("terracotta") || t.includes("planter") || l.category === "HANDMADE") return BAZAAR_PHOTOS.planter;
  return BAZAAR_PHOTOS.tiffin;
}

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

  const listings = m.listings ?? [];
  const posts = m.posts ?? [];
  const hasShop = listings.length > 0;

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading}>
      {/* Hero Profile Card with Real Photo */}
      <GradientCard colors={gradients.brand}>
        <Row gap={14}>
          <Avatar name={m.name} size={74} tone="amber" showPhoto />
          <View style={{ flex: 1, gap: 4 }}>
            <H1 style={{ color: "#fff" }}>{m.name}</H1>
            <Text style={{ color: "#fff", fontWeight: "600" }}>
              {m.occupation ? `${m.occupation} · ` : ""}
              {m.tower}
            </Text>
            <Text style={{ color: "rgba(255,255,255,0.92)" }}>📍 {m.community}</Text>
          </View>
        </Row>
        <Row style={{ marginTop: 6, flexWrap: "wrap" }} gap={6}>
          {m.verified ? <Badge label="✔ Verified Resident" tone="green" /> : null}
          {hasShop ? <Badge label="🛍️ Verified Seller" tone="amber" /> : null}
          {m.friendStatus === "FRIEND" ? <Badge label="👯‍♀️ In Your Friends Circle" tone="amber" /> : null}
          {m.friendStatus === "SENT" ? <Badge label="⏳ Request Sent" tone="amber" /> : null}
          {m.friendStatus === "RECEIVED" ? <Badge label="📩 Sent You a Request" tone="purple" /> : null}
        </Row>
      </GradientCard>

      {/* Friend Request & Message Actions */}
      {m.friendStatus === "NONE" ? (
        <Row gap={10}>
          <Button title="＋ Add Friend" onPress={sendRequest} style={{ flex: 1 }} />
          <Button title="💬 Message" kind="secondary" onPress={messageMember} />
        </Row>
      ) : null}

      {m.friendStatus === "SENT" ? (
        <Card>
          <Note tone="amber">⏳ Friend request sent! You both become friends once {m.name.split(" ")[0]} accepts.</Note>
          <Row gap={10}>
            <Button title="Cancel Request" kind="ghost" onPress={declineOrCancel} style={{ flex: 1 }} />
            <Button title="💬 Message" kind="secondary" onPress={messageMember} />
          </Row>
        </Card>
      ) : null}

      {m.friendStatus === "RECEIVED" ? (
        <Card>
          <Note tone="purple">📩 {m.name} sent you a friend request!</Note>
          <Row gap={10}>
            <Button title="Accept Friend Request" onPress={accept} style={{ flex: 1 }} />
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

      {/* Bio & Interests */}
      <Card>
        <H2>About {m.name.split(" ")[0]}</H2>
        {m.bio ? <P>{m.bio}</P> : <Small>Verified neighbour at {m.community} ({m.tower}).</Small>}
        {(m.hometown || m.lifeStage || m.languages?.length) ? (
          <Row style={{ flexWrap: "wrap", marginTop: 4 }} gap={6}>
            {m.hometown ? <Badge label={`📍 From ${m.hometown}`} tone="grey" /> : null}
            {m.lifeStage ? <Badge label={m.lifeStage} tone="purple" /> : null}
            {m.languages?.length ? <Badge label={`🗣️ ${m.languages.join(", ")}`} tone="grey" /> : null}
          </Row>
        ) : null}
      </Card>

      {m.hobbies?.length ? (
        <Card>
          <H2>Hobbies & Interests</H2>
          <Row style={{ flexWrap: "wrap" }} gap={6}>
            {m.hobbies.map((h) => (
              <Badge key={h} label={h} tone="pink" />
            ))}
          </Row>
        </Card>
      ) : null}

      {/* Dealer / Seller Shop & All Listed Products */}
      {hasShop ? (
        <Card style={{ gap: 12 }}>
          <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
            <View style={{ flex: 1, gap: 3 }}>
              <Row gap={6}>
                <Ionicons name="storefront" size={18} color={colors.pinkDark} />
                <H2>{m.storeName ?? `${m.name.split(" ")[0]}'s Shop`}</H2>
              </Row>
              {m.aboutStore ? <Small>{m.aboutStore}</Small> : <Small>Shop run inside {m.community} · {m.tower}</Small>}
            </View>
            <Badge label={`${listings.length} products`} tone="purple" />
          </Row>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {listings.map((l) => (
              <Pressable
                key={l.id}
                onPress={() => router.push({ pathname: "/listing-detail", params: { id: l.id } })}
                style={{
                  width: "48%",
                  backgroundColor: "#FFF9FC",
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: colors.line,
                  overflow: "hidden",
                }}
              >
                <Image
                  source={l.photos?.[0]?.imageUri ? { uri: l.photos[0].imageUri } : photoForListing(l)}
                  style={{ width: "100%", height: 112 }}
                  resizeMode="cover"
                />
                <View style={{ padding: 9, gap: 4 }}>
                  <Text style={{ fontWeight: "800", fontSize: 13.5, color: colors.ink }} numberOfLines={2}>
                    {l.title}
                  </Text>
                  <Row style={{ justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ fontWeight: "900", fontSize: 14, color: colors.pinkDark }}>
                      {rupees(l.price)}
                      {l.unit ? <Text style={{ fontSize: 10.5, fontWeight: "500", color: colors.muted }}>/{l.unit}</Text> : null}
                    </Text>
                    <Small>⭐ {l.rating.toFixed(1)}</Small>
                  </Row>
                  <Text style={{ fontSize: 11.5, fontWeight: "800", color: colors.pinkDark, marginTop: 2 }}>
                    View Product ›
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </Card>
      ) : null}

      {/* Service Provider Card if she offers services */}
      {m.service ? (
        <Card>
          <Row style={{ justifyContent: "space-between" }}>
            <H2>Home Services Offered</H2>
            <Badge label={m.service.category} tone="purple" />
          </Row>
          <Text style={{ fontWeight: "800", fontSize: 15, color: colors.ink }}>{m.service.name}</Text>
          <Small>
            ⭐ {m.service.rating.toFixed(1)} · {m.service.jobs} jobs · {m.service.priceNote ?? "Verified neighbour service"}
          </Small>
          <Row gap={8}>
            <Button
              title="View Service"
              small
              kind="secondary"
              style={{ flex: 1 }}
              onPress={() => router.push({ pathname: "/service-detail", params: { id: m.service!.id } })}
            />
            <Button
              title="Book Now"
              small
              style={{ flex: 1 }}
              onPress={() => router.push({ pathname: "/service-book", params: { id: m.service!.id } })}
            />
          </Row>
        </Card>
      ) : null}

      {/* Community Posts by this Member */}
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <H2>Posts by {m.name.split(" ")[0]} ({posts.length})</H2>
        </Row>
        {posts.length === 0 ? (
          <Small>No public posts yet.</Small>
        ) : (
          posts.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => router.push({ pathname: "/post-detail", params: { id: p.id } })}
              style={{
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: colors.line,
                gap: 4,
              }}
            >
              <Row style={{ justifyContent: "space-between" }}>
                <Badge label={p.kind} tone="grey" />
                <Small>{timeAgo(p.createdAt)}</Small>
              </Row>
              <Text style={{ color: colors.ink, fontSize: 13.5, lineHeight: 19 }} numberOfLines={3}>
                {p.text}
              </Text>
              <Small style={{ color: colors.pinkDark, fontWeight: "700" }}>
                ❤️ {p.likes} · 💬 {p.comments} comments ›
              </Small>
            </Pressable>
          ))
        )}
      </Card>

      {/* Common Friends */}
      <Card>
        <H2>Common Friends ({m.commonFriends.length})</H2>
        {m.commonFriends.length === 0 ? (
          <Small>No mutual friends yet — be the first to connect!</Small>
        ) : (
          m.commonFriends.map((cf) => (
            <Row key={cf.id} gap={10} style={{ paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.line }}>
              <Avatar name={cf.name} size={38} showPhoto />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "700", color: colors.ink }}>{cf.name}</Text>
                <Small>{cf.tower}</Small>
              </View>
              <Button title="View" small kind="ghost" onPress={() => router.push({ pathname: "/member-detail", params: { id: cf.id } })} />
            </Row>
          ))
        )}
      </Card>
    </Screen>
  );
}
