import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, View } from "react-native";
import { colors } from "@/lib/theme";

type Props = { category: string; size?: number };

const BAZAAR_CAT_PHOTOS: Record<string, any> = {
  FOOD: require("../../assets/bazaar-tiffin.jpg"),
  FASHION: require("../../assets/cat-fashion.jpg"),
  BEAUTY: require("../../assets/cat-beauty.jpg"),
  TUITION: require("../../assets/bazaar-tuition.jpg"),
  HANDMADE: require("../../assets/bazaar-planter.jpg"),
  TAILORING: require("../../assets/cat-tailoring.jpg"),
};

const SERVICE_CAT_PHOTOS: Record<string, any> = {
  MAID: require("../../assets/cat-maid.jpg"),
  AYA: require("../../assets/cat-aya.jpg"),
  BEAUTICIAN: require("../../assets/cat-beautician.jpg"),
  TAILOR: require("../../assets/cat-tailoring.jpg"),
  COOK: require("../../assets/cat-cook.jpg"),
  IRONING: require("../../assets/cat-ironing.jpg"),
  TUITION: require("../../assets/bazaar-tuition.jpg"),
};

export function BazaarCategoryIcon({ category, size = 58 }: Props) {
  const src = BAZAAR_CAT_PHOTOS[category];
  if (!src) {
    return (
      <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
        <Ionicons name="grid" size={26} color={colors.pinkDark} />
      </View>
    );
  }
  return <Image source={src} style={{ width: size, height: size }} resizeMode="cover" />;
}

export function ServiceCategoryIcon({ category, size = 60 }: Props) {
  const src = SERVICE_CAT_PHOTOS[category];
  if (!src) {
    return (
      <View style={{ width: "100%", height: "100%", alignItems: "center", justifyContent: "center" }}>
        <Ionicons name="grid" size={24} color={colors.pinkDark} />
      </View>
    );
  }
  return <Image source={src} style={{ width: "100%", height: "100%" }} resizeMode="cover" />;
}
