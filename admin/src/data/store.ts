export type AdminRole = "SUPER_ADMIN" | "TRUST_OFFICER" | "COMMUNITY_MANAGER" | "SUPPORT";

export type AdminUser = {
  id: string;
  name: string;
  phone: string;
  community: string;
  tower: string;
  flat: string;
  residentType: "Owner" | "Tenant";
  verification: "PROVISIONAL" | "PENDING" | "VERIFIED" | "HOLD" | "REJECTED";
  idType: "DigiLocker (Aadhaar)" | "Voter ID" | "Driving Licence" | "Passport";
  livenessScore: number;
  faceMatchScore: number;
  holdReason: string | null;
  appealNote: string | null;
  videoCallSlot: string | null;
  blocked: boolean;
  plan: "FREE" | "PLUS" | "PRO";
  score: number;
  joinedAt: string;
};

export type AdminCommunity = {
  id: string;
  name: string;
  area: string;
  city: string;
  pinCode: string;
  status: "APPROVED" | "PENDING";
  rwaPartner: boolean;
  clusterActive: boolean;
  towers: string[];
  sakhis: number;
  nearby: { name: string; distanceKm: number }[];
};

export type AdminListing = {
  id: string;
  title: string;
  seller: string;
  community: string;
  category: string;
  price: number;
  status: "ACTIVE" | "PENDING" | "HIDDEN";
  boosted: boolean;
  rating: number;
  orders: number;
  scope?: "SOCIETY" | "NEARBY" | "CITY";
  fulfillment?: "DELIVERY" | "PICKUP";
  paymentMode?: "COD" | "PREPAID" | "BOTH";
};

export type AdminShop = {
  id: string;
  shopName: string;
  owner: string;
  community: string;
  category: string;
  itemsCount: number;
  rating: number;
  active: boolean;
};

export type AdminReview = {
  id: string;
  listing: string;
  reviewer: string;
  rating: number;
  comment: string;
  flagged: boolean;
  status: "LIVE" | "HIDDEN";
};

export type AdminOrder = {
  id: string;
  item: string;
  buyer: string;
  seller: string;
  amount: number;
  commission: number;
  status: "PENDING" | "CONFIRMED" | "DELIVERED" | "REFUNDED";
  createdAt: string;
};

export type AdminPayout = {
  id: string;
  seller: string;
  upi: string;
  amount: number;
  ordersCount: number;
  status: "PENDING" | "PAID";
};

export type AdminEvent = {
  id: string;
  title: string;
  host: string;
  community: string;
  venue: string;
  startsAt: string;
  pricePerHead: number;
  rsvps: number;
  stallsBooked: number;
  status: "APPROVED" | "PENDING" | "CANCELLED";
  visibility?: "SOCIETY" | "NEARBY" | "CITY";
  paymentMode?: "COD" | "PREPAID" | "BOTH";
};

export type AdminStall = {
  id: string;
  eventTitle: string;
  seller: string;
  stallType: string;
  fee: number;
  status: "CONFIRMED" | "PENDING";
};

export type AdminEventTicket = {
  id: string;
  eventTitle: string;
  attendee: string;
  qty: number;
  amount: number;
  status: "PAID" | "CANCELLED";
};

export type AdminKitty = {
  id: string;
  name: string;
  host: string;
  community: string;
  round: string;
  potAmount: number;
  paidCount: number;
  totalMembers: number;
  reported: boolean;
  reportReason: string | null;
  status: "ACTIVE" | "FROZEN" | "RESOLVED";
};

export type AdminService = {
  id: string;
  name: string;
  category: string;
  community: string;
  phone: string;
  verified: boolean;
  rating: number;
  jobs: number;
  availableNow: boolean;
  serviceCharge?: string;
  hours?: string;
  unavailableDays?: string;
};

export type AdminUrgent = {
  id: string;
  category: string;
  requester: string;
  community: string;
  note: string;
  status: "OPEN" | "RESOLVED" | "FLAGGED";
  responders: number;
  resolutionMins: number | null;
  createdAt: string;
  fallbackOption?: "ASK_FIRST" | "NEARBY" | "SOCIETY_ONLY";
};

export type AdminWinner = {
  id: string;
  award: "Sakhi of the Week" | "Rising Sakhi";
  user: string;
  city: string;
  points: number;
  prize: number;
  upi: string;
  humanReviewed: boolean;
  payoutStatus: "PENDING" | "PAID";
};

