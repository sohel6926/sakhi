import { Router } from "express";
import crypto from "node:crypto";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { prisma } from "../lib/db.js";
import { config } from "../lib/config.js";
import { HttpError, parse } from "../lib/http.js";
import { signToken } from "../lib/auth.js";

export const authRouter = Router();

// Per phone number (a whole society can share one Wi-Fi IP), plus a looser per-IP cap against abuse.
const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `phone:${String(req.body?.phone ?? "")}`,
  message: { error: "Too many attempts for this number. Please wait 10 minutes." },
});
const ipLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again shortly." },
});
authRouter.use(ipLimiter);

const phoneSchema = z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");
const hash = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

async function sendSms(phone: string, code: string) {
  if (config.smsProvider === "msg91") {
    const res = await fetch("https://control.msg91.com/api/v5/otp", {
      method: "POST",
      headers: { "Content-Type": "application/json", authkey: config.msg91AuthKey },
      body: JSON.stringify({ template_id: config.msg91TemplateId, mobile: `91${phone}`, otp: code }),
    });
    if (!res.ok) throw new HttpError(502, "Could not send the SMS. Please try again.");
    return;
  }
  if (config.isProd && !config.demoMode) throw new Error("No SMS provider configured in production");
  console.log(`[dev] OTP for ${phone}: ${code}`);
}

authRouter.post("/otp/request", otpLimiter, async (req, res) => {
  const { phone } = parse(z.object({ phone: phoneSchema }), req.body);
  const code = config.smsProvider ? String(crypto.randomInt(100000, 1000000)) : "123456";
  await prisma.otp.deleteMany({ where: { phone } });
  await prisma.otp.create({ data: { phone, codeHash: hash(`${phone}:${code}`), expiresAt: new Date(Date.now() + 5 * 60 * 1000) } });
  await sendSms(phone, code);
  res.json({ ok: true, resendInSeconds: 24, ...(config.isProd && !config.demoMode ? {} : { devHint: "Development mode: use 123456" }) });
});

authRouter.post("/otp/verify", otpLimiter, async (req, res) => {
  const { phone, code } = parse(z.object({ phone: phoneSchema, code: z.string().length(6) }), req.body);
  const otp = await prisma.otp.findFirst({ where: { phone }, orderBy: { createdAt: "desc" } });
  if (!otp || otp.expiresAt < new Date()) throw new HttpError(400, "Code expired. Please request a new one.");
  if (otp.attempts >= 5) throw new HttpError(429, "Too many attempts. Please request a new code.");
  if (otp.codeHash !== hash(`${phone}:${code}`)) {
    await prisma.otp.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    throw new HttpError(400, "That code doesn't match. Please check and try again.");
  }
  await prisma.otp.deleteMany({ where: { phone } });

  let user = await prisma.user.findUnique({ where: { phone } });
  const isNew = !user;
  if (!user) {
    user = await prisma.user.create({ data: { phone, subscription: { create: { tier: "FREE" } } } });
  }
  res.json({ token: signToken(user.id), isNew, onboarded: Boolean(user.name && user.communityId) });
});
