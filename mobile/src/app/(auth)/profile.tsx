import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlendedArt, SheZoneTopBar, WavyFooter, WavyTopBackdrop } from "@/components/AuthHeader";
import { Avatar, Chip, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, gradients } from "@/lib/theme";
import type { ProfileDetails, ProfilePrompt } from "@/lib/types";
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

const HOBBIES = [
  "🎨 Painting & Crafts",
  "🍳 Cooking & Baking",
  "📚 Reading",
  "🧘‍♀️ Yoga & Wellness",
  "🌿 Gardening",
  "🚶‍♀️ Morning Walks",
  "☕ Coffee & Chai",
  "🎬 Movies & Shows",
  "✈️ Travel & Day Trips",
  "🎶 Music & Singing",
  "💃 Dance",
  "📸 Photography",
  "🧶 Knitting & Crochet",
  "🎲 Board Games",
  "🐾 Pets",
  "💄 Fashion & Styling",
  "🧁 Home Business",
  "👨‍👩‍👧‍👦 Parenting",
];

const LOOKING_FOR = [
  "☕ Chai & coffee buddies",
  "🎉 Kitty party group",
  "🚶‍♀️ Walk / workout partner",
  "🛍️ Grow my home business",
  "🎨 Hobby & craft circle",
  "🚌 Weekend day trips",
  "🤝 Friendly connections",
];

const LIFE_STAGES = ["Single", "Married", "Mom of little ones", "Mom of teens", "Empty nester", "Living with family"];
const DIETS = ["Veg", "Eggetarian", "Non-Veg", "Vegan", "Jain"];
const FITNESS = ["Early bird 🌅", "Night owl 🌙", "Daily walker", "Yoga / Pilates", "Gym", "Weekend active"];
const PETS = ["Dog parent 🐶", "Cat parent 🐱", "Love pets", "No pets"];
const ZODIAC = ["♈ Aries", "♉ Taurus", "♊ Gemini", "♋ Cancer", "♌ Leo", "♍ Virgo", "♎ Libra", "♏ Scorpio", "♐ Sagittarius", "♑ Capricorn", "♒ Aquarius", "♓ Pisces"];

const PROMPT_QUESTIONS = [
  "My ideal Sunday looks like…",
  "A fun fact or hidden talent about me…",
  "I'm looking for friends who…",
];

