import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, ImageSourcePropType, ImageStyle, Pressable, StyleProp, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Rect, Stop } from "react-native-svg";
import { colors } from "@/lib/theme";

export function BlendedArt({ source, style }: { source: ImageSourcePropType; style: StyleProp<ImageStyle> }) {
  return <Image source={source} style={style} resizeMode="contain" />;
}

/** Brand heart with two women silhouettes matching Sakhi reference logo */
export function SakhiHeartLogo({ size = 34 }: { size?: number }) {
  return (
    <Svg width={size} height={size * 0.9} viewBox="0 0 44 40" fill="none">
      <Defs>
        <SvgGradient id="heartGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#FB7185" />
          <Stop offset="55%" stopColor="#E0407B" />
          <Stop offset="100%" stopColor="#9B3FA8" />
        </SvgGradient>
      </Defs>
      <Path
        d="M22 37C22 37 4 25.5 4 13.5C4 7.8 8.5 3.5 14 3.5C17.6 3.5 20.6 5.4 22 8.1C23.4 5.4 26.4 3.5 30 3.5C35.5 3.5 40 7.8 40 13.5C40 25.5 22 37 22 37Z"
        stroke="url(#heartGrad)"
        strokeWidth="3.2"
        fill="rgba(253,232,240,0.6)"
      />
      <Circle cx="16.5" cy="14" r="2.6" fill="#E0407B" />
      <Path d="M12.5 24.5C12.5 20.5 14.3 18 16.5 18C18.7 18 20.5 20.5 20.5 24.5" fill="#E0407B" />
      <Circle cx="26.5" cy="14.5" r="2.4" fill="#9B3FA8" />
      <Path d="M22.8 24.5C22.8 20.8 24.4 18.5 26.5 18.5C28.6 18.5 30.2 20.8 30.2 24.5" fill="#9B3FA8" />
    </Svg>
  );
}

/** Seamless continuous pink-to-white wavy top backdrop (no hard dividing line) */
export function WavyTopBackdrop({ height = 230 }: { height?: number }) {
  return (
    <View style={[{ position: "absolute", top: 0, left: 0, right: 0, height, overflow: "hidden" }]} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 400 230" preserveAspectRatio="none">
        <Defs>
          <SvgGradient id="topBg" x1="0" y1="0" x2="0.8" y2="1">
            <Stop offset="0%" stopColor="#F5B6D4" stopOpacity="0.95" />
            <Stop offset="45%" stopColor="#FADCEE" stopOpacity="0.85" />
            <Stop offset="85%" stopColor="#FBF7FA" stopOpacity="0.4" />
            <Stop offset="100%" stopColor="#FBF7FA" stopOpacity="0" />
          </SvgGradient>
          <SvgGradient id="waveRibbon" x1="0" y1="0" x2="1" y2="0.5">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
            <Stop offset="100%" stopColor="#FCE7F3" stopOpacity="0.2" />
          </SvgGradient>
        </Defs>
        <Rect x="0" y="0" width="400" height="230" fill="url(#topBg)" />
        <Path d="M-10 30 Q140 -10 260 55 T410 40 L410 0 L-10 0 Z" fill="url(#waveRibbon)" />
        <Path d="M-10 155 Q110 115 225 162 T410 132 L410 230 L-10 230 Z" fill="#FBF7FA" fillOpacity="0.72" />
        <Path d="M-10 185 Q130 150 250 185 T410 165 L410 230 L-10 230 Z" fill="#FBF7FA" />
      </Svg>
    </View>
  );
}

export function AuthHeader() {
  return (
    <View style={s.wrap}>
      <Pressable onPress={() => router.back()} style={({ pressed }) => [s.backBtn, pressed && { opacity: 0.75 }]} hitSlop={10}>
        <Ionicons name="arrow-back" size={18} color={colors.pink} />
      </Pressable>

      <View style={s.row}>
        <View style={{ flex: 1, gap: 2, paddingBottom: 14 }}>
          <Text style={s.hindi}>सखी</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text style={s.brand}>Sakhi</Text>
            <SakhiHeartLogo size={34} />
          </View>
          <Text style={s.tag}>Your society. Your sisterhood.{"\n"}Your business.</Text>
          <View style={s.underlineBar} />
        </View>

        <Image source={require("../../assets/auth-women.png")} style={s.heroImg} resizeMode="contain" />
      </View>
    </View>
  );
}

