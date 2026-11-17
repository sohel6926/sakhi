import type { PlanTier, User } from "@prisma/client";
import { prisma } from "./db.js";
import { HttpError } from "./http.js";

/**
 * Subscription plans. Community is free forever — plans only add seller / AI power.
 * Store product ids must match what you create in Play Console and App Store Connect
 * (and attach to the "plus" / "pro" entitlements in RevenueCat).
 */
export const PLANS = {
  FREE: {
    tier: "FREE" as PlanTier,
    name: "Sakhi",
    tagline: "Everything for community life",
    priceMonthly: 0,
    priceYearly: 0,
    limits: { aiPerMonth: 10, activeListings: 3, boostsPerMonth: 0 },
    features: [
      "Society feed, groups & weekend plans",
      "Kitty pot tracker & lucky draw",
      "Urgent help & services near you",
      "Buy from the Bazaar",
      "Sell up to 3 items",
      "10 AI captions / month",
    ],
    example: {
      who: "Sneha, Tower A",
      story: "Joins walks, RSVPs to the kitty, borrowed a cylinder once at 8 PM. Never needs to pay.",
    },
  },
  PLUS: {
    tier: "PLUS" as PlanTier,
    name: "Sakhi Plus",
    tagline: "For the woman starting to sell",
    priceMonthly: 99,
    priceYearly: 999,
    limits: { aiPerMonth: 100, activeListings: 15, boostsPerMonth: 1 },
    features: [
      "Everything in Sakhi",
      "Sell up to 15 items",
      "100 AI captions & posters / month",
      "1 boosted post in your society / month",
      "Festival poster templates",
    ],
    example: {
      who: "Meghana, terracotta jewellery",
      story: "Lists 12 designs and makes Diwali posters with AI. One extra ₹450 sale pays for 4 months of Plus.",
    },
  },
  PRO: {
    tier: "PRO" as PlanTier,
    name: "Sakhi Pro",
    tagline: "For a growing home business",
    priceMonthly: 199,
    priceYearly: 1999,
    limits: { aiPerMonth: Infinity, activeListings: Infinity, boostsPerMonth: 4 },
    features: [
      "Everything in Plus",
      "Unlimited listings & AI Studio",
      "4 boosts / month across nearby communities",
      "Priority placement in Bazaar search",
      "Sales analytics & Udhaar book reminders",
      "Pro seller badge",
    ],
    example: {
      who: "Kavitha, daily tiffin",
      story: "4 boosts brought 3 new monthly subscribers = ₹7,200/month. Pro costs ₹199.",
    },
  },
} as const;

export const PRODUCT_IDS: Record<string, { tier: PlanTier; period: "MONTHLY" | "YEARLY" }> = {
  sakhi_plus_monthly: { tier: "PLUS", period: "MONTHLY" },
  sakhi_plus_yearly: { tier: "PLUS", period: "YEARLY" },
  sakhi_pro_monthly: { tier: "PRO", period: "MONTHLY" },
  sakhi_pro_yearly: { tier: "PRO", period: "YEARLY" },
};

/** Resolve "sakhi_pro_monthly" or Play's "sakhi_pro_monthly:base-plan". */
export function productToPlan(productId: string) {
  return PRODUCT_IDS[productId.split(":")[0]] ?? null;
}

export function publicPlans() {
  return Object.values(PLANS).map((p) => ({
    ...p,
    limits: {
      aiPerMonth: Number.isFinite(p.limits.aiPerMonth) ? p.limits.aiPerMonth : null,
      activeListings: Number.isFinite(p.limits.activeListings) ? p.limits.activeListings : null,
      boostsPerMonth: p.limits.boostsPerMonth,
    },
  }));
}

export async function activeTier(user: Pick<User, "id">): Promise<PlanTier> {
  const sub = await prisma.subscription.findUnique({ where: { userId: user.id } });
  if (!sub || sub.tier === "FREE") return "FREE";
  if (sub.status === "EXPIRED") return "FREE";
  if (sub.expiresAt && sub.expiresAt.getTime() < Date.now()) return "FREE";
  return sub.tier;
}

function monthStart() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export async function aiUsageThisMonth(userId: string) {
  return prisma.aiUsage.count({ where: { userId, createdAt: { gte: monthStart() } } });
}

/** Throws 402 / UPGRADE_REQUIRED when the plan's AI limit is reached. */
export async function consumeAi(user: User, tool: string) {
  const tier = await activeTier(user);
  const limit = PLANS[tier].limits.aiPerMonth;
  const used = await aiUsageThisMonth(user.id);
  if (used >= limit) {
    throw new HttpError(402, `You've used all ${limit} AI uses this month on ${PLANS[tier].name}. Upgrade for more.`, "UPGRADE_REQUIRED");
  }
  await prisma.aiUsage.create({ data: { userId: user.id, tool } });
  return { used: used + 1, limit: Number.isFinite(limit) ? limit : null };
}

export async function assertCanList(user: User) {
  const tier = await activeTier(user);
  const limit = PLANS[tier].limits.activeListings;
  const count = await prisma.listing.count({ where: { sellerId: user.id, active: true } });
  if (count >= limit) {
    throw new HttpError(402, `${PLANS[tier].name} allows ${limit} active items. Upgrade to list more.`, "UPGRADE_REQUIRED");
  }
}

export async function assertCanBoost(user: User) {
  const tier = await activeTier(user);
  const limit = PLANS[tier].limits.boostsPerMonth;
  const used = await prisma.listing.count({ where: { sellerId: user.id, boostedUntil: { gte: monthStart() } } });
  if (used >= limit) {
    throw new HttpError(402, limit === 0 ? "Boosts come with Sakhi Plus and Pro." : `You've used your ${limit} boosts this month.`, "UPGRADE_REQUIRED");
  }
}
