/**
 * Demo data mirroring the prototype (My Home Bhooja, Gachibowli).
 * Sign in as Priya with 9849012345 / OTP 123456 in development.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const daysFromNow = (d: number, h = 10) => {
  const x = new Date();
  x.setDate(x.getDate() + d);
  x.setHours(h, 0, 0, 0);
  return x;
};
const ago = (mins: number) => new Date(Date.now() - mins * 60000);

async function main() {
  // Wipe in dependency order (dev only).
  await prisma.$transaction([
    prisma.aiUsage.deleteMany(),
    prisma.scoreEvent.deleteMany(),
    prisma.spare.deleteMany(),
    prisma.urgentResponse.deleteMany(),
    prisma.urgentRequest.deleteMany(),
    prisma.service.deleteMany(),
    prisma.order.deleteMany(),
    prisma.listing.deleteMany(),
    prisma.availability.deleteMany(),
    prisma.outingJoin.deleteMany(),
    prisma.outing.deleteMany(),
    prisma.kittyDraw.deleteMany(),
    prisma.kittyMember.deleteMany(),
    prisma.kitty.deleteMany(),
    prisma.rsvp.deleteMany(),
    prisma.event.deleteMany(),
    prisma.postLike.deleteMany(),
    prisma.post.deleteMany(),
    prisma.subscription.deleteMany(),
    prisma.otp.deleteMany(),
    prisma.user.deleteMany(),
    prisma.community.deleteMany(),
  ]);

  const communities = [
    ["My Home Bhooja", "Gachibowli", "500032", true],
    ["Sri Aditya Casa Grande", "Gachibowli", "500032", false],
    ["Aparna Cyber Life", "Nallagandla", "500019", true],
    ["Ramky One Galaxia", "Nallagandla", "500019", false],
    ["Vertex Panache", "Kondapur", "500084", false],
    ["Aparna Sarovar Zenith", "Nallagandla", "500019", false],
    ["Lanco Hills", "Manikonda", "500089", false],
  ] as const;
  const [bhooja, , cyberLife, , vertex, sarovar, lanco] = await Promise.all(
    communities.map(([name, area, pin, rwaPartner]) => prisma.community.create({ data: { name, area, city: "Hyderabad", pin, rwaPartner } })),
  );

  const mk = (phone: string, name: string, communityId: string, tower: string, occupation?: string) =>
    prisma.user.create({
      data: { phone, name, communityId, tower, flat: "000", occupation, verification: "VERIFIED", subscription: { create: { tier: "FREE" } } },
    });

  const priya = await mk("9849012345", "Priya Sharma", bhooja.id, "B", "Home Baker");
  const reshma = await mk("9000000001", "Reshma Nair", bhooja.id, "C", "Home chef");
  const sneha = await mk("9000000002", "Sneha Varma", bhooja.id, "A");
  const nikita = await prisma.user.create({
    data: { phone: "9000000003", name: "Nikita Verma", communityId: bhooja.id, tower: "D", flat: "704", verification: "VERIFIED", subscription: { create: { tier: "FREE" } } },
  });
  const kavitha = await mk("9000000004", "Kavitha R", bhooja.id, "D", "Tiffin service");
  const meghanaP = await mk("9000000005", "Meghana P", bhooja.id, "A", "Terracotta jewellery");
  const lakshmi = await mk("9000000006", "Lakshmi S", bhooja.id, "B", "Maths tutor");
  const farha = await mk("9000000007", "Farha Khan", bhooja.id, "C", "Beautician");
  const divya = await mk("9000000008", "Divya M", bhooja.id, "E", "Eggless cakes");
  const meghanaR = await mk("9000000009", "Meghana Reddy", sarovar.id, "A");
  const sunitha = await mk("9000000010", "Sunitha Kolli", lanco.id, "1", "Boutique owner");
  const anjali = await mk("9000000011", "Anjali Kulkarni", vertex.id, "2", "Home bakery, mentor");
  await mk("9000000012", "Rukmini B", cyberLife.id, "3", "Packaging supplier");

  // Pro / Plus sellers to show priority placement
  await prisma.subscription.update({ where: { userId: kavitha.id }, data: { tier: "PRO", period: "MONTHLY", status: "ACTIVE", store: "MOCK", expiresAt: daysFromNow(25) } });
  await prisma.subscription.update({ where: { userId: meghanaP.id }, data: { tier: "PLUS", period: "MONTHLY", status: "ACTIVE", store: "MOCK", expiresAt: daysFromNow(12) } });

  // Feed
  const p1 = await prisma.post.create({ data: { authorId: reshma.id, communityId: bhooja.id, kind: "SELL", emoji: "🍡", price: 350, comments: 12, createdAt: ago(120), text: "Fresh batch of homemade ragi laddus ready 🙌 First 10 orders get free delivery inside the gate. Sugar-free option available!" } });
  await prisma.post.create({ data: { authorId: anjali.id, communityId: bhooja.id, kind: "EVENT", comments: 64, createdAt: ago(300), text: 'Free workshop this Sunday: "GST & billing for home businesses". 45 min on Zoom, in Hindi + English. Comment INTERESTED 👇' } });
  await prisma.post.create({ data: { authorId: sneha.id, communityId: bhooja.id, kind: "GROUP", comments: 31, createdAt: ago(1440), text: "Anyone up for a 6 AM walking group in the community park? Looking for 4–5 ladies to keep each other accountable 🚶‍♀️" } });
  await prisma.postLike.createMany({ data: [sneha, kavitha, divya, farha].map((u) => ({ userId: u.id, postId: p1.id })) });

  // Events
  const tambola = await prisma.event.create({ data: { communityId: bhooja.id, hostId: priya.id, title: "Monsoon Tambola Kitty", emoji: "🌧️", venue: "Tower B Clubhouse", startsAt: daysFromNow(3, 16), pricePerHead: 500, capacity: 21, theme: "Retro Bollywood · Potluck", category: "KITTY" } });
  await prisma.rsvp.createMany({ data: [reshma, sneha, kavitha, meghanaP, lakshmi, farha, divya].map((u) => ({ userId: u.id, eventId: tambola.id })) });
  await prisma.event.create({ data: { communityId: bhooja.id, hostId: sneha.id, title: "Saree Draping Masterclass", emoji: "🥻", venue: "Aparna Sarovar, Nallagandla", startsAt: daysFromNow(8, 11), pricePerHead: 299, category: "WORKSHOP" } });
  await prisma.event.create({ data: { communityId: bhooja.id, hostId: priya.id, title: "Society Bazaar", emoji: "🇮🇳", venue: "Central lawn", startsAt: daysFromNow(14, 10), pricePerHead: 0, capacity: 300, theme: "32 home-business stalls", category: "FESTIVAL" } });
  await prisma.event.create({ data: { communityId: bhooja.id, hostId: kavitha.id, title: "Working Moms Coffee Meet", emoji: "☕", venue: "Cafe Niloufer, Kondapur", startsAt: daysFromNow(21, 18), category: "NETWORKING" } });

  // Kitty where Priya is host — 6 members, 4 paid
  const kitty = await prisma.kitty.create({ data: { communityId: bhooja.id, hostId: priya.id, name: "Bhooja Ladies Kitty", monthlyAmount: 2000, roundLabel: "This month" } });
  await prisma.kittyMember.createMany({
    data: [priya, reshma, sneha, kavitha, lakshmi, divya].map((u, i) => ({ kittyId: kitty.id, userId: u.id, paid: i < 4 })),
  });

  // Weekend plans
  await prisma.outing.createMany({
    data: [
      { title: "Durgam Cheruvu sunset walk", emoji: "🌅", place: "Cable bridge", startsAt: daysFromNow(2, 17), cost: "Free", tags: ["Kids welcome"] },
      { title: "Sunday brunch, Olive Bistro", emoji: "🍳", place: "Durgam Cheruvu", startsAt: daysFromNow(3, 11), cost: "~₹900", tags: ["Ladies only"], cabPool: true },
      { title: "Shilparamam craft bazaar", emoji: "🏺", place: "Madhapur", startsAt: daysFromNow(2, 10), cost: "₹60 entry", tags: ["Kids welcome"], cabPool: true },
      { title: "Ladies matinee", emoji: "🎬", place: "AMB Cinemas, Gachibowli", startsAt: daysFromNow(3, 14), cost: "₹280", tags: ["Group of 6 → 15% off"] },
      { title: "Ananthagiri Hills drive", emoji: "⛰️", place: "Tempo traveller from gate", startsAt: daysFromNow(9, 7), cost: "₹1,400", tags: ["Day trip"], dayTrip: true },
      { title: "Golconda heritage walk", emoji: "🏰", place: "Golconda Fort", startsAt: daysFromNow(10, 7), cost: "₹350", tags: ["Guided"], dayTrip: true },
    ],
  });

  // Bazaar
  await prisma.listing.createMany({
    data: [
      { sellerId: kavitha.id, title: "Daily North-Indian Tiffin", emoji: "🍱", category: "FOOD", price: 2400, unit: "/month", rating: 4.9, ratingCount: 86 },
      { sellerId: meghanaP.id, title: "Handmade Terracotta Jewellery", emoji: "💍", category: "HANDMADE", price: 450, rating: 4.8, ratingCount: 41 },
      { sellerId: lakshmi.id, title: "Class 6–10 Maths Tuition", emoji: "📖", category: "TUITION", price: 1800, unit: "/month", rating: 5, ratingCount: 23 },
      { sellerId: farha.id, title: "At-Home Gel Manicure", emoji: "💅", category: "BEAUTY", price: 699, rating: 4.7, ratingCount: 58 },
      { sellerId: sneha.id, title: "Blouse Stitching & Alteration", emoji: "🧵", category: "TAILORING", price: 350, rating: 4.9, ratingCount: 112 },
      { sellerId: divya.id, title: "Eggless Custom Cakes", emoji: "🎂", category: "FOOD", price: 1200, unit: "/kg", rating: 4.8, ratingCount: 67 },
      { sellerId: priya.id, title: "Ragi Laddus (box of 12)", emoji: "🍡", category: "FOOD", price: 350, rating: 4.9, ratingCount: 18 },
    ],
  });

  // Services
  await prisma.service.createMany({
    data: [
      { communityId: bhooja.id, name: "Lakshmi Aunty — Tailoring", category: "TAILOR", location: "Tower C, shop near gate 2", distanceM: 120, rating: 4.9, jobs: 112, priceNote: "₹350 blouse · 2 days", verifiedBy: 23, availableNow: true, review: "Fall & pico same day. Did my daughter's lehenga alteration in 4 hours. — Sneha, Tower A" },
      { communityId: bhooja.id, name: "Sushma Devi — Blouse & alterations", category: "TAILOR", location: "Tower A", distanceM: 250, rating: 4.9, jobs: 112, priceNote: "Home pickup", verifiedBy: 14, availableNow: true },
      { communityId: bhooja.id, name: "Rajitha Boutique — Designer wear", category: "TAILOR", location: "Kondapur main road", distanceM: 1400, rating: 4.7, jobs: 68, priceNote: "Lehenga ₹2,500+", verifiedBy: 6 },
      { communityId: bhooja.id, name: "Kamala — House help", category: "HOUSE_HELP", location: "Tower B", distanceM: 90, rating: 4.8, jobs: 40, priceNote: "2 hrs morning slot free", verifiedBy: 11, availableNow: true },
      { communityId: bhooja.id, name: "Radha — Cook (South Indian)", category: "COOK", location: "Tower E", distanceM: 200, rating: 4.9, jobs: 55, priceNote: "₹4,500/mo · evening slot", verifiedBy: 17, availableNow: true },
      { communityId: bhooja.id, name: "Ravi — Doorstep ironing", category: "IRONING", location: "Gate 1", distanceM: 60, rating: 4.6, jobs: 300, priceNote: "₹10/piece · pickup 7 PM", verifiedBy: 31 },
      { communityId: bhooja.id, name: "Farha — Beautician at home", category: "BEAUTICIAN", location: "Tower C", distanceM: 150, rating: 4.7, jobs: 58, priceNote: "Threading ₹80", verifiedBy: 9 },
    ],
  });

  // Urgent help
  const gas = await prisma.urgentRequest.create({ data: { requesterId: nikita.id, communityId: bhooja.id, category: "GAS", note: "Cylinder khatam mid-cooking, guests at 8. Anyone has a spare filled one? Will return tomorrow + refill cost.", createdAt: ago(6) } });
  await prisma.urgentResponse.createMany({ data: [meghanaP, kavitha].map((u) => ({ requestId: gas.id, helperId: u.id })) });
  await prisma.urgentRequest.create({ data: { requesterId: lakshmi.id, communityId: bhooja.id, category: "MEDICINE", note: "Chemist closed, baby has 101° fever. Paracetamol syrup, any brand.", status: "RESOLVED", resolvedById: sneha.id, resolvedAt: ago(13), createdAt: ago(22) } });
  await prisma.spare.createMany({ data: [meghanaP, kavitha, divya, reshma, farha, sneha].map((u) => ({ userId: u.id, kind: "GAS" })) });
  await prisma.spare.createMany({ data: [divya, priya].map((u) => ({ userId: u.id, kind: "CAR" })) });

  // Score events for this week's leaderboard
  const score = (userId: string, action: string, points: number, n: number) =>
    prisma.scoreEvent.createMany({ data: Array.from({ length: n }, () => ({ userId, action, points, createdAt: ago(60 * 24 * 2) })) });
  await score(meghanaR.id, "URGENT_HELP_CONFIRMED", 50, 7);
  await score(meghanaR.id, "HOSTED_EVENT", 40, 1);
  await score(sunitha.id, "URGENT_HELP_CONFIRMED", 50, 5);
  await score(sunitha.id, "ORDER_RATED_4PLUS", 20, 7);
  await score(farha.id, "URGENT_HELP_CONFIRMED", 50, 5);
  await score(farha.id, "WELCOMED_NEWCOMER", 30, 4);
  await score(priya.id, "URGENT_HELP_CONFIRMED", 50, 5);
  await score(priya.id, "ORDER_RATED_4PLUS", 20, 3);
  await score(priya.id, "HOSTED_EVENT", 40, 1);
  await score(anjali.id, "COURSE_COMPLETED", 25, 6);
  await score(anjali.id, "HOSTED_EVENT", 40, 2);
  await score(reshma.id, "URGENT_HELP_CONFIRMED", 50, 4);
  await score(reshma.id, "ORDER_RATED_4PLUS", 20, 5);
  // Older points so Priya sits in Gold (90-day window)
  await prisma.scoreEvent.createMany({ data: Array.from({ length: 30 }, () => ({ userId: priya.id, action: "ORDER_RATED_4PLUS", points: 20, createdAt: ago(60 * 24 * 30) })) });
  await prisma.scoreEvent.createMany({ data: Array.from({ length: 12 }, () => ({ userId: priya.id, action: "URGENT_HELP_CONFIRMED", points: 50, createdAt: ago(60 * 24 * 50) })) });
  await prisma.user.update({ where: { id: priya.id }, data: { coins: 2340 } });

  // A sale for Priya this month
  const laddu = await prisma.listing.findFirstOrThrow({ where: { sellerId: priya.id } });
  await prisma.order.createMany({ data: [sneha, kavitha, farha].map((u) => ({ listingId: laddu.id, buyerId: u.id, qty: 2, amount: 700, status: "DELIVERED" })) });

  console.log("Seeded. Sign in as Priya: 9849012345 / OTP 123456");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
