# Chinni Badi: master build prompt for Claude Code

Paste everything inside the box below into Claude Code (the desktop app's Code tab or `claude` in a terminal), opened in an empty folder or in this `chinni-badi/` folder. Attach the theme reference image (the purple 3-screen "Hi, Champ!" mockup) in the same message.

Work in milestones. Ask Claude to finish and test one milestone before starting the next. A single "build everything" message gives you a large, half-tested app.

---

```text
You are building "Chinni Badi" (చిన్ని బడి, "little school"), a production-ready Android + iOS
learning app for children in UKG to Class 5 in India, with a separate parent area.
Ship quality: it must pass Google Play (Designed for Families) and Apple App Store (Kids category) review.

## Tech stack (do not change without asking)
- Mobile: Expo (React Native) + TypeScript + Expo Router, one codebase for Android and iOS.
  Read the installed Expo SDK version and use the matching docs; do not trust memory for Expo APIs.
- Backend: Node.js + TypeScript + Express (or Fastify) + Prisma + PostgreSQL.
- Files: S3-compatible storage (AWS S3 / Cloudflare R2) for textbook pages and homework photos.
- AI: Claude API. Use claude-sonnet-5-5 for teaching, explanations and homework checking (it reads images),
  claude-haiku-5-5 for cheap tasks (quiz generation, tagging pages, summaries). All AI calls go through the
  backend; no API keys in the app.
- Voice: speech-to-text and text-to-speech that support Telugu (te-IN) and Indian English (en-IN).
  Evaluate Google Cloud Speech/TTS, Azure Speech (te-IN neural voices) and Sarvam AI; pick the one with the
  most natural Telugu child-friendly voice and lowest latency. Stream audio so the teacher starts talking
  in under 1.5 seconds.
- Payments: RevenueCat on top of Google Play Billing and Apple StoreKit, plus Razorpay UPI AutoPay on
  Android (see Payments). Backend webhooks are the source of truth for who has an active plan.
- Builds: EAS Build and EAS Submit. Over-the-air fixes with EAS Update.

## Design (follow the attached reference image)
- Soft lavender background (#F1EEFF), white rounded cards (radius 24), primary purple (#7B5CF5),
  accents: mint (#5FD3B8), sunshine yellow (#FFC93C), coral (#FF8A7A), sky blue (#62B6FF).
- Soft drop shadows, chunky 3D-style mascot illustrations, pill-shaped filter chips, round purple
  "next" buttons, thin progress bars with "6 / 10" counters.
- Child screens: big buttons (min 56 px tall, 48 px touch targets), short words, icons with every label,
  rounded friendly font (Nunito or Baloo 2; use Baloo Tammudu 2 / Noto Sans Telugu for Telugu text).
- Gentle animations only (scale-in, soft bounce on success, confetti on badges). Respect "reduce motion".
- Colour contrast at least WCAG AA. Never colour-only meaning.
- Parent area: calm, professional, white and grey with the purple accent, normal font sizes, charts.
- Bottom tabs for child: Home, Learn, Games, Rewards, Profile. Parent area opens from Profile behind a
  parental gate.

## Features

1. Parent registration and login
   - Phone number + OTP (MSG91 or Firebase Auth), Sign in with Google, Sign in with Apple (required on iOS
     if Google is offered). Parent must be 18+; record consent (India DPDP Act 2023 verifiable parental
     consent) with timestamp and policy version.
   - Up to 3 child profiles per account. Profile switcher with avatars and an optional 4-digit parent PIN.

2. Child profile setup
   - Name, class (UKG, 1, 2, 3, 4, 5), board (State Board AP / State Board Telangana / CBSE / ICSE),
     medium (English / Telugu), preferred teaching language (English, Telugu, or mixed), avatar, birthday month.
   - Pick an AI teacher (see 3). All settings editable later from the parent area.

3. Multiple AI teacher characters
   - At least 4: "Anu Teacher" (warm, all subjects, Telugu + English), "Ravi Sir" (Maths, patient, uses
     games), "Chinni Robot" (Science, curious, funny), "Kathalu Ammamma" (stories and moral values, Telugu).
   - Each has a name, avatar, colour, voice, personality prompt and simple talking animation (Lottie or
     Rive: idle, talking, thinking, celebrating).

4. Voice-first teaching in English and Telugu
   - The child taps the big mic button (push-to-talk) and speaks; the teacher answers in voice with
     captions on screen. Text input is always available as a fallback.
   - Teacher voice and language rules (put these into every teacher's system prompt):
     * Speak natural, everyday spoken Telugu the way a kind teacher talks to a small child at home in
       Andhra Pradesh / Telangana, not bookish or translated Telugu. Mixing common English words
       ("pencil", "plus", "page") inside Telugu is fine.
     * Always positive and encouraging. Never scold, shame, compare with other children or say "wrong".
       Say things like "Almost! Let's try once more together" / "దాదాపు వచ్చేసింది! ఇంకోసారి కలిసి చూద్దాం".
     * Short sentences (max 12 words), one idea at a time, then ask the child a small question.
     * Use the child's name, real-life Indian examples (mangoes, auto-rickshaw, cricket, festivals).
     * Never give personal opinions on religion, politics, or adult topics; gently steer back to learning.
       Refuse unsafe topics and suggest asking a parent.
     * Pace: slightly slower than adult speech; pause after questions.
   - Safety: run every child message and AI reply through a moderation step; log flagged items for review.

5. My Schoolbook Sync
   - Parent uploads textbook pages or whole chapter PDFs (camera, gallery or PDF). Organise by
     class → subject → chapter → page.
   - Backend runs OCR (Claude vision) on each page, stores the text per page, auto-detects chapter titles
     and suggests subject/chapter; parent can correct.
   - Uploaded books are private to that family (copyright: personal use only, never shared across users).

6. AI explanations from the child's own textbook
   - When the child asks a question or opens a chapter, retrieve the matching textbook pages
     (embeddings + pgvector) and teach from them. Show "From your book: Maths, Ch 3, page 24".
   - If the answer is not in the uploaded book, say so and give a simple general explanation, clearly
     labelled.

7. Homework scanning with the camera
   - Child or parent photographs a notebook page. Claude vision reads handwriting, checks each answer,
     and explains mistakes step by step with hints first (do not just give the answer).
   - Works with tilted, low-light, lined-notebook photos; crop/rotate helper before upload.

8. Practice activities, quizzes and exams
   - Per chapter: activities (tap, drag, match, trace letters for UKG), 5-question quizzes, and a
     20-question chapter test. Generated from the uploaded textbook, cached, reviewed by rules
     (age-appropriate, answer key present). Read-aloud for every question.
   - Stars, streaks, badges and a weekly challenge (as in the reference image).

9. Progress and weak-topic tracking
   - Store every attempt (topic, correct/incorrect, time taken, hints used).
   - Mastery score per topic; mark weak topics (< 60% over the last 10 attempts) and schedule spaced
     revision automatically.

10. Parent dashboard and study reports
   - Behind a parental gate. Today / this week: minutes learned, lessons done, quiz scores, weak topics,
     homework checked, streak. Charts per subject.
   - Weekly report (in app + optional WhatsApp/email), in English or Telugu.
   - Daily screen-time limit and bedtime lock per child.
   - Manage subscription, payment method, auto-pay, invoices, child profiles, delete account and data.

## Payments and subscription plans
Plans (prices include GST; show "incl. GST"):
  - Trial: ₹7 for 3 days, then auto-renews at ₹69/month unless cancelled.
  - Monthly: ₹69 / month, auto-renew.
  - Quarterly: ₹169 / 3 months, auto-renew ("Save 18%").
  - Yearly: ₹599 / year, auto-renew ("Best value, save 28%").
One subscription per parent account covers all child profiles.

Store rules you must follow (check current policy pages before implementing):
  - Digital subscriptions sold inside the app must use Google Play Billing / Apple StoreKit. Use
    RevenueCat with products: chinni_monthly, chinni_quarterly, chinni_yearly. The trial is an
    introductory offer on chinni_monthly.
  - Android: if the developer account is enrolled in Google Play's user choice billing for India, also
    offer Razorpay UPI AutoPay (Google Pay / PhonePe / Paytm / BHIM UPI) and cards/e-mandate on the same
    paywall, next to Google Play. ₹7 is charged up front, the mandate starts ₹69/month after 3 days.
    If not enrolled, Google Play Billing only.
  - iOS: Apple's introductory offers do not support a 3-day paid period (pay-up-front starts at 1 month).
    Use a 3-day free trial on iOS, or confirm another option with me before building it.
  - RBI e-mandate rules: send a pre-debit notification at least 24 hours before every renewal (push +
    SMS/email). Show the amount and date.
  - Auto-pay must be easy to stop: "Manage subscription" in the parent area shows plan, next charge date
    and amount, and a "Cancel auto-pay" button (Razorpay: cancel via API; Play/App Store: deep-link to
    the store's subscription page). Access continues until the end of the paid period.
  - Restore purchases button. Handle grace period, billing retry, refunds and plan changes via webhooks.
  - Paywall sits behind a parental gate (e.g. "Hold the button 3 seconds and type 7 × 8") and is never
    shown in the middle of a child's lesson.
  - Free content without a plan: 1 lesson per subject per day and the first chapter of each book, so
    families can try the app before paying.

## Kids' privacy and store compliance
- No third-party ads, no ad IDs, no behavioural tracking of children (DPDP Act 2023, COPPA-style rules,
  Apple Kids category, Google Families policy). First-party analytics only, anonymised.
- Parental gate before purchases, external links, settings and data sharing.
- Audio is processed for the request and not stored, unless the parent opts in to "save voice for
  quality". Data export and delete account from the parent area.
- Privacy policy, terms, refund policy pages hosted on the website and linked in the app and stores.

## Non-functional
- Works on low-end Android (2 GB RAM, Android 8+), iPhone (iOS 16+), and slow 3G/4G: cache lessons,
  queue uploads, show friendly offline screens.
- App size under 60 MB. Cold start under 3 s on mid-range phones.
- English and Telugu UI strings in i18n files (no hard-coded text).
- Error tracking (Sentry, PII scrubbed). Rate limits and per-account daily AI quotas to control cost.
- Unit tests for billing state, mastery scoring and prompt building; end-to-end tests (Maestro) for
  signup → child setup → paywall → lesson → quiz → parent dashboard.

## Milestones (build and test one at a time; stop after each and show me how to run it)
M1 Project setup, theme, navigation, login (phone OTP, Google, Apple), child profile setup, teacher picker.
M2 Paywall, RevenueCat + Razorpay, subscription management, webhooks, parental gate.
M3 Voice teacher: STT → Claude → TTS streaming, captions, avatars/animations, safety filters.
M4 Schoolbook Sync: upload, OCR, organise, textbook-grounded explanations with page citations.
M5 Homework scanning and checking.
M6 Practice activities, quizzes, exams, rewards, weak-topic tracking.
M7 Parent dashboard, weekly reports, screen-time limits.
M8 Launch: icons, splash, store listings (English + Telugu), screenshots, privacy policy, Data safety
   form, App Privacy labels, EAS production builds, internal testing tracks.

## Testing checklist (run at the end of each milestone and write results to TEST_REPORT.md)
- Every screen on a small Android phone, a large Android phone and an iPhone.
- Voice: 20 sample questions per language, measure latency, check the Telugu sounds natural and kind.
- Textbook answers: compare 20 AI answers with the uploaded pages; every cited page must contain the fact.
- Homework scanning: at least 15 real notebook photos (pencil, pen, tilted, dim light).
- Payments: Play and App Store sandbox/test accounts, Razorpay test mode: trial, renewal, cancel,
  failed payment, restore, upgrade monthly → yearly.
- List bugs, missing features and design improvements by priority, then propose the next milestone.

Start with M1. Before writing code, show me the folder structure, data model and screen list, and ask
me any questions that block you.
```

---

## Notes on your brief

- **Teacher voice.** I read "very negative language" as **native language**: natural, everyday spoken Telugu and English, kind and encouraging. If you meant something else, change the "Teacher voice and language rules" block.
- **₹7 for 3 days.** This works on Android through Razorpay UPI AutoPay (with Google Play user choice billing) and on the web. Apple doesn't sell a 3-day paid intro period, so iPhone users get a 3-day free trial instead. Check this against Google's and Apple's current pages before launch.
- **Auto-debit and cancelling.** Store subscriptions are cancelled from the Play Store or App Store subscription page; the app links there. Razorpay mandates are cancelled inside the app (and the parent can also revoke them in their UPI app).
- **Already built here.** `chinni-badi/mobile/` already covers M1 and the M2 screens on the app side: login, child setup, teacher picker, themed Home/Learn/Rewards, paywall with payment options, parental gate and subscription management. Payments run in demo mode until real store and Razorpay keys and a backend are connected. Give Claude this prompt from inside `chinni-badi/` and say "continue from the existing mobile app; M1 is done".
