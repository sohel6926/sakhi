import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/db.js";
import { HttpError, parse } from "../lib/http.js";
import { me, publicUser, requireAuth, requireCommunity, requireVerified } from "../lib/auth.js";
import { activeTier, assertCanBoost, assertCanList } from "../lib/plans.js";
import { award } from "../lib/score.js";

/** Bazaar, services directory, urgent help. */
export const marketRouter = Router();
marketRouter.use(requireAuth);

const CATEGORIES = ["FOOD", "FASHION", "BEAUTY", "TUITION", "HANDMADE", "TAILORING"] as const;

// ---------- Bazaar ----------
marketRouter.get("/listings", async (req, res) => {
  const category = req.query.category ? String(req.query.category) : undefined;
  const q = req.query.q ? String(req.query.q) : undefined;
  const listings = await prisma.listing.findMany({
    where: {
      active: true,
      ...(category ? { category } : {}),
      ...(q ? { title: { contains: q, mode: "insensitive" as const } } : {}),
    },
    include: { seller: { select: { id: true, name: true, tower: true, occupation: true, verification: true, subscription: true } } },
    take: 60,
  });
  const now = Date.now();
  // Boosted first, then Pro sellers (priority placement), then rating.
  const scored = listings.map((l) => {
    const boosted = !!l.boostedUntil && l.boostedUntil.getTime() > now;
    const pro = l.seller.subscription?.tier === "PRO" && l.seller.subscription.status !== "EXPIRED";
    return { l, boosted, pro, rank: (boosted ? 100 : 0) + (pro ? 10 : 0) + l.rating };
  });
  scored.sort((a, b) => b.rank - a.rank);
  res.json(
    scored.map(({ l, boosted, pro }) => ({
      id: l.id,
      title: l.title,
      description: l.description,
      emoji: l.emoji,
      category: l.category,
      price: l.price,
      unit: l.unit,
      rating: l.rating,
      ratingCount: l.ratingCount,
      boosted,
      seller: { ...publicUser(l.seller), pro },
    })),
  );
});

marketRouter.get("/listings/mine", async (req, res) => {
  const listings = await prisma.listing.findMany({ where: { sellerId: me(req).id }, orderBy: { createdAt: "desc" }, include: { _count: { select: { orders: true } } } });
  res.json({ tier: await activeTier(me(req)), listings });
});

marketRouter.post("/listings", requireVerified, async (req, res) => {
  const u = me(req);
  await assertCanList(u);
  const body = parse(
    z.object({
      title: z.string().min(3).max(80),
      description: z.string().max(500).optional(),
      emoji: z.string().max(8).default("🛍️"),
      category: z.enum(CATEGORIES),
      price: z.number().int().min(1).max(1000000),
      unit: z.string().max(20).optional(),
    }),
    req.body,
  );
  const listing = await prisma.listing.create({ data: { ...body, sellerId: u.id } });
  res.status(201).json(listing);
});

marketRouter.post("/listings/:id/boost", requireVerified, async (req, res) => {
  const u = me(req);
  const listing = await prisma.listing.findUnique({ where: { id: String(req.params.id) } });
  if (!listing || listing.sellerId !== u.id) throw new HttpError(404, "Listing not found");
  await assertCanBoost(u);
  const updated = await prisma.listing.update({ where: { id: listing.id }, data: { boostedUntil: new Date(Date.now() + 3 * 864e5) } });
  res.json({ boostedUntil: updated.boostedUntil });
});

marketRouter.post("/listings/:id/order", async (req, res) => {
  const { qty } = parse(z.object({ qty: z.number().int().min(1).max(50).default(1) }), req.body ?? {});
  const listing = await prisma.listing.findUnique({ where: { id: String(req.params.id) } });
  if (!listing || !listing.active) throw new HttpError(404, "This item isn't available");
  if (listing.sellerId === me(req).id) throw new HttpError(400, "You can't order your own item");
  const order = await prisma.order.create({ data: { listingId: listing.id, buyerId: me(req).id, qty, amount: qty * listing.price } });
  // Payment: the app opens a UPI intent to the seller (0% commission period). Razorpay escrow can plug in here.
  res.status(201).json(order);
});

marketRouter.post("/orders/:id/rate", async (req, res) => {
  const { rating } = parse(z.object({ rating: z.number().int().min(1).max(5) }), req.body);
  const order = await prisma.order.findUnique({ where: { id: String(req.params.id) }, include: { listing: true } });
  if (!order || order.buyerId !== me(req).id) throw new HttpError(404, "Order not found");
  if (order.rating) throw new HttpError(400, "Already rated");
  const l = order.listing;
  await prisma.$transaction([
    prisma.order.update({ where: { id: order.id }, data: { rating, status: "DELIVERED" } }),
    prisma.listing.update({
      where: { id: l.id },
      data: { rating: (l.rating * l.ratingCount + rating) / (l.ratingCount + 1), ratingCount: { increment: 1 } },
    }),
  ]);
  if (rating >= 4) await award(l.sellerId, "ORDER_RATED_4PLUS");
  res.json({ ok: true });
});

// ---------- Services near me ----------
marketRouter.get("/services", async (req, res) => {
  const communityId = requireCommunity(req);
  const category = req.query.category ? String(req.query.category) : undefined;
  const services = await prisma.service.findMany({
    where: { communityId, ...(category ? { category } : {}) },
    orderBy: { distanceM: "asc" }, // ranked by distance from her door, never by ads
  });
  res.json(services);
});

