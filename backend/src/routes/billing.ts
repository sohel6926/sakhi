import { Router } from "express";
import { z } from "zod";
import type { PlanTier, SubscriptionStatus } from "@prisma/client";
import { prisma } from "../lib/db.js";
import { config } from "../lib/config.js";
import { HttpError, parse } from "../lib/http.js";
import { me, requireAuth } from "../lib/auth.js";
import { activeTier, PRODUCT_IDS, productToPlan, publicPlans } from "../lib/plans.js";

export const billingRouter = Router();

billingRouter.get("/plans", (_req, res) => {
  res.json({ plans: publicPlans(), productIds: Object.keys(PRODUCT_IDS), currency: "INR" });
});

billingRouter.get("/subscription", requireAuth, async (req, res) => {
  const sub = await prisma.subscription.findUnique({ where: { userId: me(req).id } });
  res.json({ ...sub, activeTier: await activeTier(me(req)) });
});

/**
 * Development-only purchase so the paywall can be tested without store accounts.
 * Real purchases go: app -> Google Play / App Store (via RevenueCat SDK) -> RevenueCat webhook below.
 */
billingRouter.post("/subscription/mock-purchase", requireAuth, async (req, res) => {
  if (!config.allowMockPurchases) throw new HttpError(403, "Test purchases are disabled");
  const { productId } = parse(z.object({ productId: z.string() }), req.body);
  const plan = productToPlan(productId);
  if (!plan) throw new HttpError(400, "Unknown product");
  const expiresAt = new Date(Date.now() + (plan.period === "MONTHLY" ? 30 : 365) * 864e5);
  const sub = await prisma.subscription.upsert({
    where: { userId: me(req).id },
    create: { userId: me(req).id, tier: plan.tier, period: plan.period, status: "ACTIVE", store: "MOCK", productId, expiresAt },
    update: { tier: plan.tier, period: plan.period, status: "ACTIVE", store: "MOCK", productId, expiresAt },
  });
  res.json(sub);
});

billingRouter.post("/subscription/mock-cancel", requireAuth, async (req, res) => {
  if (!config.allowMockPurchases) throw new HttpError(403, "Test purchases are disabled");
  await prisma.subscription.update({ where: { userId: me(req).id }, data: { tier: "FREE", status: "EXPIRED", period: null, productId: null, expiresAt: null } });
  res.json({ ok: true });
});

/**
 * RevenueCat webhook — single source of truth for paid plans on both stores.
 * Configure in RevenueCat: Integrations -> Webhooks -> URL https://<api>/webhooks/revenuecat,
 * Authorization header = REVENUECAT_WEBHOOK_AUTH. The app calls Purchases.logIn(userId),
 * so app_user_id is our User.id.
 */
billingRouter.post("/webhooks/revenuecat", async (req, res) => {
  if (req.headers.authorization !== config.revenueCatWebhookAuth) throw new HttpError(401, "Unauthorized");
  const event = req.body?.event as
    | { type: string; app_user_id: string; product_id?: string; new_product_id?: string; expiration_at_ms?: number; store?: string; original_transaction_id?: string }
    | undefined;
  if (!event?.app_user_id) return res.json({ ignored: true });

  const user = await prisma.user.findUnique({ where: { id: event.app_user_id } });
  if (!user) return res.json({ ignored: "unknown user" }); // anonymous RC ids, etc.

  const productId = event.new_product_id ?? event.product_id ?? "";
  const plan = productToPlan(productId);
  const expiresAt = event.expiration_at_ms ? new Date(event.expiration_at_ms) : null;
  const store = event.store === "APP_STORE" ? "APP_STORE" : event.store === "PLAY_STORE" ? "PLAY_STORE" : event.store ?? null;

  let status: SubscriptionStatus | null = null;
  let tier: PlanTier | null = plan?.tier ?? null;
  switch (event.type) {
    case "INITIAL_PURCHASE":
    case "RENEWAL":
    case "PRODUCT_CHANGE":
    case "UNCANCELLATION":
    case "SUBSCRIPTION_EXTENDED":
      status = "ACTIVE";
      break;
    case "CANCELLATION": // auto-renew turned off; keeps access until expiresAt
      status = "CANCELLED";
      break;
    case "BILLING_ISSUE":
      status = "GRACE";
      break;
    case "EXPIRATION":
      status = "EXPIRED";
      tier = "FREE";
      break;
    default:
      return res.json({ ignored: event.type });
  }

  await prisma.subscription.upsert({
    where: { userId: user.id },
    create: { userId: user.id, tier: tier ?? "FREE", period: plan?.period ?? null, status, store, productId, expiresAt, originalTransactionId: event.original_transaction_id },
    update: {
      status,
      ...(tier ? { tier } : {}),
      ...(plan ? { period: plan.period, productId } : {}),
      ...(expiresAt ? { expiresAt } : {}),
      store,
      originalTransactionId: event.original_transaction_id,
    },
  });
  res.json({ ok: true });
});

// ---------- Trust & safety admin ----------
billingRouter.post("/admin/users/:id/verification", async (req, res) => {
  if (req.headers["x-admin-key"] !== config.adminKey) throw new HttpError(401, "Unauthorized");
  const { decision, reason } = parse(z.object({ decision: z.enum(["VERIFIED", "HOLD"]), reason: z.string().max(300).optional() }), req.body);
  if (decision === "HOLD" && !reason) throw new HttpError(400, "A hold always needs a reason the user can read");
  await prisma.user.update({ where: { id: String(req.params.id) }, data: { verification: decision, holdReason: decision === "HOLD" ? reason : null } });
  res.json({ ok: true });
});
