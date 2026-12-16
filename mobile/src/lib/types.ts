export type Tier = "FREE" | "PLUS" | "PRO";

export type ProfilePrompt = { question: string; answer: string };

export type ProfileDetails = {
  bio?: string | null;
  age?: string | null;
  hometown?: string | null;
  education?: string | null;
  languages?: string[];
  hobbies?: string[];
  lookingFor?: string[];
  lifeStage?: string | null;
  diet?: string | null;
  fitness?: string | null;
  pets?: string | null;
  zodiac?: string | null;
  prompts?: ProfilePrompt[];
};

export type PaymentMode = "COD" | "PREPAID" | "BOTH";

export type WalletTransaction = {
  id: string;
  kind: "CREDIT" | "WITHDRAWAL";
  title: string;
  amount: number;
  status: "COMPLETED" | "PENDING" | "PAID" | "REJECTED";
  payoutDetails?: string;
  createdAt: string;
};

export type CartItem = {
  id: string;
  listingId: string;
  title: string;
  price: number;
  unit?: string | null;
  qty: number;
  sellerName: string;
  sellerTower: string;
  storeName?: string;
  category: string;
};

export type OrderStatus = "PLACED" | "PREPARING" | "OUT_FOR_DELIVERY" | "DELIVERED";

export type OrderRecord = {
  id: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMode: PaymentMode;
  address: string;
  note?: string;
  status: OrderStatus;
  eta: string;
  sellerName: string;
  sellerTower: string;
  phoneMasked: string;
  createdAt: string;
};

export type ServiceBookingStatus = "CONFIRMED" | "ASSIGNED" | "ON_THE_WAY" | "COMPLETED" | "CANCELLED";

export type ServiceBooking = {
  id: string;
  serviceId: string;
  serviceName: string;
  category: string;
  packageName: string;
  priceLabel: string;
  dateLabel: string;
  timeSlot: string;
  address: string;
  note?: string;
  paymentMode: PaymentMode;
  status: ServiceBookingStatus;
  phoneMasked: string;
  createdAt: string;
};

export type WalletSummary = {
  availableBalance: number;
  pendingWithdrawal: number;
  totalPaidOut: number;
  payoutUpi: string;
  transactions: WalletTransaction[];
};

export type MyStore = {
  id: string;
  storeName: string;
  category: string;
  emoji: string;
  aboutStore: string;
  hours: string;
  fulfillment: "DELIVERY" | "PICKUP";
  scope: "SOCIETY" | "NEARBY" | "CITY";
  pickupPoint: string;
  upiId: string;
  responseTime: string;
  paymentMode?: PaymentMode;
  photos?: StorePhoto[];
  menuItems?: StoreMenuItem[];
};

export type ServiceApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export type ServiceProviderProfile = {
  id: string;
  serviceId?: string;
  category: string;
  businessName: string;
  serviceCharge: string;
  about: string;
  availableDays: string[];
  hours: string;
  unavailableDays: string;
  availableNow: boolean;
  scope: "SOCIETY" | "NEARBY";
  paymentMode: PaymentMode;
  upiId?: string;
  status: ServiceApplicationStatus;
  appliedAt: string;
};

export type Me = {
  id: string;
  name: string | null;
  occupation: string | null;
  profileDetails?: ProfileDetails | null;
  store?: MyStore | null;
  serviceProvider?: ServiceProviderProfile | null;
  tower: string | null;
  flat: string | null;
  verification: "PROVISIONAL" | "PENDING" | "VERIFIED" | "HOLD";
  holdReason: string | null;
  coins: number;
  community: { id: string; name: string; area: string; city: string; members: number } | null;
  score: { score: number; tier: { name: string; emoji: string; min: number }; next: { name: string; emoji: string; pointsAway: number } | null };
  plan: { tier: Tier; name: string; period: "MONTHLY" | "YEARLY" | null; status: string; expiresAt: string | null; aiUsed: number; aiLimit: number | null };
  sellerSubscribed?: boolean;
  serviceSubscribed?: boolean;
  earningsThisMonth: { amount: number; orders: number };
};

export type PublicUser = { id: string; name: string | null; tower: string | null; occupation: string | null; verified: boolean };

export type PostComment = {
  id: string;
  text: string;
  createdAt: string;
  author: PublicUser;
};

export type Post = {
  id: string;
  text: string;
  emoji: string | null;
  kind: string;
  price: number | null;
  comments: number;
  createdAt: string;
  likes: number;
  likedByMe: boolean;
  author: PublicUser;
  commentsList?: PostComment[];
};

export type Attendee = PublicUser & { community?: string };

export type EventItem = {
  id: string;
  title: string;
  emoji: string;
  venue: string;
  startsAt: string;
  pricePerHead: number;
  theme: string | null;
  category: string;
  going: number;
  seatsLeft: number;
  rsvpd: boolean;
  description?: string;
  highlights?: string[];
  host?: Attendee;
  attendees?: Attendee[];
  scope?: "SOCIETY" | "NEARBY" | "CITY";
  societyName?: string;
  distanceKm?: number;
  openToNearby?: boolean;
  paymentMode?: PaymentMode;
  photos?: StorePhoto[];
};