function toggleItem(list: string[], value: string) {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

function ExpandableField({
  icon,
  title,
  summary,
  expanded,
  onToggle,
  children,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  summary: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <View style={ps.expandWrap}>
      <Pressable onPress={onToggle} style={ps.iconInputBox}>
        <Ionicons name={icon} size={18} color={colors.pinkDark} />
        <View style={{ flex: 1 }}>
          <Text style={ps.expandTitle}>{title}</Text>
          {summary ? (
            <Text style={ps.expandSummary} numberOfLines={1}>
              {summary}
            </Text>
          ) : null}
        </View>
        <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={18} color="#7A7486" />
      </Pressable>
      {expanded ? (
        <View style={ps.expandBody}>
          {children}
          <Pressable onPress={onToggle} style={ps.donePill}>
            <Text style={ps.donePillText}>Done ✓</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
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
  const [bio, setBio] = useState(initial?.bio ?? "");
  const [hobbies, setHobbies] = useState<string[]>(initial?.hobbies ?? []);
  const [lookingFor, setLookingFor] = useState<string[]>(initial?.lookingFor ?? []);
  const [lifeStage, setLifeStage] = useState<string | null>(initial?.lifeStage ?? null);
  const [diet, setDiet] = useState<string | null>(initial?.diet ?? null);
  const [fitness, setFitness] = useState<string | null>(initial?.fitness ?? null);
  const [pets, setPets] = useState<string | null>(initial?.pets ?? null);
  const [zodiac, setZodiac] = useState<string | null>(initial?.zodiac ?? null);
  const [promptAnswers, setPromptAnswers] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const p of initial?.prompts ?? []) map[p.question] = p.answer;
    return map;
  });

  const [langOpen, setLangOpen] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const toggleSection = (key: string) => setOpenSection((prev) => (prev === key ? null : key));

  async function save() {
    if (name.trim().length < 2 || loading) return;
    setLoading(true);
    try {
      const prompts: ProfilePrompt[] = PROMPT_QUESTIONS.map((question) => ({
        question,
        answer: (promptAnswers[question] ?? "").trim(),
      })).filter((p) => p.answer.length > 0);

      const profileDetails: ProfileDetails = {
        ...(initial ?? {}),
        bio: bio.trim() || null,
        age: dob.trim() || null,
        languages,
        hobbies,
        lookingFor,
        lifeStage,
        diet,
        fitness,
        pets,
        zodiac,
        prompts,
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

  const lifestyleSelected = [lifeStage, diet, fitness, pets, zodiac].filter(Boolean) as string[];
  const promptsFilled = PROMPT_QUESTIONS.filter((q) => (promptAnswers[q] ?? "").trim().length > 0).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
      <WavyTopBackdrop height={210} />
      <SheZoneTopBar />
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
                ? "Update your details, hobbies, and icebreakers anytime."
                : "Fill in your basics and tap any optional field below to expand and personalize your profile."}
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

            {/* 2. Date of Birth (DOB) */}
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
                      fontWeight: 500,
                      color: dob ? "#1F172A" : "#9A93A5",
                      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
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

            {/* 3. Languages Known (Multi-select Dropdown Field) */}
            <View style={{ gap: 6 }}>
              <Text style={ps.fieldLabel}>Languages you know</Text>
              <Pressable onPress={() => setLangOpen((v) => !v)} style={ps.iconInputBox}>
                <Ionicons name="language-outline" size={18} color="#9A8FA8" />
                <Text style={[ps.iconInput, languages.length === 0 && { color: "#B3ACBD" }]} numberOfLines={1}>
                  {languages.length > 0 ? languages.join(", ") : "Select languages (multi-select)"}
                </Text>
                <Ionicons name={langOpen ? "chevron-up" : "chevron-down"} size={18} color="#7A7486" />
              </Pressable>
              {langOpen ? (
                <View style={ps.dropdownBox}>
                  {LANGUAGES.map((lang) => {
                    const selected = languages.includes(lang);
                    return (
                      <Pressable
                        key={lang}
                        onPress={() => setLanguages((prev) => toggleItem(prev, lang))}
                        style={[ps.dropdownRow, selected && ps.dropdownRowActive]}
                      >
                        <Text style={[ps.dropdownRowText, selected && { color: colors.pinkDark, fontWeight: "700" }]}>{lang}</Text>
                        <Ionicons
                          name={selected ? "checkbox" : "square-outline"}
                          size={19}
                          color={selected ? colors.pinkDark : "#B3ACBD"}
                        />
                      </Pressable>
                    );
                  })}
                  <Pressable onPress={() => setLangOpen(false)} style={ps.donePill}>
                    <Text style={ps.donePillText}>Done ✓</Text>
                  </Pressable>
                </View>
              ) : null}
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

            {/* Collapsible Optional Fields */}
            <View style={{ gap: 10, paddingTop: 4 }}>
              <Text style={ps.fieldLabel}>More about you (optional · tap to expand)</Text>

              <ExpandableField
                icon="chatbubble-ellipses-outline"
                title="About yourself"
                summary={bio.trim() ? bio.trim() : "Add a short bio or intro"}
                expanded={openSection === "bio"}
                onToggle={() => toggleSection("bio")}
              >
                <TextInput
                  value={bio}
                  onChangeText={setBio}
                  placeholder="e.g. Love weekend chai catchups, baking, and meeting new friends..."
                  placeholderTextColor="#B3ACBD"
                  multiline
                  style={ps.textArea}
                />
              </ExpandableField>

              <ExpandableField
                icon="sparkles-outline"
                title="Hobbies & interests"
                summary={hobbies.length ? `${hobbies.length} selected · ${hobbies.slice(0, 2).join(", ")}` : "Multi-select hobbies & interests"}
                expanded={openSection === "hobbies"}
                onToggle={() => toggleSection("hobbies")}
              >
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  {HOBBIES.map((h) => (
                    <Chip key={h} label={h} active={hobbies.includes(h)} onPress={() => setHobbies((p) => toggleItem(p, h))} />
                  ))}
                </View>
              </ExpandableField>

              <ExpandableField
                icon="people-outline"
                title="Looking to connect for"
                summary={lookingFor.length ? `${lookingFor.length} selected · ${lookingFor[0]}` : "Multi-select what brings you here"}
                expanded={openSection === "looking"}
                onToggle={() => toggleSection("looking")}
              >
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  {LOOKING_FOR.map((item) => (
                    <Chip key={item} label={item} active={lookingFor.includes(item)} onPress={() => setLookingFor((p) => toggleItem(p, item))} />
                  ))}
                </View>
              </ExpandableField>

              <ExpandableField
                icon="heart-outline"
                title="Lifestyle & vibe"
                summary={lifestyleSelected.length ? lifestyleSelected.join(" · ") : "Life stage, diet, routine, pets, zodiac"}
                expanded={openSection === "lifestyle"}
                onToggle={() => toggleSection("lifestyle")}
              >
                <View style={{ gap: 10 }}>
                  <Small style={{ fontWeight: "700" }}>Life Stage</Small>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
                    {LIFE_STAGES.map((x) => (
                      <Chip key={x} label={x} active={lifeStage === x} onPress={() => setLifeStage(lifeStage === x ? null : x)} />
                    ))}
                  </View>
                  <Small style={{ fontWeight: "700" }}>Food Preference</Small>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
                    {DIETS.map((x) => (
                      <Chip key={x} label={x} active={diet === x} onPress={() => setDiet(diet === x ? null : x)} />
                    ))}
                  </View>
                  <Small style={{ fontWeight: "700" }}>Routine & Fitness</Small>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
                    {FITNESS.map((x) => (
                      <Chip key={x} label={x} active={fitness === x} onPress={() => setFitness(fitness === x ? null : x)} />
                    ))}
                  </View>
                  <Small style={{ fontWeight: "700" }}>Pets</Small>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
                    {PETS.map((x) => (
                      <Chip key={x} label={x} active={pets === x} onPress={() => setPets(pets === x ? null : x)} />
                    ))}
                  </View>
                  <Small style={{ fontWeight: "700" }}>Zodiac</Small>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
                    {ZODIAC.map((x) => (
                      <Chip key={x} label={x} active={zodiac === x} onPress={() => setZodiac(zodiac === x ? null : x)} />
                    ))}
                  </View>
                </View>
              </ExpandableField>

              <ExpandableField
                icon="bulb-outline"
                title="Fun icebreakers & prompts"
                summary={promptsFilled ? `${promptsFilled} answered` : "Share a fun fact or ideal Sunday"}
                expanded={openSection === "prompts"}
                onToggle={() => toggleSection("prompts")}
              >
                <View style={{ gap: 10 }}>
                  {PROMPT_QUESTIONS.map((q) => (
                    <View key={q} style={{ gap: 4 }}>
                      <Small style={{ fontWeight: "700", color: colors.ink }}>{q}</Small>
                      <TextInput
                        value={promptAnswers[q] ?? ""}
                        onChangeText={(t) => setPromptAnswers((prev) => ({ ...prev, [q]: t }))}
                        placeholder="Type your answer..."
                        placeholderTextColor="#B3ACBD"
                        style={ps.promptInput}
                      />
                    </View>
                  ))}
                </View>
              </ExpandableField>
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
  fieldLabel: { fontSize: 13.5, fontWeight: "700", color: colors.ink },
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
  iconInput: { flex: 1, fontSize: 14.5, color: colors.ink, fontWeight: "500", outlineStyle: "none" as any },
  avatarNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F8F3FA",
    borderRadius: 16,
    padding: 10,
  },
  dropdownBox: {
    backgroundColor: "#FBF7FA",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E4D7EC",
    padding: 8,
    gap: 4,
  },
  dropdownRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  dropdownRowActive: { backgroundColor: "#FCE7F3" },
  dropdownRowText: { fontSize: 14, fontWeight: "500", color: colors.ink },
  expandWrap: { gap: 6 },
  expandTitle: { fontSize: 13.5, fontWeight: "700", color: colors.ink },
  expandSummary: { fontSize: 12, color: colors.muted, marginTop: 1 },
  expandBody: {
    backgroundColor: "#FBF7FA",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E4D7EC",
    padding: 12,
    gap: 10,
  },
  textArea: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E4D7EC",
    padding: 12,
    minHeight: 78,
    fontSize: 14,
    color: colors.ink,
    textAlignVertical: "top",
    outlineStyle: "none" as any,
  },
  promptInput: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E4D7EC",
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    color: colors.ink,
    outlineStyle: "none" as any,
  },
  donePill: {
    alignSelf: "flex-end",
    backgroundColor: colors.pinkDark,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  donePillText: { color: "#fff", fontWeight: "800", fontSize: 12 },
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
