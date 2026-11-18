# Chinni Badi (చిన్ని బడి)

AI learning app for UKG to Class 5, voice-first in English and Telugu, with a parent dashboard and subscriptions.

- **[BUILD_PROMPT.md](BUILD_PROMPT.md)**: the full prompt for building the rest of the app with Claude Code, milestone by milestone.
- **mobile/**: the Expo (React Native) app for Android and iOS.

## What works now (milestone M1 + paywall)

| Screen | What it does |
|---|---|
| Welcome | Hero, feature list, Get started |
| Parent login | +91 phone + OTP, parent consent (18+, Terms, Privacy), Google / Apple buttons |
| Child setup | Name, avatar, class UKG–5, board (AP / TS / CBSE / ICSE), teacher language (English / Telugu / Both). Up to 3 children |
| Teacher picker | 4 teachers. 🔊 plays their hello in Telugu or English through device text-to-speech |
| Paywall | Behind a parental gate. ₹7 for 3 days then ₹69/month, ₹169 per 3 months, ₹599 per year. Pay with UPI AutoPay, card or Google Play (Android) or App Store (iPhone). Shows what is charged today and the next auto-debit date |
| Home / Learn / Rewards / Profile | Child screens styled after the reference design. Free users get 1 unlocked lesson per subject |
| Parent area | Behind a parental gate. Subscription status, next auto-debit, **Stop auto-pay**, change plan, weekly report, weak topics, child profiles, log out |

Lesson content, progress numbers and reports are sample data until the backend is built (M3–M7 in the prompt).

## Run it

```bash
cd chinni-badi/mobile
npm install
npx expo start
```

Press `w` for the browser, or scan the QR code with a development build on your phone.

**Demo mode** (no backend URL or payment keys): the OTP is `123456`, and payments are simulated with no charge.

## Going live with payments

1. Create the products `chinni_monthly` (with a 3-day introductory offer), `chinni_quarterly` and `chinni_yearly` in Play Console and App Store Connect, then add them to RevenueCat.
2. Put the RevenueCat keys in `eas.json` → `production.env`.
3. For UPI AutoPay on Android: enroll in Google Play's user choice billing for India, build the backend endpoints `/billing/razorpay/subscriptions` and `/billing/razorpay/cancel` with webhooks, then set `EXPO_PUBLIC_RAZORPAY_ENABLED=true`.
4. Build with `npx eas-cli@latest build -p android --profile production`, and the same with `-p ios`.

Apple has no 3-day paid trial, so iPhone users get a 3-day free trial instead (already handled on the paywall).
