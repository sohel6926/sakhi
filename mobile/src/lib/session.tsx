import * as SecureStore from "expo-secure-store";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Platform } from "react-native";
import { api, ApiError, setAuthToken } from "./api";
import { initPurchases, resetPurchases } from "./purchases";
import type { Me } from "./types";

const KEY = "sakhi.token";

const storage = {
  async get() {
    if (Platform.OS === "web") return globalThis.localStorage?.getItem(KEY) ?? null;
    return SecureStore.getItemAsync(KEY);
  },
  async set(v: string | null) {
    if (Platform.OS === "web") {
      if (v) globalThis.localStorage?.setItem(KEY, v);
      else globalThis.localStorage?.removeItem(KEY);
      return;
    }
    if (v) await SecureStore.setItemAsync(KEY, v);
    else await SecureStore.deleteItemAsync(KEY);
  },
};

type Session = {
  ready: boolean;
  token: string | null;
  me: Me | null;
  signIn: (token: string) => Promise<Me | null>;
  signOut: () => Promise<void>;
  refresh: () => Promise<Me | null>;
};

const Ctx = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [me, setMe] = useState<Me | null>(null);

  const refresh = useCallback(async () => {
    try {
      const m = await api<Me>("/me");
      setMe(m);
      return m;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setAuthToken(null);
        setToken(null);
        setMe(null);
        await storage.set(null);
      }
      return null;
    }
  }, []);

  useEffect(() => {
    (async () => {
      const t = await storage.get();
      if (t) {
        setAuthToken(t);
        setToken(t);
        const m = await refresh();
        if (m) initPurchases(m.id);
      }
      setReady(true);
    })();
  }, [refresh]);

  const signIn = useCallback(
    async (t: string) => {
      setAuthToken(t);
      setToken(t);
      await storage.set(t);
      const m = await refresh();
      if (m) initPurchases(m.id);
      return m;
    },
    [refresh],
  );

  const signOut = useCallback(async () => {
    setAuthToken(null);
    setToken(null);
    setMe(null);
    await storage.set(null);
    await resetPurchases();
  }, []);

  const value = useMemo(() => ({ ready, token, me, signIn, signOut, refresh }), [ready, token, me, signIn, signOut, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSession must be used inside SessionProvider");
  return s;
}

/** Where should this user be? Used by the root redirect. */
export function nextRoute(s: Pick<Session, "token" | "me">): string {
  if (!s.token || !s.me) return "/welcome";
  if (!s.me.name) return "/profile";
  if (!s.me.community) return "/community";
  if (s.me.verification === "PROVISIONAL") return "/verify";
  return "/home";
}
