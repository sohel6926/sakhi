import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert } from "react-native";
import { api, ApiError } from "./api";

/** Fetches on screen focus (and whenever the path changes); returns data + reload. */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!path) return;
    setLoading(true);
    try {
      setData(await api<T>(path));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [path]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { data, loading, error, reload, setData };
}

/** Shows a friendly alert; routes plan limits to the paywall and locked actions to verification info. */
export function handleError(e: unknown) {
  if (e instanceof ApiError && e.code === "UPGRADE_REQUIRED") {
    Alert.alert("Upgrade to unlock", e.message, [
      { text: "Not now", style: "cancel" },
      { text: "See plans", onPress: () => router.push("/plans") },
    ]);
    return;
  }
  if (e instanceof ApiError && e.code === "NOT_VERIFIED") {
    Alert.alert("Almost there 🌸", e.message);
    return;
  }
  Alert.alert("Oops", e instanceof Error ? e.message : "Something went wrong");
}
