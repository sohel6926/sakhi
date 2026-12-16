import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Text, View } from "react-native";
import { Badge, Button, Card, Empty, H2, Loading, Note, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { colors, rupees } from "@/lib/theme";
import { handleError, useApi } from "@/lib/useApi";

type Mine = {
  tier: string;
  listings: { id: string; title: string; price: number; emoji: string; active: boolean; boostedUntil: string | null; _count: { orders: number } }[];
};

export default function MyProductsScreen() {
  const { me } = useSession();
  const { data, loading, reload } = useApi<Mine>("/listings/mine");

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  async function boost(id: string) {
    try {
      await api(`/listings/${id}/boost`, { method: "POST" });
      showAlert("Boosted 🚀", "Your product is promoted at the top of SheZone Bazaar!");
      reload();
    } catch (e) {
      handleError(e);
    }
  }

  const listings = data?.listings ?? [];

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading && !data}>
      {!me?.sellerSubscribed ? (
        <Note tone="amber">
          💡 Subscribe to the Seller Plan (₹10/month) to publish products on SheZone Bazaar.
        </Note>
      ) : (
        <Note tone="green">✔ Bazaar Seller Subscription Active (₹10/month)</Note>
      )}

      <Row gap={8}>
        <Button title="＋ Sell New Product" onPress={() => router.push("/new-listing")} style={{ flex: 1 }} />
        <Button title="🏪 My Store" kind="secondary" onPress={() => router.push("/create-store")} />
      </Row>

      {loading && !data ? <Loading /> : null}
      {listings.length === 0 && !loading ? (
        <Empty emoji="🛍️" text="You haven't listed any products yet. Tap 'Sell New Product' to get started!" />
      ) : (
        listings.map((l) => (
          <Card key={l.id}>
            <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
              <View style={{ flex: 1, gap: 3 }}>
                <H2 style={{ fontSize: 16 }}>
                  {l.emoji} {l.title}
                </H2>
                <Text style={{ fontWeight: "900", color: colors.pinkDark, fontSize: 15 }}>{rupees(l.price)}</Text>
                <Small>{l._count.orders} orders received</Small>
              </View>
              <Badge label={l.active ? "Active" : "Paused"} tone={l.active ? "green" : "grey"} />
            </Row>
            <Row gap={8} style={{ marginTop: 4 }}>
              <Button
                title="View Product"
                small
                kind="secondary"
                style={{ flex: 1 }}
                onPress={() => router.push({ pathname: "/listing-detail", params: { id: l.id } })}
              />
              <Button title="📢 Boost" small kind="ghost" onPress={() => boost(l.id)} />
            </Row>
          </Card>
        ))
      )}
    </Screen>
  );
}
