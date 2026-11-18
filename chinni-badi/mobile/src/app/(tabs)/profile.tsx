import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Bubble, Button, Card, H1, H2, Row, Screen, Small } from "@/components/ui";
import { TEACHERS } from "@/lib/data";
import { useStore } from "@/lib/store";
import { colors } from "@/lib/theme";

export default function Profile() {
  const { child } = useStore();
  const teacher = TEACHERS.find((t) => t.id === child?.teacherId) ?? TEACHERS[0];
  return (
    <Screen>
      <Card style={{ alignItems: "center", gap: 8, paddingVertical: 24 }}>
        <Bubble emoji={child?.avatar ?? "🧒"} bg={colors.sunSoft} size={96} />
        <H1>{child?.name}</H1>
        <Small>
          {child?.classLevel === "UKG" ? "UKG" : `Class ${child?.classLevel}`} · {child?.board}
        </Small>
      </Card>

      <Card onPress={() => router.push({ pathname: "/teacher", params: { childId: child?.id } })}>
        <Row style={{ gap: 14 }}>
          <Bubble emoji={teacher.emoji} bg={teacher.soft} size={56} />
          <View style={{ flex: 1 }}>
            <Small>My teacher</Small>
            <H2>{teacher.name}</H2>
          </View>
          <Text style={s.arrow}>›</Text>
        </Row>
      </Card>

      <Button label="Parent area" icon="🔒" variant="white" onPress={() => router.push("/parent")} />
      <Small style={{ textAlign: "center" }}>Reports, subscription and settings are for grown-ups.</Small>
    </Screen>
  );
}

const s = StyleSheet.create({
  arrow: { fontSize: 30, color: colors.purple, fontWeight: "800" },
});
