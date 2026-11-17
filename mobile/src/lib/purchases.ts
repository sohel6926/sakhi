import { Platform } from "react-native";
import Purchases, { type PurchasesPackage } from "react-native-purchases";
import { api } from "./api";

/**
 * Subscriptions go through Google Play Billing / Apple StoreKit via RevenueCat
 * (both stores require their own billing for digital subscriptions).
 * RevenueCat then calls our backend webhook, which is the source of truth for the user's plan.
 *
 * Without RevenueCat keys (local development) the paywall falls back to a backend
 * "test purchase" that the server only allows when ALLOW_MOCK_PURCHASES=true.
 */
const RC_KEY = Platform.select({
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
});

let configured = false;

export const storeBillingEnabled = Boolean(RC_KEY) && Platform.OS !== "web";

export async function initPurchases(userId: string) {
  if (!storeBillingEnabled) return;
  try {
    if (!configured) {
      Purchases.configure({ apiKey: RC_KEY!, appUserID: userId });
      configured = true;
    } else {
      await Purchases.logIn(userId);
    }
  } catch (e) {
    console.warn("RevenueCat init failed", e);
  }
}

export async function resetPurchases() {
  if (!configured) return;
  try {
    await Purchases.logOut();
  } catch {
    // already anonymous
  }
}

/** Store packages keyed by our product id (sakhi_pro_monthly, ...). */
export async function loadStorePackages(): Promise<Record<string, PurchasesPackage>> {
  if (!storeBillingEnabled) return {};
  const offerings = await Purchases.getOfferings();
  const out: Record<string, PurchasesPackage> = {};
  for (const pkg of offerings.current?.availablePackages ?? []) {
    out[pkg.product.identifier.split(":")[0]] = pkg;
  }
  return out;
}

export async function buy(productId: string, packages: Record<string, PurchasesPackage>) {
  const pkg = packages[productId];
  if (pkg) {
    await Purchases.purchasePackage(pkg);
    // Webhook updates the server within seconds; poll briefly so the UI reflects it.
    for (let i = 0; i < 5; i++) {
      const sub = await api<{ activeTier: string }>("/subscription");
      if (sub.activeTier !== "FREE") return;
      await new Promise((r) => setTimeout(r, 1500));
    }
    return;
  }
  // Development fallback
  await api("/subscription/mock-purchase", { body: { productId } });
}

export async function restore() {
  if (!storeBillingEnabled) return;
  await Purchases.restorePurchases();
}

export function isUserCancelled(e: unknown) {
  return typeof e === "object" && e !== null && (e as { userCancelled?: boolean }).userCancelled === true;
}
