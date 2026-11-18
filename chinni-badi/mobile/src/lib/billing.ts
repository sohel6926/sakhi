import { Linking, Platform } from "react-native";
import Purchases from "react-native-purchases";
import { planById, type PayMethod, type PlanId } from "./plans";
import type { Subscription } from "./store";

/**
 * How payments work
 * - Google Play / App Store: RevenueCat on top of Play Billing and StoreKit. Required by both stores for
 *   digital subscriptions. The trial is an introductory offer on `chinni_monthly`.
 * - UPI AutoPay / card e-mandate (Android only): Razorpay Subscriptions. Only allowed when the Play
 *   developer account is enrolled in user choice billing for India. The backend creates the Razorpay
 *   subscription (₹7 upfront add-on, ₹69 plan starting after 3 days) and returns its hosted `short_url`.
 * - The backend receives RevenueCat and Razorpay webhooks and is the source of truth for access.
 *
 * Without keys (local development and the web preview) everything runs in demo mode: nothing is charged.
 */
const API_URL = process.env.EXPO_PUBLIC_API_URL;
const RC_KEY = Platform.select({
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
});
const RAZORPAY_ENABLED = process.env.EXPO_PUBLIC_RAZORPAY_ENABLED === "true";

export const storeBillingLive = Boolean(RC_KEY) && !RC_KEY!.includes("REPLACE_ME") && Platform.OS !== "web";
export const razorpayLive = RAZORPAY_ENABLED && Boolean(API_URL);
export const demoMode = !storeBillingLive && !razorpayLive;

/** Payment options shown on the paywall for this device. */
export function availableMethods(): PayMethod[] {
  if (Platform.OS === "ios") return ["appstore"];
  // Android (and the web preview, which mimics Android)
  return ["upi", "card", "play"];
}

/** Apple has no 3-day paid intro period, so iPhone gets a 3-day free trial instead of ₹7. */
export function trialPriceFor(method: PayMethod) {
  return method === "appstore" ? 0 : 7;
}

const DAY = 24 * 60 * 60 * 1000;
const PERIOD_DAYS: Record<PlanId, number> = { trial: 3, monthly: 30, quarterly: 91, yearly: 365 };

let rcConfigured = false;
function ensureRevenueCat(userId: string) {
  if (!storeBillingLive || rcConfigured) return;
  Purchases.configure({ apiKey: RC_KEY!, appUserID: userId });
  rcConfigured = true;
}

export class PaymentPending extends Error {}

export async function subscribe(planId: PlanId, method: PayMethod, userId: string): Promise<Subscription> {
  const plan = planById(planId);
  const now = Date.now();

  if ((method === "play" || method === "appstore") && storeBillingLive) {
    ensureRevenueCat(userId);
    const offerings = await Purchases.getOfferings();
    const pkg = offerings.current?.availablePackages.find((p) => p.product.identifier.split(":")[0] === plan.productId);
    if (!pkg) throw new Error("This plan isn't available in the store yet. Please try again later.");
    await Purchases.purchasePackage(pkg);
    // The backend gets the RevenueCat webhook; the app reads access from /subscription afterwards.
  } else if ((method === "upi" || method === "card") && razorpayLive) {
    const res = await fetch(`${API_URL}/billing/razorpay/subscriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId, method }),
    });
    if (!res.ok) throw new Error("Couldn't start UPI AutoPay. Please try again.");
    const { shortUrl } = (await res.json()) as { shortUrl: string };
    await Linking.openURL(shortUrl);
    // Access is granted when the Razorpay `subscription.authenticated` webhook reaches the backend.
    throw new PaymentPending("Finish the payment in your UPI app. Your plan starts as soon as it's confirmed.");
  }

  // Demo mode (and the shape the backend returns in production)
  const days = PERIOD_DAYS[planId];
  const accessUntil = new Date(now + days * DAY).toISOString();
  return {
    planId,
    method,
    status: planId === "trial" ? "trial" : "active",
    autoPay: true,
    startedAt: new Date(now).toISOString(),
    accessUntil,
    nextChargeAt: accessUntil,
    nextChargeAmount: planId === "trial" ? 69 : plan.price,
    demo: demoMode,
  };
}

/** Turn off auto-pay. Access continues until the end of the period already paid for. */
export async function cancelAutoPay(sub: Subscription): Promise<Subscription> {
  if (sub.method === "play" || sub.method === "appstore") {
    // Stores don't allow cancelling from inside the app: open the store's subscription page.
    const url =
      sub.method === "appstore"
        ? "https://apps.apple.com/account/subscriptions"
        : "https://play.google.com/store/account/subscriptions?package=in.chinnibadi.app";
    if (!sub.demo) {
      await Linking.openURL(url);
      return sub;
    }
  } else if (!sub.demo && razorpayLive) {
    const res = await fetch(`${API_URL}/billing/razorpay/cancel`, { method: "POST" });
    if (!res.ok) throw new Error("Couldn't stop auto-pay. Please try again.");
  }
  return { ...sub, status: "cancelled", autoPay: false, nextChargeAt: null, nextChargeAmount: null };
}

export async function restorePurchases() {
  if (!storeBillingLive) return;
  await Purchases.restorePurchases();
}

export function isUserCancelled(e: unknown) {
  return typeof e === "object" && e !== null && (e as { userCancelled?: boolean }).userCancelled === true;
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
