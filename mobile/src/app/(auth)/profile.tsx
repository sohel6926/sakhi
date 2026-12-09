import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Avatar, Badge, Button, Card, Chip, H1, H2, Input, P, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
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
    <Screen edges={["bottom"]}>
      <H1>{isEdit ? "Edit your profile ✨" : "What should we call you?"}</H1>
      <P muted>
        {isEdit
          ? "Update your intro, hobbies, and icebreakers anytime. Everything below your name is optional."
          : "This is how your neighbours will see you. Fill in as much or as little as you like — everything after your name is optional."}
      </P>

      <Row>
        <Badge label="Name required" tone="pink" />
        <Badge label="All profile details optional" tone="purple" />
      </Row>

      <Card>
        <H2>The Basics</H2>
        <Input label="Full name" value={name} onChangeText={setName} placeholder="Priya Sharma" autoFocus={!isEdit} />
        <Row gap={12}>
          <Avatar name={name || "S"} size={52} />
          <Small style={{ flex: 1 }}>You can stay photo-free. Many women do at first. Your initials work fine.</Small>
        </Row>
        <Input label="What do you do? (optional)" value={occupation} onChangeText={setOccupation} placeholder="Home baker, tailor, tutor, homemaker…" />
        <Input
          label="Age or age group (optional)"
          value={age}
          onChangeText={setAge}
          placeholder="e.g. 32 or pick a group below"
        />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {AGE_GROUPS.map((g) => (
            <Chip key={g} label={g} active={age === g} onPress={() => setAge(age === g ? "" : g)} />
          ))}
        </View>
        <Input label="Hometown / originally from (optional)" value={hometown} onChangeText={setHometown} placeholder="Jaipur, Chennai, Lucknow…" />
        <Input label="Education / college (optional)" value={education} onChangeText={setEducation} placeholder="B.Com, NIFT, Osmania University…" />
        <ChipGroup
          label="Languages you speak (optional)"
          options={LANGUAGES}
          selected={languages}
          onToggle={(v) => setLanguages((prev) => toggleItem(prev, v))}
        />
      </Card>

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

      <Button title={isEdit ? "Save Profile" : "Continue"} onPress={() => save(false)} disabled={name.trim().length < 2} loading={loading} />
      {!isEdit ? (
        <Button
          title="Skip optional details & continue"
          kind="ghost"
          onPress={() => save(true)}
          disabled={name.trim().length < 2 || loading}
        />
      ) : null}
    </Screen>
  );
}
