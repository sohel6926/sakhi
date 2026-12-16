import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, RefreshControl, ScrollView, Share, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HamburgerMenuButton } from "@/components/AppMenu";
import { WavyTopBackdrop } from "@/components/AuthHeader";
import { Avatar, Badge, Button, Card, Chip, GradientCard, H1, Row, SectionHeader, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, gradients, rupees } from "@/lib/theme";
import type { FriendsOverview } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

type ScoreDetail = { thisWeek: { action: string; count: number; points: number }[] };

const ACTION_LABEL: Record<string, string> = {
  URGENT_HELP_CONFIRMED: "🆘 Urgent helps",
  REFERRAL_VERIFIED: "💬 Referrals",
  HOSTED_EVENT: "🎉 Hosted events",
  WELCOMED_NEWCOMER: "👋 Welcomed newcomers",
  COURSE_COMPLETED: "📚 Courses",
  ORDER_RATED_4PLUS: "🛍️ Orders rated 4★+",
  ATTENDED_EVENT: "🎊 Events attended",
  SERVICE_REVIEWED: "🧵 Services reviewed",
  POST: "💬 Posts",
  NO_SHOW: "⚠️ No-shows",
  LATE_RETURN: "⚠️ Late returns",
};

const TIERS = ["🌱", "🥉", "🥈", "🥇", "💎"];

