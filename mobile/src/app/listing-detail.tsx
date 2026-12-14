import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Image, ScrollView, Share, Text, View } from "react-native";
import { Avatar, Badge, Button, Card, GradientCard, H1, H2, Loading, Note, P, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { colors, gradients, rupees } from "@/lib/theme";
import type { Listing, StoreMenuItem } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const CATEGORY_DEFAULT_MENU_TITLE: Record<string, string> = {
  FOOD: "Menu & Meal Boxes",
  FASHION: "Jewellery & Outfit Catalogue",
  BEAUTY: "Services & Rate Card",
  TUITION: "Batches, Subjects & Fee Structure",
  HANDMADE: "Handmade Catalogue",
  TAILORING: "Tailoring Services & Charges",
};

export default function ListingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: l, loading, reload } = useApi<Listing>(`/listings/${id}`);
  const { data: wishlist, reload: reloadWishlist } = useApi<Listing[]>("/wishlist");
  const [selectedItem, setSelectedItem] = useState<StoreMenuItem | null>(null);
  const [ordering, setOrdering] = useState(false);
  const inWishlist = Boolean(wishlist?.some((w) => w.id === l?.id));

  if (loading && !l) return <Screen><Loading /></Screen>;
  if (!l) return <Screen><P muted>Store listing not found.</P></Screen>;

  const photos = l.photos ?? [
    { emoji: l.emoji, caption: l.title, bg: "#FEF3C7" },
    { emoji: "🌸", caption: "Prepared inside your society", bg: "#FCE7F3" },
    { emoji: "🛍️", caption: "Same-day tower handover", bg: "#DCFCE7" },
  ];

  const menuTitle = l.menuTitle ?? CATEGORY_DEFAULT_MENU_TITLE[l.category] ?? "Menu & Catalogue";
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

  async function placeOrder(item?: StoreMenuItem) {
    if (!l) return;
    const itemName = item ? item.name : l.title;
    const itemPrice = item ? item.price : l.price;
    const itemUnit = item?.unit ?? l.unit ?? "";
    showAlert(
      `Order ${itemName}`,
      `${rupees(itemPrice)}${itemUnit ? ` / ${itemUnit}` : ""} from ${l.storeName ?? l.seller.name} (${l.seller.tower}).\nYou pay directly on delivery or pickup.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm Order",
          onPress: async () => {
            setOrdering(true);
            try {
              await api(`/listings/${l.id}/order`, { body: { qty: 1, itemId: item?.id } });
              showAlert("Order Placed 🎉", `${l.seller.name?.split(" ")[0]} will confirm shortly. Delivered inside your gate.`);
            } catch (e) {
              handleError(e);
            } finally {
              setOrdering(false);
            }
          },
        },
      ]
    );
  }

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading}>
      <GradientCard colors={gradients.warm}>
        <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <Text style={{ fontSize: 40 }}>{l.emoji}</Text>
          <Row>
            <Badge label={l.category} tone="purple" />
            {l.seller.pro ? <Badge label="💎 Pro Seller" tone="amber" /> : null}
          </Row>
        </Row>
        <H1 style={{ color: "#fff" }}>{l.storeName ?? l.title}</H1>
        <Text style={{ color: "#fff", fontWeight: "600" }}>{l.title}</Text>
        <Text style={{ color: "#fff" }}>
          ⭐ {l.rating.toFixed(1)} ({l.ratingCount} neighbour reviews) · {l.seller.tower}
        </Text>
      </GradientCard>

      <View style={{ gap: 8 }}>
        <H2>Store Photos & Showcase</H2>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {photos.map((ph, idx) => (
            <View
              key={`${ph.caption}-${idx}`}
              style={{
                width: 156,
                backgroundColor: ph.bg,
                borderRadius: 16,
                padding: ph.imageUri ? 0 : 14,
                alignItems: "center",
                justifyContent: "center",
                gap: ph.imageUri ? 0 : 8,
                borderWidth: 1,
                borderColor: colors.line,
                overflow: "hidden",
              }}
            >
              {ph.imageUri ? (
                <Image source={{ uri: ph.imageUri }} style={{ width: 156, height: 112 }} resizeMode="cover" />
              ) : (
                <Text style={{ fontSize: 44 }}>{ph.emoji}</Text>
              )}
              <Small style={{ textAlign: "center", fontWeight: "700", color: colors.ink, padding: ph.imageUri ? 8 : 0 }}>{ph.caption}</Small>
            </View>
          ))}
        </ScrollView>
      </View>

      <Card>
        <H2>About the Store</H2>
        <P>{l.aboutStore ?? l.description ?? "Trusted home-run business inside your gated community."}</P>
        <Small style={{ fontWeight: "700", color: colors.ink }}>
          💳 Payment accepted: {l.paymentMode === "COD" ? "Cash on Delivery (COD)" : l.paymentMode === "PREPAID" ? "Pre-payment only" : "COD & Pre-payment"}
        </Small>
        {l.hours ? <Small>🕒 Hours: {l.hours}</Small> : null}
        {l.deliveryNote ? <Small style={{ color: colors.green }}>🛵 {l.deliveryNote}</Small> : null}
      </Card>

      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <H2>{menuTitle}</H2>
          <Small>{menuItems.length} items</Small>
        </Row>
        {menuItems.map((item) => {
          const active = selectedItem?.id === item.id;
          return (
            <View
              key={item.id}
              style={{
                padding: 12,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: active ? colors.pink : colors.line,
                backgroundColor: active ? colors.pinkSoft : colors.bg,
                gap: 6,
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
                <Text style={{ fontWeight: "800", fontSize: 15, color: colors.pink }}>
                  {rupees(item.price)}
                  {item.unit ? <Text style={{ fontSize: 11, fontWeight: "400", color: colors.muted }}> / {item.unit}</Text> : null}
                </Text>
              </Row>
              <Row style={{ justifyContent: "flex-end" }}>
                <Button
                  title={active ? "Selected · Order" : "Order this"}
                  small
                  kind={active ? "primary" : "secondary"}
                  onPress={() => {
                    setSelectedItem(item);
                    placeOrder(item);
                  }}
                />
              </Row>
            </View>
          );
        })}
      </Card>

      <Card>
        <H2>Seller & Contact Details</H2>
        <Row gap={12}>
          <Avatar name={l.seller.name} size={46} tone="amber" />
          <View style={{ flex: 1, gap: 2 }}>
            <Row>
              <Text style={{ fontWeight: "700", fontSize: 15 }}>{l.seller.name}</Text>
              {l.seller.verified ? <Badge label="✔ Verified" tone="green" /> : null}
            </Row>
            <Small>{l.seller.occupation ?? "Sakhi Entrepreneur"}</Small>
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
                  subtitle: `Inquired about ${l.storeName ?? l.title}`,
                  withWho: l.seller.name ?? "Seller",
                  withTower: l.seller.tower ?? undefined,
                  route: `/listing-detail?id=${l.id}`,
                },
              }).catch(() => {});
              showAlert("Chat Opened 💬", `Message sent to ${l.seller.name}. ${contact.responseTime}.`);
            }}
          />
          <Button
            title="Share Store"
            small
            kind="ghost"
            onPress={() => Share.share({ message: `Check out ${l.storeName ?? l.title} on Sakhi Bazaar! Starts at ${rupees(l.price)}.` })}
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

      <Note tone="green">🛡️ 0% platform commission — you pay {l.seller.name?.split(" ")[0]} directly via UPI on delivery or pickup.</Note>

      <Row gap={10}>
        <Button
          title={inWishlist ? "♥ Saved" : "♡ Wishlist"}
          kind={inWishlist ? "secondary" : "ghost"}
          onPress={async () => {
            try {
              await api("/wishlist/toggle", { method: "POST", body: { listingId: l.id } });
              await reloadWishlist();
            } catch (e) {
              handleError(e);
            }
          }}
          style={{ flex: 1 }}
        />
        <Button
          title="🛒 Add to Cart"
          kind="secondary"
          onPress={async () => {
            try {
              await api("/cart/add", {
                method: "POST",
                body: {
                  listingId: l.id,
                  title: selectedItem ? `${l.title} · ${selectedItem.name}` : l.title,
                  price: selectedItem ? selectedItem.price : l.price,
                  unit: l.unit,
                  qty: 1,
                },
              });
              router.push("/cart");
            } catch (e) {
              handleError(e);
            }
          }}
          style={{ flex: 1 }}
        />
      </Row>

      <Button
        title={`Buy Now · ${rupees(selectedItem ? selectedItem.price : l.price)}`}
        loading={ordering}
        onPress={async () => {
          setOrdering(true);
          try {
            await api("/cart/add", {
              method: "POST",
              body: {
                listingId: l.id,
                title: selectedItem ? `${l.title} · ${selectedItem.name}` : l.title,
                price: selectedItem ? selectedItem.price : l.price,
                unit: l.unit,
                qty: 1,
              },
            });
            router.push("/checkout");
          } catch (e) {
            handleError(e);
          } finally {
            setOrdering(false);
          }
        }}
      />
    </Screen>
  );
}
