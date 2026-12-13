import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlendedArt, SakhiTopBar, WavyFooter, WavyTopBackdrop } from "@/components/AuthHeader";
import { Avatar, Card, Chip, H2, Input, Row, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, gradients } from "@/lib/theme";
import type { ProfileDetails, ProfilePrompt } from "@/lib/types";
import { handleError } from "@/lib/useApi";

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
  "🤝 Friendly neighbours",
];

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

const AGE_GROUPS = ["18–25", "26–35", "36–45", "46–55", "56+"];
const LIFE_STAGES = ["Single", "Married", "Mom of little ones", "Mom of teens", "Empty nester", "Living with family"];
const DIETS = ["Veg", "Eggetarian", "Non-Veg", "Vegan", "Jain"];
const FITNESS = ["Early bird 🌅", "Night owl 🌙", "Daily walker", "Yoga / Pilates", "Gym", "Weekend active"];
const PETS = ["Dog parent 🐶", "Cat parent 🐱", "Love pets", "No pets"];
const ZODIAC = [
  "♈ Aries",
  "♉ Taurus",
  "♊ Gemini",
  "♋ Cancer",
  "♌ Leo",
  "♍ Virgo",
  "♎ Libra",
  "♏ Scorpio",
  "♐ Sagittarius",
  "♑ Capricorn",
  "♒ Aquarius",
  "♓ Pisces",
];

const PROMPT_QUESTIONS = [
  "My ideal Sunday looks like…",
  "A fun fact or hidden talent about me…",
  "I'm looking for neighbours who…",
  "The quickest way to my heart is…",
];

const PROMPT_PLACEHOLDERS: Record<string, string> = {
  "My ideal Sunday looks like…": "Filter coffee, an early morning walk, and a good book",
  "A fun fact or hidden talent about me…": "I bake eggless truffle cakes & know 4 languages",
  "I'm looking for neighbours who…": "Love spontaneous chai meetups & craft workshops",
  "The quickest way to my heart is…": "Bring homemade mango pickle or share a book rec!",
};

