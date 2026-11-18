import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Button, Card, Chip, H1, Label, P, Screen } from "@/components/ui";
import { AVATARS, BOARDS, CLASSES, LANGS, type Board, type ClassLevel, type TeachLang } from "@/lib/data";
import { useStore } from "@/lib/store";
import { colors, radius } from "@/lib/theme";

export default function ChildSetup() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { children, saveChild } = useStore();
  const existing = children.find((c) => c.id === id);

  const [name, setName] = useState(existing?.name ?? "");
  const [avatar, setAvatar] = useState(existing?.avatar ?? AVATARS[0]);
  const [classLevel, setClassLevel] = useState<ClassLevel | null>(existing?.classLevel ?? null);
  const [board, setBoard] = useState<Board>(existing?.board ?? "AP State");
  const [lang, setLang] = useState<TeachLang>(existing?.lang ?? "mix");

  const ok = name.trim().length >= 2 && classLevel;

  function next() {
    if (!classLevel) return;
    const childId = saveChild({ id: existing?.id, name: name.trim(), avatar, classLevel, board, lang });
    if (existing) router.back();
    else router.replace({ pathname: "/teacher", params: { childId } });
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <H1>{existing ? "Edit profile" : "Who is learning?"}</H1>
      <P muted>We use this to pick the right lessons and language. You can change it any time.</P>

      <Card style={{ gap: 16 }}>
        <View style={s.avatarBig}>
          <Text style={{ fontSize: 56 }}>{avatar}</Text>
        </View>
        <View style={s.avatars}>
          {AVATARS.map((a) => (
            <Pressable
              key={a}
              onPress={() => setAvatar(a)}
              style={[s.avatar, a === avatar && { borderColor: colors.purple, backgroundColor: colors.purpleSoft }]}
              accessibilityLabel={`Avatar ${a}`}
              accessibilityState={{ selected: a === avatar }}
            >
              <Text style={{ fontSize: 26 }}>{a}</Text>
            </Pressable>
          ))}
        </View>

        <Label>Child's name</Label>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Chintu"
          placeholderTextColor={colors.muted}
          style={s.input}
          maxLength={20}
          accessibilityLabel="Child's name"
        />

        <Label>Class</Label>
        <View style={s.wrap}>
          {CLASSES.map((c) => (
            <Chip key={c} label={c === "UKG" ? "UKG" : `Class ${c}`} active={classLevel === c} onPress={() => setClassLevel(c)} />
          ))}
        </View>

        <Label>School board</Label>
        <View style={s.wrap}>
          {BOARDS.map((b) => (
            <Chip key={b} label={b} active={board === b} onPress={() => setBoard(b)} />
          ))}
        </View>

        <Label>Teacher speaks in</Label>
        <View style={s.wrap}>
          {LANGS.map((l) => (
            <Chip key={l.id} label={l.label} active={lang === l.id} onPress={() => setLang(l.id)} />
          ))}
        </View>
      </Card>

      <Button label={existing ? "Save" : "Next: choose a teacher"} onPress={next} disabled={!ok} />
    </Screen>
  );
}

const s = StyleSheet.create({
  avatarBig: {
    alignSelf: "center",
    width: 96,
    height: 96,
    borderRadius: 32,
    backgroundColor: colors.sunSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  avatars: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    minHeight: 56,
    paddingHorizontal: 16,
    fontSize: 18,
    fontWeight: "700",
    color: colors.ink,
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
