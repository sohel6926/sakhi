import Constants from "expo-constants";
import { Platform } from "react-native";
import { mockApi } from "./mockApi";

/**
 * Standalone UI demo mode: enabled when EXPO_PUBLIC_DEMO_MODE=true, or automatically
 * on non-localhost web deployments when no EXPO_PUBLIC_API_URL is configured.
 */
export const IS_DEMO_MODE =
  process.env.EXPO_PUBLIC_DEMO_MODE === "true" ||
  (Platform.OS === "web" &&
    !process.env.EXPO_PUBLIC_API_URL &&
    typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1");

/**
 * API base URL.
 * - Production: set EXPO_PUBLIC_API_URL in eas.json (e.g. https://api.shezone.in).
 * - Development: falls back to the machine running `expo start`, port 4000.
 */
function resolveBaseUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  if (host) return `http://${host}:4000`;
  return Platform.OS === "android" ? "http://10.0.2.2:4000" : "http://localhost:4000";
}

export const API_URL = resolveBaseUrl();

export class ApiError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message);
  }
}

let authToken: string | null = null;
export function setAuthToken(t: string | null) {
  authToken = t;
}

type Opts = { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown };

export async function api<T = any>(path: string, opts: Opts = {}): Promise<T> {
  const method = opts.method ?? (opts.body ? "POST" : "GET");
  if (IS_DEMO_MODE) {
    return mockApi<T>(path, method, opts.body, authToken);
  }
  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach SheZone right now. Check your internet connection.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? "Something went wrong", data.code);
  return data as T;
}