export type AdminPost = {
  id: string;
  author: string;
  community: string;
  kind: string;
  text: string;
  reports: number;
  status: "LIVE" | "REMOVED";
  createdAt: string;
};

export type AdminComment = {
  id: string;
  postTitle: string;
  author: string;
  text: string;
  reports: number;
  status: "LIVE" | "REMOVED";
};

export type AdminReportBlock = {
  id: string;
  reporter: string;
  target: string;
  type: "REPORT" | "BLOCK";
  reason: string;
  status: "OPEN" | "RESOLVED";
};

export type AdminSos = {
  id: string;
  user: string;
  community: string;
  category: string;
  guardNotified: boolean;
  status: "ACTIVE" | "RESOLVED";
  timestamp: string;
};

export type AdminTicket = {
  id: string;
  user: string;
  subject: string;
  category: "Verification" | "Payment" | "Safety" | "Bug";
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
};

export type AdminPlan = {
  tier: "FREE" | "PLUS" | "PRO";
  name: string;
  priceMonthly: number;
  priceYearly: number;
  activeListingsLimit: number | null;
  boostsPerMonth: number;
  subscribers: number;
};

export type AdminOuting = {
  id: string;
  title: string;
  place: string;
  community: string;
  startsAt: string;
  cost: string;
  cabPool: boolean;
  going: number;
  active: boolean;
  paymentMode?: "COD" | "PREPAID" | "BOTH";
};

export type AdminFriendship = {
  id: string;
  fromUser: string;
  toUser: string;
  community: string;
  status: "FRIEND" | "PENDING";
  createdAt: string;
};

export type AdminUserActivity = {
  id: string;
  user: string;
  category: "EVENT" | "OUTING" | "CONTACT" | "FRIEND" | "ORDER" | "SERVICE";
  title: string;
  detail: string;
  createdAt: string;
};

export type AdminPlusAction = {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  route: string;
  urgent: boolean;
  enabled: boolean;
};

export type AdminWalletRequest = {
  id: string;
  user: string;
  sourceType: "Store / Seller" | "Event Host" | "Weekend Planner";
  upiOrBank: string;
  walletBalance: number;
  amount: number;
  status: "PENDING" | "PAID" | "REJECTED";
  requestedAt: string;
};

export type AdminState = {
  activeUsersToday: number;
  plans: AdminPlan[];
  outings: AdminOuting[];
  walletRequests: AdminWalletRequest[];
  friendships: AdminFriendship[];
  userActivities: AdminUserActivity[];
  plusActions: AdminPlusAction[];
  inviteableSocieties: { id: string; name: string; area: string; distanceKm: number; invitesSent: number }[];
  spareSummary: { community: string; gas: number; medicine: number; power: number; child: number; ride: number }[];
  collaborations: { id: string; title: string; kind: "Bulk Buy" | "Co-Host" | "Referral"; author: string; community: string; active: boolean }[];
  users: AdminUser[];
  communities: AdminCommunity[];
  shops: AdminShop[];
  categories: { name: string; active: boolean }[];
  listings: AdminListing[];
  reviews: AdminReview[];
  orders: AdminOrder[];
  payouts: AdminPayout[];
  commissionPct: number;
  zeroCommissionActive: boolean;
  events: AdminEvent[];
  stalls: AdminStall[];
  eventTickets: AdminEventTicket[];
  kitties: AdminKitty[];
  services: AdminService[];
  urgentRequests: AdminUrgent[];
  urgentMaxPerWeek: number;
  abuseFlags: { id: string; user: string; reason: string; strikes: number; suspended: boolean }[];
  scoreRules: { action: string; label: string; points: number }[];
  winners: AdminWinner[];
  partnerOffers: { id: string; brand: string; title: string; coinsCost: number; active: boolean }[];
  posts: AdminPost[];
  comments: AdminComment[];
  reportsBlocks: AdminReportBlock[];
  sosAlerts: AdminSos[];
  aiFeatures: { key: string; name: string; enabled: boolean; monthlyCalls: number; freeLimit: number; plusLimit: number }[];
  courses: { id: string; title: string; duration: string; enrolled: number; active: boolean }[];
  mentors: { id: string; name: string; expertise: string; slotsBooked: number; verified: boolean }[];
  circles: { id: string; name: string; members: number; maxMembers: number; city: string }[];
  meetups: { id: string; title: string; city: string; date: string; attendees: number; active: boolean }[];
  notifications: { id: string; title: string; audience: string; sentAt: string; reach: number }[];
  banners: { id: string; title: string; placement: string; active: boolean }[];
  tickets: AdminTicket[];
  cmsPages: { slug: string; title: string; updatedAt: string; content: string }[];
  languageStrings: { key: string; en: string; hi: string; te: string }[];
  appSettings: {
    defaultLanguage: "English" | "हिंदी" | "తెలుగు" | "ಕನ್ನಡ" | "தமிழ்";
    dpdpRetentionDays: number;
    referralRewardCoins: number;
    nearbyEventsDefault: boolean;
    nearbyShopDefault: boolean;
    nearbyProfileDefault: boolean;
    nearbyRadiusKm: 1 | 3 | 5 | 10;
  };
};

