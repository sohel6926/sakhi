import { colors } from "./theme";

export type ClassLevel = "UKG" | "1" | "2" | "3" | "4" | "5";
export type TeachLang = "en" | "te" | "mix";
export type Board = "AP State" | "TS State" | "CBSE" | "ICSE";

export const CLASSES: ClassLevel[] = ["UKG", "1", "2", "3", "4", "5"];
export const BOARDS: Board[] = ["AP State", "TS State", "CBSE", "ICSE"];
export const LANGS: { id: TeachLang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "te", label: "తెలుగు" },
  { id: "mix", label: "Both" },
];
export const AVATARS = ["🦁", "🐼", "🐯", "🐰", "🦊", "🐨", "🐸", "🦄"];

export type Teacher = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  soft: string;
  subject: string;
  about: string;
  hello: { en: string; te: string };
};

/**
 * Teacher greetings are spoken through text-to-speech in the preview.
 * Tone rule for every teacher: kind, short sentences, everyday spoken Telugu/English, never scolding.
 */
export const TEACHERS: Teacher[] = [
  {
    id: "anu",
    name: "Anu Teacher",
    emoji: "👩‍🏫",
    color: colors.purple,
    soft: colors.purpleSoft,
    subject: "All subjects",
    about: "Warm and patient. Talks in Telugu and English.",
    hello: {
      en: "Hello! I am Anu Teacher. Shall we learn something fun today?",
      te: "హాయ్! నేను అను టీచర్. ఈరోజు మనం కలిసి సరదాగా నేర్చుకుందామా?",
    },
  },
  {
    id: "ravi",
    name: "Ravi Sir",
    emoji: "👨‍🏫",
    color: colors.mint,
    soft: colors.mintSoft,
    subject: "Maths",
    about: "Makes numbers feel like games.",
    hello: {
      en: "Hi champ! I am Ravi Sir. Let's play with numbers!",
      te: "హాయ్ చాంప్! నేను రవి సార్. అంకెలతో ఆడుకుందాం రా!",
    },
  },
  {
    id: "robot",
    name: "Chinni Robot",
    emoji: "🤖",
    color: colors.sky,
    soft: colors.skySoft,
    subject: "Science",
    about: "Curious and funny. Loves asking why.",
    hello: {
      en: "Beep boop! I am Chinni Robot. Why is the sky blue? Let's find out!",
      te: "బీప్ బూప్! నేను చిన్ని రోబో. ఆకాశం నీలంగా ఎందుకు ఉంటుందో కనుక్కుందామా?",
    },
  },
  {
    id: "ammamma",
    name: "Kathalu Ammamma",
    emoji: "👵",
    color: colors.coral,
    soft: colors.coralSoft,
    subject: "Stories & values",
    about: "Tells stories with a little lesson inside.",
    hello: {
      en: "Come, my dear. Ammamma has a lovely story for you today.",
      te: "రా బంగారం. ఈరోజు అమ్మమ్మ దగ్గర నీకోసం ఒక చక్కటి కథ ఉంది.",
    },
  },
];

export const SUBJECTS = [
  { id: "stories", name: "Stories", emoji: "📖", soft: colors.purpleSoft },
  { id: "math", name: "Math", emoji: "🔢", soft: colors.coralSoft },
  { id: "science", name: "Science", emoji: "🧪", soft: colors.mintSoft },
  { id: "telugu", name: "Telugu", emoji: "అ", soft: colors.sunSoft },
];

export type Lesson = { id: string; title: string; sub: string; emoji: string; done: number; total: number; tag: string };

export const MATH_LESSONS: Lesson[] = [
  { id: "count", title: "Counting Fun", sub: "Learn numbers 1 to 10", emoji: "🔢", done: 8, total: 10, tag: "Numbers" },
  { id: "addsub", title: "Add & Subtract", sub: "Learn basic addition and subtraction", emoji: "➕", done: 6, total: 12, tag: "Basics" },
  { id: "shapes", title: "Shapes Around Us", sub: "Explore different shapes", emoji: "🔺", done: 4, total: 8, tag: "Shapes" },
  { id: "patterns", title: "Patterns Play", sub: "Find and complete patterns", emoji: "🧩", done: 3, total: 6, tag: "Basics" },
];

export const BADGES = [
  { id: "first", name: "First Steps", emoji: "👣", soft: colors.skySoft },
  { id: "math", name: "Math Genius", emoji: "🔢", soft: colors.sunSoft },
  { id: "sci", name: "Science Star", emoji: "🧪", soft: colors.mintSoft },
  { id: "story", name: "Story Lover", emoji: "📖", soft: colors.coralSoft },
];