export default function MeTab() {
  const { me, refresh, signOut } = useSession();
  const detail = useApi<ScoreDetail>("/me/score");
  const friendsApi = useApi<FriendsOverview>("/friends");
  const [friendTab, setFriendTab] = useState<"incoming" | "sent" | "friends">("incoming");

  useFocusEffect(
    useCallback(() => {
      detail.reload();
      friendsApi.reload();
    }, [])
  );

  if (!me) return null;
  const weekTotal = detail.data?.thisWeek.reduce((n, r) => n + r.points, 0) ?? 0;
  const incoming = friendsApi.data?.incoming ?? [];
  const sent = friendsApi.data?.sent ?? [];
  const friends = friendsApi.data?.friends ?? [];

  async function acceptReq(userId: string, name: string) {
    try {
      await api(`/friends/${userId}/accept`, { method: "POST" });
      showAlert("You're now friends 🎉", `${name} is now in your Friends Circle.`);
      friendsApi.reload();
    } catch (e) {
      handleError(e);
    }
  }

  async function declineOrCancelReq(userId: string) {
    try {
      await api(`/friends/${userId}/decline`, { method: "POST" });
      friendsApi.reload();
    } catch (e) {
      handleError(e);
    }
  }

  function handleLogout() {
    showAlert("Log out of SheZone?", "You can sign back in anytime using your mobile number.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/welcome");
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <WavyTopBackdrop height={170} />

      {/* Fixed Header */}
      <Row gap={10} style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8 }}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
          hitSlop={8}
          style={{
            width: 34,
            height: 34,
            borderRadius: 17,
            backgroundColor: "rgba(255,255,255,0.92)",
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: "#F3E8F6",
          }}
        >
          <Ionicons name="chevron-back" size={19} color={colors.ink} />
        </Pressable>
        <Avatar name={me.name} size={50} />
        <View style={{ flex: 1 }}>
          <Row style={{ justifyContent: "space-between", gap: 6 }}>
            <Text style={{ fontSize: 20, fontWeight: "800", color: colors.ink, flex: 1 }} numberOfLines={1}>{me.name}</Text>
            <Button title="✏️ Edit" small kind="secondary" onPress={() => router.push("/profile?edit=1")} />
            <HamburgerMenuButton />
          </Row>
          <Small>
            {me.occupation ? `${me.occupation} · ` : ""}
            {me.community?.name}
          </Small>
          <Row style={{ marginTop: 4 }}>
            <Badge label={`${me.score.tier.emoji} ${me.score.tier.name} · ${me.score.score.toLocaleString("en-IN")} pts`} tone="amber" />
            {me.verification === "VERIFIED" ? <Badge label="✔ Verified" tone="green" /> : <Badge label="⏳ Verifying" tone="grey" />}
          </Row>
        </View>
      </Row>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingTop: 6, gap: 14, paddingBottom: 105 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={detail.loading} onRefresh={() => (refresh(), detail.reload(), friendsApi.reload())} tintColor={colors.pink} />}
      >

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <Small style={{ fontWeight: "700" }}>ABOUT & INTERESTS</Small>
          <Pressable onPress={() => router.push("/profile?edit=1")}>
            <Text style={{ color: colors.pink, fontWeight: "600", fontSize: 12 }}>Edit ›</Text>
          </Pressable>
        </Row>
        {me.profileDetails?.bio ? <Text style={{ color: colors.ink, lineHeight: 20 }}>{me.profileDetails.bio}</Text> : null}
        {(me.profileDetails?.age || me.profileDetails?.hometown || me.profileDetails?.education || me.profileDetails?.lifeStage || me.profileDetails?.diet || me.profileDetails?.fitness || me.profileDetails?.pets || me.profileDetails?.zodiac) ? (
          <Row style={{ flexWrap: "wrap" }}>
            {me.profileDetails?.age ? <Badge label={`🎂 ${me.profileDetails.age}`} tone="grey" /> : null}
            {me.profileDetails?.hometown ? <Badge label={`📍 From ${me.profileDetails.hometown}`} tone="grey" /> : null}
            {me.profileDetails?.education ? <Badge label={`🎓 ${me.profileDetails.education}`} tone="grey" /> : null}
            {me.profileDetails?.lifeStage ? <Badge label={me.profileDetails.lifeStage} tone="purple" /> : null}
            {me.profileDetails?.diet ? <Badge label={me.profileDetails.diet} tone="green" /> : null}
            {me.profileDetails?.fitness ? <Badge label={me.profileDetails.fitness} tone="amber" /> : null}
            {me.profileDetails?.pets ? <Badge label={me.profileDetails.pets} tone="pink" /> : null}
            {me.profileDetails?.zodiac ? <Badge label={me.profileDetails.zodiac} tone="purple" /> : null}
          </Row>
        ) : null}
        {me.profileDetails?.languages?.length ? (
          <Small>🗣️ Speaks: {me.profileDetails.languages.join(", ")}</Small>
        ) : null}
        {me.profileDetails?.hobbies?.length ? (
          <Row style={{ flexWrap: "wrap" }}>
            {me.profileDetails.hobbies.map((h) => (
              <Badge key={h} label={h} tone="pink" />
            ))}
          </Row>
        ) : null}
        {me.profileDetails?.lookingFor?.length ? (
          <Small>✨ Here for: {me.profileDetails.lookingFor.join(" · ")}</Small>
        ) : null}
        {me.profileDetails?.prompts?.map((p) => (
          <View key={p.question} style={{ backgroundColor: colors.bg, borderRadius: 10, padding: 10, gap: 2 }}>
            <Small style={{ fontWeight: "700", color: colors.pinkDark }}>{p.question}</Small>
            <Text style={{ color: colors.ink, fontSize: 13 }}>{p.answer}</Text>
          </View>
        ))}
        {!me.profileDetails?.bio && !me.profileDetails?.hobbies?.length && !me.profileDetails?.prompts?.length ? (
          <Small>Add your bio, hobbies & icebreakers so neighbours can get to know you (all optional).</Small>
        ) : null}
      </Card>

      <GradientCard colors={me.plan.tier === "FREE" ? gradients.brand : gradients.gold} onPress={() => router.push("/plans")}>
        <Row style={{ justifyContent: "space-between" }}>
          <View>
            <Text style={{ color: "#fff", fontSize: 12, fontWeight: "700" }}>YOUR PLAN</Text>
            <Text style={{ color: "#fff", fontSize: 20, fontWeight: "800" }}>
              {me.plan.tier === "PRO" ? "💎 " : me.plan.tier === "PLUS" ? "✨ " : "🌸 "}
              {me.plan.name}
            </Text>
            <Text style={{ color: "#fff" }}>
              {me.plan.tier === "FREE"
                ? "Free forever for community. Upgrade when you start selling."
                : `${me.plan.period === "YEARLY" ? "Yearly" : "Monthly"}${me.plan.expiresAt ? ` · renews ${new Date(me.plan.expiresAt).toLocaleDateString("en-IN")}` : ""}`}
            </Text>
          </View>
          <Text style={{ color: "#fff", fontSize: 22 }}>›</Text>
        </Row>
      </GradientCard>

      <Card>
        <Small>SAKHI SCORE · rolling 90 days</Small>
        <Text style={{ fontSize: 34, fontWeight: "900", color: colors.pink }}>{me.score.score.toLocaleString("en-IN")}</Text>
        <Row style={{ justifyContent: "space-between" }}>
          {TIERS.map((t) => (
            <Text key={t} style={{ fontSize: 20, opacity: t === me.score.tier.emoji ? 1 : 0.35 }}>
              {t}
            </Text>
          ))}
        </Row>
        {me.score.next ? (
          <Small>
            {me.score.next.pointsAway} pts to {me.score.next.emoji} {me.score.next.name}
          </Small>
        ) : (
          <Small>Top tier. Thank you for holding your society together 💎</Small>
        )}
      </Card>

      <SectionHeader title={`This week +${weekTotal}`} action="Leaderboard 🏆" onAction={() => router.push("/leaderboard")} />
      <Card>
        {detail.data?.thisWeek.length ? (
          detail.data.thisWeek.map((r) => (
            <Row key={r.action} style={{ justifyContent: "space-between" }}>
              <Text>
                {ACTION_LABEL[r.action] ?? r.action} × {r.count}
              </Text>
              <Text style={{ fontWeight: "700", color: r.points < 0 ? colors.red : colors.green }}>
                {r.points > 0 ? "+" : ""}
                {r.points}
              </Text>
            </Row>
          ))
        ) : (
          <Small>No points yet this week. Answering one urgent request is worth +50.</Small>
        )}
      </Card>

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <Small style={{ fontWeight: "700" }}>🛠️ MY SERVICE BUSINESS PROFILE</Small>
          {me.serviceProvider ? (
            <Badge
              label={me.serviceProvider.status === "APPROVED" ? "✔ Approved" : me.serviceProvider.status === "PENDING" ? "⏳ Pending" : "Rejected"}
              tone={me.serviceProvider.status === "APPROVED" ? "green" : me.serviceProvider.status === "PENDING" ? "amber" : "red"}
            />
          ) : null}
        </Row>
        {me.serviceProvider?.status === "APPROVED" ? (
          <>
            <Text style={{ fontWeight: "800", fontSize: 17, color: colors.ink }}>
              {me.serviceProvider.businessName} · {me.serviceProvider.category}
            </Text>
            <Small style={{ color: colors.ink }}>{me.serviceProvider.about}</Small>
            <Small style={{ color: colors.pinkDark, fontWeight: "700" }}>💰 Service Charge: {me.serviceProvider.serviceCharge}</Small>
            <Small>🕒 Available: {me.serviceProvider.availableDays.join(", ")} · {me.serviceProvider.hours}</Small>
            {me.serviceProvider.unavailableDays ? (
              <Small style={{ color: "#B45309" }}>⛔ Not Available: {me.serviceProvider.unavailableDays}</Small>
            ) : null}
            <Small>
              Status: {me.serviceProvider.availableNow ? "🟢 Currently Available" : "🔴 Paused / Unavailable"}
            </Small>
            <Row gap={8}>
              <Button title="⚙️ Service Dashboard" small onPress={() => router.push("/services")} />
              <Button title="📝 Post Update" small kind="secondary" onPress={() => router.push("/new-post")} />
            </Row>
          </>
        ) : me.serviceProvider?.status === "PENDING" ? (
          <>
            <Text style={{ fontWeight: "700", fontSize: 15, color: colors.ink }}>{me.serviceProvider.businessName}</Text>
            <Small>Your application ({me.serviceProvider.category}) is pending Admin approval. Once approved, your Business Profile and My Dashboard tab unlock.</Small>
          </>
        ) : (
          <>
            <Text style={{ fontWeight: "700", fontSize: 15, color: colors.ink }}>Offer Maid, Aya, Beautician or Tailoring Services</Text>
            <Small>Register with your pre-filled profile to get verified by Admin and manage your charges & availability.</Small>
            <Button title="🛠️ Register as Service Provider" small onPress={() => router.push("/service-register")} style={{ alignSelf: "flex-start" }} />
          </>
        )}
      </Card>

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <Small style={{ fontWeight: "700" }}>🏪 MY STORE ON SAKHI BAZAAR</Small>
          {me.store ? <Badge label={me.store.category} tone="purple" /> : null}
        </Row>
        {me.store ? (
          <>
            <Text style={{ fontWeight: "800", fontSize: 17, color: colors.ink }}>
              {me.store.emoji} {me.store.storeName}
            </Text>
            <Small style={{ color: colors.ink }}>{me.store.aboutStore}</Small>
            <Small>
              🕒 {me.store.hours} · {me.store.fulfillment === "DELIVERY" ? "🏠 In-gate delivery" : "🚶‍♀️ Pickup"}
              {me.store.upiId ? ` · 💳 ${me.store.upiId}` : ""}
            </Small>
            <Row gap={8}>
              <Button title="✏️ Edit Store" small kind="secondary" onPress={() => router.push("/create-store")} />
              <Button title="＋ Add Item" small onPress={() => router.push("/new-listing")} />
            </Row>
          </>
        ) : (
          <>
            <Text style={{ fontWeight: "700", fontSize: 15, color: colors.ink }}>Start your own home store in 2 minutes</Text>
            <Small>Sell homemade food, jewellery, tailoring, crafts, or tuition directly to neighbours with 0% commission.</Small>
            <Button title="🏪 Create a Store" small onPress={() => router.push("/create-store")} style={{ alignSelf: "flex-start" }} />
          </>
        )}
      </Card>

      <Card>
        <Small>VIRTUAL WALLET & EARNINGS</Small>
        <Text style={{ fontSize: 28, fontWeight: "900", color: colors.green }}>{rupees(me.earningsThisMonth.amount)}</Text>
        <Small>{me.earningsThisMonth.orders} orders · Withdrawals paid by Admin within 24 hours</Small>
        <Row gap={8}>
          <Button title="💳 Virtual Wallet & Withdraw" small onPress={() => router.push("/wallet")} />
          <Button title="＋ Add Item" small kind="secondary" onPress={() => router.push("/new-listing")} />
        </Row>
      </Card>

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <Text style={{ fontWeight: "700" }}>🎁 Rewards wallet</Text>
          <Text style={{ fontWeight: "800", color: colors.pink }}>{me.coins.toLocaleString("en-IN")} coins</Text>
        </Row>
        <Small>Redeem at local salons, cafés and boutiques.</Small>
      </Card>

      <Card>
        <Row style={{ justifyContent: "space-between", alignItems: "center" }}>
          <Small style={{ fontWeight: "700" }}>FRIENDS & REQUESTS</Small>
          <Pressable onPress={() => router.push("/friends")}>
            <Text style={{ color: colors.pinkDark, fontWeight: "700", fontSize: 12 }}>Manage All ›</Text>
          </Pressable>
        </Row>

        <Row style={{ flexWrap: "wrap" }} gap={6}>
          <Chip label={`📩 Added Me (${incoming.length})`} active={friendTab === "incoming"} onPress={() => setFriendTab("incoming")} />
          <Chip label={`⏳ I Added (${sent.length})`} active={friendTab === "sent"} onPress={() => setFriendTab("sent")} />
          <Chip label={`👯‍♀️ Friends (${friends.length})`} active={friendTab === "friends"} onPress={() => setFriendTab("friends")} />
        </Row>

        {friendTab === "incoming" ? (
          incoming.length === 0 ? (
            <Small>No pending incoming friend requests right now.</Small>
          ) : (
            incoming.map((m) => (
              <Row key={m.id} gap={10} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.line }}>
                <Pressable onPress={() => router.push({ pathname: "/member-detail", params: { id: m.id } })} style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
                  <Avatar name={m.name} size={40} showPhoto />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: "700", color: colors.ink }}>{m.name}</Text>
                    <Small>{m.tower}</Small>
                  </View>
                </Pressable>
                <Button title="Accept" small onPress={() => acceptReq(m.id, m.name)} />
                <Button title="Decline" small kind="ghost" onPress={() => declineOrCancelReq(m.id)} />
              </Row>
            ))
          )
        ) : friendTab === "sent" ? (
          sent.length === 0 ? (
            <Small>You haven't sent any pending friend requests.</Small>
          ) : (
            sent.map((m) => (
              <Row key={m.id} gap={10} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.line }}>
                <Pressable onPress={() => router.push({ pathname: "/member-detail", params: { id: m.id } })} style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
                  <Avatar name={m.name} size={40} showPhoto />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: "700", color: colors.ink }}>{m.name}</Text>
                    <Small>{m.tower} · Waiting for approval</Small>
                  </View>
                </Pressable>
                <Button title="Cancel" small kind="ghost" onPress={() => declineOrCancelReq(m.id)} />
              </Row>
            ))
          )
        ) : friends.length === 0 ? (
          <Small>No friends in your circle yet. Search & add neighbours from Home or Posts!</Small>
        ) : (
          friends.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => router.push({ pathname: "/member-detail", params: { id: m.id } })}
              style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.line }}
            >
              <Avatar name={m.name} size={40} showPhoto />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "700", color: colors.ink }}>{m.name}</Text>
                <Small>{m.occupation ? `${m.occupation} · ` : ""}{m.tower}</Small>
              </View>
              <Text style={{ color: colors.pinkDark, fontWeight: "700", fontSize: 12 }}>View ›</Text>
            </Pressable>
          ))
        )}
      </Card>

      {[
        { label: "📝 My Posts (View, Edit & Track)", onPress: () => router.push("/my-posts") },
        { label: "🛍️ My Products (Bazaar Listings & Boosts)", onPress: () => router.push("/my-products") },
        { label: "🛠️ My Services (Profile & Bookings)", onPress: () => router.push("/my-services") },
        { label: "👯‍♀️ My Friends Circle, Common Friends & Requests", onPress: () => router.push("/friends") },
        { label: "📋 My Activity (Events, Contacts & History)", onPress: () => router.push("/activity") },
        { label: "💬 Invite a neighbour · earn 40 pts", onPress: () => Share.share({ message: "Join me on SheZone, the women-only app for our society 🌸 https://shezone.in/app" }) },
        { label: "🛡️ Account, privacy & safety", onPress: () => router.push("/settings") },
      ].map((i) => (
        <Pressable key={i.label} onPress={i.onPress}>
          <Card>
            <Row style={{ justifyContent: "space-between" }}>
              <Text style={{ fontWeight: "600" }}>{i.label}</Text>
              <Text style={{ color: colors.muted }}>›</Text>
            </Row>
          </Card>
        </Pressable>
      ))}

      <Button title="🚪 Log Out" kind="secondary" onPress={handleLogout} />
      </ScrollView>
    </SafeAreaView>
  );
}
