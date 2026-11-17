# Release checklist: Google Play + App Store

## 1. Accounts you need

- [ ] Google Play Console developer account (one-time US$25). New personal accounts must run a **closed test with at least 12 testers for 14 days** before production access; an organisation account (needs a D-U-N-S number) skips this.
- [ ] Apple Developer Program ($99/year), only for iOS.
- [ ] Expo account (free) for EAS builds: `npx eas-cli@latest login`, then `npx eas-cli@latest init` inside `mobile/` (fills `extra.eas.projectId` in `app.json`).
- [ ] RevenueCat account (free until US$2.5k monthly revenue).
- [ ] MSG91 (or another Indian SMS provider) with a DLT-registered OTP template.
- [ ] Hosting for the API + managed PostgreSQL.

## 2. Backend in production

- [ ] Deploy `backend/` with its Dockerfile. It runs `prisma migrate deploy` on start.
- [ ] Env: `NODE_ENV=production`, strong `JWT_SECRET` and `ADMIN_KEY`, `DATABASE_URL`, `SMS_PROVIDER=msg91` + keys, `REVENUECAT_WEBHOOK_AUTH`, `ANTHROPIC_API_KEY` (optional), `AUTO_VERIFY=false`, `ALLOW_MOCK_PURCHASES=false`.
- [ ] HTTPS domain, e.g. `https://api.sakhi.in`, and put it in `mobile/eas.json` → `production.env.EXPO_PUBLIC_API_URL`.
- [ ] Do **not** run `npm run db:seed` on production (it wipes data).

## 3. Subscriptions

Play Console → your app → Monetize → Subscriptions:

| Product ID | Base plan | Price (INR) |
|---|---|---|
| `sakhi_plus_monthly` | monthly, auto-renew | ₹99 |
| `sakhi_plus_yearly` | yearly, auto-renew | ₹999 |
| `sakhi_pro_monthly` | monthly, auto-renew | ₹199 |
| `sakhi_pro_yearly` | yearly, auto-renew | ₹1,999 |

App Store Connect → Subscriptions: one group "Sakhi plans" with the same four product IDs (Pro ranked above Plus).

RevenueCat:
- [ ] Add the Play app (upload a Google service-account JSON) and the App Store app (App Store Connect API key).
- [ ] Entitlements `plus` and `pro`; attach products. Create a **current** offering with all four packages.
- [ ] Integrations → Webhooks → URL `https://api.sakhi.in/webhooks/revenuecat`, Authorization header = your `REVENUECAT_WEBHOOK_AUTH`.
- [ ] Copy the public SDK keys (`goog_…`, `appl_…`) into `mobile/eas.json`.
- [ ] Test with a Play licence-tester account on the internal track before going live.

## 4. Store listing (Play Console)

- [ ] App name, short + full description, from `docs/store-listing.md`.
- [ ] Icon 512×512, feature graphic 1024×500, at least 2 phone screenshots.
- [ ] Privacy policy URL (template: `docs/privacy-policy.md`).
- [ ] **Data safety form:** collects phone number, name, approximate location (community), photos (ID/face check, processed by your KYC vendor), purchase history; nothing sold to third parties; data encrypted in transit; users can request deletion (in-app: Me → Account → Delete my account).
- [ ] **Account deletion URL** (Play requires a web link too): a simple page explaining "Me → Account, privacy & safety → Delete my account" or an email address.
- [ ] Content rating questionnaire (user-generated content, users can interact, shares location: community only).
- [ ] Target audience: 18+.
- [ ] App access: give reviewers a demo login. The server needs a reviewer account that's pre-verified (approve it via the admin endpoint), and SMS for that number must work, or add a fixed reviewer OTP in `backend/src/routes/auth.ts`.

## 5. Build and upload

```bash
cd mobile
```

```bash
npx eas-cli@latest build -p android --profile production
```

```bash
npx eas-cli@latest submit -p android --profile production
```

`submit` needs `mobile/google-play-service-account.json` (Play Console → Setup → API access). The very first upload must be done by hand in Play Console (drag the `.aab` from the EAS build page into a new internal-testing release); after that `submit` works.

iOS: `npx eas-cli@latest build -p ios --profile production`, then `npx eas-cli@latest submit -p ios --profile production`. Fill `appleId` and `ascAppId` in `eas.json` first.

## 6. Every new version

- Bump `version` in `mobile/app.json` (build numbers auto-increment on EAS).
- JS-only fixes can ship instantly with `npx eas-cli@latest update` once you add `expo-updates`.