function toggleItem(list: string[], value: string) {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

function IconField({
  label,
  required,
  icon,
  value,
  onChangeText,
  placeholder,
  autoFocus,
  keyboardType,
}: {
  label: string;
  required?: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  onChangeText: (t: string) => void;
  placeholder: string;
  autoFocus?: boolean;
  keyboardType?: "default" | "number-pad";
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={ps.fieldLabel}>
        {label}
        {required ? <Text style={{ color: colors.pink }}> *</Text> : null}
      </Text>
      <View style={ps.iconInputBox}>
        <Ionicons name={icon} size={18} color="#9A8FA8" />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#B3ACBD"
          autoFocus={autoFocus}
          keyboardType={keyboardType}
          style={ps.iconInput}
        />
      </View>
    </View>
  );
}

function ChipGroup({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: string[];
  selected: string | string[] | null | undefined;
  onToggle: (val: string) => void;
}) {
  const isSelected = (v: string) => (Array.isArray(selected) ? selected.includes(v) : selected === v);
  return (
    <View style={{ gap: 6 }}>
      <Small style={{ fontWeight: "600", color: "#4A4458" }}>{label}</Small>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {options.map((opt) => (
          <Chip key={opt} label={opt} active={isSelected(opt)} onPress={() => onToggle(opt)} />
        ))}
      </View>
    </View>
  );
}

export default function Profile() {
  const params = useLocalSearchParams<{ edit?: string }>();
  const isEdit = params.edit === "1";
  const { me, refresh } = useSession();
  const initial = me?.profileDetails;

  const [name, setName] = useState(me?.name ?? "");
  const [occupation, setOccupation] = useState(me?.occupation ?? "");
  const [age, setAge] = useState(initial?.age ?? "");
  const [hometown, setHometown] = useState(initial?.hometown ?? "");
  const [education, setEducation] = useState(initial?.education ?? "");
  const [bio, setBio] = useState(initial?.bio ?? "");
  const [languages, setLanguages] = useState<string[]>(initial?.languages ?? []);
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
  const [wantStore, setWantStore] = useState(false);
  const [storeName, setStoreName] = useState(me?.store?.storeName ?? "");
  const [storeCategory, setStoreCategory] = useState(me?.store?.category ?? "FOOD");
  const [aboutStore, setAboutStore] = useState(me?.store?.aboutStore ?? "");
  const [firstItemTitle, setFirstItemTitle] = useState("");
  const [firstItemPrice, setFirstItemPrice] = useState("");
  const [storeFulfillment, setStoreFulfillment] = useState<"DELIVERY" | "PICKUP">(me?.store?.fulfillment ?? "DELIVERY");
  const [storeUpi, setStoreUpi] = useState(me?.store?.upiId ?? "");
  const [ageDropdownOpen, setAgeDropdownOpen] = useState(false);
  const [customAgeMode, setCustomAgeMode] = useState(() => Boolean(initial?.age && !AGE_GROUPS.includes(initial.age)));
  const [loading, setLoading] = useState(false);

  async function save(skipOptional = false) {
    setLoading(true);
    try {
      const prompts: ProfilePrompt[] = PROMPT_QUESTIONS.map((question) => ({
        question,
        answer: (promptAnswers[question] ?? "").trim(),
      })).filter((p) => p.answer.length > 0);

      const profileDetails: ProfileDetails | undefined = skipOptional
        ? undefined
        : {
            bio: bio.trim() || null,
            age: age.trim() || null,
            hometown: hometown.trim() || null,
            education: education.trim() || null,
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
          occupation: skipOptional ? undefined : occupation.trim() || undefined,
          ...(profileDetails ? { profileDetails } : {}),
        },
      });
      if (!skipOptional && wantStore && storeName.trim().length >= 2 && aboutStore.trim().length >= 5) {
        const catEmojiMap: Record<string, string> = { FOOD: "🍱", FASHION: "👗", BEAUTY: "💅", TUITION: "📖", HANDMADE: "🎨", TAILORING: "🧵" };
        await api("/stores", {
          method: "POST",
          body: {
            storeName: storeName.trim(),
            category: storeCategory,
            emoji: catEmojiMap[storeCategory] ?? "🛍️",
            aboutStore: aboutStore.trim(),
            fulfillment: storeFulfillment,
            scope: "SOCIETY",
            upiId: storeUpi.trim(),
            firstItemTitle: firstItemTitle.trim() || undefined,
            firstItemPrice: Number(firstItemPrice) || undefined,
          },
        });
      }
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
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between", paddingTop: 6 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={{ gap: 14 }}>

          <View style={{ paddingHorizontal: 18, gap: 10 }}>
            <View style={ps.heroRow}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={ps.h1}>{isEdit ? "Edit your profile ✨" : "What should we call you?"}</Text>
                <View style={ps.pinkLine} />
              </View>
              <BlendedArt source={require("../../../assets/profile-clipboard.png")} style={{ width: 96, height: 96 }} />
            </View>

            <Text style={ps.sub}>
              {isEdit
                ? "Update your intro, hobbies, and icebreakers anytime. Everything below your name is optional."
                : "This is how your neighbours will see you. Fill in as much or as little as you like — everything after your name is optional."}
            </Text>

            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              <View style={[ps.pillBadge, { backgroundColor: colors.pinkSoft }]}>
                <Text style={[ps.pillBadgeText, { color: colors.pinkDark }]}>Name required</Text>
                <Ionicons name="checkmark" size={13} color={colors.pinkDark} />
              </View>
              <View style={[ps.pillBadge, { backgroundColor: colors.purpleSoft }]}>
                <Text style={[ps.pillBadgeText, { color: colors.purple }]}>All profile details optional</Text>
                <Ionicons name="information-circle-outline" size={14} color={colors.purple} />
              </View>
            </View>
          </View>

          <View style={ps.mainCard}>
            <View style={ps.sectionPill}>
              <LinearGradient colors={gradients.brand} style={ps.sectionIcon}>
                <Ionicons name="person" size={16} color="#fff" />
              </LinearGradient>
              <Text style={ps.sectionTitle}>The Basics</Text>
            </View>

            <IconField
              label="Full name"
              required
              icon="person-outline"
              value={name}
              onChangeText={setName}
              placeholder="Priya Sharma"
              autoFocus={!isEdit}
            />

            <View style={ps.avatarNote}>
              <Avatar name={name || "S"} size={46} />
              <Small style={{ flex: 1, color: "#4A4458" }}>You can stay photo-free. Many women do at first. Your initials work fine.</Small>
            </View>

            <IconField
              label="What do you do? (optional)"
              icon="briefcase-outline"
              value={occupation}
              onChangeText={setOccupation}
              placeholder="Home baker, tailor, tutor, homemaker…"
            />

            <View style={{ gap: 6 }}>
              <Text style={ps.fieldLabel}>Age or age group (optional)</Text>
              <Pressable
                onPress={() => setAgeDropdownOpen((v) => !v)}
                style={ps.iconInputBox}
              >
                <Ionicons name="calendar-outline" size={18} color="#9A8FA8" />
                <Text style={[ps.iconInput, !age && !customAgeMode && { color: "#B3ACBD" }]}>
                  {customAgeMode ? (age ? `Custom: ${age}` : "Custom age") : age || "Select age group or enter custom"}
                </Text>
                <Ionicons name={ageDropdownOpen ? "chevron-up" : "chevron-down"} size={18} color="#7A7486" />
              </Pressable>
              {ageDropdownOpen ? (
                <View style={ps.dropdownMenu}>
                  {AGE_GROUPS.map((g) => {
                    const active = !customAgeMode && age === g;
                    return (
                      <Pressable
                        key={g}
                        onPress={() => {
                          setCustomAgeMode(false);
                          setAge(active ? "" : g);
                          setAgeDropdownOpen(false);
                        }}
                        style={[ps.dropdownItem, active && ps.dropdownItemActive]}
                      >
                        <Text style={[ps.dropdownItemText, active && { color: colors.pinkDark, fontWeight: "700" }]}>{g}</Text>
                        {active ? <Ionicons name="checkmark" size={16} color={colors.pinkDark} /> : null}
                      </Pressable>
                    );
                  })}
                  <Pressable
                    onPress={() => {
                      setCustomAgeMode(true);
                      if (AGE_GROUPS.includes(age)) setAge("");
                      setAgeDropdownOpen(false);
                    }}
                    style={[ps.dropdownItem, customAgeMode && ps.dropdownItemActive]}
                  >
                    <Text style={[ps.dropdownItemText, customAgeMode && { color: colors.pinkDark, fontWeight: "700" }]}>Custom age…</Text>
                    {customAgeMode ? <Ionicons name="checkmark" size={16} color={colors.pinkDark} /> : null}
                  </Pressable>
                </View>
              ) : null}
              {customAgeMode ? (
                <View style={[ps.iconInputBox, { marginTop: 4 }]}>
                  <Ionicons name="create-outline" size={18} color="#9A8FA8" />
                  <TextInput
                    value={age}
                    onChangeText={(t) => setAge(t.replace(/\D/g, "").slice(0, 3))}
                    placeholder="Enter your age (e.g. 32)"
                    placeholderTextColor="#B3ACBD"
                    keyboardType="number-pad"
                    style={ps.iconInput}
                  />
                </View>
              ) : null}
            </View>

            <IconField
              label="Hometown / originally from (optional)"
              icon="location-outline"
              value={hometown}
              onChangeText={setHometown}
              placeholder="e.g. Jaipur, Chennai, Lucknow..."
            />

            <IconField
              label="Education / college (optional)"
              icon="school-outline"
              value={education}
              onChangeText={setEducation}
              placeholder="B.Com, NIFT, Osmania University…"
            />

            <ChipGroup
              label="Languages you speak (optional)"
              options={LANGUAGES}
              selected={languages}
              onToggle={(v) => setLanguages((prev) => toggleItem(prev, v))}
            />

            <Pressable
              onPress={() => save(false)}
              disabled={name.trim().length < 2 || loading}
              style={({ pressed }) => [{ marginTop: 4, opacity: name.trim().length < 2 || loading ? 0.5 : pressed ? 0.9 : 1 }]}
            >
              <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={ps.ctaBtn}>
                <Text style={ps.ctaText}>{loading ? "Saving..." : isEdit ? "Save Profile →" : "Continue →"}</Text>
              </LinearGradient>
            </Pressable>

            {!isEdit ? (
              <Pressable
                onPress={() => save(true)}
                disabled={name.trim().length < 2 || loading}
                style={({ pressed }) => [{ alignItems: "center", paddingVertical: 6, opacity: name.trim().length < 2 || loading ? 0.45 : pressed ? 0.7 : 1 }]}
              >
                <Text style={{ color: colors.pinkDark, fontWeight: "700", fontSize: 13 }}>Skip optional details & continue</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={{ paddingHorizontal: 16, gap: 14 }}>

      <Card>
        <H2>About Yourself (optional)</H2>
        <Small>Share a short intro — your vibe, family, fur babies, or what brings a smile to your face.</Small>
        <Input
          label="Bio (optional)"
          value={bio}
          onChangeText={setBio}
          placeholder="Weekend baker, morning walker, and always up for chai & good conversation…"
          multiline
        />
      </Card>

      <Card>
        <H2>Hobbies & Interests (optional)</H2>
        <Small>Pick what you enjoy so neighbours with similar interests can find you.</Small>
        <ChipGroup
          label="Tap to select any hobbies (optional)"
          options={HOBBIES}
          selected={hobbies}
          onToggle={(v) => setHobbies((prev) => toggleItem(prev, v))}
        />
      </Card>

      <Card>
        <H2>What Brings You to Sakhi? (optional)</H2>
        <Small>Let neighbours know what kind of connections you are open to.</Small>
        <ChipGroup
          label="Looking for (optional)"
          options={LOOKING_FOR}
          selected={lookingFor}
          onToggle={(v) => setLookingFor((prev) => toggleItem(prev, v))}
        />
      </Card>

      <Card>
        <H2>Lifestyle & Vibe (optional)</H2>
        <Small>Quick profile tags — tap any to select, tap again to clear.</Small>
        <ChipGroup
          label="Life stage (optional)"
          options={LIFE_STAGES}
          selected={lifeStage}
          onToggle={(v) => setLifeStage((prev) => (prev === v ? null : v))}
        />
        <ChipGroup
          label="Dietary preference (optional)"
          options={DIETS}
          selected={diet}
          onToggle={(v) => setDiet((prev) => (prev === v ? null : v))}
        />
        <ChipGroup
          label="Daily rhythm & fitness (optional)"
          options={FITNESS}
          selected={fitness}
          onToggle={(v) => setFitness((prev) => (prev === v ? null : v))}
        />
        <ChipGroup
          label="Pets (optional)"
          options={PETS}
          selected={pets}
          onToggle={(v) => setPets((prev) => (prev === v ? null : v))}
        />
        <ChipGroup
          label="Zodiac sign (optional)"
          options={ZODIAC}
          selected={zodiac}
          onToggle={(v) => setZodiac((prev) => (prev === v ? null : v))}
        />
      </Card>

      <Card>
        <H2>Icebreaker Prompts (optional)</H2>
        <Small>Answer any prompt you like — great conversation starters at kitty parties & weekend meetups.</Small>
        {PROMPT_QUESTIONS.map((q) => (
          <Input
            key={q}
            label={`${q} (optional)`}
            value={promptAnswers[q] ?? ""}
            onChangeText={(txt) => setPromptAnswers((prev) => ({ ...prev, [q]: txt }))}
            placeholder={PROMPT_PLACEHOLDERS[q]}
          />
        ))}
      </Card>

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <H2>🏪 Create a Store (optional)</H2>
          <Chip label={wantStore ? "Yes, open store" : "＋ Add store"} active={wantStore} onPress={() => setWantStore((v) => !v)} />
        </Row>
        <Small>Sell homemade food, jewellery, crafts, tailoring, or tuition to neighbours with 0% commission.</Small>
        {wantStore ? (
          <View style={{ gap: 10, marginTop: 4 }}>
            <Input label="Store / Business Name *" value={storeName} onChangeText={setStoreName} placeholder="e.g. Priya's Bakehouse" />
            <ChipGroup
              label="Store Category *"
              options={["FOOD", "FASHION", "BEAUTY", "TUITION", "HANDMADE", "TAILORING"]}
              selected={storeCategory}
              onToggle={(v) => setStoreCategory(v)}
            />
            <Input label="About your store *" value={aboutStore} onChangeText={setAboutStore} placeholder="What you sell, quality promise & custom options…" multiline />
            <Input label="First Item / Service Name" value={firstItemTitle} onChangeText={setFirstItemTitle} placeholder="e.g. Eggless Chocolate Truffle Cake" />
            <Input label="Item Price (₹)" value={firstItemPrice} onChangeText={(t) => setFirstItemPrice(t.replace(/\D/g, ""))} keyboardType="number-pad" placeholder="550" />
            <ChipGroup
              label="Delivery / Pickup"
              options={["DELIVERY", "PICKUP"]}
              selected={storeFulfillment}
              onToggle={(v) => setStoreFulfillment(v as "DELIVERY" | "PICKUP")}
            />
            <Input label="Direct UPI ID (optional)" value={storeUpi} onChangeText={setStoreUpi} placeholder="priya@okhdfcbank" autoCapitalize="none" />
          </View>
        ) : null}
      </Card>

          <Pressable
            onPress={() => save(false)}
            disabled={name.trim().length < 2 || loading}
            style={({ pressed }) => [{ opacity: name.trim().length < 2 || loading ? 0.5 : pressed ? 0.9 : 1 }]}
          >
            <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={ps.ctaBtn}>
              <Text style={ps.ctaText}>{loading ? "Saving..." : isEdit ? "Save Profile →" : "Continue →"}</Text>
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
  heroRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  h1: { fontSize: 25, fontWeight: "900", color: colors.ink, letterSpacing: -0.5, lineHeight: 30 },
  pinkLine: { width: 110, height: 3, borderRadius: 2, backgroundColor: "#F472B6", marginTop: 2 },
  sub: { fontSize: 13.5, lineHeight: 19, color: "#4A4458" },
  pillBadge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  pillBadgeText: { fontSize: 12, fontWeight: "700" },
  mainCard: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 18,
    gap: 13,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  sectionPill: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#FBF1F6", alignSelf: "flex-start", paddingRight: 16, borderRadius: 999 },
  sectionIcon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: colors.ink },
  fieldLabel: { fontSize: 13, fontWeight: "700", color: colors.ink },
  iconInputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.3,
    borderColor: "#E4D7EC",
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
    backgroundColor: "#fff",
  },
  iconInput: { flex: 1, fontSize: 15, color: colors.ink, outlineStyle: "none" as any },
  dropdownMenu: {
    borderWidth: 1.2,
    borderColor: "#E4D7EC",
    borderRadius: 14,
    backgroundColor: "#fff",
    overflow: "hidden",
    marginTop: 2,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#F5EFF8",
  },
  dropdownItemActive: { backgroundColor: "#FDF4F8" },
  dropdownItemText: { fontSize: 14.5, color: colors.ink },
  avatarNote: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#F7F2FA", padding: 12, borderRadius: 14 },
  ctaBtn: { borderRadius: 999, paddingVertical: 15, alignItems: "center", justifyContent: "center" },
  ctaText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
