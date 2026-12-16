import type {
  ActivityItem,
  CartItem,
  EventItem,
  FriendStatus,
  FriendsOverview,
  Kitty,
  Listing,
  Me,
  MemberProfile,
  OrderRecord,
  OrderStatus,
  Outing,
  PaymentMode,
  Plan,
  Post,
  PublicUser,
  Service,
  ServiceBooking,
  ServiceBookingStatus,
  Tier,
  Urgent,
  WalletSummary,
} from "./types";

const NOW = Date.now();
const hoursFromNow = (h: number) => new Date(NOW + h * 3600_000).toISOString();
const hoursAgo = (h: number) => new Date(NOW - h * 3600_000).toISOString();

const COMMUNITIES = [
  { id: "c1", name: "My Home Bhooja", area: "Gachibowli", city: "Hyderabad", pin: "500032", rwaPartner: true, distanceKm: 0.3, members: 148, openEvents: 1, shops: 8 },
  { id: "c5", name: "Lakeview Residency", area: "Nanakramguda", city: "Hyderabad", pin: "500032", rwaPartner: true, distanceKm: 1.4, members: 212, openEvents: 1, shops: 7 },
  { id: "c6", name: "Palm Grove Apartments", area: "Kondapur", city: "Hyderabad", pin: "500084", rwaPartner: false, distanceKm: 2.6, members: 96, openEvents: 1, shops: 4 },
  { id: "c7", name: "Silver Oak Towers", area: "Financial District", city: "Hyderabad", pin: "500032", rwaPartner: true, distanceKm: 3.8, members: 154, openEvents: 0, shops: 4 },
  { id: "c2", name: "Aparna Sarovar Zenith", area: "Nallagandla", city: "Hyderabad", pin: "500019", rwaPartner: true, distanceKm: 4.9, members: 112, openEvents: 0, shops: 3 },
  { id: "c3", name: "Prestige Shantiniketan", area: "Whitefield", city: "Bengaluru", pin: "560048", rwaPartner: true, distanceKm: 12.0, members: 204, openEvents: 0, shops: 5 },
  { id: "c4", name: "Lodha Belmondo", area: "Gahunje", city: "Pune", pin: "412101", rwaPartner: false, distanceKm: 18.5, members: 89, openEvents: 0, shops: 2 },
];

const PLANS: Plan[] = [
  {
    tier: "FREE",
    name: "SheZone",
    tagline: "Community is free forever",
    priceMonthly: 0,
    priceYearly: 0,
    limits: { aiPerMonth: 10, activeListings: 3, boostsPerMonth: 0 },
    features: ["Full society feed, kitty pot, events & outings", "Urgent help & verified services", "List up to 3 items in Bazaar", "10 AI captions / chats per month"],
    example: { who: "Sneha", story: "Walks, kitty, borrowed a cylinder. Never pays." },
  },
  {
    tier: "PLUS",
    name: "SheZone Plus",
    tagline: "Grow your home business",
    priceMonthly: 99,
    priceYearly: 999,
    limits: { aiPerMonth: 100, activeListings: 15, boostsPerMonth: 1 },
    features: ["List up to 15 items in Bazaar", "100 AI captions / chats per month", "1 Bazaar boost per month", "Festival poster templates"],
    example: { who: "Meghana (jewellery)", story: "12 designs + Diwali posters. One ₹450 sale covers 4 months." },
  },
  {
    tier: "PRO",
    name: "SheZone Pro",
    tagline: "Unlimited seller power",
    priceMonthly: 199,
    priceYearly: 1999,
    limits: { aiPerMonth: null, activeListings: null, boostsPerMonth: 4 },
    features: ["Unlimited Bazaar listings", "Unlimited AI Studio captions & chats", "4 Bazaar boosts per month", "Priority placement, analytics & 💎 Pro badge"],
    example: { who: "Kavitha (tiffin)", story: "4 boosts → 3 new subscribers = ₹7,200/month, for ₹199." },
  },
];

const PRIYA_TEMPLATE: Me = {
  id: "u_priya",
  name: "Priya Sharma",
  occupation: "Home baker & kitty host",
  profileDetails: {
    bio: "Weekend eggless baker, sunrise walker, and always up for chai & saree swaps in My Home Bhooja.",
    age: "34",
    hometown: "Jaipur, Rajasthan",
    education: "B.Com · Osmania University",
    languages: ["English", "Hindi", "Telugu"],
    hobbies: ["🍳 Cooking & Baking", "☕ Coffee & Chai", "🚶‍♀️ Morning Walks", "📚 Reading", "🌿 Gardening"],
    lookingFor: ["☕ Chai & coffee buddies", "🎉 Kitty party group", "🛍️ Grow my home business"],
    lifeStage: "Mom of little ones",
    diet: "Eggetarian",
    fitness: "Early bird 🌅",
    pets: "Love pets",
    zodiac: "♎ Libra",
    prompts: [
      { question: "My ideal Sunday looks like…", answer: "Filter coffee on the balcony, a walk around the central lawn, and baking chocolate truffle cake." },
      { question: "I'm looking for neighbours who…", answer: "Enjoy relaxed evening walks, book swaps, and zero-drama kitty mornings!" },
    ],
  },
  tower: "Tower B",
  flat: "B-1204",
  verification: "VERIFIED",
  holdReason: null,
  coins: 340,
  community: COMMUNITIES[0],
  score: { score: 78, tier: { name: "Gold SheZone", emoji: "🥇", min: 60 }, next: { name: "Diamond SheZone", emoji: "💎", pointsAway: 22 } },
  plan: { tier: "FREE", name: "SheZone", period: null, status: "ACTIVE", expiresAt: null, aiUsed: 2, aiLimit: 10 },
  earningsThisMonth: { amount: 4850, orders: 11 },
};

const NEW_USER_TEMPLATE: Me = {
  id: "u_guest",
  name: null,
  occupation: null,
  profileDetails: null,
  tower: null,
  flat: null,
  verification: "PROVISIONAL",
  holdReason: null,
  coins: 50,
  community: null,
  score: { score: 10, tier: { name: "Seedling", emoji: "🌱", min: 0 }, next: { name: "Bronze SheZone", emoji: "🥉", pointsAway: 15 } },
  plan: { tier: "FREE", name: "SheZone", period: null, status: "ACTIVE", expiresAt: null, aiUsed: 0, aiLimit: 10 },
  earningsThisMonth: { amount: 0, orders: 0 },
};

