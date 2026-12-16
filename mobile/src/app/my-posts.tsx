import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Badge, Button, Card, Empty, H2, Input, Loading, Row, Screen, Small } from "@/components/ui";
import { api } from "@/lib/api";
import { colors, timeAgo } from "@/lib/theme";
import type { Post } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

export default function MyPostsScreen() {
  const { data, loading, reload } = useApi<Post[]>("/posts/mine");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [])
  );

  async function saveEdit() {
    if (!editingId || editText.trim().length < 2 || saving) return;
    setSaving(true);
    try {
      await api(`/posts/${editingId}`, { method: "PATCH", body: { text: editText.trim() } });
      setEditingId(null);
      setEditText("");
      await reload();
    } catch (e) {
      handleError(e);
    } finally {
      setSaving(false);
    }
  }

  async function removePost(id: string) {
    try {
      await api(`/posts/${id}`, { method: "DELETE" });
      await reload();
    } catch (e) {
      handleError(e);
    }
  }

  const posts = data ?? [];

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading && !data}>
      <Button title="＋ Create New Post" onPress={() => router.push("/new-post")} />

      {editingId ? (
        <Card style={{ borderColor: colors.pink, borderWidth: 1.5 }}>
          <H2>Edit Post</H2>
          <Input value={editText} onChangeText={setEditText} multiline maxLength={1000} />
          <Row gap={8}>
            <Button title="Save Changes" small onPress={saveEdit} loading={saving} style={{ flex: 1 }} />
            <Button title="Cancel" small kind="ghost" onPress={() => setEditingId(null)} />
          </Row>
        </Card>
      ) : null}

      {loading && !data ? <Loading /> : null}
      {posts.length === 0 && !loading ? (
        <Empty emoji="📝" text="You haven't shared any posts yet." />
      ) : (
        posts.map((p) => (
          <Card key={p.id}>
            <Row style={{ justifyContent: "space-between" }}>
              <Badge label={p.kind} tone="purple" />
              <Small>{timeAgo(p.createdAt)}</Small>
            </Row>
            <Pressable onPress={() => router.push({ pathname: "/post-detail", params: { id: p.id } })}>
              <Text style={{ color: colors.ink, lineHeight: 20, fontSize: 14.5 }}>{p.text}</Text>
            </Pressable>
            <Row style={{ justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
              <Small>❤️ {p.likes} · 💬 {p.comments} comments</Small>
              <Row gap={8}>
                <Button
                  title="✏️ Edit"
                  small
                  kind="secondary"
                  onPress={() => {
                    setEditingId(p.id);
                    setEditText(p.text);
                  }}
                />
                <Pressable onPress={() => removePost(p.id)} hitSlop={6}>
                  <Small style={{ color: colors.red, fontWeight: "700" }}>Delete</Small>
                </Pressable>
              </Row>
            </Row>
          </Card>
        ))
      )}
    </Screen>
  );
}