export const INITIAL_ADMIN_STATE: AdminState = {
  activeUsersToday: 318,
  plans: [
    { tier: "FREE", name: "Sakhi", priceMonthly: 0, priceYearly: 0, activeListingsLimit: 3, boostsPerMonth: 0, subscribers: 320 },
    { tier: "PLUS", name: "Sakhi Plus", priceMonthly: 99, priceYearly: 999, activeListingsLimit: 15, boostsPerMonth: 1, subscribers: 86 },
    { tier: "PRO", name: "Sakhi Pro", priceMonthly: 199, priceYearly: 1999, activeListingsLimit: null, boostsPerMonth: 4, subscribers: 42 },
  ],
  outings: [
    { id: "out1", title: "Durgam Cheruvu Morning Walk + Filter Coffee", place: "Durgam Cheruvu Park", community: "My Home Bhooja", startsAt: "2026-11-30 07:00", cost: "₹150 split cab", cabPool: true, going: 8, active: true },
    { id: "out2", title: "Shilparamam Craft & Saree Trail", place: "Shilparamam, Madhapur", community: "Aparna Sarovar Zenith", startsAt: "2026-12-07 15:30", cost: "₹300 approx", cabPool: true, going: 6, active: true },
  ],
  friendships: [
    { id: "fr1", fromUser: "Priya Sharma", toUser: "Ananya Reddy", community: "My Home Bhooja", status: "FRIEND", createdAt: "2026-11-20" },
    { id: "fr2", fromUser: "Priya Sharma", toUser: "Kavitha Iyer", community: "My Home Bhooja", status: "FRIEND", createdAt: "2026-11-22" },
    { id: "fr3", fromUser: "Priya Sharma", toUser: "Sneha Nair", community: "My Home Bhooja", status: "FRIEND", createdAt: "2026-11-25" },
    { id: "fr4", fromUser: "Divya Menon", toUser: "Priya Sharma", community: "Aparna Sarovar Zenith", status: "PENDING", createdAt: "2026-12-01" },
    { id: "fr5", fromUser: "Roshni Verma", toUser: "Priya Sharma", community: "My Home Bhooja", status: "PENDING", createdAt: "2026-12-02" },
  ],
  userActivities: [
    { id: "ua1", user: "Priya Sharma", category: "EVENT", title: "Registered for Saree & Chai Evening", detail: "Clubhouse Lawn · ₹250/head", createdAt: "2h ago" },
    { id: "ua2", user: "Priya Sharma", category: "CONTACT", title: "Commented on Ananya Reddy's post", detail: "Eggless almond & rose cookies", createdAt: "1h ago" },
    { id: "ua3", user: "Priya Sharma", category: "ORDER", title: "Ordered from Kavitha's Home Tiffin", detail: "Morning Tiffin Box · ₹180", createdAt: "Yesterday" },
    { id: "ua4", user: "Sneha Nair", category: "SERVICE", title: "Booked Lakshmi Tailoring & Falls/Pico", detail: "Home measurement pickup", createdAt: "2 days ago" },
  ],
  plusActions: [
    { id: "pa1", emoji: "📝", title: "Post", subtitle: "Share news or ask your neighbours", route: "/new-post", urgent: false, enabled: true },
    { id: "pa2", emoji: "🛍️", title: "Sell something", subtitle: "List an item or open your shop", route: "/new-listing", urgent: false, enabled: true },
    { id: "pa3", emoji: "🎉", title: "Host an event", subtitle: "Kitty party, chai evening, workshop", route: "/new-post?mode=event", urgent: false, enabled: true },
    { id: "pa4", emoji: "🌤️", title: "Plan a weekend", subtitle: "Outings and trips with sakhis", route: "/new-outing", urgent: false, enabled: true },
    { id: "pa5", emoji: "🆘", title: "Urgent help", subtitle: "Gas, medicine, ride, milk", route: "/urgent-new", urgent: true, enabled: true },
  ],
  inviteableSocieties: [
    { id: "ns1", name: "Emerald Heights", area: "Gachibowli", distanceKm: 0.9, invitesSent: 4 },
    { id: "ns2", name: "Green Meadows", area: "Financial District", distanceKm: 4.7, invitesSent: 7 },
    { id: "ns3", name: "Sunrise Enclave", area: "Madhapur", distanceKm: 7.8, invitesSent: 2 },
  ],
  spareSummary: [
    { community: "My Home Bhooja", gas: 2, medicine: 5, power: 4, child: 3, ride: 2 },
    { community: "Aparna Sarovar Zenith", gas: 1, medicine: 4, power: 3, child: 2, ride: 1 },
    { community: "Prestige Shantiniketan", gas: 3, medicine: 7, power: 5, child: 4, ride: 3 },
  ],
  collaborations: [
    { id: "col1", title: "Bulk buy organic dry-fruits for Diwali hampers", kind: "Bulk Buy", author: "Priya Sharma", community: "My Home Bhooja", active: true },
    { id: "col2", title: "Co-host Sunday Kids Storytelling + Snacks Stall", kind: "Co-Host", author: "Meghana Rao", community: "My Home Bhooja", active: true },
  ],
  users: [
    {
      id: "u1",
      name: "Priya Sharma",
      phone: "9849012345",
      community: "My Home Bhooja",
      tower: "Tower B",
      flat: "B-1204",
      residentType: "Owner",
      verification: "VERIFIED",
      idType: "DigiLocker (Aadhaar)",
      livenessScore: 99,
      faceMatchScore: 97,
      holdReason: null,
      appealNote: null,
      videoCallSlot: null,
      blocked: false,
      plan: "PRO",
      score: 94,
      joinedAt: "2026-10-02",
    },
    {
      id: "u2",
      name: "Neha Kulkarni",
      phone: "9849055112",
      community: "My Home Bhooja",
      tower: "Tower C",
      flat: "C-803",
      residentType: "Tenant",
      verification: "PENDING",
      idType: "Voter ID",
      livenessScore: 96,
      faceMatchScore: 92,
      holdReason: null,
      appealNote: null,
      videoCallSlot: null,
      blocked: false,
      plan: "FREE",
      score: 18,
      joinedAt: "2026-11-27",
    },
    {
      id: "u3",
      name: "Swathi Reddy",
      phone: "9849077889",
      community: "Aparna Sarovar Zenith",
      tower: "Tower A",
      flat: "A-501",
      residentType: "Owner",
      verification: "PENDING",
      idType: "Driving Licence",
      livenessScore: 91,
      faceMatchScore: 84,
      holdReason: null,
      appealNote: null,
      videoCallSlot: "Tomorrow, 11:00 AM (Trust Officer: Sunita)",
      blocked: false,
      plan: "PLUS",
      score: 25,
      joinedAt: "2026-11-26",
    },
    {
      id: "u4",
      name: "Ritu Agarwal",
      phone: "9849033441",
      community: "Prestige Shantiniketan",
      tower: "Tower 4",
      flat: "4-902",
      residentType: "Tenant",
      verification: "HOLD",
      idType: "Passport",
      livenessScore: 72,
      faceMatchScore: 68,
      holdReason: "Low lighting during blink check — requested video-call review",
      appealNote: "Uploaded clearer rent agreement & requested morning video slot",
      videoCallSlot: "Pending user slot",
      blocked: false,
      plan: "FREE",
      score: 10,
      joinedAt: "2026-11-24",
    },
    {
      id: "u5",
      name: "Kavitha Iyer",
      phone: "9849099221",
      community: "My Home Bhooja",
      tower: "Tower B",
      flat: "B-302",
      residentType: "Owner",
      verification: "VERIFIED",
      idType: "DigiLocker (Aadhaar)",
      livenessScore: 99,
      faceMatchScore: 98,
      holdReason: null,
      appealNote: null,
      videoCallSlot: null,
      blocked: false,
      plan: "PRO",
      score: 112,
      joinedAt: "2026-09-18",
    },
  ],
  communities: [
    {
      id: "c1",
      name: "My Home Bhooja",
      area: "Gachibowli",
      city: "Hyderabad",
      pinCode: "500032",
      status: "APPROVED",
      rwaPartner: true,
      clusterActive: true,
      towers: ["Tower A", "Tower B", "Tower C", "Tower D", "Tower E"],
      sakhis: 148,
      nearby: [
        { name: "My Home Abhra", distanceKm: 1.4 },
        { name: "Jayabheri Orange County", distanceKm: 2.3 },
      ],
    },
    {
      id: "c2",
      name: "Aparna Sarovar Zenith",
      area: "Nallagandla",
      city: "Hyderabad",
      pinCode: "500019",
      status: "APPROVED",
      rwaPartner: true,
      clusterActive: true,
      towers: ["Tower A", "Tower B", "Tower C"],
      sakhis: 112,
      nearby: [{ name: "Aparna CyberLife", distanceKm: 1.1 }],
    },
    {
      id: "c3",
      name: "Prestige Shantiniketan",
      area: "Whitefield",
      city: "Bengaluru",
      pinCode: "560048",
      status: "APPROVED",
      rwaPartner: false,
      clusterActive: true,
      towers: ["Tower 1", "Tower 2", "Tower 3", "Tower 4"],
      sakhis: 204,
      nearby: [{ name: "Brigade Cosmopolis", distanceKm: 1.8 }],
    },
    {
      id: "c4",
      name: "Rainbow Vistas Rock Garden",
      area: "Moosapet",
      city: "Hyderabad",
      pinCode: "500018",
      status: "PENDING",
      rwaPartner: false,
      clusterActive: false,
      towers: ["Block A", "Block B"],
      sakhis: 14,
      nearby: [],
    },
  ],
  shops: [
    { id: "sh1", shopName: "Kavitha's Homestyle Tiffin", owner: "Kavitha Iyer", community: "My Home Bhooja", category: "FOOD", itemsCount: 8, rating: 4.9, active: true },
    { id: "sh2", shopName: "Meghana Kundan Studio", owner: "Meghana Rao", community: "My Home Bhooja", category: "FASHION", itemsCount: 12, rating: 4.8, active: true },
    { id: "sh3", shopName: "Priya's Eggless Bakery", owner: "Priya Sharma", community: "My Home Bhooja", category: "FOOD", itemsCount: 5, rating: 4.9, active: true },
  ],
  categories: [
    { name: "FOOD", active: true },
    { name: "FASHION", active: true },
    { name: "BEAUTY", active: true },
    { name: "TUITION", active: true },
    { name: "HANDMADE", active: true },
    { name: "TAILORING", active: true },
  ],
  listings: [
    { id: "l1", title: "Homestyle South Indian Tiffin", seller: "Kavitha Iyer", community: "My Home Bhooja", category: "FOOD", price: 180, status: "ACTIVE", boosted: true, rating: 4.9, orders: 42 },
    { id: "l2", title: "Handcrafted Kundan Earrings", seller: "Meghana Rao", community: "My Home Bhooja", category: "FASHION", price: 450, status: "ACTIVE", boosted: false, rating: 4.8, orders: 19 },
    { id: "l3", title: "Eggless Chocolate Truffle Cake", seller: "Priya Sharma", community: "My Home Bhooja", category: "FOOD", price: 550, status: "ACTIVE", boosted: false, rating: 4.9, orders: 27 },
    { id: "l4", title: "Bridal Mehendi Booking", seller: "Zoya Khan", community: "Prestige Shantiniketan", category: "BEAUTY", price: 1500, status: "PENDING", boosted: false, rating: 0, orders: 0 },
  ],
  reviews: [
    { id: "rev1", listing: "Homestyle South Indian Tiffin", reviewer: "Sneha Nair", rating: 5, comment: "Hot idlis delivered right on time!", flagged: false, status: "LIVE" },
    { id: "rev2", listing: "Handcrafted Kundan Earrings", reviewer: "Anonymous", rating: 1, comment: "Spam link attached in review", flagged: true, status: "LIVE" },
  ],
  orders: [
    { id: "ORD-901", item: "Homestyle South Indian Tiffin", buyer: "Sneha Nair", seller: "Kavitha Iyer", amount: 360, commission: 0, status: "DELIVERED", createdAt: "2026-11-28 09:15" },
    { id: "ORD-902", item: "Handcrafted Kundan Earrings", buyer: "Ananya Reddy", seller: "Meghana Rao", amount: 450, commission: 0, status: "CONFIRMED", createdAt: "2026-11-28 11:40" },
    { id: "ORD-903", item: "Eggless Chocolate Truffle Cake", buyer: "Divya Menon", seller: "Priya Sharma", amount: 550, commission: 0, status: "PENDING", createdAt: "2026-11-28 14:20" },
  ],
  payouts: [
    { id: "PAY-301", seller: "Kavitha Iyer", upi: "kavitha@okicici", amount: 7200, ordersCount: 40, status: "PENDING" },
    { id: "PAY-302", seller: "Priya Sharma", upi: "priya@ybl", amount: 4850, ordersCount: 11, status: "PAID" },
  ],
  walletRequests: [
    { id: "WDR-204", user: "Priya Sharma", sourceType: "Event Host", upiOrBank: "priya.sharma@okhdfcbank", walletBalance: 4850, amount: 1200, status: "PENDING", requestedAt: "12h ago (due within 24h)" },
    { id: "WDR-203", user: "Kavitha Iyer", sourceType: "Store / Seller", upiOrBank: "kavitha@okicici", walletBalance: 8400, amount: 3500, status: "PENDING", requestedAt: "5h ago (due within 24h)" },
    { id: "WDR-201", user: "Meghana Rao", sourceType: "Store / Seller", upiOrBank: "meghana.jewels@okicici", walletBalance: 2100, amount: 1800, status: "PAID", requestedAt: "2 days ago" },
  ],
  commissionPct: 5,
  zeroCommissionActive: true,
  events: [
    { id: "e1", title: "Saree & Chai Evening", host: "Priya Sharma", community: "My Home Bhooja", venue: "Clubhouse Lawn", startsAt: "2026-11-30 17:00", pricePerHead: 250, rsvps: 19, stallsBooked: 4, status: "APPROVED" },
    { id: "e2", title: "Winter Flea & Diwali Bazaar", host: "Meghana Rao", community: "Aparna Sarovar Zenith", venue: "Central Amphitheatre", startsAt: "2026-12-06 16:00", pricePerHead: 100, rsvps: 42, stallsBooked: 12, status: "PENDING" },
  ],
  stalls: [
    { id: "st1", eventTitle: "Winter Flea & Diwali Bazaar", seller: "Meghana Rao", stallType: "Jewellery Table", fee: 500, status: "CONFIRMED" },
    { id: "st2", eventTitle: "Winter Flea & Diwali Bazaar", seller: "Priya Sharma", stallType: "Bakery Counter", fee: 500, status: "PENDING" },
  ],
  eventTickets: [
    { id: "tk1", eventTitle: "Saree & Chai Evening", attendee: "Sneha Nair", qty: 2, amount: 500, status: "PAID" },
    { id: "tk2", eventTitle: "Saree & Chai Evening", attendee: "Ananya Reddy", qty: 1, amount: 250, status: "PAID" },
  ],
  kitties: [
    { id: "k1", name: "Bhooja Blossom Kitty", host: "Priya Sharma", community: "My Home Bhooja", round: "Month 5 of 10", potAmount: 16000, paidCount: 6, totalMembers: 8, reported: false, reportReason: null, status: "ACTIVE" },
    { id: "k2", name: "Zenith Gold Kitty", host: "Swathi Reddy", community: "Aparna Sarovar Zenith", round: "Month 3 of 8", potAmount: 24000, paidCount: 7, totalMembers: 8, reported: true, reportReason: "One member delayed payment by 6 days; host requested audit", status: "ACTIVE" },
  ],
  services: [
    { id: "s1", name: "Lakshmi Tailoring & Falls/Pico", category: "TAILOR", community: "My Home Bhooja", phone: "9849011122", verified: true, rating: 4.9, jobs: 64, availableNow: true, serviceCharge: "Blouse from ₹450", hours: "Mon–Sat · 9:30 AM – 7:30 PM", unavailableDays: "Sundays" },
    { id: "s2", name: "Sunita Aunty Cook", category: "COOK", community: "My Home Bhooja", phone: "9849022233", verified: true, rating: 4.7, jobs: 39, availableNow: true, serviceCharge: "₹4,500/month", hours: "Daily · 6:30 AM – 8:30 PM", unavailableDays: "2nd Saturdays" },
    { id: "s4", name: "Padma Didi Home Maid & Deep Clean", category: "MAID", community: "My Home Bhooja", phone: "9849411112", verified: true, rating: 4.9, jobs: 82, availableNow: true, serviceCharge: "From ₹3,500/month", hours: "Mon–Sat · 7 AM – 6:30 PM", unavailableDays: "Sundays" },
    { id: "s5", name: "Shanthi Aya & Elder/Baby Care", category: "AYA", community: "My Home Bhooja", phone: "9912311161", verified: true, rating: 4.9, jobs: 44, availableNow: true, serviceCharge: "₹550/shift", hours: "Mon–Sat · 8 AM – 6 PM", unavailableDays: "Sundays" },
    { id: "s6", name: "Neha Glow Home Beautician", category: "BEAUTICIAN", community: "My Home Bhooja", phone: "9849911150", verified: true, rating: 4.9, jobs: 71, availableNow: true, serviceCharge: "From ₹399", hours: "Tue–Sun · 10 AM – 8 PM", unavailableDays: "Mondays" },
    { id: "s_app1", name: "Priya Sharma · Tailoring Application", category: "TAILOR", community: "My Home Bhooja", phone: "9849012345", verified: false, rating: 5.0, jobs: 0, availableNow: true, serviceCharge: "₹400/visit", hours: "Mon–Sat · 10 AM – 6 PM", unavailableDays: "Sundays" },
  ],
  urgentRequests: [
    { id: "urg1", category: "GAS", requester: "Sneha Nair", community: "My Home Bhooja", note: "Cylinder finished mid-cooking — need induction or kettle for 30 mins", status: "OPEN", responders: 2, resolutionMins: null, createdAt: "25 mins ago" },
    { id: "urg2", category: "MEDICINE", requester: "Ananya Reddy", community: "My Home Bhooja", note: "Need pediatric paracetamol drops urgently", status: "RESOLVED", responders: 3, resolutionMins: 9, createdAt: "3 hours ago" },
  ],
  urgentMaxPerWeek: 3,
  abuseFlags: [
    { id: "ab1", user: "Roshni Verma", reason: "2 unreturned spare-item borrows (>48h)", strikes: 2, suspended: false },
  ],
  scoreRules: [
    { action: "URGENT_HELP_CONFIRMED", label: "Urgent help (confirmed by requester)", points: 10 },
    { action: "HOSTED_EVENT", label: "Hosted society event / kitty", points: 15 },
    { action: "REFERRAL_VERIFIED", label: "Verified neighbour referral", points: 12 },
    { action: "ORDER_RATED_4PLUS", label: "Bazaar order rated 4★+", points: 3 },
    { action: "POST", label: "Community post", points: 2 },
    { action: "NO_SHOW", label: "Event no-show penalty", points: -5 },
  ],
  winners: [
    { id: "w1", award: "Sakhi of the Week", user: "Kavitha Iyer", city: "Hyderabad", points: 112, prize: 5000, upi: "kavitha@okicici", humanReviewed: true, payoutStatus: "PENDING" },
    { id: "w2", award: "Rising Sakhi", user: "Swathi Reddy", city: "Hyderabad", points: 48, prize: 1000, upi: "swathi@oksbi", humanReviewed: false, payoutStatus: "PENDING" },
  ],
  partnerOffers: [
    { id: "po1", brand: "Fabindia", title: "₹500 off on ₹2,500+", coinsCost: 200, active: true },
    { id: "po2", brand: "BigBasket", title: "Free delivery for 1 month", coinsCost: 120, active: true },
  ],
  posts: [
    { id: "p1", author: "Ananya Reddy", community: "My Home Bhooja", kind: "UPDATE", text: "Fresh batch of eggless almond cookies coming out at 5 PM! 🍪", reports: 0, status: "LIVE", createdAt: "2h ago" },
    { id: "p2", author: "Unknown User", community: "Prestige Shantiniketan", kind: "PROMO", text: "External MLM crypto link — DM for guaranteed returns", reports: 4, status: "LIVE", createdAt: "45m ago" },
  ],
  comments: [
    { id: "cm1", postTitle: "Fresh batch of eggless almond cookies...", author: "Sneha Nair", text: "Save 2 boxes for Tower D!", reports: 0, status: "LIVE" },
    { id: "cm2", postTitle: "External MLM crypto link...", author: "Bot Account", text: "Click here for fast cash!", reports: 3, status: "LIVE" },
  ],
  reportsBlocks: [
    { id: "rb1", reporter: "Priya Sharma", target: "Unknown User", type: "REPORT", reason: "External MLM spam in community feed", status: "OPEN" },
    { id: "rb2", reporter: "Meghana Rao", target: "Bot Account", type: "BLOCK", reason: "Unsolicited promotional DM", status: "RESOLVED" },
  ],
  sosAlerts: [
    { id: "sos1", user: "Ananya Reddy", community: "My Home Bhooja", category: "MEDICINE", guardNotified: true, status: "RESOLVED", timestamp: "Today, 08:12 AM" },
  ],
  aiFeatures: [
    { key: "poster", name: "Festival Poster Maker", enabled: true, monthlyCalls: 412, freeLimit: 3, plusLimit: 30 },
    { key: "caption", name: "Caption & WhatsApp Writer (EN/HI/TE)", enabled: true, monthlyCalls: 1240, freeLimit: 10, plusLimit: 100 },
    { key: "price", name: "Price & Profit Helper", enabled: true, monthlyCalls: 680, freeLimit: 10, plusLimit: 100 },
    { key: "udhaar", name: "Order & Udhaar Book (UPI Reminders)", enabled: true, monthlyCalls: 310, freeLimit: 5, plusLimit: 50 },
    { key: "chat", name: "Ask Sakhi AI Assistant", enabled: true, monthlyCalls: 890, freeLimit: 10, plusLimit: 100 },
  ],
  courses: [
    { id: "cr1", title: "Start Business in 21 Days", duration: "21 days", enrolled: 84, active: true },
    { id: "cr2", title: "WhatsApp Catalogue & Pricing Mastery", duration: "5 modules", enrolled: 62, active: true },
  ],
  mentors: [
    { id: "m1", name: "Shruti Deshmukh", expertise: "Home Food & FSSAI", slotsBooked: 14, verified: true },
    { id: "m2", name: "Dr. Padma Rao", expertise: "Boutique & Instagram Growth", slotsBooked: 9, verified: true },
  ],
  circles: [
    { id: "cir1", name: "Hyderabad Home Bakers Circle", members: 8, maxMembers: 8, city: "Hyderabad" },
    { id: "cir2", name: "Whitefield Craft & Jewellery", members: 6, maxMembers: 8, city: "Bengaluru" },
  ],
  meetups: [
    { id: "mt1", title: "Hyderabad Women Founders Chai Meetup", city: "Hyderabad", date: "2026-12-08", attendees: 34, active: true },
    { id: "mt2", title: "Whitefield Home Chefs Showcase", city: "Bengaluru", date: "2026-12-14", attendees: 22, active: true },
  ],
  notifications: [
    { id: "n1", title: "Diwali Bazaar Zero-Commission Week is LIVE ✨", audience: "All Verified Sellers", sentAt: "Yesterday, 6:00 PM", reach: 312 },
    { id: "n2", title: "Monday 8 PM: Sakhi of the Week announcement!", audience: "Hyderabad Cluster", sentAt: "2 days ago", reach: 460 },
  ],
  banners: [
    { id: "b1", title: "0% Commission on Bazaar orders this month", placement: "Bazaar Top", active: true },
    { id: "b2", title: "Invite 2 neighbours, earn 100 Sakhi Coins", placement: "Home Feed", active: true },
  ],
  tickets: [
    { id: "TKT-104", user: "Ritu Agarwal", subject: "Face liveness failed in low light — need video review", category: "Verification", status: "OPEN", createdAt: "2h ago" },
    { id: "TKT-103", user: "Kavitha Iyer", subject: "Update UPI ID for weekly payout", category: "Payment", status: "IN_PROGRESS", createdAt: "Yesterday" },
  ],
  cmsPages: [
    { slug: "privacy", title: "Privacy Policy (DPDP Act 2023)", updatedAt: "2026-11-15", content: "Aadhaar numbers are never stored. Flat numbers are never shown to other members." },
    { slug: "terms", title: "Terms of Use & Community Guidelines", updatedAt: "2026-11-15", content: "Women-only verified communities. Respectful conduct and zero spam." },
  ],
  languageStrings: [
    { key: "welcome_tagline", en: "Your society, your sisterhood, your business.", hi: "आपकी सोसायटी, आपकी सहेलियाँ, आपका बिज़नेस।", te: "మీ సొసైటీ, మీ సహచరులు, మీ వ్యాపారం." },
    { key: "urgent_banner", en: "Need help in 10 mins? Ask verified neighbours.", hi: "10 मिनट में मदद चाहिए? सत्यापित पड़ोसियों से पूछें।", te: "10 నిమిషాల్లో సహాయం కావాలా? పొరుగువారిని అడగండి." },
  ],
  appSettings: {
    defaultLanguage: "English",
    dpdpRetentionDays: 90,
    referralRewardCoins: 50,
    nearbyEventsDefault: true,
    nearbyShopDefault: true,
    nearbyProfileDefault: false,
    nearbyRadiusKm: 5,
  },
};

export function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => escape(r[h])).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