const state = {
  me: null as Me | null,
  posts: [
    {
      id: "p1",
      text: "Fresh batch of eggless almond & rose cookies coming out of the oven at 5 PM! Ping me for a box 🍪🌸",
      emoji: "🍪",
      kind: "UPDATE",
      price: null,
      comments: 3,
      createdAt: hoursAgo(1.5),
      likes: 18,
      likedByMe: false,
      author: { id: "u_ananya", name: "Ananya Reddy", tower: "Tower A", occupation: "Baker", verified: true },
      commentsList: [
        {
          id: "c1",
          text: "Please save 1 box for B-1204! Coming down at 5:15 PM 💕",
          createdAt: hoursAgo(1.1),
          author: { id: "u_priya", name: "Priya Sharma", tower: "Tower B", occupation: "Home baker", verified: true },
        },
        {
          id: "c2",
          text: "The rose pistachio batch last week was heavenly! Two boxes for me please.",
          createdAt: hoursAgo(0.8),
          author: { id: "u_meghana", name: "Meghana Rao", tower: "Tower C", occupation: "Jewellery designer", verified: true },
        },
        {
          id: "c3",
          text: "Are these sugar-free or jaggery sweetened? Asking for my mom!",
          createdAt: hoursAgo(0.4),
          author: { id: "u_sneha", name: "Sneha Nair", tower: "Tower D", occupation: "Product manager", verified: true },
        },
      ],
    },
    {
      id: "p2",
      text: "Anyone heading to Ikea / Inorbit around 4 PM? Happy to split a cab or pick up small items!",
      emoji: "🚗",
      kind: "UPDATE",
      price: null,
      comments: 2,
      createdAt: hoursAgo(4),
      likes: 11,
      likedByMe: true,
      author: { id: "u_meghana", name: "Meghana Rao", tower: "Tower C", occupation: "Jewellery designer", verified: true },
      commentsList: [
        {
          id: "c4",
          text: "I'm heading to Inorbit around 4:15 PM! Let's share a cab from Main Gate 1.",
          createdAt: hoursAgo(3.2),
          author: { id: "u_kavitha", name: "Kavitha Iyer", tower: "Tower B", occupation: "Tiffin kitchen", verified: true },
        },
        {
          id: "c5",
          text: "Could you grab a pack of Ikea tealight candles if it's not too much trouble? Will GPay right away 🙏",
          createdAt: hoursAgo(2.5),
          author: { id: "u_roshni", name: "Roshni Verma", tower: "Tower E", occupation: "Boutique owner", verified: true },
        },
      ],
    },
    {
      id: "p3",
      text: "Thank you Kavitha garu for dropping off paracetamol within 10 mins last night. Truly grateful for this sisterhood ❤️",
      emoji: "🙏",
      kind: "GRATITUDE",
      price: null,
      comments: 2,
      createdAt: hoursAgo(9),
      likes: 32,
      likedByMe: false,
      author: { id: "u_sneha", name: "Sneha Nair", tower: "Tower D", occupation: "Product manager", verified: true },
      commentsList: [
        {
          id: "c6",
          text: "Anytime Sneha! Hope the little one is feeling much better this morning 💛",
          createdAt: hoursAgo(8),
          author: { id: "u_kavitha", name: "Kavitha Iyer", tower: "Tower B", occupation: "Tiffin kitchen", verified: true },
        },
        {
          id: "c7",
          text: "This is why SheZone feels like family 🌸",
          createdAt: hoursAgo(6),
          author: { id: "u_divya", name: "Divya Menon", tower: "Tower A", occupation: "Yoga coach", verified: true },
        },
      ],
    },
  ] as Post[],
  events: [
    {
      id: "e1",
      title: "Saree & Chai Evening",
      emoji: "🫖",
      venue: "Clubhouse Lawn",
      startsAt: hoursFromNow(28),
      pricePerHead: 250,
      theme: "Pastel florals",
      category: "SOCIAL",
      going: 19,
      seatsLeft: 11,
      rsvpd: true,
      scope: "SOCIETY",
      societyName: "Your society",
      openToNearby: false,
      description:
        "An easygoing evening over masala chai, bun maska, tambourine games, and saree drape tips on the Clubhouse Lawn. Bring along any pastel floral saree or dupatta you love!",
      highlights: ["Masala chai & filter coffee counter", "2-round Tambola & icebreaker games", "Polaroid photo corner", "Light evening snacks included"],
      host: { id: "u_priya", name: "Priya Sharma", tower: "Tower B", community: "My Home Bhooja", occupation: "Home baker & kitty host", verified: true },
      attendees: [
        { id: "u_priya", name: "Priya Sharma", tower: "Tower B", community: "My Home Bhooja", occupation: "Home baker", verified: true },
        { id: "u_ananya", name: "Ananya Reddy", tower: "Tower A", community: "My Home Bhooja", occupation: "Baker", verified: true },
        { id: "u_meghana", name: "Meghana Rao", tower: "Tower C", community: "My Home Bhooja", occupation: "Jewellery designer", verified: true },
        { id: "u_kavitha", name: "Kavitha Iyer", tower: "Tower B", community: "My Home Bhooja", occupation: "Tiffin kitchen", verified: true },
        { id: "u_sneha", name: "Sneha Nair", tower: "Tower D", community: "My Home Bhooja", occupation: "Product manager", verified: true },
        { id: "u_divya", name: "Divya Menon", tower: "Tower A", community: "Aparna Sarovar Zenith", occupation: "Yoga coach", verified: true },
      ],
    },
    {
      id: "e2",
      title: "DIY Terracotta Painting",
      emoji: "🎨",
      venue: "Activity Room 2",
      startsAt: hoursFromNow(76),
      pricePerHead: 350,
      theme: null,
      category: "WORKSHOP",
      going: 12,
      seatsLeft: 8,
      rsvpd: false,
      scope: "SOCIETY",
      societyName: "Your society",
      openToNearby: false,
      description:
        "Hands-on beginner-friendly terracotta planter & diya painting session. All brushes, acrylic colours, aprons, and 2 planters are provided — take your creations home!",
      highlights: ["2 terracotta planters + paints included", "Guided mandala & floral motifs", "Cold coffee & cookies served", "Beginner friendly · zero experience needed"],
      host: { id: "u_meghana", name: "Meghana Rao", tower: "Tower C", community: "My Home Bhooja", occupation: "Craft & jewellery artist", verified: true },
      attendees: [
        { id: "u_meghana", name: "Meghana Rao", tower: "Tower C", community: "My Home Bhooja", occupation: "Jewellery designer", verified: true },
        { id: "u_pooja", name: "Pooja Gupta", tower: "Tower C", community: "My Home Bhooja", occupation: "Tutor", verified: true },
        { id: "u_roshni", name: "Roshni Verma", tower: "Tower E", community: "My Home Bhooja", occupation: "Boutique owner", verified: true },
        { id: "u_ananya", name: "Ananya Reddy", tower: "Tower A", community: "My Home Bhooja", occupation: "Baker", verified: true },
      ],
    },
    {
      id: "e3",
      title: "Sunday Zumba in the Park",
      emoji: "💃",
      venue: "Central Lawn",
      startsAt: hoursFromNow(52),
      pricePerHead: 0,
      theme: "Activewear",
      category: "FITNESS",
      going: 23,
      seatsLeft: 17,
      rsvpd: false,
      scope: "NEARBY",
      societyName: "Lakeview Residency",
      distanceKm: 1.4,
      openToNearby: true,
      description:
        "High-energy 45-minute Zumba & stretching session on Lakeview Residency Central Lawn, open to verified women from nearby societies within 5 km!",
      highlights: ["Certified Zumba instructor", "Open to nearby societies", "Refreshing lemon-mint cooler after class"],
      host: { id: "u_anjali", name: "Anjali M.", tower: "Tower 2", community: "Lakeview Residency", occupation: "Fitness coach", verified: true },
      attendees: [
        { id: "u_divya", name: "Divya Menon", tower: "Tower A", community: "Aparna Sarovar Zenith", occupation: "Yoga coach", verified: true },
      ],
    },
    {
      id: "e4",
      title: "Hyderabad Women Creators & Chai",
      emoji: "🫖",
      venue: "Jubilee Hills Cultural Lawn",
      startsAt: hoursFromNow(120),
      pricePerHead: 300,
      theme: "Casual chic",
      category: "NETWORKING",
      going: 41,
      seatsLeft: 19,
      rsvpd: false,
      scope: "CITY",
      societyName: "Jubilee Hills",
      distanceKm: 6.2,
      openToNearby: true,
      description:
        "City-wide meetup for home bakers, artisans, tutors, and women founders across Hyderabad societies to exchange ideas and collaborate.",
      highlights: ["Product showcase tables", "Chai & snacks included", "City-wide women network"],
      host: { id: "u_sneha", name: "Sneha Nair", tower: "Tower D", community: "My Home Bhooja", occupation: "Product manager", verified: true },
      attendees: [],
    },
  ] as EventItem[],
  kitties: [
    {
      id: "k1",
      name: "Bhooja Blossom Kitty",
      roundLabel: "November Round · Month 5 of 10",
      monthlyAmount: 2000,
      isHost: true,
      collected: 12000,
      paid: 6,
      total: 8,
      members: [
        { id: "u_priya", name: "Priya Sharma", tower: "Tower B", occupation: "Home baker", verified: true, paid: true, hasWon: false },
        { id: "u_ananya", name: "Ananya Reddy", tower: "Tower A", occupation: "Baker", verified: true, paid: true, hasWon: true },
        { id: "u_meghana", name: "Meghana Rao", tower: "Tower C", occupation: "Jewellery", verified: true, paid: true, hasWon: false },
        { id: "u_kavitha", name: "Kavitha Iyer", tower: "Tower B", occupation: "Tiffin service", verified: true, paid: true, hasWon: false },
        { id: "u_sneha", name: "Sneha Nair", tower: "Tower D", occupation: "PM", verified: true, paid: true, hasWon: false },
        { id: "u_divya", name: "Divya Menon", tower: "Tower A", occupation: "Yoga coach", verified: true, paid: true, hasWon: false },
        { id: "u_roshni", name: "Roshni Verma", tower: "Tower E", occupation: "Boutique", verified: true, paid: false, hasWon: false },
        { id: "u_pooja", name: "Pooja Gupta", tower: "Tower C", occupation: "Tutor", verified: true, paid: false, hasWon: false },
      ],
    },
  ] as Kitty[],
  mySlots: ["SAT_EVENING", "SUN_MORNING"],
  freeBySlot: { SAT_MORNING: 7, SAT_EVENING: 14, SUN_MORNING: 11, SUN_EVENING: 9 } as Record<string, number>,
  outings: [
    {
      id: "o1",
      title: "Durgam Cheruvu Morning Walk + Filter Coffee",
      emoji: "☕",
      place: "Durgam Cheruvu Park",
      startsAt: hoursFromNow(36),
      cost: "₹150 split cab",
      tags: ["Morning", "Fitness", "Coffee"],
      cabPool: true,
      dayTrip: false,
      going: 8,
      joined: true,
      capacity: 12,
      pickupPoint: "My Home Bhooja Main Gate 1 · 6:30 AM",
      description:
        "A brisk 4 km lakeside walk along Durgam Cheruvu followed by steaming filter coffee & hot idlis near Inorbit Road. Back inside the society before 9 AM!",
      highlights: ["3 shared cabs leaving Main Gate 1", "4 km shaded lakeside track", "Post-walk filter coffee & tiffin stop", "Live group location sharing enabled"],
      host: { id: "u_divya", name: "Divya Menon", tower: "Tower A", community: "My Home Bhooja", occupation: "Yoga & wellness coach", verified: true },
      attendees: [
        { id: "u_divya", name: "Divya Menon", tower: "Tower A", community: "My Home Bhooja", occupation: "Yoga coach", verified: true },
        { id: "u_priya", name: "Priya Sharma", tower: "Tower B", community: "My Home Bhooja", occupation: "Home baker", verified: true },
        { id: "u_sneha", name: "Sneha Nair", tower: "Tower D", community: "My Home Bhooja", occupation: "Product manager", verified: true },
        { id: "u_kavitha", name: "Kavitha Iyer", tower: "Tower B", community: "My Home Bhooja", occupation: "Tiffin kitchen", verified: true },
        { id: "u_ananya", name: "Ananya Reddy", tower: "Tower A", community: "Aparna Sarovar Zenith", occupation: "Baker", verified: true },
      ],
    },
    {
      id: "o2",
      title: "Shilparamam Craft & Saree Trail",
      emoji: "🛍️",
      place: "Shilparamam, Madhapur",
      startsAt: hoursFromNow(108),
      cost: "₹300 approx",
      tags: ["Shopping", "Afternoon"],
      cabPool: true,
      dayTrip: true,
      going: 6,
      joined: false,
      capacity: 10,
      pickupPoint: "Clubhouse Porch · 2:30 PM",
      description:
        "Explore handloom weavers, Kalamkari stalls, terracotta jewellery, and regional street snacks with fellow members. Perfect for festival gifting & saree hunting!",
      highlights: ["Air-conditioned pooled cabs from Clubhouse", "Curated handloom & Kalamkari stall map", "Chai & chaat break at the amphitheatre", "Entry ticket ₹60 included in estimate"],
      host: { id: "u_roshni", name: "Roshni Verma", tower: "Tower E", community: "My Home Bhooja", occupation: "Boutique owner", verified: true },
      attendees: [
        { id: "u_roshni", name: "Roshni Verma", tower: "Tower E", community: "My Home Bhooja", occupation: "Boutique owner", verified: true },
        { id: "u_meghana", name: "Meghana Rao", tower: "Tower C", community: "My Home Bhooja", occupation: "Jewellery designer", verified: true },
        { id: "u_pooja", name: "Pooja Gupta", tower: "Tower C", community: "My Home Bhooja", occupation: "Tutor", verified: true },
      ],
    },
  ] as Outing[],
  listings: [
    {
      id: "l1",
      title: "Homestyle South Indian Tiffin",
      description: "Fresh idli, sambar, coconut chutney & millet dosa batter delivered to your tower.",
      emoji: "🍱",
      category: "FOOD",
      price: 180,
      unit: "meal box",
      rating: 4.9,
      ratingCount: 42,
      boosted: true,
      seller: { id: "u_kavitha", name: "Kavitha Iyer", tower: "Tower B", occupation: "Tiffin kitchen", verified: true, pro: true },
      storeName: "Kavitha's Home Tiffin Kitchen",
      aboutStore:
        "Pure-veg homestyle Tamil & Telugu kitchen in Tower B. Zero preservatives, cold-pressed sesame/groundnut oil, and fresh stone-ground batters made daily at 5:30 AM.",
      hours: "Mon–Sun · 7:00 AM – 10:30 AM & 6:30 PM – 9:00 PM",
      deliveryNote: "Free doorstep delivery inside My Home Bhooja · 25–35 mins",
      menuTitle: "Menu & Meal Boxes",
      photos: [
        { emoji: "🥞", caption: "Mini Ghee Podi Idli Box", bg: "#FEF3C7" },
        { emoji: "🍲", caption: "Tiffin Sambar & Coconut Chutney", bg: "#FCE7F3" },
        { emoji: "🌾", caption: "Ragi & Foxtail Millet Batter", bg: "#DCFCE7" },
        { emoji: "☕", caption: "Brass Dabara Filter Coffee", bg: "#EDE9FE" },
      ],
      menuItems: [
        { id: "m1", name: "Morning Tiffin Box (4 Idli + 2 Vada)", detail: "Served hot with tiffin sambar, coconut & tomato chutneys", price: 180, unit: "box", tag: "Bestseller" },
        { id: "m2", name: "Ghee Podi Button Idli (12 pcs)", detail: "Tossed in homemade karivepaku podi & pure cow ghee", price: 160, unit: "box", tag: "Chef special" },
        { id: "m3", name: "Stone-Ground Millet Dosa Batter", detail: "Zero soda, fermented overnight — makes 12–14 crispy dosas", price: 140, unit: "1 kg tub" },
        { id: "m4", name: "Weekly Breakfast Subscription (Mon–Fri)", detail: "5 morning boxes with rotating idli, pongal, upma & pesarattu", price: 799, unit: "week", tag: "Save ₹100" },
      ],
      contact: {
        phoneMasked: "+91 98490 •••• 21 (Verified)",
        whatsappNote: "WhatsApp / Call unlocked for verified society residents",
        pickupPoint: "Tower B · Flat B-302 (or doorstep delivery)",
        upiId: "kavitha.tiffin@okaxis",
        responseTime: "Replies within 10 mins",
      },
      reviewsList: [
        { author: "Sneha Nair", tower: "Tower D", rating: 5, comment: "The millet batter and sambar taste just like my mom's kitchen!" },
        { author: "Priya Sharma", tower: "Tower B", rating: 5, comment: "Always delivered piping hot before 8 AM even on rainy days." },
      ],
    },
    {
      id: "l2",
      title: "Handcrafted Kundan Earrings",
      description: "Lightweight festive jhumkas, customizable in 5 pastel shades.",
      emoji: "👗",
      category: "FASHION",
      price: 450,
      unit: "pair",
      rating: 4.8,
      ratingCount: 19,
      boosted: false,
      seller: { id: "u_meghana", name: "Meghana Rao", tower: "Tower C", occupation: "Jewellery", verified: true, pro: false },
      storeName: "Meghana Jewels & Craft Studio",
      aboutStore:
        "Hand-assembled festive jewellery, silk-thread bangles, and saree pins designed for lightweight all-day comfort during kitty parties and weddings.",
      hours: "Tue–Sun · 11:00 AM – 7:30 PM (Try-ons by appointment)",
      deliveryNote: "Same-day society handover · Custom shade orders take 48 hrs",
      menuTitle: "Jewellery Catalogue",
      photos: [
        { emoji: "💎", caption: "Pastel Mint Kundan Jhumkas", bg: "#FCE7F3" },
        { emoji: "✨", caption: "Pearl Chandbalis", bg: "#FEF3C7" },
        { emoji: "🌸", caption: "Silk-Thread Bangle Set", bg: "#EDE9FE" },
      ],
      menuItems: [
        { id: "f1", name: "Pastel Meenakari Kundan Jhumkas", detail: "Available in mint, blush pink, lilac, ivory & emerald", price: 450, unit: "pair", tag: "Bestseller" },
        { id: "f2", name: "Featherlight Pearl Chandbalis", detail: "Nickel-free hooks · under 12g weight", price: 580, unit: "pair" },
        { id: "f3", name: "Custom Matched Silk-Thread Bangles (Set of 6)", detail: "Send your saree photo for exact thread shade matching", price: 390, unit: "set", tag: "Custom" },
      ],
      contact: {
        phoneMasked: "+91 98492 •••• 77 (Verified)",
        whatsappNote: "Ping to view shade cards or book a quick home try-on",
        pickupPoint: "Tower C · Flat C-904",
        upiId: "meghana.jewels@okicici",
        responseTime: "Replies within 20 mins",
      },
      reviewsList: [
        { author: "Roshni Verma", tower: "Tower E", rating: 5, comment: "Matched my pastel organza saree shade to perfection!" },
      ],
    },
    {
      id: "l3",
      title: "Eggless Chocolate Truffle Cake",
      description: "500g rich dark ganache cake baked to order with 4h notice.",
      emoji: "🍱",
      category: "FOOD",
      price: 550,
      unit: "500g",
      rating: 4.9,
      ratingCount: 27,
      boosted: false,
      seller: { id: "u_priya", name: "Priya Sharma", tower: "Tower B", occupation: "Home baker", verified: true, pro: false },
      storeName: "Priya's Bakehouse",
      aboutStore:
        "100% eggless boutique home bakery inside Tower B. Made to order using Belgian cocoa, dairy cream, and zero premixes or artificial preservatives.",
      hours: "Daily · 9:00 AM – 8:00 PM (Pre-order 4 hours ahead)",
      deliveryNote: "Free hand-delivery inside community · Custom toppers available",
      menuTitle: "Bakery Menu",
      photos: [
        { emoji: "🎂", caption: "500g Dark Truffle Cake", bg: "#FCE7F3" },
        { emoji: "🧁", caption: "Rose & Pistachio Cupcakes", bg: "#FEF3C7" },
        { emoji: "🍪", caption: "Almond Butter Cookies", bg: "#DCFCE7" },
      ],
      menuItems: [
        { id: "b1", name: "Eggless Dark Chocolate Truffle Cake", detail: "500g silky 55% dark chocolate ganache", price: 550, unit: "500g", tag: "Bestseller" },
        { id: "b2", name: "Lotus Biscoff / Rose Rasmalai Tub Cake", detail: "Moist tres-leches style dessert tub (serves 3–4)", price: 420, unit: "tub" },
        { id: "b3", name: "Assorted Almond & Rose Cookies (15 pcs)", detail: "Whole-wheat jaggery gift box for kitty return gifts", price: 320, unit: "box", tag: "Kitty fav" },
      ],
      contact: {
        phoneMasked: "+91 98490 •••• 45 (Verified)",
        whatsappNote: "Message with flavour, weight & birthday message text",
        pickupPoint: "Tower B · Flat B-1204",
        upiId: "priya.bakes@okhdfcbank",
        responseTime: "Replies within 15 mins",
      },
      reviewsList: [
        { author: "Ananya Reddy", tower: "Tower A", rating: 5, comment: "Ordered twice for kitty parties — vanishes in 5 minutes!" },
      ],
    },
    {
      id: "l4",
      title: "Vedic Maths & Class 5–8 Tuition",
      description: "Small batch of 4 kids, Mon–Fri 5–6 PM in Tower A.",
      emoji: "📖",
      category: "TUITION",
      price: 2400,
      unit: "month",
      rating: 5.0,
      ratingCount: 11,
      boosted: false,
      seller: { id: "u_pooja", name: "Pooja Gupta", tower: "Tower C", occupation: "Tutor", verified: true, pro: false },
      storeName: "Pooja's Concept Learning Studio",
      aboutStore:
        "10+ years teaching CBSE/ICSE Mathematics and Science with mental-math speed tricks, weekly concept tests, and tiny batches of max 4 students per group.",
      hours: "Mon–Fri · 4:00 PM – 7:00 PM | Sat Doubt Clearing",
      deliveryNote: "In-person at Tower C Flat C-401 · Safe walk inside gated society",
      menuTitle: "Batches, Subjects & Fee Structure",
      photos: [
        { emoji: "🧮", caption: "Vedic Maths Speed Tricks", bg: "#EDE9FE" },
        { emoji: "📐", caption: "CBSE / ICSE Concept Lab", bg: "#DBEAFE" },
        { emoji: "📝", caption: "Weekly Olympiad Practice", bg: "#FEF3C7" },
      ],
      menuItems: [
        { id: "t1", name: "Vedic Maths & Mental Speed (Classes 4–8)", detail: "Mon–Fri 5–6 PM · Max 4 students per batch", price: 2400, unit: "month", tag: "2 seats left" },
        { id: "t2", name: "CBSE / ICSE Maths & Science Foundation", detail: "Mon–Fri 6–7 PM · Includes chapter worksheets & mock tests", price: 3200, unit: "month" },
        { id: "t3", name: "Trial Assessment & Demo Class", detail: "45-min 1-on-1 diagnostic session with parent feedback", price: 199, unit: "session", tag: "New" },
      ],
      contact: {
        phoneMasked: "+91 98495 •••• 19 (Verified)",
        whatsappNote: "Message with child's grade & preferred evening batch",
        pickupPoint: "Tower C · Flat C-401",
        upiId: "pooja.classes@oksbi",
        responseTime: "Replies within 30 mins",
      },
      reviewsList: [
        { author: "Kavitha Iyer", tower: "Tower B", rating: 5, comment: "My daughter's maths confidence shot up within a single term." },
      ],
    },
    {
      id: "l5",
      title: "Homemade Mango Pickle",
      description: "Traditional Andhra avakaya & gongura pickle made with cold-pressed gingelly oil.",
      emoji: "🥭",
      category: "FOOD",
      price: 250,
      unit: "jar",
      rating: 4.8,
      ratingCount: 31,
      boosted: false,
      scope: "NEARBY",
      societyName: "Lakeview",
      distanceKm: 1.4,
      fulfillment: "PICKUP",
      seller: { id: "u_lakshmi", name: "Lakshmi R.", tower: "Lakeview", occupation: "Pickle kitchen", verified: true, pro: false },
      storeName: "Lakshmi's Traditional Pickles",
      aboutStore: "Sun-cured traditional Andhra pickles & podis crafted in Lakeview Residency (1.4 km away). Pick up from Lakeview Main Gate or request weekend cab-drop.",
      hours: "Daily · 9:00 AM – 7:00 PM",
      deliveryNote: "Pickup from Lakeview Residency Gate (1.4 km)",
      menuTitle: "Pickles & Podis Menu",
      photos: [
        { emoji: "🥭", caption: "Avakaya Mango Pickle", bg: "#FEF3C7" },
        { emoji: "🌿", caption: "Gongura & Garlic Pickle", bg: "#DCFCE7" },
      ],
      menuItems: [
        { id: "p1", name: "Andhra Avakaya Mango Pickle (500g)", detail: "Cold-pressed gingelly oil · zero preservatives", price: 250, unit: "jar", tag: "Bestseller" },
        { id: "p2", name: "Karivepaku & Flaxseed Podi", detail: "Roasted daily in small batches", price: 180, unit: "250g pack" },
      ],
    },
    {
      id: "l6",
      title: "Hand-painted Terracotta Planters",
      description: "Set of 3 weather-proof balcony planters in pastel boho patterns.",
      emoji: "🪴",
      category: "HANDMADE",
      price: 390,
      unit: "set",
      rating: 4.9,
      ratingCount: 16,
      boosted: false,
      scope: "CITY",
      societyName: "Jubilee Hills",
      distanceKm: 6.2,
      fulfillment: "PICKUP",
      seller: { id: "u_suma", name: "Suma K.", tower: "Jubilee Hills", occupation: "Ceramic artist", verified: true, pro: false },
    },
  ] as Listing[],
  services: [
    {
      id: "s1",
      name: "Lakshmi Tailoring & Falls/Pico",
      category: "TAILOR",
      location: "Tower A Basement / Home pickup",
      distanceM: 120,
      rating: 4.9,
      jobs: 64,
      priceNote: "Blouse from ₹450",
      verifiedBy: 18,
      availableNow: true,
      review: "Super neat stitching and always delivers before the kitty party!",
      about:
        "18+ years experience in custom designer blouses, saree falls & pico, salwar suits, and quick alterations. Offers free home pickup & trial fitting inside My Home Bhooja.",
      hours: "Mon–Sat · 9:30 AM – 7:30 PM",
      languages: ["Telugu", "Hindi", "Tamil"],
      servicesList: [
        { name: "Saree Falls & Pico", price: "₹120", detail: "Same-day express option available" },
        { name: "Simple Lining Blouse", price: "₹450", detail: "Perfect fit guaranteed with 1 free alteration" },
        { name: "Designer / Boat-Neck / Padded Blouse", price: "₹850", detail: "Piping, tassels & back-hook customisation" },
        { name: "Kurti / Dress Alteration", price: "₹150", detail: "Length, sleeve & side-fit adjustments" },
      ],
      contact: {
        phoneMasked: "+91 98491 •••• 34 (Verified by 18 residents)",
        bookingNote: "Request home measurement pickup via SheZone · number masked until accepted",
        responseTime: "Replies within 15 mins",
      },
      reviewsList: [
        { author: "Priya Sharma", tower: "Tower B", rating: 5, comment: "Super neat stitching and always delivers before the kitty party!" },
        { author: "Meghana Rao", tower: "Tower C", rating: 5, comment: "Her padded blouse fitting is better than Banjara Hills boutiques." },
      ],
    },
    {
      id: "s2",
      name: "Sunita Aunty Cook (North & South)",
      category: "COOK",
      location: "My Home Bhooja · Morning & Evening",
      distanceM: 210,
      rating: 4.7,
      jobs: 39,
      priceNote: "₹4,500/month",
      verifiedBy: 12,
      availableNow: true,
      review: "Hygienic, punctual, makes amazing phulkas and dal.",
      about:
        "Warm, dependable home cook working across Towers A, B & C for 6 years. Specialises in soft phulkas, North Indian sabzis, South Indian tiffin, and kids' lunchboxes.",
      hours: "Daily · 6:30 AM – 11:00 AM & 5:00 PM – 8:30 PM",
      languages: ["Hindi", "Telugu"],
      servicesList: [
        { name: "1 Time Cooking (Breakfast + Lunch)", price: "₹4,500 / month", detail: "For 2–3 family members" },
        { name: "2 Times Cooking (Morning + Evening)", price: "₹7,500 / month", detail: "Includes fresh rotis & dinner prep" },
        { name: "Party / Kitty Small-Batch Helper", price: "₹700 / visit", detail: "2–3 hours kitchen prep for home gatherings" },
      ],
      contact: {
        phoneMasked: "+91 97012 •••• 88 (Verified by 12 residents)",
        bookingNote: "Book a 3-day paid trial or check morning slot availability",
        responseTime: "Replies within 30 mins",
      },
      reviewsList: [
        { author: "Sneha Nair", tower: "Tower D", rating: 5, comment: "Hygienic, punctual, makes amazing phulkas and dal." },
      ],
    },
    {
      id: "s3",
      name: "Ramesh Electrician & Inverter Care",
      category: "ELECTRICIAN",
      location: "Gachibowli Gate 2",
      distanceM: 450,
      rating: 4.8,
      jobs: 51,
      priceNote: "Visit ₹199",
      verifiedBy: 23,
      availableNow: false,
      review: "Fixed our tripping MCB in 15 mins without overcharging.",
      about:
        "Society-approved electrician for MCB trips, inverter battery checks, ceiling fan/geyser installation, and kitchen appliance wiring.",
      hours: "Daily · 8:00 AM – 9:00 PM (Emergency support)",
      languages: ["Telugu", "Hindi", "English"],
      servicesList: [
        { name: "Inspection & Minor Switch / Socket Fix", price: "₹199", detail: "Adjusted in final bill if work proceeds" },
        { name: "Ceiling Fan / Exhaust Installation", price: "₹299", detail: "Includes balancing & regulator check" },
        { name: "Inverter & Battery Health Check", price: "₹350", detail: "Distilled water top-up & terminal cleaning" },
      ],
      contact: {
        phoneMasked: "+91 98664 •••• 09 (Society Gate Verified)",
        bookingNote: "Gate pass pre-approved for My Home Bhooja residents",
        responseTime: "Arrives within 20 mins",
      },
      reviewsList: [
        { author: "Kavitha Iyer", tower: "Tower B", rating: 5, comment: "Fixed our tripping MCB in 15 mins without overcharging." },
      ],
    },
    {
      id: "s4",
      name: "Padma Didi Home Maid & Deep Clean",
      category: "MAID",
      location: "My Home Bhooja · Towers A–E",
      distanceM: 95,
      rating: 4.9,
      jobs: 82,
      priceNote: "From ₹3,500/month",
      verifiedBy: 26,
      availableNow: true,
      review: "Very thorough, honest, and punctual every morning.",
      about:
        "Trusted residential maid & housekeeping specialist serving My Home Bhooja for 7+ years. Covers daily sweeping/mopping, utensil wash, balcony & bathroom sanitising, and festival deep cleaning.",
      hours: "Mon–Sat · 7:00 AM – 1:00 PM & 4:00 PM – 6:30 PM",
      availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      unavailableDays: "Sundays & 2nd Saturdays",
      paymentMode: "BOTH",
      languages: ["Telugu", "Hindi"],
      servicesList: [
        { name: "Daily Housekeeping (Sweep, Mop & Utensils)", price: "₹3,500 / month", detail: "Morning or evening 1-hour slot" },
        { name: "Kitchen & Bathroom Deep Clean", price: "₹600 / visit", detail: "2.5-hour thorough sanitising & degreasing" },
        { name: "Post-Party / Kitty Cleanup", price: "₹450 / visit", detail: "Quick evening reset after home gatherings" },
      ],
      contact: {
        phoneMasked: "+91 98494 •••• 12 (Verified by 26 residents)",
        bookingNote: "Book a trial visit via SheZone · number masked until confirmed",
        responseTime: "Replies within 15 mins",
      },
      reviewsList: [
        { author: "Ananya Reddy", tower: "Tower A", rating: 5, comment: "Very thorough, honest, and punctual every morning." },
      ],
    },
    {
      id: "s5",
      name: "Shanthi Aya & Elder/Baby Care",
      category: "AYA",
      location: "Tower C & Nearby Towers",
      distanceM: 160,
      rating: 4.9,
      jobs: 44,
      priceNote: "₹550/shift · Monthly plans",
      verifiedBy: 15,
      availableNow: true,
      review: "Gentle, patient, and wonderful with both toddlers and elders.",
      about:
        "Experienced, background-verified Aya providing compassionate daytime baby care, post-delivery mother support, and senior citizen companionship inside gated societies.",
      hours: "Mon–Sat · 8:00 AM – 6:00 PM",
      availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      unavailableDays: "Sundays",
      paymentMode: "BOTH",
      languages: ["Telugu", "Hindi", "English"],
      servicesList: [
        { name: "Full-Day Baby / Toddler Aya (8 hrs)", price: "₹12,000 / month", detail: "Feeding, play, nap routine & hygiene" },
        { name: "Elder Companionship & Mobility Care", price: "₹650 / shift", detail: "Medicine reminders, walks & meal support" },
        { name: "On-Call 4-Hour Babysitting", price: "₹550 / visit", detail: "Ideal for appointments or kitty evenings" },
      ],
      contact: {
        phoneMasked: "+91 99123 •••• 61 (Verified by 15 residents)",
        bookingNote: "Request an in-person introduction in your tower lobby",
        responseTime: "Replies within 20 mins",
      },
      reviewsList: [
        { author: "Sneha Nair", tower: "Tower D", rating: 5, comment: "Gentle, patient, and wonderful with both toddlers and elders." },
      ],
    },
    {
      id: "s6",
      name: "Neha Glow Home Beautician & Mehendi",
      category: "BEAUTICIAN",
      location: "Tower B · Home Visits",
      distanceM: 110,
      rating: 4.9,
      jobs: 71,
      priceNote: "Packages from ₹399",
      verifiedBy: 21,
      availableNow: true,
      review: "Salon-grade cleanup and party saree draping right at home!",
      about:
        "Certified home beautician offering hygienic single-use-kit facials, waxing, threading, hair spa, kitty-party makeover, and bridal/festive mehendi inside your society.",
      hours: "Tue–Sun · 10:00 AM – 8:00 PM",
      availableDays: ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      unavailableDays: "Mondays",
      paymentMode: "BOTH",
      languages: ["Hindi", "English", "Telugu"],
      servicesList: [
        { name: "Fruit / Gold Cleanup + Threading", price: "₹499", detail: "Uses sealed single-use disposable kits" },
        { name: "Full Arms + Legs Waxing & Pedicure", price: "₹899", detail: "Rica wax option available on request" },
        { name: "Kitty Party Makeup + Saree Draping", price: "₹1,200", detail: "Includes hair styling & pins" },
      ],
      contact: {
        phoneMasked: "+91 98499 •••• 50 (Verified by 21 residents)",
        bookingNote: "Choose morning or afternoon home visit slot",
        responseTime: "Replies within 10 mins",
      },
      reviewsList: [
        { author: "Priya Sharma", tower: "Tower B", rating: 5, comment: "Salon-grade cleanup and party saree draping right at home!" },
      ],
    },
  ] as Service[],
  urgent: [
    {
      id: "urg1",
      category: "GAS",
      note: "Cylinder finished mid-cooking! Anyone in Tower B has an induction stove or spare kettle I can borrow for 30 mins?",
      status: "OPEN",
      createdAt: hoursAgo(0.4),
      responders: 2,
      requester: { id: "u_sneha", name: "Sneha Nair", tower: "Tower D", occupation: "PM", verified: true },
      mine: false,
      resolvedBy: null,
      minutesToResolve: null,
    },
  ] as Urgent[],
  mySpares: ["MEDICINE", "POWER"],
  nearbySpares: { GAS: 2, MEDICINE: 5, POWER: 4, CHILD: 3, RIDE: 2 } as Record<string, number>,
  neighbours: [
    {
      id: "u_ananya",
      name: "Ananya Reddy",
      tower: "Tower A",
      community: "My Home Bhooja",
      occupation: "Baker & Pastry Chef",
      verified: true,
      bio: "Baking eggless almond cookies & sourdough in Tower A. Always happy to swap recipes!",
      hobbies: ["🍳 Cooking & Baking", "☕ Coffee & Chai", "📚 Reading"],
      circleIds: ["u_kavitha", "u_sneha", "u_meghana", "u_divya"],
    },
    {
      id: "u_kavitha",
      name: "Kavitha Iyer",
      tower: "Tower B",
      community: "My Home Bhooja",
      occupation: "Tiffin Kitchen Founder",
      verified: true,
      bio: "Running Kavitha's Home Tiffin Kitchen in Tower B. Morning walker & filter coffee addict.",
      hobbies: ["🍳 Cooking & Baking", "🚶‍♀️ Morning Walks", "🌿 Gardening"],
      circleIds: ["u_ananya", "u_sneha", "u_meghana", "u_pooja"],
    },
    {
      id: "u_sneha",
      name: "Sneha Nair",
      tower: "Tower D",
      community: "My Home Bhooja",
      occupation: "Product Manager",
      verified: true,
      bio: "WFH product lead, mom of a 4-year-old, and weekend badminton player.",
      hobbies: ["🧘‍♀️ Yoga & Wellness", "☕ Coffee & Chai", "🎲 Board Games"],
      circleIds: ["u_ananya", "u_kavitha", "u_divya", "u_roshni"],
    },
    {
      id: "u_meghana",
      name: "Meghana Rao",
      tower: "Tower C",
      community: "My Home Bhooja",
      occupation: "Jewellery & Craft Designer",
      verified: true,
      bio: "Designing lightweight kundan jewellery & hosting terracotta painting workshops.",
      hobbies: ["🎨 Painting & Crafts", "💄 Fashion & Styling", "✈️ Travel & Day Trips"],
      circleIds: ["u_ananya", "u_kavitha", "u_roshni", "u_pooja"],
    },
    {
      id: "u_divya",
      name: "Divya Menon",
      tower: "Tower A",
      community: "Aparna Sarovar Zenith",
      occupation: "Yoga & Wellness Coach",
      verified: true,
      bio: "Leading 6:30 AM lakeside walks & sunrise yoga sessions. Love meeting new neighbours!",
      hobbies: ["🧘‍♀️ Yoga & Wellness", "🚶‍♀️ Morning Walks", "🐾 Pets"],
      circleIds: ["u_ananya", "u_sneha"],
    },
    {
      id: "u_roshni",
      name: "Roshni Verma",
      tower: "Tower E",
      community: "My Home Bhooja",
      occupation: "Boutique Owner",
      verified: true,
      bio: "Curating handloom sarees and organising Shilparamam craft trails.",
      hobbies: ["💄 Fashion & Styling", "✈️ Travel & Day Trips", "🎶 Music & Singing"],
      circleIds: ["u_sneha", "u_meghana"],
    },
    {
      id: "u_pooja",
      name: "Pooja Gupta",
      tower: "Tower C",
      community: "My Home Bhooja",
      occupation: "Vedic Maths Tutor",
      verified: true,
      bio: "Teaching CBSE/ICSE Maths & Vedic speed math for classes 4–8.",
      hobbies: ["📚 Reading", "🎲 Board Games", "🌿 Gardening"],
      circleIds: ["u_kavitha", "u_meghana"],
    },
  ],
  friendIds: ["u_ananya", "u_kavitha", "u_sneha"] as string[],
  sentRequestIds: [] as string[],
  receivedRequestIds: ["u_divya", "u_roshni"] as string[],
  wallet: {
    availableBalance: 4850,
    pendingWithdrawal: 1200,
    totalPaidOut: 3600,
    payoutUpi: "priya.sharma@okhdfcbank",
    transactions: [
      { id: "wt1", kind: "CREDIT", title: "Eggless Chocolate Truffle Cake (2 orders)", amount: 1100, status: "COMPLETED", createdAt: hoursAgo(6) },
      { id: "wt2", kind: "CREDIT", title: "Saree & Chai Evening · 15 prepaid tickets", amount: 3750, status: "COMPLETED", createdAt: hoursAgo(20) },
      { id: "wt3", kind: "WITHDRAWAL", title: "Withdrawal requested (Admin payout within 24h)", amount: 1200, status: "PENDING", payoutDetails: "priya.sharma@okhdfcbank", createdAt: hoursAgo(12) },
      { id: "wt4", kind: "WITHDRAWAL", title: "Admin payout settled to UPI", amount: 3600, status: "PAID", payoutDetails: "priya.sharma@okhdfcbank", createdAt: hoursAgo(72) },
    ],
  } as WalletSummary,
  activities: [
    {
      id: "act_1",
      category: "EVENT",
      title: "Registered for Saree & Chai Evening",
      subtitle: "Clubhouse Lawn · ₹250/head · Hosted by Priya Sharma",
      createdAt: hoursAgo(2),
      route: "/event-detail?id=e1",
    },
    {
      id: "act_2",
      category: "OUTING",
      title: "Joined Durgam Cheruvu Morning Walk + Filter Coffee",
      subtitle: "Durgam Cheruvu Park · Cab pool from Main Gate 1",
      createdAt: hoursAgo(5),
      route: "/outing-detail?id=o1",
    },
    {
      id: "act_3",
      category: "CONTACT",
      title: "Commented on Ananya Reddy's post",
      subtitle: "\"Please save 1 box for B-1204! Coming down at 5:15 PM\"",
      withWho: "Ananya Reddy",
      withTower: "Tower A",
      createdAt: hoursAgo(1.1),
      route: "/post-detail?id=p1",
    },
    {
      id: "act_4",
      category: "ORDER",
      title: "Ordered from Kavitha's Home Tiffin Kitchen",
      subtitle: "Morning Tiffin Box · ₹180 · Direct UPI",
      withWho: "Kavitha Iyer",
      withTower: "Tower B",
      createdAt: hoursAgo(18),
      route: "/listing-detail?id=l1",
    },
    {
      id: "act_5",
      category: "SERVICE",
      title: "Contacted Lakshmi Tailoring & Falls/Pico",
      subtitle: "Requested blouse measurement pickup",
      withWho: "Lakshmi Tailoring",
      withTower: "Tower A Basement",
      createdAt: hoursAgo(30),
      route: "/service-detail?id=s1",
    },
    {
      id: "act_6",
      category: "FRIEND",
      title: "Became friends with Sneha Nair",
      subtitle: "Tower D · My Home Bhooja",
      withWho: "Sneha Nair",
      withTower: "Tower D",
      createdAt: hoursAgo(48),
      route: "/member-detail?id=u_sneha",
    },
  ] as ActivityItem[],
};

