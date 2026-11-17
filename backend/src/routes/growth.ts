import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/db.js";
import { parse } from "../lib/http.js";
import { me, requireAuth } from "../lib/auth.js";
import { consumeAi } from "../lib/plans.js";
import { askSakhi, priceHelper, writeCaption } from "../lib/ai.js";

/** AI Studio + leaderboard. */
export const growthRouter = Router();
growthRouter.use(requireAuth);

growthRouter.post("/ai/caption", async (req, res) => {
  const body = parse(
    z.object({
      product: z.string().min(2).max(120),
      details: z.string().max(300).optional(),
      language: z.enum(["English", "Hindi", "Hinglish", "Telugu"]).default("English"),
      channel: z.enum(["WhatsApp status", "WhatsApp broadcast", "Instagram"]).default("WhatsApp status"),
    }),
    req.body,
  );
  const usage = await consumeAi(me(req), "caption");
  res.json({ ...(await writeCaption(body)), usage });
});

growthRouter.post("/ai/ask", async (req, res) => {
  const { message } = parse(z.object({ message: z.string().min(2).max(500) }), req.body);
  const usage = await consumeAi(me(req), "ask");
  res.json({ ...(await askSakhi(message)), usage });
});

// Price helper is plain arithmetic, so it never counts against the AI quota.
growthRouter.post("/ai/price", async (req, res) => {
  const body = parse(
    z.object({
      ingredientCost: z.number().min(0),
      packagingCost: z.number().min(0).default(0),
      hours: z.number().min(0),
      hourlyRate: z.number().min(0).default(150),
      units: z.number().int().min(1),
      marginPct: z.number().min(0).max(300).default(30),
    }),
    req.body,
  );
  res.json(priceHelper(body));
});

/** Weekly leaderboard — points earned in the last 7 days. Scope: city (default) or society. */
growthRouter.get("/leaderboard", async (req, res) => {
  const u = me(req);
  const scope = req.query.scope === "society" ? "society" : "city";
  const community = u.communityId ? await prisma.community.findUnique({ where: { id: u.communityId } }) : null;
  const since = new Date(Date.now() - 7 * 864e5);
  const userWhere = scope === "society" ? { communityId: u.communityId ?? "__none__" } : { community: { city: community?.city ?? "" } };
  const rows = await prisma.scoreEvent.groupBy({
    by: ["userId"],
    where: { createdAt: { gte: since }, user: userWhere },
    _sum: { points: true },
    orderBy: { _sum: { points: "desc" } },
    take: 20,
  });
  const users = await prisma.user.findMany({
    where: { id: { in: rows.map((r) => r.userId) } },
    select: { id: true, name: true, community: { select: { name: true, area: true } } },
  });
  const helps = await prisma.scoreEvent.groupBy({
    by: ["userId"],
    where: { createdAt: { gte: since }, action: "URGENT_HELP_CONFIRMED", userId: { in: rows.map((r) => r.userId) } },
    _count: { _all: true },
  });
  res.json({
    scope,
    city: community?.city ?? null,
    entries: rows.map((r, i) => {
      const usr = users.find((x) => x.id === r.userId);
      return {
        rank: i + 1,
        userId: r.userId,
        name: usr?.name ?? "Sakhi",
        area: usr?.community?.area ?? "",
        points: r._sum.points ?? 0,
        helps: helps.find((h) => h.userId === r.userId)?._count._all ?? 0,
        isMe: r.userId === u.id,
      };
    }),
    prize: { weekly: 5000, rising: 1000, announced: "Monday 8 PM" },
  });
});
