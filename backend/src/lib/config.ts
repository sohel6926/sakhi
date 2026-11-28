import "dotenv/config";

const isProd = process.env.NODE_ENV === "production";
const demoMode = process.env.DEMO_MODE === "true";

function required(name: string, devDefault: string): string {
  const v = process.env[name];
  if (v) return v;
  if (isProd && !demoMode) throw new Error(`Missing required env var ${name}`);
  return devDefault;
}

export const config = {
  isProd,
  demoMode,
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: required("JWT_SECRET", "dev-secret"),
  smsProvider: process.env.SMS_PROVIDER ?? "",
  msg91AuthKey: process.env.MSG91_AUTH_KEY ?? "",
  msg91TemplateId: process.env.MSG91_TEMPLATE_ID ?? "",
  autoVerify: (!isProd || demoMode) && process.env.AUTO_VERIFY === "true",
  adminKey: required("ADMIN_KEY", "dev-admin"),
  revenueCatWebhookAuth: required("REVENUECAT_WEBHOOK_AUTH", "dev-webhook"),
  allowMockPurchases: (!isProd || demoMode) && process.env.ALLOW_MOCK_PURCHASES === "true",
  anthropicKey: process.env.ANTHROPIC_API_KEY ?? "",
};
