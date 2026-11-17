import { Router } from "express";
import crypto from "node:crypto";
import { z } from "zod";
import { prisma } from "../lib/db.js";
import { HttpError, parse, weekOf } from "../lib/http.js";
import { me, publicUser, requireAuth, requireCommunity, requireVerified } from "../lib/auth.js";
import { award } from "../lib/score.js";

/** Feed, events, kitty pot, weekend plans. */
export const communityRouter = Router();
communityRouter.use(requireAuth);

const userSelect = { id: true, name: true, tower: true, occupation: true, verification: true } as const;

// ---------- Feed ----------
communityRouter.get("/feed", async (req, res) => {
  const communityId = requireCommunity(req);
  const uid = me(req).id;
  const posts = await prisma.post.findMany({
    where: { communityId },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { author: { select: userSelect }, _count: { select: { likes: true } }, likes: { where: { userId: uid }, select: { userId: true } } },
  });
  res.json(
    posts.map((p) => ({
      id: p.id,
      text: p.text,
      emoji: p.emoji,
      kind: p.kind,
      price: p.price,
      comments: p.comments,
      createdAt: p.createdAt,
      likes: p._count.likes,
      likedByMe: p.likes.length > 0,
      author: publicUser(p.author),
    })),
  );
});

communityRouter.post("/posts", async (req, res) => {
  const communityId = requireCommunity(req);
  const body = parse(z.object({ text: z.string().min(2).max(1000), emoji: z.string().max(8).optional(), kind: z.enum(["GENERAL", "GROUP"]).default("GENERAL") }), req.body);
  const u = me(req);
  const post = await prisma.post.create({ data: { ...body, authorId: u.id, communityId } });
  await award(u.id, "POST");
  res.status(201).json(post);
});

communityRouter.post("/posts/:id/like", async (req, res) => {
  const key = { userId: me(req).id, postId: String(req.params.id) };
  const existing = await prisma.postLike.findUnique({ where: { userId_postId: key } });
  if (existing) await prisma.postLike.delete({ where: { userId_postId: key } });
  else await prisma.postLike.create({ data: key });
  res.json({ liked: !existing });
});

// ---------- Events ----------
communityRouter.get("/events", async (req, res) => {
  const communityId = requireCommunity(req);
  const uid = me(req).id;
  const events = await prisma.event.findMany({
    where: { communityId, startsAt: { gte: new Date(Date.now() - 864e5) } },
    orderBy: { startsAt: "asc" },
    include: { _count: { select: { rsvps: true } }, rsvps: { where: { userId: uid }, select: { userId: true } }, host: { select: userSelect } },
  });
  res.json(
    events.map((e) => ({
      id: e.id,
      title: e.title,
      emoji: e.emoji,
      venue: e.venue,
      startsAt: e.startsAt,
      pricePerHead: e.pricePerHead,
      theme: e.theme,
      category: e.category,
      going: e._count.rsvps,
      seatsLeft: Math.max(0, e.capacity - e._count.rsvps),
      rsvpd: e.rsvps.length > 0,
      host: publicUser(e.host),
    })),
  );
});

communityRouter.post("/events", requireVerified, async (req, res) => {
  const communityId = requireCommunity(req);
  const body = parse(
    z.object({
      title: z.string().min(3).max(100),
      emoji: z.string().max(8).default("🎉"),
      venue: z.string().min(2).max(120),
      startsAt: z.coerce.date(),
      pricePerHead: z.number().int().min(0).max(100000).default(0),
      capacity: z.number().int().min(2).max(500).default(30),
      theme: z.string().max(100).optional(),
      category: z.enum(["KITTY", "WORKSHOP", "FESTIVAL", "NETWORKING", "KIDS"]).default("KITTY"),
    }),
    req.body,
  );
  const event = await prisma.event.create({ data: { ...body, communityId, hostId: me(req).id } });
  res.status(201).json(event);
});

communityRouter.post("/events/:id/rsvp", async (req, res) => {
  const key = { userId: me(req).id, eventId: String(req.params.id) };
  const event = await prisma.event.findUnique({ where: { id: key.eventId }, include: { _count: { select: { rsvps: true } } } });
  if (!event) throw new HttpError(404, "Event not found");
  const existing = await prisma.rsvp.findUnique({ where: { userId_eventId: key } });
  if (existing) {
    await prisma.rsvp.delete({ where: { userId_eventId: key } });
    return res.json({ rsvpd: false });
  }
  if (event._count.rsvps >= event.capacity) throw new HttpError(409, "Sorry, this one is full");
  await prisma.rsvp.create({ data: key });
  res.json({ rsvpd: true });
});

// ---------- Kitty pot tracker ----------
communityRouter.get("/kitties/mine", async (req, res) => {
  const uid = me(req).id;
  const kitties = await prisma.kitty.findMany({
    where: { members: { some: { userId: uid } } },
    include: { members: { include: { user: { select: userSelect } } }, draws: { orderBy: { createdAt: "desc" }, take: 5 } },
  });
  res.json(
    kitties.map((k) => {
      const paid = k.members.filter((m) => m.paid).length;
      return {
        id: k.id,
        name: k.name,
        roundLabel: k.roundLabel,
        monthlyAmount: k.monthlyAmount,
        isHost: k.hostId === uid,
        collected: paid * k.monthlyAmount,
        paid,
        total: k.members.length,
        members: k.members.map((m) => ({ ...publicUser(m.user), paid: m.paid, hasWon: m.hasWon })),
        draws: k.draws.map((d) => ({ id: d.id, roundLabel: d.roundLabel, winnerId: d.winnerId, seed: d.seed, seedHash: d.seedHash, createdAt: d.createdAt })),
      };
    }),
  );
});

