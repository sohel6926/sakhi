# Sakhi: mobile app + backend

Women-only community and business app for gated communities, built from `sakhi-app-prototype.html` and `Sakhi-Concept.md`.

```
kitty party/
├── mobile/    Expo (React Native) app for Android + iOS, TypeScript, Expo Router
├── backend/   Node.js + Express + Prisma + PostgreSQL API
└── docs/      Store listing text, privacy policy template, release checklist
```

## What's in it

| Area | Mobile screen | Backend |
|---|---|---|
| Sign-up | Welcome → phone → OTP → name → community + flat → face/ID check → welcome / on-hold | `/auth/otp/*`, `/me`, `/me/community`, `/me/verification` |
| Home | Greeting, quick actions, live urgent request, Sakhi of the Week, next event, society feed | `/feed`, `/posts`, `/posts/:id/like` |
| Events | Kitty pot tracker (paid/pending, UPI reminder, tamper-proof draw), events + RSVP, host an event, weekend availability + outings | `/kitties/*`, `/events/*`, `/availability`, `/outings/*` |
| Bazaar | Categories, search, Pro/boosted ranking, order, open a shop, boost | `/listings/*`, `/orders/:id/rate` |
| Help | Services ranked by distance, urgent help (9 categories), spare register, respond / confirm helper | `/services`, `/urgent/*`, `/spares` |
| AI Studio | Caption writer (EN/Hinglish/Hindi/Telugu), price helper, Ask Sakhi chat | `/ai/caption`, `/ai/price`, `/ai/ask` (Claude) |
| Me | Plan card, Sakhi Score + tier, weekly points, earnings, rewards, leaderboard, settings, delete account | `/me/score`, `/leaderboard`, `DELETE /me` |
| **Plans** | Paywall with monthly/yearly toggle and a real-life example per plan | `/plans`, `/subscription`, `/webhooks/revenuecat` |

Rules from the concept doc are enforced on the server: selling, hosting, urgent help and the kitty draw need a **verified** account; urgent help stays inside your own community, max 3 per week; points for urgent help count only when the person helped confirms; flat number and phone are never sent to other users.

## Subscription plans

Community is free forever. Plans only add seller power.

| | 🌸 Sakhi (Free) | ✨ Sakhi Plus | 💎 Sakhi Pro |
|---|---|---|---|
| Price | ₹0 | **₹99/month** or ₹999/year | **₹199/month** or ₹1,999/year |
| Items you can sell | 3 | 15 | Unlimited |
| AI captions / chats per month | 10 | 100 | Unlimited |
| Boosts per month | none | 1 | 4 |
| Extras | Everything community | Festival poster templates | Priority Bazaar placement, analytics, Pro badge |
| Example | *Sneha:* walks, kitty, borrowed a cylinder. Never pays. | *Meghana (jewellery):* 12 designs + Diwali posters. One ₹450 sale covers 4 months. | *Kavitha (tiffin):* 4 boosts → 3 new subscribers = ₹7,200/month, for ₹199. |

Limits live in one place: `backend/src/lib/plans.ts`. Change a number there and both the paywall and enforcement update.

**How payment works:** Google Play and Apple require their own billing for digital subscriptions, so the app uses **RevenueCat** (`react-native-purchases`) on top of Play Billing and StoreKit. RevenueCat calls `POST /webhooks/revenuecat`, and the backend stores the plan. Without RevenueCat keys the paywall shows "Test mode" and the server simulates the purchase (only when `ALLOW_MOCK_PURCHASES=true`, never in production).

## Run it locally

Needs Node 22+ and Docker Desktop (for Postgres).

```bash
cd backend
```

```bash
docker compose up -d
```

```bash
npm install
```

```bash
npx prisma migrate deploy
```

```bash
npm run db:seed
```

```bash
npm run dev
```

The API runs on http://localhost:4000. In development every phone number accepts OTP **123456**. The seeded demo user is Priya: **9849012345**.

In a second terminal:

```bash
cd mobile
```

```bash
npm install
```

```bash
npx expo start
```

Press `w` for the browser, or `a` for an Android emulator. Expo Go works for most screens; real store billing needs a development build (`npx expo run:android`) because RevenueCat is a native module.

On a physical phone, the app finds the API automatically through your computer's LAN IP. If it can't, set `EXPO_PUBLIC_API_URL=http://<your-pc-ip>:4000` before `npx expo start`.

## Before you upload to the Play Store / App Store

These need **your** accounts, so they can't be done from code. Full step-by-step list: [docs/release-checklist.md](docs/release-checklist.md).

1. **Deploy the backend** (Render, Railway, Fly.io, AWS…) using `backend/Dockerfile` and a managed Postgres. Set every variable in `backend/.env.example` with real secrets, `NODE_ENV=production`, `AUTO_VERIFY=false`, `ALLOW_MOCK_PURCHASES=false`.
2. **SMS OTP:** create a MSG91 account + OTP template, set `SMS_PROVIDER=msg91`.
3. **Verification vendor:** the face check + ID screen (`mobile/src/app/(auth)/verify.tsx`) is the hook for your KYC provider (DigiLocker + a liveness/face-match vendor). Until then, your team approves people with `POST /admin/users/:id/verification`.
4. **Subscriptions:** create the 4 products in Play Console and App Store Connect (`sakhi_plus_monthly`, `sakhi_plus_yearly`, `sakhi_pro_monthly`, `sakhi_pro_yearly`), add them to a RevenueCat project, point its webhook at your API, and put the RevenueCat public keys in `mobile/eas.json`.
5. **Brand assets:** replace the placeholder icons in `mobile/assets/` with the Sakhi logo (1024×1024 icon, Android adaptive foreground).
6. **Domain pages:** host the privacy policy (template in `docs/privacy-policy.md`) and terms at the URLs used in the app (`https://sakhi.in/privacy`, `/terms`), or change them.
7. **Build and submit:**

```bash
cd mobile
```

```bash
npx eas-cli@latest build -p android --profile production
```

```bash
npx eas-cli@latest submit -p android --profile production
```

The Android build produces an `.aab` (the format the Play Store needs). Use `-p ios` for the App Store (needs an Apple Developer account, $99/year).

## AI Studio

Set `ANTHROPIC_API_KEY` on the backend to switch on Claude (`claude-opus-5-5`, low effort, for short captions). Without it, captions fall back to a template and the price helper keeps working (it's plain arithmetic). Every AI call counts against the plan's monthly quota.

## Not built yet (concept doc V1/V2)

Push notifications, in-app chat, photo uploads for listings, UPI/Razorpay checkout, open network (circles, mentors, collab board), courses, rewards redemption. The data model and screens leave room for each.
