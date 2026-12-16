import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Image, Pressable, Share, Text, View } from "react-native";
import { AiAssistBar } from "@/components/AiAssistBar";
import { Avatar, Badge, Button, Card, H2, Input, Loading, P, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { colors, rupees, timeAgo } from "@/lib/theme";
import type { Post } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

const POST_PHOTOS = {
  cookies: require("../../assets/post-cookies.jpg"),
  cab: require("../../assets/post-cab.jpg"),
  gratitude: require("../../assets/post-gratitude.jpg"),
  tiffin: require("../../assets/bazaar-tiffin.jpg"),
  cake: require("../../assets/bazaar-cake.jpg"),
  earrings: require("../../assets/bazaar-earrings.jpg"),
  planter: require("../../assets/bazaar-planter.jpg"),
};

function photoForPost(p: Post) {
  const t = `${p.text} ${p.emoji ?? ""}`.toLowerCase();
  if (t.includes("cookie") || t.includes("bake") || t.includes("oven") || p.emoji === "🍪") return POST_PHOTOS.cookies;
  if (t.includes("cab") || t.includes("ikea") || t.includes("inorbit") || t.includes("ride") || p.emoji === "🚗") return POST_PHOTOS.cab;
  if (t.includes("cake") || t.includes("truffle")) return POST_PHOTOS.cake;
  if (t.includes("tiffin") || t.includes("idli") || t.includes("dosa")) return POST_PHOTOS.tiffin;
  if (t.includes("jhumka") || t.includes("jewel") || t.includes("earring")) return POST_PHOTOS.earrings;
  if (t.includes("plant") || t.includes("terracotta")) return POST_PHOTOS.planter;
  return POST_PHOTOS.gratitude;
}

export default function PostDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: p, loading, reload, setData } = useApi<Post>(`/posts/${id}`);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading && !p) return <Screen><Loading /></Screen>;
  if (!p) return <Screen><P muted>Post not found.</P></Screen>;

  async function toggleLike() {
    if (!p) return;
    setData((prev) => (prev ? { ...prev, likedByMe: !prev.likedByMe, likes: prev.likes + (prev.likedByMe ? -1 : 1) } : prev));
    api(`/posts/${p.id}/like`, { method: "POST" }).catch(() => reload());
  }

  async function addComment() {
    if (!p || commentText.trim().length < 1) return;
    setSubmitting(true);
    try {
      await api(`/posts/${p.id}/comments`, { method: "POST", body: { text: commentText.trim() } });
      setCommentText("");
      await reload();
    } catch (e) {
      handleError(e);
    } finally {
      setSubmitting(false);
    }
  }

  const comments = p.commentsList ?? [];

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading}>
      <Card>
        <Row>
          <Avatar name={p.author.name} size={42} tone="purple" showPhoto />
          <View style={{ flex: 1 }}>
            <Row gap={6}>
              <Text style={{ fontWeight: "700", fontSize: 15 }}>{p.author.name}</Text>
              {p.kind === "SELL" ? <Badge label="Seller" /> : null}
              {p.kind === "GRATITUDE" ? <Badge label="Gratitude" tone="amber" /> : null}
              {p.author.verified ? <Text style={{ color: colors.green }}>✔</Text> : null}
            </Row>
            <Small>
              {p.author.occupation ? `${p.author.occupation} · ` : ""}
              {p.author.tower ? `${p.author.tower} · ` : ""}
              {timeAgo(p.createdAt)}
            </Small>
          </View>
        </Row>

        <P style={{ fontSize: 15, lineHeight: 22 }}>{p.text}</P>
        {(p.emoji || p.kind === "GRATITUDE" || p.kind === "SELL") ? (
          <Image
            source={photoForPost(p)}
            style={{ width: "100%", height: 185, borderRadius: 14, backgroundColor: "#F5EFF8" }}
            resizeMode="cover"
          />
        ) : null}

        <Row gap={18} style={{ paddingTop: 4 }}>
          <Pressable onPress={toggleLike} hitSlop={8}>
            <Text style={{ fontWeight: "600" }}>
              {p.likedByMe ? "❤️" : "🤍"} {p.likes}
            </Text>
          </Pressable>
          <Text style={{ fontWeight: "600", color: colors.pink }}>💬 {comments.length || p.comments} comments</Text>
          {p.price ? <Text style={{ color: colors.pink, fontWeight: "700" }}>🛍️ {rupees(p.price)}</Text> : null}
          <Pressable onPress={() => Share.share({ message: `${p.author.name} on SheZone: ${p.text}` })} hitSlop={8} style={{ marginLeft: "auto" }}>
            <Text>↗ Share</Text>
          </Pressable>
        </Row>
      </Card>

      <Card>
        <H2>Comments ({comments.length})</H2>
        {comments.length === 0 ? (
          <Small>No comments yet. Be the first neighbour to reply!</Small>
        ) : (
          comments.map((c) => (
            <View key={c.id} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 4 }}>
              <Row gap={8}>
                <Avatar name={c.author.name} size={30} showPhoto />
                <View style={{ flex: 1 }}>
                  <Row gap={6}>
                    <Text style={{ fontWeight: "700", fontSize: 13 }}>{c.author.name}</Text>
                    {c.author.verified ? <Text style={{ color: colors.green, fontSize: 12 }}>✔</Text> : null}
                    <Small>
                      {c.author.tower ? `${c.author.tower} · ` : ""}
                      {timeAgo(c.createdAt)}
                    </Small>
                  </Row>
                </View>
              </Row>
              <P style={{ marginLeft: 38 }}>{c.text}</P>
            </View>
          ))
        )}

        <View style={{ gap: 8, marginTop: 6 }}>
          <AiAssistBar mode="comment" draft={commentText} onApply={setCommentText} />
          <Input
            label="Add a comment"
            value={commentText}
            onChangeText={setCommentText}
            placeholder="Write a helpful reply to your neighbour…"
            multiline
          />
          <Button
            title="Post Comment"
            small
            onPress={addComment}
            loading={submitting}
            disabled={commentText.trim().length < 1}
            style={{ alignSelf: "flex-start" }}
          />
        </View>
      </Card>
    </Screen>
  );
}
