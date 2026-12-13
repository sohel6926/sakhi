import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Image, ImageSourcePropType, ImageStyle, Platform, Pressable, StyleProp, StyleSheet, Text, View } from "react-native";
import { colors } from "@/lib/theme";

const multiplyStyle: any = Platform.OS === "web" ? { mixBlendMode: "multiply" } : {};

export function BlendedArt({ source, style }: { source: ImageSourcePropType; style: StyleProp<ImageStyle> }) {
  return <Image source={source} style={[style, multiplyStyle]} resizeMode="contain" />;
}

export function AuthHeader() {
  return (
    <LinearGradient colors={["#F9C8DF", "#FCE8F2", "#FBF7FA"]} start={{ x: 0, y: 0 }} end={{ x: 0.4, y: 1 }} style={s.wrap}>
      {/* Soft decorative top-right wave blob */}
      <View style={s.topWaveBlob} pointerEvents="none" />

      <Pressable onPress={() => router.back()} style={({ pressed }) => [s.backBtn, pressed && { opacity: 0.75 }]} hitSlop={10}>
        <Ionicons name="arrow-back" size={18} color={colors.pink} />
      </Pressable>

      <View style={s.row}>
        <View style={{ flex: 1, gap: 2, paddingBottom: 8 }}>
          <Text style={s.hindi}>सखी</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text style={s.brand}>Sakhi</Text>
            <Ionicons name="heart" size={24} color={colors.pink} />
          </View>
          <Text style={s.tag}>Your society. Your sisterhood.{"\n"}Your business.</Text>
          <View style={s.underlineBar} />
        </View>
        <Image source={require("../../assets/auth-women.jpg")} style={[s.heroImg, multiplyStyle]} resizeMode="contain" />
      </View>

      {/* Bottom wavy curve */}
      <View style={s.headerWave} pointerEvents="none" />
    </LinearGradient>
  );
}

export function SakhiTopBar({ showBack = true, onBack }: { showBack?: boolean; onBack?: () => void }) {
  return (
    <LinearGradient colors={["#F9CEE3", "#FCEAF3", "#FBF7FA"]} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }} style={s.topBarWrap}>
      <View style={s.topBarRow}>
        {showBack ? (
          <Pressable
            onPress={() => (onBack ? onBack() : router.back())}
            style={({ pressed }) => [s.backBtn, pressed && { opacity: 0.75 }]}
            hitSlop={10}
          >
            <Ionicons name="arrow-back" size={18} color={colors.pink} />
          </Pressable>
        ) : (
          <View style={{ width: 36 }} />
        )}

        <View style={s.centerLogo}>
          <Text style={s.centerBrand}>Sakhi</Text>
          <Ionicons name="heart" size={22} color={colors.pink} />
        </View>

        <View style={{ width: 36 }} />
      </View>
    </LinearGradient>
  );
}

export function WavyFooter({ showCityscape = false }: { showCityscape?: boolean }) {
  return (
    <View style={s.footerOuter} pointerEvents="none">
      {showCityscape ? (
        <View style={s.cityWrap}>
          <Image source={require("../../assets/footer-cityscape.jpg")} style={[s.cityImg, multiplyStyle]} resizeMode="cover" />
        </View>
      ) : null}

      {/* Layered organic pink-to-purple waves */}
      <View style={s.waveLayerBack} />
      <LinearGradient
        colors={["#F472B6", "#E0407B", "#9B3FA8"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.4 }}
        style={s.waveLayerFront}
      />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { paddingTop: 12, paddingBottom: 14, paddingHorizontal: 18, overflow: "hidden", position: "relative" },
  topWaveBlob: {
    position: "absolute",
    top: -60,
    right: -40,
    width: 240,
    height: 180,
    borderRadius: 120,
    backgroundColor: "rgba(255,255,255,0.45)",
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    zIndex: 2,
  },
  row: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 6, marginTop: 4 },
  hindi: { color: colors.pinkDark, fontSize: 18, fontWeight: "700" },
  brand: { color: "#7B1D6F", fontSize: 34, fontWeight: "900", letterSpacing: -0.8, lineHeight: 38 },
  tag: { color: "#4A4458", fontSize: 12, lineHeight: 16, marginTop: 2, fontWeight: "500" },
  underlineBar: { width: 72, height: 3, borderRadius: 2, backgroundColor: "#F472B6", marginTop: 6, opacity: 0.7 },
  heroImg: { width: 152, height: 126, marginBottom: -8 },
  headerWave: {
    position: "absolute",
    bottom: -22,
    left: -20,
    right: -20,
    height: 34,
    borderTopLeftRadius: 180,
    borderTopRightRadius: 120,
    backgroundColor: colors.bg,
  },
  topBarWrap: { paddingTop: 10, paddingBottom: 8, paddingHorizontal: 16 },
  topBarRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  centerLogo: { flexDirection: "row", alignItems: "center", gap: 5 },
  centerBrand: { color: "#7B1D6F", fontSize: 24, fontWeight: "900", letterSpacing: -0.5 },
  footerOuter: { marginTop: 18, position: "relative", overflow: "hidden" },
  cityWrap: { width: "100%", height: 96, alignItems: "center", justifyContent: "flex-end", marginBottom: -14 },
  cityImg: { width: "100%", height: 112, opacity: 0.92 },
  waveLayerBack: {
    height: 22,
    marginHorizontal: -20,
    borderTopLeftRadius: 180,
    borderTopRightRadius: 90,
    backgroundColor: "#FBCFE8",
    opacity: 0.75,
    marginBottom: -12,
  },
  waveLayerFront: {
    height: 32,
    marginHorizontal: -16,
    borderTopLeftRadius: 90,
    borderTopRightRadius: 200,
  },
});
