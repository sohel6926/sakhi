import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { colors, radius, shadow } from "@/lib/theme";

export function Screen({
  children,
  scroll = true,
  edges = ["top"],
  style,
}: {
  children: ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: colors.bg }}>
      {scroll ? (
        <ScrollView contentContainerStyle={[s.screen, style]} keyboardShouldPersistTaps="handled">
          <View style={s.inner}>{children}</View>
        </ScrollView>
      ) : (
        <View style={[s.screen, s.inner, { flex: 1 }, style]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [s.card, pressed && { transform: [{ scale: 0.98 }] }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[s.card, style]}>{children}</View>;
}

export function H1({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.h1, style]}>{children}</Text>;
}
export function H2({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.h2, style]}>{children}</Text>;
}
export function P({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.p, muted && { color: colors.muted }, style]}>{children}</Text>;
}
export function Small({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.small, style]}>{children}</Text>;
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: "row", alignItems: "center", gap: 10 }, style]}>{children}</View>;
}

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled,
  loading,
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "ghost" | "white";
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = variant === "primary" ? colors.purple : variant === "white" ? colors.white : "transparent";
  const fg = variant === "primary" ? colors.white : colors.purple;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: bg, opacity: disabled ? 0.45 : 1 },
        variant === "white" && { borderWidth: 1.5, borderColor: colors.line },
        variant === "primary" && !disabled && shadow,
        pressed && { transform: [{ scale: 0.97 }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text style={[s.btnText, { color: fg }]}>
          {icon ? `${icon}  ` : ""}
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={[s.chip, active ? { backgroundColor: colors.purple, borderColor: colors.purple } : null]}
    >
      <Text style={[s.chipText, active && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function Progress({ value, color = colors.purple, track = colors.line }: { value: number; color?: string; track?: string }) {
  return (
    <View style={[s.track, { backgroundColor: track }]}>
      <View style={[s.fill, { width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

export function Bubble({ emoji, bg, size = 64 }: { emoji: string; bg: string; size?: number }) {
  return (
    <View style={[s.bubble, { backgroundColor: bg, width: size, height: size, borderRadius: size * 0.32 }]}>
      <Text style={{ fontSize: size * 0.5, fontWeight: "800", color: colors.ink }}>{emoji}</Text>
    </View>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <Text style={s.label}>{children}</Text>;
}

export function Note({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" }) {
  return (
    <View style={[s.note, tone === "warn" && { backgroundColor: colors.sunSoft, borderColor: "#F3DB91" }]}>
      <Text style={s.noteText}>{children}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { padding: 20, paddingBottom: 40, gap: 16 },
  inner: { width: "100%", maxWidth: 560, alignSelf: "center", gap: 16 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, ...shadow },
  h1: { fontSize: 28, lineHeight: 34, fontWeight: "800", color: colors.ink },
  h2: { fontSize: 18, fontWeight: "800", color: colors.ink },
  p: { fontSize: 16, lineHeight: 23, color: colors.ink },
  small: { fontSize: 13, lineHeight: 18, color: colors.muted },
  label: { fontSize: 14, fontWeight: "700", color: colors.muted, marginBottom: -6 },
  btn: { minHeight: 56, borderRadius: radius.pill, alignItems: "center", justifyContent: "center", paddingHorizontal: 22 },
  btnText: { fontSize: 17, fontWeight: "800" },
  chip: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  chipText: { fontSize: 15, fontWeight: "700", color: colors.ink },
  // flexGrow (not flex: 1) so the bar keeps its 8px height when stacked in a column.
  track: { height: 8, borderRadius: 4, overflow: "hidden", flexGrow: 1, flexShrink: 1 },
  fill: { height: "100%", borderRadius: 4 },
  bubble: { alignItems: "center", justifyContent: "center" },
  note: { backgroundColor: colors.purpleSoft, borderColor: "#D6CCFF", borderWidth: 1, borderRadius: radius.md, padding: 12 },
  noteText: { fontSize: 13, lineHeight: 19, color: colors.ink },
});