// ---------- Urgent help ----------
const URGENT = ["GAS", "MEDICINE", "RIDE", "ESSENTIALS", "POWER", "CHILD", "BLOOD", "PET", "OTHER"] as const;

marketRouter.get("/urgent", async (req, res) => {
  const communityId = requireCommunity(req); // urgent help is always own-community only
  const items = await prisma.urgentRequest.findMany({
    where: { communityId, status: { not: "CANCELLED" }, createdAt: { gte: new Date(Date.now() - 2 * 864e5) } },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: { requester: { select: { id: true, name: true, tower: true, occupation: true, verification: true } }, _count: { select: { responses: true } } },
  });
  const resolverIds = items.map((i) => i.resolvedById).filter(Boolean) as string[];
  const resolvers = await prisma.user.findMany({ where: { id: { in: resolverIds } }, select: { id: true, name: true, tower: true } });
  res.json(
    items.map((i) => ({
      id: i.id,
      category: i.category,
      note: i.note,
      status: i.status,
      createdAt: i.createdAt,
      responders: i._count.responses,
      requester: publicUser(i.requester), // flat stays hidden until she accepts a helper
      mine: i.requesterId === me(req).id,
      resolvedBy: resolvers.find((r) => r.id === i.resolvedById) ?? null,
      minutesToResolve: i.resolvedAt ? Math.round((i.resolvedAt.getTime() - i.createdAt.getTime()) / 60000) : null,
    })),
  );
});

marketRouter.post("/urgent", requireVerified, async (req, res) => {
  const communityId = requireCommunity(req);
  const body = parse(z.object({ category: z.enum(URGENT), note: z.string().min(5).max(300) }), req.body);
  const u = me(req);
  const thisWeek = await prisma.urgentRequest.count({ where: { requesterId: u.id, createdAt: { gte: new Date(Date.now() - 7 * 864e5) } } });
  if (thisWeek >= 3) throw new HttpError(429, "You can post up to 3 urgent requests a week. For medical emergencies call 108.");
  const reqRow = await prisma.urgentRequest.create({ data: { ...body, communityId, requesterId: u.id } });
  // Broadcast push to verified neighbours in this community goes here.
  res.status(201).json(reqRow);
});

marketRouter.post("/urgent/:id/respond", requireVerified, async (req, res) => {
  const r = await prisma.urgentRequest.findUnique({ where: { id: String(req.params.id) } });
  if (!r || r.status !== "OPEN") throw new HttpError(404, "This request is no longer open");
  if (r.requesterId === me(req).id) throw new HttpError(400, "That's your own request");
  if (r.communityId !== me(req).communityId) throw new HttpError(403, "Urgent help is for your own community");
  await prisma.urgentResponse.upsert({
    where: { requestId_helperId: { requestId: r.id, helperId: me(req).id } },
    create: { requestId: r.id, helperId: me(req).id },
    update: {},
  });
  res.json({ ok: true });
});

/** Points credit only when the person helped confirms it — the score can't be farmed alone. */
marketRouter.post("/urgent/:id/resolve", async (req, res) => {
  const { helperId } = parse(z.object({ helperId: z.string().optional() }), req.body ?? {});
  const r = await prisma.urgentRequest.findUnique({ where: { id: String(req.params.id) }, include: { responses: true } });
  if (!r || r.requesterId !== me(req).id) throw new HttpError(404, "Request not found");
  if (helperId && !r.responses.some((x) => x.helperId === helperId)) throw new HttpError(400, "That person didn't respond to this request");
  await prisma.urgentRequest.update({ where: { id: r.id }, data: { status: "RESOLVED", resolvedById: helperId ?? null, resolvedAt: new Date() } });
  if (helperId) await award(helperId, "URGENT_HELP_CONFIRMED");
  res.json({ ok: true });
});

marketRouter.get("/urgent/:id/responders", async (req, res) => {
  const r = await prisma.urgentRequest.findUnique({
    where: { id: String(req.params.id) },
    include: { responses: { include: { helper: { select: { id: true, name: true, tower: true, occupation: true, verification: true } } } } },
  });
  if (!r || r.requesterId !== me(req).id) throw new HttpError(404, "Request not found");
  res.json(r.responses.map((x) => publicUser(x.helper)));
});

const SPARE_KINDS = ["GAS", "CAR", "INVERTER", "FIRST_AID", "BLOOD"] as const;

marketRouter.get("/spares", async (req, res) => {
  const communityId = requireCommunity(req);
  const [mine, counts] = await Promise.all([
    prisma.spare.findMany({ where: { userId: me(req).id } }),
    prisma.spare.groupBy({ by: ["kind"], where: { user: { communityId } }, _count: { _all: true } }),
  ]);
  res.json({
    mine: mine.map((s) => s.kind),
    nearby: Object.fromEntries(SPARE_KINDS.map((k) => [k, counts.find((c) => c.kind === k)?._count._all ?? 0])),
  });
});

marketRouter.put("/spares", async (req, res) => {
  const { kinds } = parse(z.object({ kinds: z.array(z.enum(SPARE_KINDS)) }), req.body);
  const uid = me(req).id;
  await prisma.$transaction([prisma.spare.deleteMany({ where: { userId: uid } }), prisma.spare.createMany({ data: kinds.map((kind) => ({ userId: uid, kind })) })]);
  res.json({ ok: true });
});
