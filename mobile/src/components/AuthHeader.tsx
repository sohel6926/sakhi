import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/lib/theme";

export function AuthHeader() {
  return (
    <LinearGradient colors={["#FBD6E6", "#FCEAF2", "#FBF7FA"]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={s.wrap}>
      <Pressable onPress={() => router.back()} style={({ pressed }) => [s.backBtn, pressed && { opacity: 0.75 }]} hitSlop={10}>
        <Ionicons name="arrow-back" size={18} color={colors.pink} />
      </Pressable>

      <View style={s.row}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={s.hindi}>सखी</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text style={s.brand}>Sakhi</Text>
            <Ionicons name="heart" size={24} color={colors.pink} />
          </View>
          <Text style={s.tag}>Your society. Your sisterhood.{"\n"}Your business.</Text>
        </View>
        <View style={s.imgWrap}>
          <Image source={require("../../assets/auth-women.jpg")} style={s.img} resizeMode="cover" />
        </View>
      </View>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  wrap: { paddingTop: 14, paddingBottom: 16, paddingHorizontal: 18, gap: 8 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  hindi: { color: colors.pinkDark, fontSize: 18, fontWeight: "700" },
  brand: { color: "#7B1D6F", fontSize: 34, fontWeight: "900", letterSpacing: -0.8, lineHeight: 38 },
  tag: { color: "#4A4458", fontSize: 12, lineHeight: 16, marginTop: 2, fontWeight: "500" },
  imgWrap: { width: 132, height: 112, borderRadius: 20, overflow: "hidden", backgroundColor: "#fff" },
  img: { width: "100%", height: "100%" },
});
