import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlendedArt, SakhiTopBar, WavyFooter, WavyTopBackdrop } from "@/components/AuthHeader";
import { Avatar, Chip, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, gradients } from "@/lib/theme";
import type { ProfileDetails } from "@/lib/types";
import { handleError } from "@/lib/useApi";

const LANGUAGES = [
  "English",
  "Hindi",
  "Telugu",
  "Tamil",
  "Kannada",
  "Malayalam",
  "Marathi",
  "Bengali",
  "Gujarati",
  "Punjabi",
  "Urdu",
];

function toggleItem(list: string[], value: string) {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

export default function Profile() {
  const params = useLocalSearchParams<{ edit?: string }>();
  const isEdit = params.edit === "1";
  const { me, refresh } = useSession();
  const initial = me?.profileDetails;

  const [name, setName] = useState(me?.name ?? "");
  const [dob, setDob] = useState(initial?.age ?? "");
  const [languages, setLanguages] = useState<string[]>(initial?.languages ?? []);
  const [occupation, setOccupation] = useState(me?.occupation ?? "");
  const [loading, setLoading] = useState(false);

  async function save() {
    if (name.trim().length < 2 || loading) return;
    setLoading(true);
    try {
      const profileDetails: ProfileDetails = {
        ...(initial ?? {}),
        age: dob.trim() || null,
        languages,
      };

      await api("/me", {
        method: "PATCH",
        body: {
          name: name.trim(),
          occupation: occupation.trim() || undefined,
          profileDetails,
        },
      });
      await refresh();
      if (isEdit) router.back();
      else router.replace("/community");
    } catch (e) {
      handleError(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
      <WavyTopBackdrop height={210} />
      <SakhiTopBar />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between", paddingTop: 6 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 14 }}>
          <View style={{ paddingHorizontal: 18, gap: 10 }}>
            <View style={ps.heroRow}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={ps.h1}>{isEdit ? "Edit your profile ✨" : "Tell us about you"}</Text>
                <View style={ps.pinkLine} />
              </View>
              <BlendedArt source={require("../../../assets/profile-clipboard.png")} style={{ width: 96, height: 96 }} />
            </View>

            <Text style={ps.sub}>
              {isEdit
                ? "Update your name, date of birth, languages, and work details anytime."
                : "Just a few quick details so women across Sakhi can connect with you."}
            </Text>
          </View>

          <View style={ps.mainCard}>
            <View style={ps.sectionPill}>
              <LinearGradient colors={gradients.brand} style={ps.sectionIcon}>
                <Ionicons name="person" size={16} color="#fff" />
              </LinearGradient>
              <Text style={ps.sectionTitle}>Your Details</Text>
            </View>

            {/* 1. Full Name */}
            <View style={{ gap: 6 }}>
              <Text style={ps.fieldLabel}>
                Full name <Text style={{ color: colors.pink }}>*</Text>
              </Text>
              <View style={ps.iconInputBox}>
                <Ionicons name="person-outline" size={18} color="#9A8FA8" />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Priya Sharma"
                  placeholderTextColor="#B3ACBD"
                  autoFocus={!isEdit}
                  style={ps.iconInput}
                />
              </View>
            </View>

            <View style={ps.avatarNote}>
              <Avatar name={name || "S"} size={46} />
              <Small style={{ flex: 1, color: "#4A4458" }}>You can stay photo-free. Many women do at first. Your initials work fine.</Small>
            </View>

            {/* 2. Date of Birth (DOB) with Calendar Picker */}
            <View style={{ gap: 6 }}>
              <Text style={ps.fieldLabel}>Date of Birth (DOB)</Text>
              <View style={ps.iconInputBox}>
                <Ionicons name="calendar-outline" size={18} color="#9A8FA8" />
                {Platform.OS === "web" ? (
                  <input
                    type="date"
                    value={/^\d{4}-\d{2}-\d{2}$/.test(dob) ? dob : ""}
                    max={new Date().toISOString().split("T")[0]}
                    onChange={(e: any) => setDob(e.target.value)}
                    style={{
                      flex: 1,
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: 14.5,
                      fontWeight: "600",
                      color: "#1F172A",
                      fontFamily: "inherit",
                      width: "100%",
                    }}
                  />
                ) : (
                  <TextInput
                    value={dob}
                    onChangeText={setDob}
                    placeholder="YYYY-MM-DD (e.g. 1994-08-15)"
                    placeholderTextColor="#B3ACBD"
                    style={ps.iconInput}
                  />
                )}
              </View>
            </View>

            {/* 3. Languages Known */}
            <View style={{ gap: 6 }}>
              <Text style={ps.fieldLabel}>Languages you know</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {LANGUAGES.map((lang) => (
                  <Chip
                    key={lang}
                    label={lang}
                    active={languages.includes(lang)}
                    onPress={() => setLanguages((prev) => toggleItem(prev, lang))}
                  />
                ))}
              </View>
            </View>

            {/* 4. What do you do? */}
            <View style={{ gap: 6 }}>
              <Text style={ps.fieldLabel}>What do you do?</Text>
              <View style={ps.iconInputBox}>
                <Ionicons name="briefcase-outline" size={18} color="#9A8FA8" />
                <TextInput
                  value={occupation}
                  onChangeText={setOccupation}
                  placeholder="Home baker, tailor, tutor, homemaker…"
                  placeholderTextColor="#B3ACBD"
                  style={ps.iconInput}
                />
              </View>
            </View>

            <Pressable
              onPress={save}
              disabled={name.trim().length < 2 || loading}
              style={({ pressed }) => [{ opacity: name.trim().length < 2 || loading ? 0.5 : pressed ? 0.9 : 1, marginTop: 6 }]}
            >
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={ps.ctaBtn}>
                <Text style={ps.ctaText}>{loading ? "Saving..." : isEdit ? "Save Profile" : "Continue →"}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>

        <WavyFooter />
      </ScrollView>
    </SafeAreaView>
  );
}

const ps = StyleSheet.create({
  heroRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  h1: { fontSize: 29, fontWeight: "900", color: colors.ink, letterSpacing: -0.6, lineHeight: 34 },
  pinkLine: { width: 80, height: 3.5, borderRadius: 2, backgroundColor: "#F472B6", marginTop: 6 },
  sub: { fontSize: 13.5, color: "#4A4458", lineHeight: 19 },
  mainCard: {
    marginHorizontal: 14,
    backgroundColor: "#fff",
    borderRadius: 26,
    padding: 18,
    gap: 14,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
    borderWidth: 1,
    borderColor: "#F5EAF2",
  },
  sectionPill: { flexDirection: "row", alignItems: "center", gap: 10, paddingBottom: 2 },
  sectionIcon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontSize: 18, fontWeight: "900", color: colors.ink },
  fieldLabel: { fontSize: 13.5, fontWeight: "800", color: colors.ink },
  iconInputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 22,
    borderWidth: 1.2,
    borderColor: "#E4D7EC",
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  iconInput: { flex: 1, fontSize: 14.5, color: colors.ink, fontWeight: "600", outlineStyle: "none" as any },
  avatarNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F8F3FA",
    borderRadius: 16,
    padding: 10,
  },
  ctaBtn: {
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: "center",
    shadowColor: colors.pink,
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  ctaText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
