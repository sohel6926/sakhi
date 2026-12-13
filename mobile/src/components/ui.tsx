import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, gradients, initials, radius } from "@/lib/theme";

export function Screen({
  children,
  onRefresh,
  refreshing = false,
  scroll = true,
  padded = true,
  edges = ["top"],
}: {
  children: ReactNode;
  onRefresh?: () => void;
  refreshing?: boolean;
  scroll?: boolean;
  padded?: boolean;
  edges?: ("top" | "bottom")[];
}) {
  const inner = padded ? { padding: 16, paddingBottom: 105, gap: 14 } : undefined;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={edges}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={inner}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.pink} /> : undefined}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function H1({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.h1, style]}>{children}</Text>;
}
export function H2({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.h2, style]}>{children}</Text>;
}
export function P({ children, style, muted }: { children: ReactNode; style?: StyleProp<TextStyle>; muted?: boolean }) {
  return <Text style={[s.p, muted && { color: colors.muted }, style]}>{children}</Text>;
}
export function Small({ children, style, ...rest }: TextProps & { children: ReactNode }) {
  return (
    <Text {...rest} style={[s.small, style]}>
      {children}
    </Text>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress)
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [s.card, pressed && { opacity: 0.85 }, style]}>
        {children}
      </Pressable>
    );
  return <View style={[s.card, style]}>{children}</View>;
}

export function GradientCard({
  children,
  colors: c = gradients.brand,
  style,
  onPress,
}: {
  children: ReactNode;
  colors?: readonly [string, string];
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const body = (
    <LinearGradient colors={c} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[s.gcard, style]}>
      {children}
    </LinearGradient>
  );
  return onPress ? <Pressable onPress={onPress}>{body}</Pressable> : body;
}

type BtnKind = "primary" | "secondary" | "ghost" | "white" | "danger";
export function Button({
  title,
  onPress,
  kind = "primary",
  loading,
  disabled,
  small,
  style,
}: {
  title: string;
  onPress?: () => void;
  kind?: BtnKind;
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const pad = small ? { paddingVertical: 8, paddingHorizontal: 14 } : { paddingVertical: 14, paddingHorizontal: 18 };
  const textColor = kind === "primary" || kind === "danger" ? "#fff" : kind === "white" ? colors.pink : colors.pink;
  const content = loading ? (
    <ActivityIndicator color={textColor} />
  ) : (
    <Text style={[s.btnText, { color: textColor, fontSize: small ? 13 : 15 }]}>{title}</Text>
  );
  const isDisabled = disabled || loading;
  return (
    <Pressable onPress={onPress} disabled={isDisabled} style={({ pressed }) => [{ opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1 }, style]}>
      {kind === "primary" ? (
        <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[s.btn, pad]}>
          {content}
        </LinearGradient>
      ) : (
        <View
          style={[
            s.btn,
            pad,
            kind === "secondary" && { backgroundColor: colors.pinkSoft },
            kind === "ghost" && { borderWidth: 1.5, borderColor: colors.pink },
            kind === "white" && { backgroundColor: "#fff" },
            kind === "danger" && { backgroundColor: colors.red },
          ]}
        >
          {content}
        </View>
      )}
    </Pressable>
  );
}

export function Chip({ label, active, onPress, style }: { label: string; active?: boolean; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && { backgroundColor: colors.pink, borderColor: colors.pink }, style]}>
      <Text style={[s.chipText, active && { color: "#fff" }]}>{label}</Text>
    </Pressable>
  );
}

export function Badge({ label, tone = "pink" }: { label: string; tone?: "pink" | "purple" | "green" | "amber" | "red" | "grey" }) {
  const map = {
    pink: [colors.pinkSoft, colors.pinkDark],
    purple: [colors.purpleSoft, colors.purple],
    green: [colors.greenSoft, colors.green],
    amber: [colors.amberSoft, "#B9770E"],
    red: [colors.redSoft, colors.red],
    grey: [colors.line, colors.muted],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={[s.badge, { backgroundColor: bg }]}>
      <Text style={[s.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
}

const AVATAR_PHOTOS = [
  require("../../assets/avatar-1.jpg"),
  require("../../assets/avatar-2.jpg"),
  require("../../assets/avatar-3.jpg"),
  require("../../assets/avatar-4.jpg"),
];

export function Avatar({
  name,
  size = 40,
  tone = "pink",
  showPhoto = false,
}: {
  name?: string | null;
  size?: number;
  tone?: "pink" | "purple" | "amber";
  showPhoto?: boolean;
}) {
  if (showPhoto && name && name.trim().length > 1) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    return (
      <Image
        source={AVATAR_PHOTOS[hash % AVATAR_PHOTOS.length]}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.pinkSoft }}
        resizeMode="cover"
      />
    );
  }
  const c = tone === "purple" ? gradients.brand : tone === "amber" ? gradients.gold : gradients.warm;
  return (
    <LinearGradient colors={c} style={{ width: size, height: size, borderRadius: size / 2, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ color: "#fff", fontWeight: "700", fontSize: size * 0.36 }}>{initials(name)}</Text>
    </LinearGradient>
  );
}

export function Row({ children, style, gap = 8 }: { children: ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: "row", alignItems: "center", gap }, style]}>{children}</View>;
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <Row style={{ justifyContent: "space-between", marginTop: 6 }}>
      <H2>{title}</H2>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={{ color: colors.pink, fontWeight: "600" }}>{action}</Text>
        </Pressable>
      ) : null}
    </Row>
  );
}

export function Input({ label, ...props }: TextInputProps & { label?: string }) {
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <TextInput placeholderTextColor="#B3ACBD" {...props} style={[s.input, props.multiline && { minHeight: 90, textAlignVertical: "top" }, props.style]} />
    </View>
  );
}

export function Note({ children, tone = "purple" }: { children: ReactNode; tone?: "purple" | "green" | "amber" | "pink" }) {
  const bg = { purple: colors.purpleSoft, green: colors.greenSoft, amber: colors.amberSoft, pink: colors.pinkSoft }[tone];
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.md, padding: 12 }}>
      <Text style={{ color: colors.ink, fontSize: 13, lineHeight: 19 }}>{children}</Text>
    </View>
  );
}

export function Loading() {
  return (
    <View style={{ padding: 40, alignItems: "center" }}>
      <ActivityIndicator color={colors.pink} />
    </View>
  );
}

export function Empty({ emoji, text }: { emoji: string; text: string }) {
  return (
    <View style={{ padding: 30, alignItems: "center", gap: 8 }}>
      <Text style={{ fontSize: 34 }}>{emoji}</Text>
      <P muted style={{ textAlign: "center" }}>
        {text}
      </P>
    </View>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: "800", color: colors.ink },
  h2: { fontSize: 17, fontWeight: "700", color: colors.ink },
  p: { fontSize: 14, color: colors.ink, lineHeight: 20 },
  small: { fontSize: 12, color: colors.muted },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 8,
  },
  gcard: { borderRadius: radius.lg, padding: 16, gap: 8 },
  btn: { borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  btnText: { fontWeight: "700" },
  chip: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: "#fff" },
  chipText: { fontSize: 13, color: colors.ink, fontWeight: "600" },
  badge: { paddingVertical: 3, paddingHorizontal: 8, borderRadius: radius.pill, alignSelf: "flex-start" },
  badgeText: { fontSize: 11, fontWeight: "700" },
  label: { fontSize: 13, fontWeight: "600", color: colors.muted },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.ink,
  },
});