function logActivity(item: Omit<ActivityItem, "id" | "createdAt">) {
  state.activities.unshift({
    ...item,
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  });
}

function getFriendStatus(userId: string): FriendStatus {
  if (state.friendIds.includes(userId)) return "FRIEND";
  if (state.sentRequestIds.includes(userId)) return "SENT";
  if (state.receivedRequestIds.includes(userId)) return "RECEIVED";
  return "NONE";
}

function buildMemberProfile(n: (typeof state.neighbours)[number], includeFull = false): MemberProfile {
  const commonIds = n.circleIds.filter((cid) => state.friendIds.includes(cid));
  const commonFriends = commonIds
    .map((cid) => state.neighbours.find((x) => x.id === cid))
    .filter((x): x is (typeof state.neighbours)[number] => Boolean(x))
    .map((x) => ({ id: x.id, name: x.name, tower: x.tower }));
  const firstName = n.name.split(" ")[0].toLowerCase();
  const memberListings = includeFull
    ? state.listings.filter((l) => l.seller.id === n.id || l.seller.name?.toLowerCase() === n.name.toLowerCase())
    : undefined;
  const memberPosts = includeFull
    ? state.posts.filter((p) => p.author.id === n.id || (p.author.name ?? "").toLowerCase() === n.name.toLowerCase())
    : undefined;
  const memberService = includeFull
    ? state.services.find((s) => s.name.toLowerCase().includes(firstName)) ?? null
    : undefined;
  return {
    id: n.id,
    name: n.name,
    tower: n.tower,
    community: n.community,
    occupation: n.occupation,
    verified: n.verified,
    bio: n.bio,
    hobbies: n.hobbies,
    storeName: memberListings?.[0]?.storeName ?? undefined,
    aboutStore: memberListings?.[0]?.aboutStore ?? undefined,
    friendStatus: getFriendStatus(n.id),
    commonFriends,
    posts: memberPosts,
    listings: memberListings,
    service: memberService,
  };
}

