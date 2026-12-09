import { useRef } from "react";
import { Image, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { Button, Small } from "@/components/ui";
import { colors } from "@/lib/theme";
import type { StorePhoto } from "@/lib/types";

export function PhotoPicker({
  photos,
  onChange,
  label = "Photos (optional)",
  emojiFallback = "📸",
}: {
  photos: StorePhoto[];
  onChange: (next: StorePhoto[]) => void;
  label?: string;
  emojiFallback?: string;
}) {
  const inputRef = useRef<any>(null);

  function handleWebFiles(files: FileList | null) {
    if (!files?.length) return;
    const arr = Array.from(files).slice(0, 6 - photos.length);
    arr.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const uri = typeof reader.result === "string" ? reader.result : undefined;
        if (!uri) return;
        onChange([
          ...photos,
          {
            emoji: emojiFallback,
            caption: file.name.replace(/\.[^/.]+$/, "").slice(0, 28) || "Uploaded photo",
            bg: colors.amberSoft,
            imageUri: uri,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  }

  function triggerPick() {
    if (Platform.OS === "web" && inputRef.current) {
      inputRef.current.click();
    }
  }

  return (
    <View style={{ gap: 8 }}>
      <Small style={{ fontWeight: "600", color: "#4A4458" }}>{label}</Small>
      {Platform.OS === "web" ? (
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: "none" }}
          onChange={(e: any) => {
            handleWebFiles(e.target?.files ?? null);
            if (e.target) e.target.value = "";
          }}
        />
      ) : null}
      <RowWrap>
        <Button title={`📷 Upload Photos (${photos.length}/6)`} small kind="secondary" onPress={triggerPick} disabled={photos.length >= 6} />
      </RowWrap>
      {photos.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {photos.map((ph, idx) => (
            <View
              key={`${ph.caption}-${idx}`}
              style={{
                width: 112,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.line,
                backgroundColor: ph.bg || colors.amberSoft,
                overflow: "hidden",
                position: "relative",
              }}
            >
              {ph.imageUri ? (
                <Image source={{ uri: ph.imageUri }} style={{ width: 112, height: 84 }} resizeMode="cover" />
              ) : (
                <View style={{ width: 112, height: 84, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 32 }}>{ph.emoji}</Text>
                </View>
              )}
              <Pressable
                onPress={() => onChange(photos.filter((_, i) => i !== idx))}
                style={{
                  position: "absolute",
                  top: 4,
                  right: 4,
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: "rgba(30,27,38,0.75)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ color: "#fff", fontSize: 12, fontWeight: "700" }}>✕</Text>
              </Pressable>
              <Small numberOfLines={1} style={{ padding: 6, textAlign: "center", color: colors.ink, fontWeight: "600" }}>
                {ph.caption}
              </Small>
            </View>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

function RowWrap({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{children}</View>;
}
