import * as SecureStore from "expo-secure-store";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Platform } from "react-native";
import type { Board, ClassLevel, TeachLang } from "./data";
import type { PayMethod, PlanId } from "./plans";

const KEY = "chinnibadi.state.v1";

export type Child = {
  id: string;
  name: string;
  avatar: string;
  classLevel: ClassLevel;
  board: Board;
  lang: TeachLang;
  teacherId: string;
};

export type Subscription = {
  planId: PlanId;
  method: PayMethod;
  /** trial → active on first renewal; cancelled = auto-pay off, access until `accessUntil`. */
  status: "trial" | "active" | "cancelled";
  autoPay: boolean;
  startedAt: string;
  accessUntil: string;
  nextChargeAt: string | null;
  nextChargeAmount: number | null;
  demo: boolean;
};

export type Parent = { phone?: string; via: "phone" | "google" | "apple"; consentAt: string };

type State = {
  parent: Parent | null;
  children: Child[];
  activeChildId: string | null;
  subscription: Subscription | null;
  paywallSeen: boolean;
};

const EMPTY: State = { parent: null, children: [], activeChildId: null, subscription: null, paywallSeen: false };

const storage = {
  async get(): Promise<string | null> {
    try {
      if (Platform.OS === "web") return globalThis.localStorage?.getItem(KEY) ?? null;
      return await SecureStore.getItemAsync(KEY);
    } catch {
      return null;
    }
  },
  async set(v: string | null) {
    try {
      if (Platform.OS === "web") {
        if (v) globalThis.localStorage?.setItem(KEY, v);
        else globalThis.localStorage?.removeItem(KEY);
        return;
      }
      if (v) await SecureStore.setItemAsync(KEY, v);
      else await SecureStore.deleteItemAsync(KEY);
    } catch {
      // storage unavailable: state lives in memory for this session
    }
  },
};

type Ctx = State & {
  ready: boolean;
  child: Child | null;
  hasAccess: boolean;
  signIn: (p: Parent) => void;
  signOut: () => void;
  saveChild: (c: Omit<Child, "id" | "teacherId"> & { id?: string; teacherId?: string }) => string;
  setTeacher: (childId: string, teacherId: string) => void;
  setSubscription: (s: Subscription | null) => void;
  markPaywallSeen: () => void;
};

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<State>(EMPTY);
  // Access is checked against app-open time; reopening the app re-evaluates it.
  const [openedAt] = useState(() => Date.now());

  useEffect(() => {
    storage.get().then((raw) => {
      if (raw) {
        try {
          setState({ ...EMPTY, ...JSON.parse(raw) });
        } catch {
          // corrupted state: start fresh
        }
      }
      setReady(true);
    });
  }, []);

  const update = useCallback((fn: (s: State) => State) => {
    setState((prev) => {
      const next = fn(prev);
      storage.set(JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo<Ctx>(() => {
    const child = state.children.find((c) => c.id === state.activeChildId) ?? state.children[0] ?? null;
    const sub = state.subscription;
    const hasAccess = !!sub && new Date(sub.accessUntil).getTime() > openedAt;
    return {
      ...state,
      ready,
      child,
      hasAccess,
      signIn: (parent) => update((s) => ({ ...s, parent })),
      signOut: () => {
        setState(EMPTY);
        storage.set(null);
      },
      saveChild: (c) => {
        const id = c.id ?? `c_${Date.now().toString(36)}`;
        update((s) => {
          const existing = s.children.find((x) => x.id === id);
          const teacherId = c.teacherId ?? existing?.teacherId ?? "anu";
          const merged: Child = { ...c, id, teacherId };
          const list = existing ? s.children.map((x) => (x.id === id ? merged : x)) : [...s.children, merged];
          return { ...s, children: list, activeChildId: id };
        });
        return id;
      },
      setTeacher: (childId, teacherId) =>
        update((s) => ({ ...s, children: s.children.map((c) => (c.id === childId ? { ...c, teacherId } : c)) })),
      setSubscription: (subscription) => update((s) => ({ ...s, subscription, paywallSeen: true })),
      markPaywallSeen: () => update((s) => ({ ...s, paywallSeen: true })),
    };
  }, [state, ready, update, openedAt]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const v = useContext(StoreCtx);
  if (!v) throw new Error("useStore outside StoreProvider");
  return v;
}