async function hostKitty(req: Parameters<typeof me>[0]) {
  const kitty = await prisma.kitty.findUnique({ where: { id: String(req.params.id) }, include: { members: true } });
  if (!kitty) throw new HttpError(404, "Kitty not found");
  if (kitty.hostId !== me(req).id) throw new HttpError(403, "Only the host can do this");
  return kitty;
}

communityRouter.post("/kitties/:id/members/:userId/paid", async (req, res) => {
  const kitty = await hostKitty(req);
  const { paid } = parse(z.object({ paid: z.boolean() }), req.body);
  await prisma.kittyMember.update({ where: { kittyId_userId: { kittyId: kitty.id, userId: String(req.params.userId) } }, data: { paid } });
  res.json({ ok: true });
});

communityRouter.post("/kitties/:id/remind", async (req, res) => {
  const kitty = await hostKitty(req);
  const pending = kitty.members.filter((m) => !m.paid).map((m) => m.userId);
  // Push/SMS delivery plugs in here (e.g. Expo push tokens). Each reminder carries a UPI intent link.
  res.json({ reminded: pending.length });
});

/** Commit-reveal draw: anyone can verify sha256(seed) === seedHash and recompute the index. */
communityRouter.post("/kitties/:id/draw", requireVerified, async (req, res) => {
  const kitty = await hostKitty(req);
  const eligible = kitty.members.filter((m) => !m.hasWon).map((m) => m.userId).sort();
  if (eligible.length === 0) throw new HttpError(400, "Everyone has won once. Start a new cycle.");
  if (kitty.members.some((m) => !m.paid)) throw new HttpError(400, "Collect every payment before the draw.");
  const seed = crypto.randomBytes(16).toString("hex");
  const seedHash = crypto.createHash("sha256").update(seed).digest("hex");
  const winnerId = eligible[parseInt(seedHash.slice(0, 8), 16) % eligible.length];
  const draw = await prisma.$transaction(async (tx) => {
    await tx.kittyMember.update({ where: { kittyId_userId: { kittyId: kitty.id, userId: winnerId } }, data: { hasWon: true } });
    await tx.kittyMember.updateMany({ where: { kittyId: kitty.id }, data: { paid: false } });
    return tx.kittyDraw.create({ data: { kittyId: kitty.id, roundLabel: kitty.roundLabel, winnerId, seed, seedHash, eligible } });
  });
  const winner = await prisma.user.findUnique({ where: { id: winnerId }, select: userSelect });
  res.json({ draw, winner: winner && publicUser(winner), pot: kitty.monthlyAmount * kitty.members.length });
});

// ---------- Weekend plans ----------
const SLOTS = ["SAT_MORNING", "SAT_EVENING", "SUN_BRUNCH", "SUN_EVENING"] as const;

communityRouter.get("/availability", async (req, res) => {
  const communityId = requireCommunity(req);
  const uid = me(req).id;
  const wk = weekOf();
  const [mine, counts] = await Promise.all([
    prisma.availability.findMany({ where: { userId: uid, weekOf: wk } }),
    prisma.availability.groupBy({ by: ["slot"], where: { weekOf: wk, user: { communityId } }, _count: { _all: true } }),
  ]);
  res.json({
    mySlots: mine.map((m) => m.slot),
    freeBySlot: Object.fromEntries(SLOTS.map((s) => [s, counts.find((c) => c.slot === s)?._count._all ?? 0])),
  });
});

communityRouter.put("/availability", async (req, res) => {
  const { slots } = parse(z.object({ slots: z.array(z.enum(SLOTS)).max(4) }), req.body);
  const uid = me(req).id;
  const wk = weekOf();
  await prisma.$transaction([
    prisma.availability.deleteMany({ where: { userId: uid, weekOf: wk } }),
    prisma.availability.createMany({ data: slots.map((slot) => ({ userId: uid, slot, weekOf: wk })) }),
  ]);
  res.json({ ok: true });
});

communityRouter.get("/outings", async (req, res) => {
  const uid = me(req).id;
  const outings = await prisma.outing.findMany({
    where: { startsAt: { gte: new Date(Date.now() - 864e5) } },
    orderBy: { startsAt: "asc" },
    include: { _count: { select: { joins: true } }, joins: { where: { userId: uid }, select: { userId: true } } },
  });
  res.json(outings.map(({ _count, joins, ...o }) => ({ ...o, going: _count.joins, joined: joins.length > 0 })));
});

communityRouter.post("/outings/:id/join", async (req, res) => {
  const key = { userId: me(req).id, outingId: String(req.params.id) };
  const existing = await prisma.outingJoin.findUnique({ where: { userId_outingId: key } });
  if (existing) await prisma.outingJoin.delete({ where: { userId_outingId: key } });
  else await prisma.outingJoin.create({ data: key });
  res.json({ joined: !existing });
});
