import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/db.js";
import { config } from "../lib/config.js";
import { HttpError, parse } from "../lib/http.js";
import { me, requireAuth } from "../lib/auth.js";
import { activeTier, aiUsageThisMonth, PLANS } from "../lib/plans.js";
import { sakhiScore, weeklyBreakdown } from "../lib/score.js";

export const meRouter = Router();

// Communities are public so signup can show them before login completes.
meRouter.get("/communities", async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  const communities = await prisma.community.findMany({
    where: q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { area: { contains: q, mode: "insensitive" } }, { pin: q }] } : {},
    include: { _count: { select: { users: true } } },
    orderBy: { name: "asc" },
    take: 30,
  });
  res.json(communities.map((c) => ({ id: c.id, name: c.name, area: c.area, city: c.city, pin: c.pin, rwaPartner: c.rwaPartner, sakhis: c._count.users })));
});

meRouter.use(requireAuth);

meRouter.get("/me", async (req, res) => {
  const u = me(req);
  const [community, tier, score, aiUsed, sub, earnings] = await Promise.all([
    u.communityId ? prisma.community.findUnique({ where: { id: u.communityId }, include: { _count: { select: { users: true } } } }) : null,
    activeTier(u),
    sakhiScore(u.id),
    aiUsageThisMonth(u.id),
    prisma.subscription.findUnique({ where: { userId: u.id } }),
    prisma.order.aggregate({
      where: { listing: { sellerId: u.id }, status: { not: "CANCELLED" }, createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) } },
      _sum: { amount: true },
      _count: true,
    }),
  ]);
  const plan = PLANS[tier];
  res.json({
    id: u.id,
    name: u.name,
    occupation: u.occupation,
    tower: u.tower,
    flat: u.flat, // only ever returned to the owner
    verification: u.verification,
    holdReason: u.holdReason,
    coins: u.coins,
    community: community && { id: community.id, name: community.name, area: community.area, city: community.city, sakhis: community._count.users },
    score,
    plan: {
      tier,
      name: plan.name,
      period: sub?.period ?? null,
      status: sub?.status ?? "ACTIVE",
      expiresAt: sub?.expiresAt ?? null,
      aiUsed,
      aiLimit: Number.isFinite(plan.limits.aiPerMonth) ? plan.limits.aiPerMonth : null,
    },
    earningsThisMonth: { amount: earnings._sum.amount ?? 0, orders: earnings._count },
  });
});

meRouter.get("/me/score", async (req, res) => {
  const u = me(req);
  res.json({ ...(await sakhiScore(u.id)), thisWeek: await weeklyBreakdown(u.id) });
});

meRouter.patch("/me", async (req, res) => {
  const body = parse(z.object({ name: z.string().min(2).max(60).optional(), occupation: z.string().max(80).optional() }), req.body);
  const user = await prisma.user.update({ where: { id: me(req).id }, data: body });
  res.json({ ok: true, name: user.name });
});

meRouter.post("/me/community", async (req, res) => {
  const body = parse(
    z.object({ communityId: z.string(), tower: z.string().min(1).max(20), flat: z.string().min(1).max(20), residentType: z.enum(["owner", "tenant"]) }),
    req.body,
  );
  const u = me(req);
  if (u.communityId && u.communityId !== body.communityId && u.verification === "VERIFIED") {
    throw new HttpError(400, "Your home community is locked after verification. Contact support to move.");
  }
  const exists = await prisma.community.findUnique({ where: { id: body.communityId } });
  if (!exists) throw new HttpError(404, "Community not found");
  await prisma.user.update({ where: { id: u.id }, data: body });
  res.json({ ok: true });
});

/**
 * Face liveness + government ID. The mobile app collects these with your KYC vendor's SDK
 * (e.g. DigiLocker for Aadhaar + a liveness/face-match provider) and sends us the vendor's reference.
 * We never store ID numbers or images. A human reviews every rejection.
 */
meRouter.post("/me/verification", async (req, res) => {
  const body = parse(
    z.object({ idType: z.enum(["AADHAAR_DIGILOCKER", "VOTER_ID", "DRIVING_LICENCE", "PASSPORT", "VIDEO_CALL"]), vendorRef: z.string().max(200).optional() }),
    req.body,
  );
  const u = me(req);
  if (u.verification === "VERIFIED") return res.json({ verification: "VERIFIED" });
  const status = config.autoVerify ? "VERIFIED" : "PENDING";
  await prisma.user.update({
    where: { id: u.id },
    data: { verification: status, verificationIdType: body.idType, verificationSentAt: new Date(), holdReason: null },
  });
  res.json({ verification: status });
});

meRouter.delete("/me", async (req, res) => {
  // Play Store & App Store require in-app account deletion.
  const id = me(req).id;
  await prisma.$transaction([
    prisma.postLike.deleteMany({ where: { userId: id } }),
    prisma.rsvp.deleteMany({ where: { userId: id } }),
    prisma.outingJoin.deleteMany({ where: { userId: id } }),
    prisma.availability.deleteMany({ where: { userId: id } }),
    prisma.spare.deleteMany({ where: { userId: id } }),
    prisma.aiUsage.deleteMany({ where: { userId: id } }),
    prisma.post.deleteMany({ where: { authorId: id } }),
    prisma.listing.updateMany({ where: { sellerId: id }, data: { active: false } }),
    prisma.urgentRequest.updateMany({ where: { requesterId: id, status: "OPEN" }, data: { status: "CANCELLED" } }),
    prisma.user.update({
      where: { id },
      data: { phone: `deleted-${id}`, name: "Deleted user", occupation: null, flat: null, tower: null, verification: "HOLD", holdReason: "Account deleted" },
    }),
  ]);
  res.json({ ok: true });
});
