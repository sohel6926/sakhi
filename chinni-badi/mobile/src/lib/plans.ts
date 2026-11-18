/**
 * Subscription plans. Prices are INR and include GST.
 * Store product ids must match Play Console / App Store Connect / RevenueCat.
 */
export type PlanId = "trial" | "monthly" | "quarterly" | "yearly";

export type Plan = {
  id: PlanId;
  productId: string;
  name: string;
  price: number;
  period: string;
  /** What the parent pays today. */
  dueToday: number;
  renews: string;
  badge?: string;
  perMonth?: string;
};

export const PLANS: Plan[] = [
  {
    id: "trial",
    productId: "chinni_monthly", // introductory offer on the monthly product
    name: "3-day trial",
    price: 7,
    period: "3 days",
    dueToday: 7,
    renews: "Then ₹69/month from day 4. Cancel any time before.",
    badge: "Try first",
  },
  {
    id: "monthly",
    productId: "chinni_monthly",
    name: "Monthly",
    price: 69,
    period: "month",
    dueToday: 69,
    renews: "Renews every month at ₹69.",
  },
  {
    id: "quarterly",
    productId: "chinni_quarterly",
    name: "3 months",
    price: 169,
    period: "3 months",
    dueToday: 169,
    renews: "Renews every 3 months at ₹169.",
    badge: "Save 18%",
    perMonth: "₹56/month",
  },
  {
    id: "yearly",
    productId: "chinni_yearly",
    name: "1 year",
    price: 599,
    period: "year",
    dueToday: 599,
    renews: "Renews every year at ₹599.",
    badge: "Best value · Save 28%",
    perMonth: "₹50/month",
  },
];

export const planById = (id: PlanId) => PLANS.find((p) => p.id === id)!;

export type PayMethod = "upi" | "card" | "play" | "appstore";

export const PAY_METHODS: Record<PayMethod, { label: string; sub: string; emoji: string }> = {
  upi: { label: "UPI AutoPay", sub: "Google Pay, PhonePe, Paytm, BHIM", emoji: "⚡" },
  card: { label: "Debit / Credit card", sub: "Visa, Mastercard, RuPay with e-mandate", emoji: "💳" },
  play: { label: "Google Play", sub: "Pay with your Play account", emoji: "▶️" },
  appstore: { label: "App Store", sub: "Pay with your Apple ID", emoji: "" },
};