export type Kitty = {
  id: string;
  name: string;
  roundLabel: string;
  monthlyAmount: number;
  isHost: boolean;
  collected: number;
  paid: number;
  total: number;
  members: (PublicUser & { paid: boolean; hasWon: boolean })[];
};

export type Outing = {
  id: string;
  title: string;
  emoji: string;
  place: string;
  startsAt: string;
  cost: string;
  tags: string[];
  cabPool: boolean;
  dayTrip: boolean;
  going: number;
  joined: boolean;
  capacity?: number;
  pickupPoint?: string;
  description?: string;
  highlights?: string[];
  host?: Attendee;
  attendees?: Attendee[];
  scope?: "SOCIETY" | "NEARBY" | "CITY";
  societyName?: string;
  distanceKm?: number;
  openToNearby?: boolean;
  paymentMode?: PaymentMode;
  photos?: StorePhoto[];
};

export type StoreMenuItem = {
  id: string;
  name: string;
  detail: string;
  price: number;
  unit?: string;
  tag?: string;
};

export type StorePhoto = {
  emoji: string;
  caption: string;
  bg: string;
  imageUri?: string;
};

export type StoreReview = {
  author: string;
  tower: string;
  rating: number;
  comment: string;
};

export type Listing = {
  id: string;
  title: string;
  description: string | null;
  emoji: string;
  category: string;
  price: number;
  unit: string | null;
  rating: number;
  ratingCount: number;
  boosted: boolean;
  seller: PublicUser & { pro: boolean };
  storeName?: string;
  aboutStore?: string;
  hours?: string;
  deliveryNote?: string;
  menuTitle?: string;
  menuItems?: StoreMenuItem[];
  photos?: StorePhoto[];
  contact?: {
    phoneMasked: string;
    whatsappNote: string;
    pickupPoint: string;
    upiId: string;
    responseTime: string;
  };
  reviewsList?: StoreReview[];
  scope?: "SOCIETY" | "NEARBY" | "CITY";
  societyName?: string;
  distanceKm?: number;
  fulfillment?: "DELIVERY" | "PICKUP";
  paymentMode?: PaymentMode;
};

export type NearbySociety = {
  id: string;
  name: string;
  area: string;
  city: string;
  distanceKm: number;
  members: number;
  openEvents: number;
  shops: number;
  rwaPartner: boolean;
};

export type Service = {
  id: string;
  name: string;
  category: string;
  location: string;
  distanceM: number;
  rating: number;
  jobs: number;
  priceNote: string | null;
  verifiedBy: number;
  availableNow: boolean;
  review: string | null;
  about?: string;
  hours?: string;
  availableDays?: string[];
  unavailableDays?: string;
  paymentMode?: PaymentMode;
  languages?: string[];
  servicesList?: { name: string; price: string; detail?: string }[];
  contact?: {
    phoneMasked: string;
    bookingNote: string;
    responseTime: string;
  };
  reviewsList?: StoreReview[];
};

export type Urgent = {
  id: string;
  category: string;
  note: string;
  status: "OPEN" | "RESOLVED" | "CANCELLED";
  createdAt: string;
  responders: number;
  requester: PublicUser;
  mine: boolean;
  resolvedBy: { id: string; name: string | null; tower: string | null } | null;
  minutesToResolve: number | null;
};

export type Plan = {
  tier: Tier;
  name: string;
  tagline: string;
  priceMonthly: number;
  priceYearly: number;
  limits: { aiPerMonth: number | null; activeListings: number | null; boostsPerMonth: number };
  features: string[];
  example: { who: string; story: string };
};

export type FriendStatus = "NONE" | "SENT" | "RECEIVED" | "FRIEND";

export type MemberProfile = {
  id: string;
  name: string;
  tower: string;
  community: string;
  occupation: string | null;
  verified: boolean;
  bio?: string;
  hobbies?: string[];
  hometown?: string;
  languages?: string[];
  lifeStage?: string;
  storeName?: string;
  aboutStore?: string;
  friendStatus: FriendStatus;
  commonFriends: { id: string; name: string; tower: string }[];
  posts?: Post[];
  listings?: Listing[];
  service?: Service | null;
};

export type FriendsOverview = {
  friends: MemberProfile[];
  incoming: MemberProfile[];
  sent: MemberProfile[];
  discover: MemberProfile[];
};

export type ActivityCategory = "EVENT" | "OUTING" | "CONTACT" | "FRIEND" | "ORDER" | "SERVICE";

export type ActivityItem = {
  id: string;
  category: ActivityCategory;
  title: string;
  subtitle: string;
  withWho?: string;
  withTower?: string;
  createdAt: string;
  route?: string;
};