export function SakhiTopBar({ showBack = true, onBack }: { showBack?: boolean; onBack?: () => void }) {
  return (
    <View style={s.topBarWrap}>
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
          <SakhiHeartLogo size={26} />
        </View>

        <View style={{ width: 36 }} />
      </View>
    </View>
  );
}

export function WavyFooter({ showCityscape = false }: { showCityscape?: boolean }) {
  return (
    <View style={s.footerOuter} pointerEvents="none">
      {showCityscape ? (
        <Svg width="100%" height={98} viewBox="0 0 400 98" preserveAspectRatio="none" style={{ marginBottom: -22 }}>
          <Defs>
            <SvgGradient id="bldgLeft" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#F5D0E6" stopOpacity="0.9" />
              <Stop offset="100%" stopColor="#FBEBF4" stopOpacity="0.3" />
            </SvgGradient>
            <SvgGradient id="bldgRight" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#EADAF5" stopOpacity="0.9" />
              <Stop offset="100%" stopColor="#F8F1FC" stopOpacity="0.3" />
            </SvgGradient>
          </Defs>

          {/* Left pastel apartment silhouettes */}
          <Rect x="28" y="34" width="32" height="50" rx="3" fill="url(#bldgLeft)" />
          <Rect x="64" y="18" width="40" height="66" rx="3" fill="url(#bldgLeft)" />
          <Rect x="108" y="42" width="26" height="42" rx="3" fill="url(#bldgRight)" />
          {/* Tiny windows */}
          <Rect x="34" y="42" width="6" height="6" rx="1" fill="#FFFFFF" fillOpacity="0.7" />
          <Rect x="46" y="42" width="6" height="6" rx="1" fill="#FFFFFF" fillOpacity="0.7" />
          <Rect x="34" y="54" width="6" height="6" rx="1" fill="#FFFFFF" fillOpacity="0.7" />
          <Rect x="46" y="54" width="6" height="6" rx="1" fill="#FFFFFF" fillOpacity="0.7" />
          <Rect x="71" y="26" width="7" height="7" rx="1" fill="#FFFFFF" fillOpacity="0.75" />
          <Rect x="83" y="26" width="7" height="7" rx="1" fill="#FFFFFF" fillOpacity="0.75" />
          <Rect x="71" y="39" width="7" height="7" rx="1" fill="#FFFFFF" fillOpacity="0.75" />
          <Rect x="83" y="39" width="7" height="7" rx="1" fill="#FFFFFF" fillOpacity="0.75" />
          <Rect x="71" y="52" width="7" height="7" rx="1" fill="#FFFFFF" fillOpacity="0.75" />
          <Rect x="83" y="52" width="7" height="7" rx="1" fill="#FFFFFF" fillOpacity="0.75" />

          {/* Right pastel apartment silhouettes */}
          <Rect x="270" y="38" width="28" height="46" rx="3" fill="url(#bldgLeft)" />
          <Rect x="302" y="20" width="38" height="64" rx="3" fill="url(#bldgRight)" />
          <Rect x="344" y="34" width="30" height="50" rx="3" fill="url(#bldgLeft)" />
          <Rect x="309" y="28" width="7" height="7" rx="1" fill="#FFFFFF" fillOpacity="0.75" />
          <Rect x="322" y="28" width="7" height="7" rx="1" fill="#FFFFFF" fillOpacity="0.75" />
          <Rect x="309" y="41" width="7" height="7" rx="1" fill="#FFFFFF" fillOpacity="0.75" />
          <Rect x="322" y="41" width="7" height="7" rx="1" fill="#FFFFFF" fillOpacity="0.75" />
          <Rect x="351" y="42" width="6" height="6" rx="1" fill="#FFFFFF" fillOpacity="0.7" />
          <Rect x="361" y="42" width="6" height="6" rx="1" fill="#FFFFFF" fillOpacity="0.7" />

          {/* Rounded pastel green & purple trees */}
          <Circle cx="122" cy="66" r="13" fill="#86EFAC" fillOpacity="0.85" />
          <Rect x="120.5" y="75" width="3" height="12" fill="#8B5CF6" fillOpacity="0.45" />
          <Circle cx="144" cy="70" r="10" fill="#C084FC" fillOpacity="0.55" />
          <Rect x="142.8" y="77" width="2.4" height="10" fill="#8B5CF6" fillOpacity="0.4" />

          <Circle cx="262" cy="68" r="11" fill="#C084FC" fillOpacity="0.55" />
          <Rect x="260.8" y="76" width="2.4" height="10" fill="#8B5CF6" fillOpacity="0.4" />
          <Circle cx="284" cy="65" r="13" fill="#86EFAC" fillOpacity="0.85" />
          <Rect x="282.5" y="74" width="3" height="12" fill="#8B5CF6" fillOpacity="0.45" />

          {/* Center pulse rings + location pin */}
          <Circle cx="200" cy="78" r="34" fill="#F472B6" fillOpacity="0.08" />
          <Circle cx="200" cy="78" r="20" fill="#F472B6" fillOpacity="0.14" />
          <Path
            d="M200 32C191.7 32 185 38.7 185 47C185 58.2 200 72 200 72C200 72 215 58.2 215 47C215 38.7 208.3 32 200 32Z"
            fill="#E0407B"
          />
          <Circle cx="200" cy="46.5" r="5.5" fill="#FFFFFF" />
        </Svg>
      ) : null}

      {/* Sweeping layered S-curve SVG wave */}
      <Svg width="100%" height={72} viewBox="0 0 400 72" preserveAspectRatio="none">
        <Defs>
          <SvgGradient id="footerWaveGrad" x1="0" y1="0" x2="1" y2="0.2">
            <Stop offset="0%" stopColor="#F472B6" />
            <Stop offset="48%" stopColor="#E0407B" />
            <Stop offset="100%" stopColor="#8B2D9B" />
          </SvgGradient>
          <SvgGradient id="footerBackWave" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0%" stopColor="#FBCFE8" stopOpacity="0.85" />
            <Stop offset="50%" stopColor="#E9D5FF" stopOpacity="0.7" />
            <Stop offset="100%" stopColor="#F5D0FE" stopOpacity="0.85" />
          </SvgGradient>
        </Defs>
        <Path d="M0 32 Q95 4 210 34 T400 18 L400 72 L0 72 Z" fill="url(#footerBackWave)" />
        <Path d="M0 44 Q115 16 235 46 T400 30 L400 72 L0 72 Z" fill="url(#footerWaveGrad)" />
      </Svg>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { paddingTop: 12, paddingHorizontal: 18, position: "relative" },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    zIndex: 2,
  },
  row: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 4, marginTop: 4 },
  hindi: { color: colors.pinkDark, fontSize: 19, fontWeight: "700" },
  brand: { color: "#7B1D6F", fontSize: 34, fontWeight: "900", letterSpacing: -0.8, lineHeight: 38 },
  tag: { color: "#4A4458", fontSize: 12.5, lineHeight: 17, marginTop: 2, fontWeight: "500" },
  underlineBar: { width: 84, height: 3, borderRadius: 2, backgroundColor: "#F472B6", marginTop: 6, opacity: 0.75 },
  heroImg: { width: 162, height: 136, marginBottom: -10 },
  topBarWrap: { paddingTop: 10, paddingBottom: 4, paddingHorizontal: 16 },
  topBarRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  centerLogo: { flexDirection: "row", alignItems: "center", gap: 5 },
  centerBrand: { color: "#7B1D6F", fontSize: 25, fontWeight: "900", letterSpacing: -0.5 },
  footerOuter: { marginTop: 14, width: "100%", overflow: "hidden" },
});
