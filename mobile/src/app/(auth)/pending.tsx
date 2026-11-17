import { router } from "expo-router";
import { Text, View } from "react-native";
import { Button, Card, H1, Note, P, Screen, Small } from "@/components/ui";
import { useSession } from "@/lib/session";

export default function Pending() {
  const { me } = useSession();
  const v = me?.verification;

  if (v === "HOLD") {
    return (
      <Screen edges={["top", "bottom"]}>
        <Text style={{ fontSize: 44, marginTop: 30 }}>⏸️</Text>
        <H1>Your account is on hold</H1>
        <Card>
          <Text style={{ fontWeight: "700" }}>Why</Text>
          <P>{me?.holdReason ?? "We couldn't complete your check."}</P>
        </Card>
        <P muted>Three ways back:</P>
        <Button title="Re-upload a clearer ID (2 min)" onPress={() => router.replace("/verify")} />
        <Button title="Video call a woman trust officer" kind="secondary" onPress={() => router.replace("/verify")} />
        <Button title="Ask my RWA to confirm me" kind="ghost" onPress={() => router.replace("/verify")} />
        <Note>Your account is paused, not deleted. Nothing you wrote is public. Data is kept 30 days for appeal, then removed.</Note>
      </Screen>
    );
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ alignItems: "center", gap: 10, marginTop: 40 }}>
        <Text style={{ fontSize: 56 }}>{v === "VERIFIED" ? "🎉" : "🌸"}</Text>
        <H1 style={{ textAlign: "center" }}>{v === "VERIFIED" ? "You're verified!" : `Welcome, ${me?.name?.split(" ")[0] ?? "Sakhi"}!`}</H1>
        <P muted style={{ textAlign: "center" }}>
          {v === "VERIFIED"
            ? `Full access unlocked. ${me?.community?.sakhis ?? ""} sakhis at ${me?.community?.name ?? "your community"} are waiting to meet you.`
            : "Your check is being reviewed, usually in 2–4 hours (12 hours at most). You can start exploring now."}
        </P>
      </View>
      {v !== "VERIFIED" ? (
        <Card>
          <Small>✅ Browse the feed, events, weekend plans, Bazaar and services</Small>
          <Small>✅ Comment, RSVP and buy from verified sellers</Small>
          <Small>🔒 Selling, hosting, urgent help and private messages unlock after verification</Small>
        </Card>
      ) : null}
      <Button title="Take me in" onPress={() => router.replace("/home")} />
    </Screen>
  );
}
