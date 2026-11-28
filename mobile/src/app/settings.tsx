import { router } from "expo-router";
import { Linking, Text } from "react-native";
import { Button, Card, Note, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api, API_URL } from "@/lib/api";
import { useSession } from "@/lib/session";
import { handleError } from "@/lib/useApi";
import Constants from "expo-constants";

export default function Settings() {
  const { me, signOut } = useSession();

  async function logout() {
    await signOut();
    router.replace("/welcome");
  }

  function deleteAccount() {
    showAlert(
      "Delete your account?",
      "Your profile, posts and listings are removed and you're signed out. Paid subscriptions must be cancelled separately in the Play Store / App Store. This can't be undone.",
      [
        { text: "Keep my account", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await api("/me", { method: "DELETE" });
              await logout();
            } catch (e) {
              handleError(e);
            }
          },
        },
      ],
    );
  }

  return (
    <Screen edges={["bottom"]}>
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <Text style={{ fontWeight: "700" }}>Verification</Text>
          <Text>{me?.verification === "VERIFIED" ? "✔ Verified" : me?.verification === "HOLD" ? "⏸️ On hold" : "⏳ In review"}</Text>
        </Row>
        <Small>
          Home: {me?.community?.name}, Tower {me?.tower}, Flat {me?.flat}. Your flat number is visible only to you.
        </Small>
      </Card>
      <Note>
        🛡️ Women only, everyone verified · your phone number is never shown · urgent help stays inside your own community · one-tap block and report on every profile.
      </Note>
      <Button title="Privacy policy" kind="ghost" onPress={() => Linking.openURL("https://sakhi.in/privacy")} />
      <Button title="Contact support" kind="ghost" onPress={() => Linking.openURL("mailto:hello@sakhi.in")} />
      <Button title="Sign out" kind="secondary" onPress={logout} />
      <Button title="Delete my account" kind="danger" onPress={deleteAccount} />
      <Small style={{ textAlign: "center" }}>
        Sakhi v{Constants.expoConfig?.version} · {API_URL}
      </Small>
    </Screen>
  );
}