const MEMBERS_STORAGE_KEY = "sakhi.demoMembers";

const SEED_MEMBERS: Record<string, Me> = {
  "9849012345": structuredClone(PRIYA_TEMPLATE),
  "9849099221": {
    ...structuredClone(PRIYA_TEMPLATE),
    id: "u_kavitha",
    name: "Kavitha Iyer",
    occupation: "Tiffin Kitchen Founder",
    tower: "Tower B",
    flat: "B-302",
    coins: 480,
    score: { score: 112, tier: { name: "Diamond SheZone", emoji: "💎", min: 100 }, next: null },
  },
  "9849011223": {
    ...structuredClone(PRIYA_TEMPLATE),
    id: "u_ananya",
    name: "Ananya Reddy",
    occupation: "Baker & Pastry Chef",
    tower: "Tower A",
    flat: "A-704",
    coins: 290,
    score: { score: 94, tier: { name: "Gold SheZone", emoji: "🥇", min: 60 }, next: { name: "Diamond SheZone", emoji: "💎", pointsAway: 6 } },
  },
  "9849044556": {
    ...structuredClone(PRIYA_TEMPLATE),
    id: "u_sneha",
    name: "Sneha Nair",
    occupation: "Product Manager",
    tower: "Tower D",
    flat: "D-502",
    coins: 210,
    score: { score: 51, tier: { name: "Silver SheZone", emoji: "🥈", min: 35 }, next: { name: "Gold SheZone", emoji: "🥇", pointsAway: 9 } },
  },
  "9999999999": {
    ...structuredClone(PRIYA_TEMPLATE),
    id: "u_test_9999",
    name: "Priya Sharma (Test)",
    occupation: "Home baker & community host",
    tower: "Tower B",
    flat: "B-1204",
    coins: 450,
  },
};

function loadMembers(): Record<string, Me> {
  try {
    const raw = globalThis.localStorage?.getItem(MEMBERS_STORAGE_KEY);
    if (raw) return { ...structuredClone(SEED_MEMBERS), ...JSON.parse(raw) };
  } catch {}
  return structuredClone(SEED_MEMBERS);
}

const registeredMembersByPhone: Record<string, Me> = loadMembers();
let activePhone = "9849012345";

function persistMembers() {
  try {
    globalThis.localStorage?.setItem(MEMBERS_STORAGE_KEY, JSON.stringify(registeredMembersByPhone));
  } catch {}
}

function isRegisteredMember(m: Me | undefined | null): boolean {
  return Boolean(m && m.name && m.community && m.verification !== "PROVISIONAL");
}

function phoneFromToken(authToken?: string | null): string | null {
  if (!authToken?.startsWith("demo-token-")) return null;
  return authToken.slice("demo-token-".length) || null;
}

