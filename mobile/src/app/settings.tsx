import Constants from "expo-constants";
import { router } from "expo-router";
import { useState } from "react";
import { Linking, Switch, Text, View } from "react-native";
import { Button, Card, Chip, Note, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api, API_URL } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, formatTower } from "@/lib/theme";
import { handleError } from "@/lib/useApi";

const LANGUAGES = ["English", "हिंदी", "తెలుగు", "ಕನ್ನಡ", "தமிழ்"] as const;
const PREFS_KEY = "sakhi.privacyPrefs";

type PrivacyPrefs = {
  nearbyEvents: boolean;
  nearbyShop: boolean;
  nearbyProfile: boolean;
  language: string;
};

const DEFAULT_PREFS: PrivacyPrefs = {
  nearbyEvents: true,
  nearbyShop: true,
  nearbyProfile: false,
  language: "English",
};

function loadPrefs(): PrivacyPrefs {
  try {
    const raw = globalThis.localStorage?.getItem(PREFS_KEY);
    if (raw) return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_PREFS;
}

export default function Settings() {
  const { me, signOut } = useSession();
  const [prefs, setPrefs] = useState<PrivacyPrefs>(loadPrefs);

  function updatePref<K extends keyof PrivacyPrefs>(key: K, value: PrivacyPrefs[K]) {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value };
      try {
        globalThis.localStorage?.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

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
          <Text style={{ fontWeight: "700", fontSize: 15 }}>Verification</Text>
          <Text style={{ fontWeight: "600" }}>
            {me?.verification === "VERIFIED" ? "✔ Verified" : me?.verification === "HOLD" ? "⏸️ On hold" : "⏳ In review"}
          </Text>
        </Row>
        <Small>
          Home: {me?.community?.name}, {formatTower(me?.tower)}, Flat {me?.flat}. Your flat number is visible only to you.
        </Small>
      </Card>

      <Card style={{ gap: 12 }}>
        <Text style={{ fontWeight: "700", fontSize: 15 }}>📍 Nearby societies</Text>

        <Row style={{ justifyContent: "space-between" }}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={{ fontWeight: "600", fontSize: 14, color: colors.ink }}>Show me nearby events</Text>
            <Small>Open events within 5 km appear in Events</Small>
          </View>
          <Switch
            value={prefs.nearbyEvents}
            onValueChange={(v) => updatePref("nearbyEvents", v)}
            trackColor={{ false: "#E2DCE8", true: colors.pink }}
            thumbColor="#fff"
            ios_backgroundColor="#E2DCE8"
          />
        </Row>

        <Row style={{ justifyContent: "space-between" }}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={{ fontWeight: "600", fontSize: 14, color: colors.ink }}>Show my shop within 5 km</Text>
            <Small>Buyers nearby can find your listings</Small>
          </View>
          <Switch
            value={prefs.nearbyShop}
            onValueChange={(v) => updatePref("nearbyShop", v)}
            trackColor={{ false: "#E2DCE8", true: colors.pink }}
            thumbColor="#fff"
            ios_backgroundColor="#E2DCE8"
          />
        </Row>

        <Row style={{ justifyContent: "space-between" }}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={{ fontWeight: "600", fontSize: 14, color: colors.ink }}>Let nearby women see my profile</Text>
            <Small>{prefs.nearbyProfile ? "On: nearby verified women can see you" : "Off: only your own society can see you"}</Small>
          </View>
          <Switch
            value={prefs.nearbyProfile}
            onValueChange={(v) => updatePref("nearbyProfile", v)}
            trackColor={{ false: "#E2DCE8", true: colors.pink }}
            thumbColor="#fff"
            ios_backgroundColor="#E2DCE8"
          />
        </Row>

        <Small>Distance is always from your society, never from your phone. We never track you.</Small>
      </Card>

      <Card style={{ gap: 10 }}>
        <Text style={{ fontWeight: "700", fontSize: 15 }}>🌐 Language</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {LANGUAGES.map((lang) => (
            <Chip key={lang} label={lang} active={prefs.language === lang} onPress={() => updatePref("language", lang)} />
          ))}
        </View>
      </Card>

      <Note>
        🛡️ Women only, everyone verified · your phone number is never shown · urgent help stays inside your own community · one-tap block and report on every profile.
      </Note>
      <Button title="Privacy policy" kind="ghost" onPress={() => Linking.openURL("https://shezone.in/privacy")} />
      <Button title="Contact support" kind="ghost" onPress={() => Linking.openURL("mailto:hello@shezone.in")} />
      <Button title="Sign out" kind="secondary" onPress={logout} />
      <Button title="Delete my account" kind="danger" onPress={deleteAccount} />
      <Small style={{ textAlign: "center" }}>
        SheZone v{Constants.expoConfig?.version} · {API_URL}
      </Small>
    </Screen>
  );
}
