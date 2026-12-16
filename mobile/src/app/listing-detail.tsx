import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Image, Pressable, RefreshControl, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { Avatar, Badge, Button, Card, H1, H2, Loading, Note, P, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { colors, gradients, rupees } from "@/lib/theme";
import type { CartItem, Listing, StoreMenuItem } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const BAZAAR_PHOTOS = {
  tiffin: require("../../assets/bazaar-tiffin.jpg"),
  earrings: require("../../assets/bazaar-earrings.jpg"),
  cake: require("../../assets/bazaar-cake.jpg"),
  pickle: require("../../assets/bazaar-pickle.jpg"),
  planter: require("../../assets/bazaar-planter.jpg"),
  tuition: require("../../assets/bazaar-tuition.jpg"),
};

function photoForListing(l: Listing) {
  const t = `${l.title} ${l.category}`.toLowerCase();
  if (t.includes("cake") || t.includes("bakery") || t.includes("cookie")) return BAZAAR_PHOTOS.cake;
  if (t.includes("pickle") || t.includes("avakaya") || t.includes("jar")) return BAZAAR_PHOTOS.pickle;
  if (t.includes("kundan") || t.includes("earring") || t.includes("jewel") || l.category === "FASHION") return BAZAAR_PHOTOS.earrings;
  if (t.includes("tuition") || t.includes("maths") || l.category === "TUITION") return BAZAAR_PHOTOS.tuition;
  if (t.includes("terracotta") || t.includes("planter") || l.category === "HANDMADE") return BAZAAR_PHOTOS.planter;
  return BAZAAR_PHOTOS.tiffin;
}

const CATEGORY_DEFAULT_MENU_TITLE: Record<string, string> = {
  FOOD: "Menu & Meal Boxes",
  FASHION: "Jewellery & Outfit Options",
  BEAUTY: "Services & Rate Card",
  TUITION: "Batches, Subjects & Fee Structure",
  HANDMADE: "Handmade Options",
  TAILORING: "Tailoring Services & Charges",
};

export default function ListingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: l, loading, reload } = useApi<Listing>(`/listings/${id}`);
  const { data: wishlist, reload: reloadWishlist } = useApi<Listing[]>("/wishlist");
  const { data: cart, reload: reloadCart } = useApi<CartItem[]>("/cart");
  const [selectedItem, setSelectedItem] = useState<StoreMenuItem | null>(null);
  const [busyCart, setBusyCart] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);

  if (loading && !l) return <Screen><Loading /></Screen>;
  if (!l) return <Screen><P muted>Product not found.</P></Screen>;

  const inWishlist = Boolean(wishlist?.some((w) => w.id === l.id));
  const activeTitle = selectedItem ? `${l.title} · ${selectedItem.name}` : l.title;
  const activePrice = selectedItem ? selectedItem.price : l.price;
  const activeUnit = selectedItem?.unit ?? l.unit ?? null;

  const cartList = cart ?? [];
  const existingCartItem = cartList.find((c) => c.listingId === l.id && c.title === activeTitle);
  const qtyInCart = existingCartItem?.qty ?? 0;
  const totalCartItems = cartList.reduce((sum, c) => sum + c.qty, 0);

  const photos = l.photos ?? [
    { emoji: l.emoji, caption: l.title, bg: "#FEF3C7" },
    { emoji: "🌸", caption: "Prepared inside your society", bg: "#FCE7F3" },
    { emoji: "🛍️", caption: "Same-day tower handover", bg: "#DCFCE7" },
  ];

  const menuTitle = l.menuTitle ?? CATEGORY_DEFAULT_MENU_TITLE[l.category] ?? "Variants & Options";
  const menuItems: StoreMenuItem[] = l.menuItems ?? [
    { id: "default", name: l.title, detail: l.description ?? "Freshly made to order inside your community", price: l.price, unit: l.unit ?? undefined, tag: "Featured" },
  ];

  const contact = l.contact ?? {
    phoneMasked: "+91 98490 •••• 00 (Verified)",
    whatsappNote: "Direct chat & call available for verified neighbours",
    pickupPoint: `${l.seller.tower ?? "Clubhouse"}`,
    upiId: `${(l.seller.name ?? "sakhi").split(" ")[0].toLowerCase()}@okaxis`,
    responseTime: "Usually replies in 15 mins",
  };

  async function addToCart() {
    if (!l || busyCart) return;
    setBusyCart(true);
    try {
      await api("/cart/add", {
        method: "POST",
        body: {
          listingId: l.id,
          title: activeTitle,
          price: activePrice,
          unit: activeUnit,
          qty: 1,
        },
      });
      await reloadCart();
    } catch (e) {
      handleError(e);
    } finally {
      setBusyCart(false);
    }
  }

  async function updateCartQty(nextQty: number) {
    if (!existingCartItem || busyCart) return;
    setBusyCart(true);
    try {
      await api(`/cart/${existingCartItem.id}`, {
        method: "PATCH",
        body: { qty: nextQty },
      });
      await reloadCart();
    } catch (e) {
      handleError(e);
    } finally {
      setBusyCart(false);
    }
  }

  async function handleBuyNow() {
    if (!l || buyingNow) return;
    setBuyingNow(true);
    try {
      if (!existingCartItem) {
        await api("/cart/add", {
          method: "POST",
          body: {
            listingId: l.id,
            title: activeTitle,
            price: activePrice,
            unit: activeUnit,
            qty: 1,
          },
        });
        await reloadCart();
      }
      router.push("/checkout");
    } catch (e) {
      handleError(e);
    } finally {
      setBuyingNow(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 175 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => (reload(), reloadCart(), reloadWishlist())} tintColor={colors.pink} />}
      >
        {/* Product Hero Photo & Price Card */}
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <View style={s.heroWrap}>
            {l.photos?.[0]?.imageUri ? (
              <Image source={{ uri: l.photos[0].imageUri }} style={s.heroImg} resizeMode="cover" />
            ) : (
              <Image source={photoForListing(l)} style={s.heroImg} resizeMode="cover" />
            )}

            <Row style={s.heroTopOverlay}>
              <Row gap={6}>
                <Badge label={l.category} tone="purple" />
                {l.seller.pro ? <Badge label="💎 Pro Seller" tone="amber" /> : null}
              </Row>
              <Pressable
                onPress={async () => {
                  try {
                    await api("/wishlist/toggle", { method: "POST", body: { listingId: l.id } });
                    await reloadWishlist();
                  } catch (e) {
                    handleError(e);
                  }
                }}
                style={s.wishlistBtn}
                hitSlop={8}
              >
                <Ionicons name={inWishlist ? "heart" : "heart-outline"} size={20} color={inWishlist ? colors.pinkDark : colors.ink} />
              </Pressable>
            </Row>
          </View>

          <View style={{ padding: 14, gap: 6 }}>
            <H1 style={{ fontSize: 21 }}>{l.title}</H1>
            <Row style={{ justifyContent: "space-between", alignItems: "baseline" }}>
              <Text style={{ fontSize: 23, fontWeight: "900", color: colors.pinkDark }}>
                {rupees(activePrice)}
                {activeUnit ? <Text style={{ fontSize: 13, fontWeight: "600", color: colors.muted }}> / {activeUnit}</Text> : null}
              </Text>
              <Small style={{ fontWeight: "700", color: colors.ink }}>
                ⭐ {l.rating.toFixed(1)} ({l.ratingCount} reviews)
              </Small>
            </Row>
            <Small style={{ color: colors.muted }}>
              Sold by <Text style={{ fontWeight: "700", color: colors.ink }}>{l.storeName ?? l.seller.name}</Text> · {l.seller.tower}
            </Small>
            {l.deliveryNote ? <Small style={{ color: colors.green, fontWeight: "700" }}>🛵 {l.deliveryNote}</Small> : null}
          </View>
        </Card>

        {/* Product Description */}
        <Card>
          <H2>Product Details</H2>
          <P>{l.description ?? l.aboutStore ?? "Freshly prepared / handcrafted inside your gated community."}</P>
          <Small style={{ fontWeight: "700", color: colors.ink }}>
            💳 Payment accepted: {l.paymentMode === "COD" ? "Cash on Delivery (COD)" : l.paymentMode === "PREPAID" ? "Pre-payment only" : "COD & Pre-payment"}
          </Small>
          {l.hours ? <Small>🕒 Hours: {l.hours}</Small> : null}
        </Card>

        {/* Selectable Variants / Menu */}
        <Card>
          <Row style={{ justifyContent: "space-between" }}>
            <H2>{menuTitle}</H2>
            <Small>{menuItems.length} options</Small>
          </Row>
          {menuItems.map((item) => {
            const active = selectedItem?.id === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setSelectedItem(active ? null : item)}
                style={{
                  padding: 12,
                  borderRadius: 12,
                  borderWidth: 1.5,
                  borderColor: active ? colors.pink : colors.line,
                  backgroundColor: active ? colors.pinkSoft : colors.bg,
                  gap: 4,
                }}
              >
                <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Row style={{ flexWrap: "wrap" }}>
                      <Text style={{ fontWeight: "700", fontSize: 15, color: colors.ink }}>{item.name}</Text>
                      {item.tag ? <Badge label={item.tag} tone="amber" /> : null}
                    </Row>
                    <Small>{item.detail}</Small>
                  </View>
                  <Text style={{ fontWeight: "800", fontSize: 15, color: colors.pinkDark }}>
                    {rupees(item.price)}
                    {item.unit ? <Text style={{ fontSize: 11, fontWeight: "400", color: colors.muted }}> / {item.unit}</Text> : null}
                  </Text>
                </Row>
                <Small style={{ color: active ? colors.pinkDark : colors.muted, fontWeight: "700" }}>
                  {active ? "✔ Selected for Cart / Buy Now" : "Tap to select this option"}
                </Small>
              </Pressable>
            );
          })}
        </Card>

        {/* Store Showcase Photos */}
        <View style={{ gap: 8 }}>
          <H2>More Photos & Showcase</H2>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {photos.map((ph, idx) => (
              <View
                key={`${ph.caption}-${idx}`}
                style={{
                  width: 148,
                  backgroundColor: ph.bg,
                  borderRadius: 16,
                  padding: ph.imageUri ? 0 : 12,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: ph.imageUri ? 0 : 6,
                  borderWidth: 1,
                  borderColor: colors.line,
                  overflow: "hidden",
                }}
              >
                {ph.imageUri ? (
                  <Image source={{ uri: ph.imageUri }} style={{ width: 148, height: 102 }} resizeMode="cover" />
                ) : (
                  <Text style={{ fontSize: 38 }}>{ph.emoji}</Text>
                )}
                <Small style={{ textAlign: "center", fontWeight: "700", color: colors.ink, padding: ph.imageUri ? 8 : 0 }}>{ph.caption}</Small>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Seller & Contact Details */}
        <Card>
          <H2>Seller & Store Details</H2>
          <Row gap={12}>
            <Avatar name={l.seller.name} size={46} tone="amber" />
            <View style={{ flex: 1, gap: 2 }}>
              <Row>
                <Text style={{ fontWeight: "700", fontSize: 15 }}>{l.seller.name}</Text>
                {l.seller.verified ? <Badge label="✔ Verified" tone="green" /> : null}
              </Row>
              <Small>{l.seller.occupation ?? "SheZone Entrepreneur"}</Small>
            </View>
          </Row>
          <View style={{ gap: 4, marginTop: 4 }}>
            <Small style={{ color: colors.ink }}>📞 Phone: {contact.phoneMasked}</Small>
            <Small style={{ color: colors.ink }}>📍 Pickup / Location: {contact.pickupPoint}</Small>
            <Small style={{ color: colors.green }}>⚡ {contact.responseTime}</Small>
          </View>
          <Row gap={8} style={{ marginTop: 4 }}>
            <Button
              title="💬 Message Seller"
              small
              kind="secondary"
              onPress={async () => {
                await api("/activity/contact", {
                  method: "POST",
                  body: {
                    category: "CONTACT",
                    title: `Messaged ${l.seller.name}`,
                    subtitle: `Inquired about ${l.title}`,
                    withWho: l.seller.name ?? "Seller",
                    withTower: l.seller.tower ?? undefined,
                    route: `/listing-detail?id=${l.id}`,
                  },
                }).catch(() => {});
                showAlert("Chat Opened 💬", `Message sent to ${l.seller.name}. ${contact.responseTime}.`);
              }}
            />
            <Button
              title="Share"
              small
              kind="ghost"
              onPress={() => Share.share({ message: `Check out ${l.title} on SheZone Bazaar! ${rupees(l.price)}.` })}
            />
          </Row>
        </Card>

        {l.reviewsList?.length ? (
          <Card>
            <H2>Neighbour Reviews ({l.ratingCount})</H2>
            {l.reviewsList.map((r, i) => (
              <View key={`${r.author}-${i}`} style={{ paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 2 }}>
                <Row style={{ justifyContent: "space-between" }}>
                  <Text style={{ fontWeight: "700", fontSize: 13 }}>{r.author} · {r.tower}</Text>
                  <Small style={{ color: "#B9770E", fontWeight: "700" }}>{"⭐".repeat(r.rating)}</Small>
                </Row>
                <Small style={{ color: colors.ink }}>"{r.comment}"</Small>
              </View>
            ))}
          </Card>
        ) : null}

        <Note tone="green">🛡️ 0% platform commission — you pay {l.seller.name?.split(" ")[0]} directly via COD or UPI.</Note>
      </ScrollView>

      {/* Fixed 3-Button Floating Action Bar above Footer */}
      <View style={s.floatingBar}>
        {/* 1. Add to Cart OR - qty + Stepper */}
        {qtyInCart > 0 ? (
          <View style={s.stepperWrap}>
            <Pressable onPress={() => updateCartQty(qtyInCart - 1)} style={s.stepBtn} hitSlop={6}>
              <Text style={s.stepBtnTxt}>−</Text>
            </Pressable>
            <Text style={s.stepQty}>{qtyInCart}</Text>
            <Pressable onPress={() => updateCartQty(qtyInCart + 1)} style={s.stepBtn} hitSlop={6}>
              <Text style={s.stepBtnTxt}>+</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable onPress={addToCart} disabled={busyCart} style={s.addCartBtn}>
            <Ionicons name="cart-outline" size={16} color={colors.pinkDark} />
            <Text style={s.addCartTxt} numberOfLines={1}>Add to Cart</Text>
          </Pressable>
        )}

        {/* 2. Buy Now */}
        <Pressable onPress={handleBuyNow} disabled={buyingNow} style={{ flex: 1 }}>
          <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.buyNowBtn}>
            <Ionicons name="flash" size={15} color="#fff" />
            <Text style={s.buyNowTxt} numberOfLines={1}>{buyingNow ? "Opening..." : "Buy Now"}</Text>
          </LinearGradient>
        </Pressable>

        {/* 3. View Cart */}
        <Pressable onPress={() => router.push("/cart")} style={s.viewCartBtn}>
          <Ionicons name="bag-handle-outline" size={16} color={colors.ink} />
          <Text style={s.viewCartTxt} numberOfLines={1}>
            {totalCartItems > 0 ? `Cart (${totalCartItems})` : "View Cart"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  heroWrap: { position: "relative", width: "100%", height: 220, backgroundColor: "#F9F5FC" },
  heroImg: { width: "100%", height: "100%" },
  heroTopOverlay: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    justifyContent: "space-between",
    alignItems: "center",
  },
  wishlistBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.94)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  floatingBar: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 86,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 8,
    borderWidth: 1,
    borderColor: "#F3E8F6",
    shadowColor: "#7B3FA0",
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  addCartBtn: {
    flex: 1.05,
    height: 44,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.pink,
    backgroundColor: "#FFF5FA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 6,
  },
  addCartTxt: { color: colors.pinkDark, fontWeight: "800", fontSize: 12.5 },
  stepperWrap: {
    flex: 1.05,
    height: 44,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.pink,
    backgroundColor: "#FFF5FA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 6,
  },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colors.pinkDark,
    alignItems: "center",
    justifyContent: "center",
  },
  stepBtnTxt: { color: "#fff", fontWeight: "900", fontSize: 17, lineHeight: 19 },
  stepQty: { color: colors.pinkDark, fontWeight: "900", fontSize: 15 },
  buyNowBtn: {
    height: 44,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 8,
  },
  buyNowTxt: { color: "#fff", fontWeight: "900", fontSize: 12.5 },
  viewCartBtn: {
    flex: 0.95,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: "#F9F5FC",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 6,
  },
  viewCartTxt: { color: colors.ink, fontWeight: "800", fontSize: 12 },
});