function getMe(authToken?: string | null): Me {
  const tokenPhone = phoneFromToken(authToken);
  if (tokenPhone) activePhone = tokenPhone;
  if (!state.me || (tokenPhone && registeredMembersByPhone[tokenPhone] && state.me.id !== registeredMembersByPhone[tokenPhone].id)) {
    state.me = registeredMembersByPhone[activePhone] ? structuredClone(registeredMembersByPhone[activePhone]) : structuredClone(PRIYA_TEMPLATE);
  }
  return state.me;
}

function saveActiveMe() {
  if (state.me && activePhone) {
    registeredMembersByPhone[activePhone] = structuredClone(state.me);
    persistMembers();
  }
}

export async function mockApi<T>(rawPath: string, method: string, body: any, authToken: string | null): Promise<T> {
  // Small realistic delay so loading spinners & transitions feel natural
  await new Promise((r) => setTimeout(r, 120));

  const [path, queryStr] = rawPath.split("?");
  const params = new URLSearchParams(queryStr ?? "");

  // Auth
  if (path === "/auth/otp/request" && method === "POST") {
    const phone = String(body?.phone ?? "").trim();
    const existingMember = isRegisteredMember(registeredMembersByPhone[phone]);
    return {
      ok: true,
      existingMember,
      resendInSeconds: 24,
      devHint: existingMember
        ? "Registered member found — verify OTP to sign in immediately."
        : "New number — verify OTP to continue setting up your profile.",
    } as T;
  }
  if (path === "/auth/otp/verify" && method === "POST") {
    const phone = String(body?.phone ?? "").trim();
    activePhone = phone;
    const saved = registeredMembersByPhone[phone];
    const existingMember = isRegisteredMember(saved);
    if (saved) {
      state.me = structuredClone(saved);
    } else {
      state.me = { ...structuredClone(NEW_USER_TEMPLATE), id: `u_${phone}` };
      registeredMembersByPhone[phone] = structuredClone(state.me);
      persistMembers();
    }
    return { token: `demo-token-${phone}`, existingMember } as T;
  }

  // Session / Me
  if (path === "/me" && method === "GET") {
    if (!authToken) throw Object.assign(new Error("Unauthorized"), { status: 401 });
    return getMe(authToken) as T;
  }
  if (path === "/me" && method === "PATCH") {
    const me = getMe(authToken);
    if (body?.name) me.name = body.name;
    if (body?.occupation !== undefined) me.occupation = body.occupation;
    if (body?.profileDetails !== undefined) me.profileDetails = body.profileDetails;
    saveActiveMe();
    return me as T;
  }
  if (path === "/me" && method === "DELETE") {
    delete registeredMembersByPhone[activePhone];
    persistMembers();
    state.me = null;
    return { ok: true } as T;
  }
  if (path === "/me/community" && method === "POST") {
    const me = getMe(authToken);
    me.community = COMMUNITIES.find((c) => c.id === body?.communityId) ?? COMMUNITIES[0];
    me.tower = body?.tower ?? "Tower A";
    me.flat = body?.flat ?? "A-402";
    saveActiveMe();
    return me as T;
  }
  if (path === "/me/verification" && method === "POST") {
    const me = getMe(authToken);
    me.verification = "VERIFIED";
    saveActiveMe();
    return me as T;
  }
  if (path === "/me/score" && method === "GET") {
    return {
      thisWeek: [
        { action: "URGENT_HELP_CONFIRMED", count: 2, points: 20 },
        { action: "HOSTED_EVENT", count: 1, points: 15 },
        { action: "ORDER_RATED_4PLUS", count: 3, points: 9 },
        { action: "POST", count: 2, points: 4 },
      ],
    } as T;
  }

  if (path === "/communities" && method === "GET") {
    const q = (params.get("q") ?? "").toLowerCase();
    return [...COMMUNITIES]
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.area.toLowerCase().includes(q) || c.city.toLowerCase().includes(q) || c.pin.includes(q)) as T;
  }

  if (path === "/nearby" && method === "GET") {
    const radius = Number(params.get("radius")) || 5;
    const NEXT_EVENTS: Record<string, string> = {
      c5: "Sunday Zumba in the Park 💃",
      c6: "Kids' Dance Classes 💃",
      c7: "Mehendi Workshop 🌿",
      c2: "Sunrise Yoga & Chai 🧘‍♀️",
    };
    const nearbySocieties = COMMUNITIES.filter((c) => c.distanceKm <= radius && c.id !== "c1").map((c) => ({
      ...c,
      nextEvent: NEXT_EVENTS[c.id] ?? null,
    }));
    const notOnSheZone = [
      { id: "ns_1", name: "Emerald Heights", area: "Gachibowli", distanceKm: 0.9 },
      { id: "ns_2", name: "Green Meadows", area: "Financial District", distanceKm: 4.7 },
      { id: "ns_3", name: "Sunrise Enclave", area: "Madhapur", distanceKm: 7.8 },
    ].filter((s) => s.distanceKm <= radius);
    return {
      radius,
      societies: nearbySocieties,
      notOnSheZone,
      totalSocieties: nearbySocieties.length,
      openEvents: state.events.filter((e) => e.scope === "NEARBY" || e.openToNearby).length + 2,
      shops: nearbySocieties.reduce((s, c) => s + c.shops, 0) + 8,
    } as T;
  }

  // Home / Feed
  if (path === "/feed" && method === "GET") return state.posts as T;
  if (path === "/posts/mine" && method === "GET") {
    const me = getMe();
    return state.posts.filter((p) => p.author.id === me.id) as T;
  }
  if (path === "/posts" && method === "POST") {
    const me = getMe();
    const post: Post = {
      id: `p_${Date.now()}`,
      text: body?.text ?? "",
      emoji: body?.kind === "GRATITUDE" ? "🙏" : "🌸",
      kind: body?.kind ?? "UPDATE",
      price: null,
      comments: 0,
      createdAt: new Date().toISOString(),
      likes: 0,
      likedByMe: false,
      author: { id: me.id, name: me.name ?? "SheZone", tower: me.tower, occupation: me.occupation, verified: me.verification === "VERIFIED" },
    };
    state.posts.unshift(post);
    return post as T;
  }
  const postEditMatch = path.match(/^\/posts\/([^/]+)$/);
  if (postEditMatch && method === "PATCH") {
    const me = getMe();
    const p = state.posts.find((x) => x.id === postEditMatch[1]);
    if (!p) throw Object.assign(new Error("Post not found"), { status: 404 });
    if (p.author.id === me.id) {
      if (typeof body?.text === "string") p.text = body.text;
      if (typeof body?.kind === "string") p.kind = body.kind;
    }
    return p as T;
  }
  if (postEditMatch && method === "DELETE") {
    const me = getMe();
    state.posts = state.posts.filter((x) => !(x.id === postEditMatch[1] && x.author.id === me.id));
    return { ok: true } as T;
  }
  const likeMatch = path.match(/^\/posts\/([^/]+)\/like$/);
  if (likeMatch && method === "POST") {
    const p = state.posts.find((x) => x.id === likeMatch[1]);
    if (p) {
      p.likedByMe = !p.likedByMe;
      p.likes += p.likedByMe ? 1 : -1;
    }
    return { ok: true } as T;
  }
  const postDetailMatch = path.match(/^\/posts\/([^/]+)$/);
  if (postDetailMatch && method === "GET") {
    const p = state.posts.find((x) => x.id === postDetailMatch[1]);
    if (!p) throw Object.assign(new Error("Post not found"), { status: 404 });
    return p as T;
  }
  const postCommentMatch = path.match(/^\/posts\/([^/]+)\/comments$/);
  if (postCommentMatch && method === "POST") {
    const p = state.posts.find((x) => x.id === postCommentMatch[1]);
    const me = getMe();
    if (!p) throw Object.assign(new Error("Post not found"), { status: 404 });
    const comment = {
      id: `c_${Date.now()}`,
      text: String(body?.text ?? "").trim(),
      createdAt: new Date().toISOString(),
      author: {
        id: me.id,
        name: me.name ?? "Priya Sharma",
        tower: me.tower ?? "Tower B",
        occupation: me.occupation ?? "SheZone member",
        verified: me.verification === "VERIFIED",
      },
    };
    p.commentsList = [...(p.commentsList ?? []), comment];
    p.comments = p.commentsList.length;
    logActivity({
      category: "CONTACT",
      title: `Commented on ${p.author.name}'s post`,
      subtitle: `"${comment.text.slice(0, 70)}${comment.text.length > 70 ? "…" : ""}"`,
      withWho: p.author.name ?? "Neighbour",
      withTower: p.author.tower ?? undefined,
      route: `/post-detail?id=${p.id}`,
    });
    return comment as T;
  }

  // Events & Kitty
  if (path === "/events" && method === "GET") {
    const scope = params.get("scope");
    if (scope === "SOCIETY") return state.events.filter((e) => !e.scope || e.scope === "SOCIETY") as T;
    if (scope === "NEARBY") return state.events.filter((e) => !e.scope || e.scope === "SOCIETY" || e.scope === "NEARBY") as T;
    return state.events as T;
  }
  const evDetailMatch = path.match(/^\/events\/([^/]+)$/);
  if (evDetailMatch && method === "GET") {
    const ev = state.events.find((x) => x.id === evDetailMatch[1]);
    if (!ev) throw Object.assign(new Error("Event not found"), { status: 404 });
    return ev as T;
  }
  if (path === "/events" && method === "POST") {
    const me = getMe();
    const hostEntry = {
      id: me.id,
      name: me.name ?? "Priya Sharma",
      tower: me.tower ?? "Tower B",
      community: me.community?.name ?? "My Home Bhooja",
      occupation: me.occupation ?? "SheZone member",
      verified: true,
    };
    const visibility = body?.category === "KITTY" ? "SOCIETY" : (body?.visibility ?? "SOCIETY");
    const ev: EventItem = {
      id: `e_${Date.now()}`,
      title: body?.title ?? "Community Meetup",
      emoji: "🎉",
      venue: body?.venue ?? "Clubhouse",
      startsAt: body?.startsAt ?? hoursFromNow(48),
      pricePerHead: Number(body?.pricePerHead) || 0,
      theme: body?.theme ?? null,
      category: body?.category ?? "SOCIAL",
      going: 1,
      seatsLeft: Math.max(0, (Number(body?.capacity) || 20) - 1),
      rsvpd: true,
      scope: visibility,
      societyName: "Your society",
      openToNearby: visibility !== "SOCIETY",
      paymentMode: (body?.paymentMode ?? "BOTH") as PaymentMode,
      photos: Array.isArray(body?.photos) ? body.photos : undefined,
      description: body?.description ?? "Hosted inside your verified society community. Join neighbours for chai, conversation & fun!",
      host: hostEntry,
      attendees: [hostEntry],
    };
    state.events.unshift(ev);
    return ev as T;
  }
  const rsvpMatch = path.match(/^\/events\/([^/]+)\/rsvp$/);
  if (rsvpMatch && method === "POST") {
    const ev = state.events.find((x) => x.id === rsvpMatch[1]);
    const me = getMe();
    if (ev) {
      ev.rsvpd = !ev.rsvpd;
      ev.going += ev.rsvpd ? 1 : -1;
      ev.seatsLeft += ev.rsvpd ? -1 : 1;
      const list = ev.attendees ?? [];
      if (ev.rsvpd) {
        if (!list.some((a) => a.id === me.id)) {
          list.unshift({
            id: me.id,
            name: me.name ?? "You",
            tower: me.tower ?? "Tower B",
            community: me.community?.name ?? "My Home Bhooja",
            occupation: me.occupation ?? "Member",
            verified: me.verification === "VERIFIED",
          });
        }
        ev.attendees = list;
        logActivity({
          category: "EVENT",
          title: `Registered for ${ev.title}`,
          subtitle: `${ev.venue} · ${ev.pricePerHead ? `₹${ev.pricePerHead}/head` : "Free"}`,
          withWho: ev.host?.name ?? undefined,
          withTower: ev.host?.tower ?? undefined,
          route: `/event-detail?id=${ev.id}`,
        });
      } else {
        ev.attendees = list.filter((a) => a.id !== me.id);
      }
    }
    return { ok: true } as T;
  }

  if (path === "/kitties/mine" && method === "GET") return state.kitties as T;
  const kittyPaidMatch = path.match(/^\/kitties\/([^/]+)\/members\/([^/]+)\/paid$/);
  if (kittyPaidMatch && method === "POST") {
    const k = state.kitties.find((x) => x.id === kittyPaidMatch[1]);
    const m = k?.members.find((x) => x.id === kittyPaidMatch[2]);
    if (k && m) {
      m.paid = Boolean(body?.paid);
      k.paid = k.members.filter((x) => x.paid).length;
      k.collected = k.paid * k.monthlyAmount;
    }
    return { ok: true } as T;
  }
  const kittyRemindMatch = path.match(/^\/kitties\/([^/]+)\/remind$/);
  if (kittyRemindMatch && method === "POST") {
    const k = state.kitties.find((x) => x.id === kittyRemindMatch[1]);
    return { reminded: k ? k.total - k.paid : 0 } as T;
  }
  const kittyDrawMatch = path.match(/^\/kitties\/([^/]+)\/draw$/);
  if (kittyDrawMatch && method === "POST") {
    const k = state.kitties.find((x) => x.id === kittyDrawMatch[1]);
    const eligible = k?.members.filter((m) => !m.hasWon) ?? [];
    const winner = eligible[Math.floor(Math.random() * eligible.length)] ?? k?.members[0];
    if (winner) winner.hasWon = true;
    return {
      winner: { name: winner?.name ?? "Priya Sharma" },
      pot: (k?.monthlyAmount ?? 2000) * (k?.total ?? 8),
      draw: { seedHash: "9f84c2a1b7e03d418c5a2f9e01b4d82c" },
    } as T;
  }

  if (path === "/availability" && method === "GET") return { mySlots: state.mySlots, freeBySlot: state.freeBySlot } as T;
  if (path === "/availability" && method === "PUT") {
    state.mySlots = Array.isArray(body?.slots) ? body.slots : [];
    return { ok: true } as T;
  }
  if (path === "/outings" && method === "GET") return state.outings as T;
  const outingDetailMatch = path.match(/^\/outings\/([^/]+)$/);
  if (outingDetailMatch && method === "GET") {
    const o = state.outings.find((x) => x.id === outingDetailMatch[1]);
    if (!o) throw Object.assign(new Error("Weekend plan not found"), { status: 404 });
    return o as T;
  }
  if (path === "/outings" && method === "POST") {
    const me = getMe();
    const hostEntry = {
      id: me.id,
      name: me.name ?? "Priya Sharma",
      tower: me.tower ?? "Tower B",
      community: me.community?.name ?? "My Home Bhooja",
      occupation: me.occupation ?? "SheZone member",
      verified: true,
    };
    const o: Outing = {
      id: `o_${Date.now()}`,
      title: body?.title ?? "Weekend Hangout",
      emoji: body?.emoji ?? "🌤️",
      place: body?.place ?? "Nearby Café",
      startsAt: body?.startsAt ?? hoursFromNow(48),
      cost: body?.cost?.trim() || "Free / self-pay",
      tags: Array.isArray(body?.tags) && body.tags.length ? body.tags : ["Weekend", "Social"],
      cabPool: Boolean(body?.cabPool),
      dayTrip: Boolean(body?.dayTrip),
      going: 1,
      joined: true,
      capacity: Math.max(2, Number(body?.capacity) || 10),
      pickupPoint: body?.pickupPoint?.trim() || "Main Gate 1",
      paymentMode: (body?.paymentMode ?? "BOTH") as PaymentMode,
      photos: Array.isArray(body?.photos) ? body.photos : undefined,
      description: body?.description?.trim() || "Verified society outing — shared live location and reach-home check-in included.",
      host: hostEntry,
      attendees: [hostEntry],
    };
    state.outings.unshift(o);
    return o as T;
  }
  const outingJoinMatch = path.match(/^\/outings\/([^/]+)\/join$/);
  if (outingJoinMatch && method === "POST") {
    const o = state.outings.find((x) => x.id === outingJoinMatch[1]);
    const me = getMe();
    if (o) {
      o.joined = !o.joined;
      o.going += o.joined ? 1 : -1;
      const list = o.attendees ?? [];
      if (o.joined) {
        if (!list.some((a) => a.id === me.id)) {
          list.unshift({
            id: me.id,
            name: me.name ?? "You",
            tower: me.tower ?? "Tower B",
            community: me.community?.name ?? "My Home Bhooja",
            occupation: me.occupation ?? "Member",
            verified: me.verification === "VERIFIED",
          });
        }
        o.attendees = list;
        logActivity({
          category: "OUTING",
          title: `Joined ${o.title}`,
          subtitle: `${o.place} · ${o.cost}`,
          withWho: o.host?.name ?? undefined,
          withTower: o.host?.tower ?? undefined,
          route: `/outing-detail?id=${o.id}`,
        });
      } else {
        o.attendees = list.filter((a) => a.id !== me.id);
      }
    }
    return { ok: true } as T;
  }

  // Bazaar
  if (path === "/listings" && method === "GET") {
    const q = (params.get("q") ?? "").toLowerCase();
    const cat = params.get("category");
    const scope = params.get("scope");
    return state.listings.filter((l) => {
      if (cat && l.category !== cat) return false;
      if (scope === "SOCIETY" && l.scope && l.scope !== "SOCIETY") return false;
      if (scope === "NEARBY" && l.scope === "CITY") return false;
      return !q || l.title.toLowerCase().includes(q) || (l.description ?? "").toLowerCase().includes(q);
    }) as T;
  }
  if (path === "/listings/mine" && method === "GET") {
    const me = getMe();
    return {
      tier: me.plan.tier,
      listings: state.listings
        .filter((l) => l.seller.id === me.id)
        .map((l) => ({ id: l.id, title: l.title, price: l.price, emoji: l.emoji, active: true, boostedUntil: l.boosted ? hoursFromNow(72) : null, _count: { orders: 3 } })),
    } as T;
  }
  const listingDetailMatch = path.match(/^\/listings\/([^/]+)$/);
  if (listingDetailMatch && method === "GET") {
    const l = state.listings.find((x) => x.id === listingDetailMatch[1]);
    if (!l) throw Object.assign(new Error("Store not found"), { status: 404 });
    return l as T;
  }
  if (path === "/stores" && method === "POST") {
    const me = getMe(authToken);
    const storeId = me.store?.id ?? `st_${Date.now()}`;
    const store = {
      id: storeId,
      storeName: String(body?.storeName ?? "").trim(),
      category: String(body?.category ?? "FOOD"),
      emoji: String(body?.emoji ?? "🛍️"),
      aboutStore: String(body?.aboutStore ?? "").trim(),
      hours: String(body?.hours ?? "Daily · 9:00 AM – 8:00 PM").trim(),
      fulfillment: (body?.fulfillment === "PICKUP" ? "PICKUP" : "DELIVERY") as "DELIVERY" | "PICKUP",
      scope: (body?.scope ?? "SOCIETY") as "SOCIETY" | "NEARBY" | "CITY",
      pickupPoint: String(body?.pickupPoint ?? `${me.tower ?? "Tower B"}${me.flat ? ` · ${me.flat}` : ""}`).trim(),
      upiId: String(body?.upiId ?? "").trim(),
      responseTime: String(body?.responseTime ?? "Replies within 15 mins").trim(),
      paymentMode: (body?.paymentMode ?? "BOTH") as PaymentMode,
      photos: Array.isArray(body?.photos) ? body.photos : undefined,
      menuItems: Array.isArray(body?.menuItems) ? body.menuItems : undefined,
    };
    me.store = store;
    if (store.upiId) state.wallet.payoutUpi = store.upiId;
    saveActiveMe();

    const menuItems = Array.isArray(body?.menuItems) && body.menuItems.length
      ? body.menuItems
      : (String(body?.firstItemTitle ?? "").trim() && Number(body?.firstItemPrice) > 0)
        ? [{ id: `mi_${Date.now()}`, name: String(body.firstItemTitle).trim(), detail: store.aboutStore, price: Number(body.firstItemPrice), unit: body?.firstItemUnit?.trim() || undefined, tag: "New" }]
        : [];

    if (menuItems.length > 0) {
      const first = menuItems[0];
      const listing: Listing = {
        id: `l_${Date.now()}`,
        title: first.name,
        description: store.aboutStore,
        emoji: store.emoji,
        category: store.category,
        price: first.price,
        unit: first.unit || null,
        rating: 5.0,
        ratingCount: 1,
        boosted: false,
        scope: store.scope,
        societyName: me.community?.name ?? "Your society",
        fulfillment: store.fulfillment,
        paymentMode: store.paymentMode,
        photos: store.photos,
        seller: { id: me.id, name: me.name ?? "SheZone", tower: me.tower, occupation: me.occupation, verified: true, pro: me.plan.tier === "PRO" },
        storeName: store.storeName,
        aboutStore: store.aboutStore,
        hours: store.hours,
        deliveryNote: store.fulfillment === "DELIVERY" ? `Free in-gate delivery inside ${me.community?.name ?? "your society"}` : `Pickup from ${store.pickupPoint}`,
        menuItems,
        contact: {
          phoneMasked: "+91 98490 •••• (Verified)",
          whatsappNote: "Direct chat & call available for verified neighbours",
          pickupPoint: store.pickupPoint,
          upiId: store.upiId || "sakhi.seller@okaxis",
          responseTime: store.responseTime,
        },
      };
      state.listings.unshift(listing);
    }

    logActivity({
      category: "ORDER",
      title: `Created store: ${store.storeName}`,
      subtitle: `${store.category} · ${store.fulfillment === "DELIVERY" ? "In-gate delivery" : "Pickup"}`,
      route: "/bazaar",
    });

    return store as T;
  }
  if (path === "/listings" && method === "POST") {
    const me = getMe();
    const listing: Listing = {
      id: `l_${Date.now()}`,
      title: body?.title ?? "New Item",
      description: body?.description ?? null,
      emoji: body?.emoji ?? "🛍️",
      category: body?.category ?? "FOOD",
      price: Number(body?.price) || 100,
      unit: body?.unit ?? null,
      rating: 5.0,
      ratingCount: 1,
      boosted: false,
      paymentMode: (body?.paymentMode ?? "BOTH") as PaymentMode,
      photos: Array.isArray(body?.photos) ? body.photos : undefined,
      menuItems: Array.isArray(body?.menuItems) && body.menuItems.length ? body.menuItems : undefined,
      seller: { id: me.id, name: me.name ?? "Priya Sharma", tower: me.tower, occupation: me.occupation, verified: true, pro: me.plan.tier === "PRO" },
    };
    state.listings.unshift(listing);
    return listing as T;
  }
  const orderMatch = path.match(/^\/listings\/([^/]+)\/order$/);
  if (orderMatch && method === "POST") {
    const l = state.listings.find((x) => x.id === orderMatch[1]);
    if (l) {
      logActivity({
        category: "ORDER",
        title: `Ordered from ${l.storeName ?? l.title}`,
        subtitle: `${l.title} · ₹${l.price} · Direct UPI`,
        withWho: l.seller.name ?? "Seller",
        withTower: l.seller.tower ?? undefined,
        route: `/listing-detail?id=${l.id}`,
      });
    }
    return { ok: true } as T;
  }
  const boostMatch = path.match(/^\/listings\/([^/]+)\/boost$/);
  if (boostMatch && method === "POST") {
    const l = state.listings.find((x) => x.id === boostMatch[1]);
    if (l) l.boosted = true;
    return { ok: true } as T;
  }

  // Help
  if (path === "/services" && method === "GET") {
    const cat = params.get("category");
    return state.services.filter((s) => !cat || s.category === cat) as T;
  }
  const serviceDetailMatch = path.match(/^\/services\/([^/]+)$/);
  if (serviceDetailMatch && method === "GET") {
    const s = state.services.find((x) => x.id === serviceDetailMatch[1]);
    if (!s) throw Object.assign(new Error("Service not found"), { status: 404 });
    return s as T;
  }
  if (path === "/service-applications" && method === "POST") {
    const me = getMe(authToken);
    const serviceId = me.serviceProvider?.serviceId ?? `srv_me_${Date.now()}`;
    const app = {
      id: `app_${Date.now()}`,
      serviceId,
      category: String(body.category || "TAILOR"),
      businessName: String(body.businessName || `${me.name ?? "SheZone"}'s Service`),
      serviceCharge: String(body.serviceCharge || "₹350 / visit"),
      about: String(body.about || "Trusted neighbour service inside your gate."),
      availableDays: Array.isArray(body.availableDays) ? body.availableDays : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      hours: String(body.hours || "9:00 AM – 6:00 PM"),
      unavailableDays: String(body.unavailableDays || "Sundays"),
      availableNow: true,
      scope: (body.scope === "NEARBY" ? "NEARBY" : "SOCIETY") as "SOCIETY" | "NEARBY",
      paymentMode: (body.paymentMode === "COD" || body.paymentMode === "PREPAID" ? body.paymentMode : "BOTH") as PaymentMode,
      upiId: body.upiId ? String(body.upiId) : undefined,
      status: "PENDING" as const,
      appliedAt: new Date().toISOString(),
    };
    state.me = { ...me, serviceProvider: app };
    return app as T;
  }
  if (path === "/service-applications/approve" && method === "POST") {
    const me = getMe(authToken);
    if (!me.serviceProvider) throw Object.assign(new Error("No service application found"), { status: 404 });
    const sp = { ...me.serviceProvider, status: "APPROVED" as const };
    state.me = { ...me, serviceProvider: sp };
    const svc: Service = {
      id: sp.serviceId || `srv_${me.id}`,
      name: sp.businessName,
      category: sp.category,
      location: `${me.community?.name ?? "My Home Bhooja"} · ${me.tower ?? "Tower B"}`,
      distanceM: 80,
      rating: 5.0,
      jobs: 1,
      priceNote: sp.serviceCharge,
      verifiedBy: 1,
      availableNow: sp.availableNow,
      review: "Newly approved SheZone neighbour service provider!",
      about: sp.about,
      hours: `${sp.availableDays.join(", ")} · ${sp.hours}`,
      availableDays: sp.availableDays,
      unavailableDays: sp.unavailableDays,
      paymentMode: sp.paymentMode,
      languages: me.profileDetails?.languages ?? ["English", "Hindi"],
      servicesList: [{ name: sp.businessName, price: sp.serviceCharge, detail: sp.about }],
      contact: {
        phoneMasked: "+91 98490 •••• 00 (Verified Resident)",
        bookingNote: "Request slot via SheZone · your phone number stays masked",
        responseTime: "Replies within 15 mins",
      },
    };
    const existingIdx = state.services.findIndex((x) => x.id === svc.id);
    if (existingIdx >= 0) state.services[existingIdx] = svc;
    else state.services.unshift(svc);
    return { serviceProvider: sp, service: svc } as T;
  }
  if (path === "/service-provider" && method === "PATCH") {
    const me = getMe(authToken);
    if (!me.serviceProvider) throw Object.assign(new Error("No approved service profile"), { status: 404 });
    const sp = {
      ...me.serviceProvider,
      ...(body.businessName !== undefined ? { businessName: String(body.businessName) } : {}),
      ...(body.category !== undefined ? { category: String(body.category) } : {}),
      ...(body.serviceCharge !== undefined ? { serviceCharge: String(body.serviceCharge) } : {}),
      ...(body.about !== undefined ? { about: String(body.about) } : {}),
      ...(Array.isArray(body.availableDays) ? { availableDays: body.availableDays } : {}),
      ...(body.hours !== undefined ? { hours: String(body.hours) } : {}),
      ...(body.unavailableDays !== undefined ? { unavailableDays: String(body.unavailableDays) } : {}),
      ...(typeof body.availableNow === "boolean" ? { availableNow: body.availableNow } : {}),
      ...(body.paymentMode ? { paymentMode: body.paymentMode as PaymentMode } : {}),
      ...(body.upiId !== undefined ? { upiId: String(body.upiId) } : {}),
    };
    state.me = { ...me, serviceProvider: sp };
    const idx = state.services.findIndex((x) => x.id === sp.serviceId);
    if (idx >= 0) {
      state.services[idx] = {
        ...state.services[idx],
        name: sp.businessName,
        category: sp.category,
        priceNote: sp.serviceCharge,
        about: sp.about,
        hours: `${sp.availableDays.join(", ")} · ${sp.hours}`,
        availableDays: sp.availableDays,
        unavailableDays: sp.unavailableDays,
        availableNow: sp.availableNow,
        paymentMode: sp.paymentMode,
        servicesList: [{ name: sp.businessName, price: sp.serviceCharge, detail: sp.about }],
      };
    }
    return sp as T;
  }

  // Wishlist, Cart, Orders & Service Bookings
  if (path === "/wishlist" && method === "GET") {
    const ids = (state as any).wishlistIds as string[] | undefined ?? ["l2", "l3"];
    (state as any).wishlistIds = ids;
    return state.listings.filter((l) => ids.includes(l.id)) as T;
  }
  if (path === "/wishlist/toggle" && method === "POST") {
    const ids = ((state as any).wishlistIds as string[] | undefined) ?? ["l2", "l3"];
    const lid = String(body.listingId);
    const exists = ids.includes(lid);
    (state as any).wishlistIds = exists ? ids.filter((x) => x !== lid) : [lid, ...ids];
    return { saved: !exists, ids: (state as any).wishlistIds } as T;
  }

  if (path === "/cart" && method === "GET") {
    if (!(state as any).cart) {
      (state as any).cart = [
        {
          id: "ci_1",
          listingId: "l1",
          title: "Homestyle South Indian Tiffin",
          price: 180,
          unit: "meal box",
          qty: 1,
          sellerName: "Kavitha Iyer",
          sellerTower: "Tower B",
          storeName: "Kavitha's Home Tiffin Kitchen",
          category: "FOOD",
        },
      ] as CartItem[];
    }
    return (state as any).cart as T;
  }
  if (path === "/cart/add" && method === "POST") {
    const cart = (((state as any).cart as CartItem[] | undefined) ?? []) as CartItem[];
    const listingId = String(body.listingId);
    const listing = state.listings.find((x) => x.id === listingId);
    const title = String(body.title ?? listing?.title ?? "Bazaar Item");
    const price = Number(body.price ?? listing?.price ?? 0);
    const qty = Math.max(1, Number(body.qty ?? 1));
    const existing = cart.find((c) => c.listingId === listingId && c.title === title);
    if (existing) existing.qty += qty;
    else {
      cart.push({
        id: `ci_${Date.now()}`,
        listingId,
        title,
        price,
        unit: body.unit ?? listing?.unit ?? null,
        qty,
        sellerName: listing?.seller.name ?? "SheZone Seller",
        sellerTower: listing?.seller.tower ?? "Tower B",
        storeName: listing?.storeName ?? listing?.seller.name ?? undefined,
        category: listing?.category ?? "FOOD",
      });
    }
    (state as any).cart = cart;
    return cart as T;
  }
  const cartItemMatch = path.match(/^\/cart\/([^/]+)$/);
  if (cartItemMatch && method === "PATCH") {
    const cart = ((state as any).cart as CartItem[] | undefined) ?? [];
    const nextQty = Number(body.qty ?? 1);
    (state as any).cart = nextQty <= 0 ? cart.filter((c) => c.id !== cartItemMatch[1]) : cart.map((c) => (c.id === cartItemMatch[1] ? { ...c, qty: nextQty } : c));
    return (state as any).cart as T;
  }
  if (cartItemMatch && method === "DELETE") {
    const cart = ((state as any).cart as CartItem[] | undefined) ?? [];
    (state as any).cart = cart.filter((c) => c.id !== cartItemMatch[1]);
    return (state as any).cart as T;
  }

  const ensureOrders = (): OrderRecord[] => {
    if (!(state as any).orders) {
      (state as any).orders = [
        {
          id: "ORD-1042",
          items: [
            {
              id: "ci_seed",
              listingId: "l1",
              title: "Morning Tiffin Box (4 Idli + 2 Vada)",
              price: 180,
              unit: "box",
              qty: 2,
              sellerName: "Kavitha Iyer",
              sellerTower: "Tower B",
              storeName: "Kavitha's Home Tiffin Kitchen",
              category: "FOOD",
            },
          ],
          subtotal: 360,
          deliveryFee: 0,
          total: 360,
          paymentMode: "BOTH",
          address: "My Home Bhooja · Tower B, Flat B-1204",
          note: "Leave at door bell if busy",
          status: "OUT_FOR_DELIVERY",
          eta: "15–20 mins",
          sellerName: "Kavitha Iyer",
          sellerTower: "Tower B",
          phoneMasked: "+91 98490 •••• 21 (Verified)",
          createdAt: hoursAgo(0.6),
        },
      ] as OrderRecord[];
    }
    return (state as any).orders;
  };

  if (path === "/orders" && method === "GET") return ensureOrders() as T;
  const ordMatch = path.match(/^\/orders\/([^/]+)$/);
  if (ordMatch && method === "GET") {
    const o = ensureOrders().find((x) => x.id === ordMatch[1]);
    if (!o) throw Object.assign(new Error("Order not found"), { status: 404 });
    return o as T;
  }
  const ordAdvance = path.match(/^\/orders\/([^/]+)\/advance$/);
  if (ordAdvance && method === "POST") {
    const flow: OrderStatus[] = ["PLACED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"];
    const o = ensureOrders().find((x) => x.id === ordAdvance[1]);
    if (!o) throw Object.assign(new Error("Order not found"), { status: 404 });
    const idx = flow.indexOf(o.status);
    o.status = flow[Math.min(flow.length - 1, idx + 1)];
    return o as T;
  }
  if (path === "/orders" && method === "POST") {
    const cart = ((state as any).cart as CartItem[] | undefined) ?? [];
    const items = Array.isArray(body.items) && body.items.length ? (body.items as CartItem[]) : cart;
    const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
    const first = items[0];
    const order: OrderRecord = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      items: structuredClone(items),
      subtotal,
      deliveryFee: 0,
      total: subtotal,
      paymentMode: (body.paymentMode as PaymentMode) || "BOTH",
      address: String(body.address || `${getMe(authToken).community?.name ?? "My Home Bhooja"} · ${getMe(authToken).tower ?? "Tower B"}`),
      note: body.note ? String(body.note) : undefined,
      status: "PLACED",
      eta: "25–35 mins",
      sellerName: first?.sellerName ?? "SheZone Seller",
      sellerTower: first?.sellerTower ?? "Tower B",
      phoneMasked: "+91 98490 •••• 21 (Verified)",
      createdAt: new Date().toISOString(),
    };
    ensureOrders().unshift(order);
    (state as any).cart = [];
    return order as T;
  }

  const ensureBookings = (): ServiceBooking[] => {
    if (!(state as any).serviceBookings) {
      (state as any).serviceBookings = [
        {
          id: "SB-2081",
          serviceId: "s1",
          serviceName: "Lakshmi Tailoring & Falls/Pico",
          category: "TAILOR",
          packageName: "Simple Lining Blouse",
          priceLabel: "₹450",
          dateLabel: "Tomorrow",
          timeSlot: "Morning · 10:00 AM – 12:00 PM",
          address: "My Home Bhooja · Tower B, Flat B-1204",
          note: "Bring measuring tape & lining swatch",
          paymentMode: "BOTH",
          status: "ON_THE_WAY",
          phoneMasked: "+91 98491 •••• 34 (Verified)",
          createdAt: hoursAgo(1.2),
        },
      ] as ServiceBooking[];
    }
    return (state as any).serviceBookings;
  };

  if (path === "/service-bookings" && method === "GET") return ensureBookings() as T;
  const sbMatch = path.match(/^\/service-bookings\/([^/]+)$/);
  if (sbMatch && method === "GET") {
    const b = ensureBookings().find((x) => x.id === sbMatch[1]);
    if (!b) throw Object.assign(new Error("Booking not found"), { status: 404 });
    return b as T;
  }
  const sbAdv = path.match(/^\/service-bookings\/([^/]+)\/advance$/);
  if (sbAdv && method === "POST") {
    const flow: ServiceBookingStatus[] = ["CONFIRMED", "ASSIGNED", "ON_THE_WAY", "COMPLETED"];
    const b = ensureBookings().find((x) => x.id === sbAdv[1]);
    if (!b) throw Object.assign(new Error("Booking not found"), { status: 404 });
    const idx = flow.indexOf(b.status);
    if (idx >= 0) b.status = flow[Math.min(flow.length - 1, idx + 1)];
    return b as T;
  }
  const sbCancel = path.match(/^\/service-bookings\/([^/]+)\/cancel$/);
  if (sbCancel && method === "POST") {
    const b = ensureBookings().find((x) => x.id === sbCancel[1]);
    if (!b) throw Object.assign(new Error("Booking not found"), { status: 404 });
    b.status = "CANCELLED";
    return b as T;
  }
  if (path === "/service-bookings" && method === "POST") {
    const svc = state.services.find((x) => x.id === body.serviceId);
    const b: ServiceBooking = {
      id: `SB-${Math.floor(1000 + Math.random() * 9000)}`,
      serviceId: String(body.serviceId),
      serviceName: svc?.name ?? String(body.serviceName ?? "SheZone Service"),
      category: svc?.category ?? String(body.category ?? "SERVICE"),
      packageName: String(body.packageName || svc?.servicesList?.[0]?.name || "Standard Visit"),
      priceLabel: String(body.priceLabel || svc?.priceNote || "₹350"),
      dateLabel: String(body.dateLabel || "Tomorrow"),
      timeSlot: String(body.timeSlot || "Morning · 10:00 AM – 12:00 PM"),
      address: String(body.address || `${getMe(authToken).community?.name ?? "My Home Bhooja"} · ${getMe(authToken).tower ?? "Tower B"}`),
      note: body.note ? String(body.note) : undefined,
      paymentMode: (body.paymentMode as PaymentMode) || "BOTH",
      status: "CONFIRMED",
      phoneMasked: svc?.contact?.phoneMasked ?? "+91 98490 •••• 00 (Verified)",
      createdAt: new Date().toISOString(),
    };
    ensureBookings().unshift(b);
    return b as T;
  }
  if (path === "/urgent" && method === "GET") return state.urgent as T;
  if (path === "/urgent" && method === "POST") {
    const me = getMe();
    const u: Urgent = {
      id: `urg_${Date.now()}`,
      category: body?.category ?? "OTHER",
      note: body?.note ?? "",
      status: "OPEN",
      createdAt: new Date().toISOString(),
      responders: 0,
      requester: { id: me.id, name: me.name, tower: me.tower, occupation: me.occupation, verified: true },
      mine: true,
      resolvedBy: null,
      minutesToResolve: null,
    };
    state.urgent.unshift(u);
    return u as T;
  }
  const urgRespond = path.match(/^\/urgent\/([^/]+)\/respond$/);
  if (urgRespond && method === "POST") {
    const u = state.urgent.find((x) => x.id === urgRespond[1]);
    if (u) u.responders += 1;
    return { ok: true } as T;
  }
  const urgResponders = path.match(/^\/urgent\/([^/]+)\/responders$/);
  if (urgResponders && method === "GET") {
    return [
      { id: "u_kavitha", name: "Kavitha Iyer", tower: "Tower B", occupation: "Tiffin kitchen", verified: true },
      { id: "u_ananya", name: "Ananya Reddy", tower: "Tower A", occupation: "Baker", verified: true },
    ] as T;
  }
  const urgResolve = path.match(/^\/urgent\/([^/]+)\/resolve$/);
  if (urgResolve && method === "POST") {
    const u = state.urgent.find((x) => x.id === urgResolve[1]);
    if (u) {
      u.status = "RESOLVED";
      u.minutesToResolve = 12;
      if (body?.helperId) u.resolvedBy = { id: body.helperId, name: "Kavitha Iyer", tower: "Tower B" };
    }
    return { ok: true } as T;
  }
  if (path === "/spares" && method === "GET") return { mine: state.mySpares, nearby: state.nearbySpares } as T;
  if (path === "/spares" && method === "PUT") {
    state.mySpares = Array.isArray(body?.kinds) ? body.kinds : [];
    return { ok: true } as T;
  }

  // AI Studio
  if (path === "/ai/caption" && method === "POST") {
    const me = getMe();
    me.plan.aiUsed += 1;
    const product = body?.product || "Homemade treats";
    const lang = body?.language || "EN";
    const captions: Record<string, string> = {
      EN: `✨ Freshly made ${product} right here in ${me.community?.name ?? "our society"}! 🌸 Limited batch ready today — DM me to reserve yours before it's gone! 💕`,
      HINGLISH: `🌸 Ghar ka fresh ${product} ready hai! ${me.tower ?? "Society"} mein same-day delivery. Jaldi order karo, limited pieces hain! ✨`,
      HI: `🌸 ताज़ा और घर का बना ${product} आज उपलब्ध है! हमारी सोसायटी में ही डिलीवरी। ऑर्डर करने के लिए मैसेज करें! ✨`,
      TE: `🌸 ఇంట్లోనే తాజాగా తయారు చేసిన ${product} సిద్ధంగా ఉంది! మన సొసైటీలోనే డెలివరీ. ఇప్పుడే ఆర్డర్ చేయండి! ✨`,
    };
    return { text: captions[lang] ?? captions.EN } as T;
  }
  if (path === "/ai/price" && method === "POST") {
    const ing = Number(body?.ingredientCost) || 0;
    const pkg = Number(body?.packagingCost) || 0;
    const hrs = Number(body?.hours) || 0;
    const rate = Number(body?.hourlyRate) || 0;
    const units = Math.max(1, Number(body?.units) || 1);
    const margin = Number(body?.marginPct) || 0;
    const totalCost = ing + pkg + hrs * rate;
    const costPerUnit = Math.round(totalCost / units);
    const suggestedPrice = Math.round(costPerUnit * (1 + margin / 100));
    const youKeepPerUnit = suggestedPrice - Math.round((ing + pkg) / units);
    return { costPerUnit, suggestedPrice, youKeepPerUnit, youKeepPerBatch: youKeepPerUnit * units } as T;
  }
  if (path === "/ai/ask" && method === "POST") {
    const me = getMe();
    me.plan.aiUsed += 1;
    return {
      text: `Great question! For ${me.community?.name ?? "your community"}, try posting a 2-line story with a clear price & pickup time. Offering a small ₹99 trial pack is the fastest way to get your first 5 repeat customers! 🌸`,
    } as T;
  }
  if (path === "/ai/assist" && method === "POST") {
    const me = getMe();
    me.plan.aiUsed += 1;
    const mode = String(body?.mode ?? "post");
    const prompt = String(body?.prompt ?? "").toLowerCase();
    const draft = String(body?.draft ?? "").trim();
    const ctx = (body?.context ?? {}) as Record<string, any>;

    if (mode === "comment") {
      if (prompt.includes("detail")) {
        return { text: "Looks lovely! Could you please share the timing and pickup/delivery details? 🌸" } as T;
      }
      if (prompt.includes("appreciation")) {
        return { text: "Thank you so much for sharing this with our SheZone sisterhood! Truly appreciate your help 💖" } as T;
      }
      return { text: "Count me in! Happy to help — please message me whenever you're ready 😊✨" } as T;
    }

    if (mode === "product") {
      const title = String(ctx.title ?? "Homemade Special").trim() || "Homemade Special";
      const price = ctx.price ? `₹${ctx.price}${ctx.unit ? ` ${ctx.unit}` : ""}` : "affordable pricing";
      if (prompt.includes("pricing")) {
        return { text: `Freshly crafted ${title} available now at ${price}. Hygienic home preparation with quick delivery or easy pickup. DM or order directly on SheZone Bazaar! 🛍️` } as T;
      }
      if (draft) {
        return { text: `${draft} — Freshly made in small batches with zero preservatives. Available at ${price} on SheZone Bazaar ✨` } as T;
      }
      return { text: `Authentic, homestyle ${title} made with love and clean ingredients. Perfect for families and gatherings — order yours at ${price}! 🌸` } as T;
    }

    if (mode === "service") {
      const biz = String(ctx.businessName ?? "Trusted Home Service").trim() || "Trusted Home Service";
      const cat = String(ctx.category ?? "Home Care").toLowerCase();
      const charge = String(ctx.serviceCharge ?? "").trim();
      if (draft) {
        return { text: `${draft} Punctual, reliable ${cat} service${charge ? ` starting at ${charge}` : ""} — trusted by women across SheZone. 🌸` } as T;
      }
      return { text: `${biz} offers reliable, hygienic & punctual ${cat} services${charge ? ` starting at ${charge}` : ""}. Verified by community members with flexible slots and transparent pricing. ✨` } as T;
    }

    // mode === "post"
    if (prompt.includes("meetup")) {
      return { text: "Hey ladies! 🌸 Planning a relaxed evening chai & snacks meetup this Saturday at 5 PM. Who would love to join and catch up? Drop a comment below! ☕✨" } as T;
    }
    if (prompt.includes("tailor")) {
      return { text: "Hi everyone! Looking for a trusted tailor for saree fall/pico and blouse stitching before this weekend. Any recommendations on SheZone? 🙏💐" } as T;
    }
    if (prompt.includes("greeting")) {
      return { text: "Wishing all my wonderful SheZone sisters a joyful, bright week ahead! Grateful to be part of such a supportive women's community 💖🌸" } as T;
    }
    if (draft) {
      return { text: `${draft} 🌸 Would love to hear your thoughts and recommendations, sisters! ✨` } as T;
    }
    return { text: "Hello SheZone! ✨ Sharing a quick update — excited to connect with more wonderful women here for weekend plans, hobbies, and local finds! 💕" } as T;
  }

  // Plans & Billing
  if (path === "/plans" && method === "GET") return { plans: PLANS } as T;
  if (path === "/subscription" && method === "GET") return { activeTier: getMe().plan.tier } as T;
  if (path === "/subscriptions/subscribe" && method === "POST") {
    const me = getMe();
    const subType = body?.type === "service" ? "service" : "seller";
    if (subType === "service") me.serviceSubscribed = true;
    else me.sellerSubscribed = true;
    saveActiveMe();
    logActivity({
      category: subType === "service" ? "SERVICE" : "ORDER",
      title: subType === "service" ? "Subscribed to Service Provider Plan (₹10/mo)" : "Subscribed to Bazaar Seller Plan (₹10/mo)",
      subtitle: "Monthly registration active",
      route: subType === "service" ? "/service-register" : "/new-listing",
    });
    return { ok: true, sellerSubscribed: !!me.sellerSubscribed, serviceSubscribed: !!me.serviceSubscribed } as T;
  }
  if (path === "/services/mine" && method === "GET") {
    const me = getMe();
    return state.services.filter((s) => s.id === me.serviceProvider?.serviceId || (me.name && s.name.toLowerCase().includes(me.name.split(" ")[0].toLowerCase()))) as T;
  }
  if (path === "/subscription/mock-purchase" && method === "POST") {
    const me = getMe();
    const productId = String(body?.productId ?? "");
    const tier: Tier = productId.includes("pro") ? "PRO" : productId.includes("plus") ? "PLUS" : "FREE";
    const plan = PLANS.find((p) => p.tier === tier)!;
    me.plan = {
      tier,
      name: plan.name,
      period: productId.includes("monthly") ? "MONTHLY" : "YEARLY",
      status: "ACTIVE",
      expiresAt: hoursFromNow(24 * 30),
      aiUsed: me.plan.aiUsed,
      aiLimit: plan.limits.aiPerMonth,
    };
    return { ok: true } as T;
  }

  // Leaderboard
  if (path === "/leaderboard" && method === "GET") {
    const scope = params.get("scope") ?? "city";
    const me = getMe();
    return {
      scope,
      city: me.community?.city ?? "Hyderabad",
      entries: [
        { rank: 1, userId: "u_kavitha", name: "Kavitha Iyer", area: "Gachibowli", points: 112, helps: 8, isMe: false },
        { rank: 2, userId: "u_ananya", name: "Ananya Reddy", area: "Gachibowli", points: 94, helps: 6, isMe: false },
        { rank: 3, userId: me.id, name: me.name ?? "Priya Sharma", area: me.community?.area ?? "Gachibowli", points: 78, helps: 5, isMe: true },
        { rank: 4, userId: "u_meghana", name: "Meghana Rao", area: "Nallagandla", points: 65, helps: 4, isMe: false },
        { rank: 5, userId: "u_sneha", name: "Sneha Nair", area: "Gachibowli", points: 51, helps: 3, isMe: false },
      ],
    } as T;
  }

  // Friends & Member Profiles
  if (path === "/friends" && method === "GET") {
    const all = state.neighbours.map((n) => buildMemberProfile(n));
    const overview: FriendsOverview = {
      friends: all.filter((m) => m.friendStatus === "FRIEND"),
      incoming: all.filter((m) => m.friendStatus === "RECEIVED"),
      sent: all.filter((m) => m.friendStatus === "SENT"),
      discover: all.filter((m) => m.friendStatus === "NONE"),
    };
    return overview as T;
  }
  if (path === "/members" && method === "GET") {
    const q = (params.get("q") ?? "").trim().toLowerCase();
    const list = state.neighbours
      .filter((n) => !q || n.name.toLowerCase().includes(q) || n.tower.toLowerCase().includes(q) || (n.occupation ?? "").toLowerCase().includes(q))
      .map((n) => buildMemberProfile(n, false));
    return list as T;
  }
  const memberDetailMatch = path.match(/^\/members\/([^/]+)$/);
  if (memberDetailMatch && method === "GET") {
    const n = state.neighbours.find((x) => x.id === memberDetailMatch[1]);
    if (!n) throw Object.assign(new Error("Member not found"), { status: 404 });
    return buildMemberProfile(n, true) as T;
  }
  const friendReqMatch = path.match(/^\/friends\/([^/]+)\/request$/);
  if (friendReqMatch && method === "POST") {
    const uid = friendReqMatch[1];
    const n = state.neighbours.find((x) => x.id === uid);
    if (n && !state.friendIds.includes(uid) && !state.sentRequestIds.includes(uid)) {
      if (state.receivedRequestIds.includes(uid)) {
        state.receivedRequestIds = state.receivedRequestIds.filter((x) => x !== uid);
        state.friendIds.push(uid);
        logActivity({
          category: "FRIEND",
          title: `Accepted friend request from ${n.name}`,
          subtitle: `${n.tower} · ${n.community}`,
          withWho: n.name,
          withTower: n.tower,
          route: `/member-detail?id=${n.id}`,
        });
      } else {
        state.sentRequestIds.push(uid);
        logActivity({
          category: "FRIEND",
          title: `Sent friend request to ${n.name}`,
          subtitle: `Waiting for ${n.name.split(" ")[0]} to accept`,
          withWho: n.name,
          withTower: n.tower,
          route: `/member-detail?id=${n.id}`,
        });
      }
    }
    return { ok: true, status: getFriendStatus(uid) } as T;
  }
  const friendAcceptMatch = path.match(/^\/friends\/([^/]+)\/accept$/);
  if (friendAcceptMatch && method === "POST") {
    const uid = friendAcceptMatch[1];
    const n = state.neighbours.find((x) => x.id === uid);
    state.receivedRequestIds = state.receivedRequestIds.filter((x) => x !== uid);
    if (!state.friendIds.includes(uid)) state.friendIds.push(uid);
    if (n) {
      logActivity({
        category: "FRIEND",
        title: `You and ${n.name} are now friends`,
        subtitle: `${n.tower} · ${n.community}`,
        withWho: n.name,
        withTower: n.tower,
        route: `/member-detail?id=${n.id}`,
      });
    }
    return { ok: true, status: "FRIEND" } as T;
  }
  const friendDeclineMatch = path.match(/^\/friends\/([^/]+)\/decline$/);
  if (friendDeclineMatch && method === "POST") {
    const uid = friendDeclineMatch[1];
    state.receivedRequestIds = state.receivedRequestIds.filter((x) => x !== uid);
    state.sentRequestIds = state.sentRequestIds.filter((x) => x !== uid);
    return { ok: true, status: getFriendStatus(uid) } as T;
  }

  // Activity Log
  if (path === "/activity" && method === "GET") {
    const eventsRegistered = state.events.filter((e) => e.rsvpd);
    const outingsJoined = state.outings.filter((o) => o.joined);
    return {
      items: state.activities,
      eventsRegistered,
      outingsJoined,
      friendsCount: state.friendIds.length,
    } as T;
  }
  if (path === "/activity/contact" && method === "POST") {
    logActivity({
      category: body?.category ?? "CONTACT",
      title: String(body?.title ?? "Contacted a neighbour"),
      subtitle: String(body?.subtitle ?? ""),
      withWho: body?.withWho,
      withTower: body?.withTower,
      route: body?.route,
    });
    return { ok: true } as T;
  }

  // Virtual Wallet & 24h Withdrawals
  if (path === "/wallet" && method === "GET") {
    return state.wallet as T;
  }
  if (path === "/wallet/upi" && method === "POST") {
    state.wallet.payoutUpi = String(body?.payoutUpi ?? "").trim();
    return state.wallet as T;
  }
  if (path === "/wallet/withdraw" && method === "POST") {
    const amt = Number(body?.amount) || 0;
    const payoutDetails = String(body?.payoutDetails ?? state.wallet.payoutUpi).trim();
    if (amt <= 0 || amt > state.wallet.availableBalance) {
      throw Object.assign(new Error("Enter a valid amount within your available wallet balance"), { status: 400 });
    }
    if (!payoutDetails) {
      throw Object.assign(new Error("Please enter your UPI ID or Bank details for payout"), { status: 400 });
    }
    state.wallet.availableBalance -= amt;
    state.wallet.pendingWithdrawal += amt;
    state.wallet.payoutUpi = payoutDetails;
    state.wallet.transactions.unshift({
      id: `wt_${Date.now()}`,
      kind: "WITHDRAWAL",
      title: "Withdrawal requested (Admin payout within 24h)",
      amount: amt,
      status: "PENDING",
      payoutDetails,
      createdAt: new Date().toISOString(),
    });
    logActivity({
      category: "ORDER",
      title: `Requested wallet withdrawal of ₹${amt}`,
      subtitle: "Admin processes payment within 24 hours",
      route: "/wallet",
    });
    return state.wallet as T;
  }

  return {} as T;
}
