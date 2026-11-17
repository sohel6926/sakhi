import { prisma } from "./db.js";

/** Helpfulness is weighted highest on purpose (concept doc §10). */
export const POINTS = {
  URGENT_HELP_CONFIRMED: 50,
  REFERRAL_VERIFIED: 40,
  HOSTED_EVENT: 40,
  WELCOMED_NEWCOMER: 30,
  COURSE_COMPLETED: 25,
  ORDER_RATED_4PLUS: 20,
  ATTENDED_EVENT: 15,
  SERVICE_REVIEWED: 10,
  POST: 2,
  NO_SHOW: -25,
  LATE_RETURN: -40,
  FALSE_URGENT: -100,
} as const;

export type ScoreAction = keyof typeof POINTS;

const POST_WEEKLY_CAP = 20;

export async function award(userId: string, action: ScoreAction) {
  if (action === "POST") {
    const weekAgo = new Date(Date.now() - 7 * 864e5);
    const agg = await prisma.scoreEvent.aggregate({
      where: { userId, action: "POST", createdAt: { gte: weekAgo } },
      _sum: { points: true },
    });
    if ((agg._sum.points ?? 0) >= POST_WEEKLY_CAP) return;
  }
  const points = POINTS[action];
  await prisma.scoreEvent.create({ data: { userId, action, points } });
  if (points > 0) await prisma.user.update({ where: { id: userId }, data: { coins: { increment: points } } });
}

export const TIERS = [
  { name: "New Sakhi", emoji: "🌱", min: 0 },
  { name: "Bronze", emoji: "🥉", min: 200 },
  { name: "Silver", emoji: "🥈", min: 500 },
  { name: "Gold", emoji: "🥇", min: 1000 },
  { name: "Diamond", emoji: "💎", min: 2000 },
];

/** Sakhi Score: rolling 90-day window, 0–3000. */
export async function sakhiScore(userId: string) {
  const since = new Date(Date.now() - 90 * 864e5);
  const agg = await prisma.scoreEvent.aggregate({ where: { userId, createdAt: { gte: since } }, _sum: { points: true } });
  const score = Math.max(0, Math.min(3000, agg._sum.points ?? 0));
  const tierIdx = TIERS.reduce((acc, t, i) => (score >= t.min ? i : acc), 0);
  const next = TIERS[tierIdx + 1];
  return { score, tier: TIERS[tierIdx], next: next ? { ...next, pointsAway: next.min - score } : null };
}

export async function weeklyBreakdown(userId: string) {
  const since = new Date(Date.now() - 7 * 864e5);
  const rows = await prisma.scoreEvent.groupBy({
    by: ["action"],
    where: { userId, createdAt: { gte: since } },
    _sum: { points: true },
    _count: { _all: true },
  });
  return rows.map((r) => ({ action: r.action, count: r._count._all, points: r._sum.points ?? 0 }));
}
