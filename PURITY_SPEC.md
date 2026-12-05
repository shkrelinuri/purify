# PURITY: Full Product Spec (v2.2, next-level)

> Build instructions for an AI coding assistant (GitHub Copilot Agent mode).
> Read this whole file before writing any code. Build ONE phase at a time (section 12).
> At the start of each phase, show a plan and wait for my OK.

---

## 1. Product overview

**Name:** Purity
**Tagline:** Purify your heart, one step a day.
**What it is:** A faith-based web app (installable PWA) that helps Muslims quit pornography through small daily steps: a streak, daily Qur'an and hadith reminders, a panic screen for urges, honest self-check-ins, trigger awareness, and guides to block adult content.

**Vision:** the most complete, most trusted and most private recovery app for Muslims. Faith, body and mind in one place, built so that it beats every competitor on four things at once: **authentic content** (verified sources, scholar-reviewed), **real protection** (blocking on every device), **real human support** (accountability partner and safe circles), and **intelligence** (an AI companion and insights that learn the user's patterns), all without giving up privacy.

**Audience:** Muslim men and women worldwide who want to quit. English first, then Albanian, with more languages later. Arabic is used for duas (right-to-left).

**Tone:** calm, private, encouraging, never shaming. It should feel like a wise friend, not a judge. Relapse is met with mercy and a way back, never with guilt.

**Core principles:**
1. **Privacy first.** This is extremely sensitive data. Collect the minimum, never sell or share it, use no trackers, and make all notifications discreet.
2. **Help is always free.** The panic screen, streak, daily teaching and blocking guide are never behind a paywall.
3. **Authentic religious content only.** The AI must never write, invent or paraphrase new Qur'an or hadith text. Use only the content given in Appendix A, or content I add through the admin panel.
4. **Honest benefits.** No exaggerated or pseudo-scientific claims such as "superpowers" or "testosterone doubles". Use "many people notice…" language.

---

## 2. Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js (latest stable), App Router, TypeScript (strict) |
| Styling | Tailwind CSS. shadcn/ui is allowed for base components |
| Fonts | Manrope (UI), Amiri (Arabic), via next/font |
| i18n | next-intl. English at launch, structure ready for Albanian (`sq`). Arabic dua text is RTL |
| Backend | Supabase: Postgres, Auth, Row Level Security, Edge Functions, pg_cron |
| Auth | Supabase **anonymous sign-in** at start. Optional upgrade later to email magic link, Google or Apple, keeping all data |
| Push notifications | OneSignal Web Push (OneSignal external_id = Supabase user id) |
| PWA | Serwist (service worker) + web app manifest + icons |
| Payments (late phase) | Paddle or Lemon Squeezy, whichever supports a seller based in Albania. Abstract it behind `/lib/billing` |
| Hosting | Vercel |
| Testing | Vitest (unit tests, especially time logic) + Playwright (end-to-end) |
| Qur'an data (Part B) | Quran Foundation (Quran.com) Content API, via OAuth2 client credentials, called **server-side only**. Verified Arabic text, translations, recitation audio |
| Hadith data (Part B) | Sunnah.com API (needs an API key, requested through their GitHub repo) |
| Prayer times (Part B) | `adhan` JS library, calculated **on the device** (no location sent to any server) |
| AI companion (Part B) | An LLM API (Anthropic Claude recommended) called only from a server route, with retrieval over approved content (RAG via Supabase pgvector) |
| Moderation (Part B) | An LLM moderation step + human report queue for community content |
| Native app (Part C) | Expo (React Native) + the same Supabase backend; native modules for blocking |
| Browser extension (Part C) | Chrome/Edge/Firefox extension (Manifest V3) that blocks adult sites and links to the Purity panic screen |
| Lint/format | ESLint + Prettier |

Secrets go in `.env.local` only, never in code. Provide a `.env.example` file.

---

## 3. Design system

- **Mobile-first.** Perfect at 360px wide, centered column (max ~560px) on desktop. Bottom tab bar: **Today · Qur'an · Journey · Protect**, with a settings icon in the header.
- **Colours (light / dark):**
  - background `#f3efe7` / `#0c1c1b`
  - ink (text) `#10201f` / `#eef2ec`
  - soft text `#55625f` / `#a9b8b3`
  - panel `#fffdf8` / `#142826`
  - line `#e2dccf` / `#23403d`
  - teal (primary) `#1f6f63` / `#5cc4aa`
  - gold (accent, streak) `#b9832a` / `#e6bb68`
  - warn `#a8432f` / `#ef8f78`
- **Theme:** follows the system light/dark setting, with a manual override in Settings.
- **Logo:** a teal water drop with a small gold crescent inside. Create an SVG plus PWA icons (192, 512, maskable, apple-touch-icon).
- **Cards:** rounded 18px with a 1px line border. Buttons at least 48px tall, rounded 14px. Visible focus rings (gold).
- **Accessibility:** WCAG AA contrast, all controls keyboard-usable, aria labels, `prefers-reduced-motion` respected.
- **One signature visual:** a large streak ring (SVG) on the Today screen, showing the day count in the centre and filling toward the next milestone.

---

## 4. Features (full app)

### 4.1 Onboarding (first open)
1. Welcome screen: what the app is, plus "Everything is private. No one can see your data."
2. "Why are you quitting?" A free-text field (optional) for the user's own reasons, shown again in the panic screen.
3. Start choice: **Start now**, or **I've been clean since [date]** (no future dates).
4. Notification opt-in screen (explains what will be sent, can be skipped).
5. Behind the scenes: create an anonymous Supabase user and save the user's timezone (IANA name from the browser).

### 4.2 Today tab
- **Streak ring:** days clean (big), with live hours, minutes and seconds under it. The ring shows progress to the next milestone. Text under it: "Next milestone: X days · Y to go".
- **"I'm struggling right now"** primary button, which opens the Struggling flow (4.3).
- **Late-night banner** (23:00–03:59 local time): "It's late. This is when most slips happen. Put the phone in another room and sleep."
- **Intention / check-in card** (see the time rules in section 7):
  - Before 20:00: "Today's intention". Button: "Today, for Allah, I will guard my eyes." After tapping: "Intention made. Come back after 8pm to check in." A toast shows the hadith on intentions.
  - 20:00–03:59: "Tonight's check-in". Button: "Alhamdulillah, I stayed strong today", plus the hint "If you didn't, be honest and use 'I slipped'."
  - Once done: a confirmation message.
- **Today's challenge:** one small good action (Appendix D, later from the database), with a "Mark as done" button.
- **What you're gaining · Day N:** the milestone message if today is a milestone day, otherwise a rotating benefit message (Appendices B and C).
- **Today's reminder:** the daily Qur'an or hadith with its reference. Qur'an entries are shown as "Meaning of Qur'an X:Y".
- **"I slipped"** as a small link at the bottom, which opens the Slip flow (4.4).

### 4.3 Struggling flow (full-screen, always free)
1. "Pause. You don't have to act on this." plus an explanation that urges pass like a wave.
2. **Your reasons**, in the user's own words (if set).
3. **Seek refuge:** أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ with transliteration and meaning.
4. **Breathing:** a one-minute guided circle animation (in 4s, hold 4s, out 6s, 5–6 cycles).
5. **Do one of these right now:** leave the room, make wudu, pray two rak'ahs, 20 push-ups or a fast walk, text a friend, put the phone in another room.
6. **Streak reminder:** "You have N days clean. Don't trade them for a few minutes you'll regret."
7. **Tasbih counter:** tap to count, 33 each of SubhānAllāh → Alhamdulillāh → Allāhu Akbar, with a reset button.
8. **What set this off?** Trigger chips (Appendix E), single select, optional.
9. **Dua:** اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى (Sahih Muslim 2721), with transliteration and meaning.
10. **If-then plan** (kept from the build): the user writes or picks a plan in advance ("If I feel an urge at night, then I leave the room and make wudu"), shown here.
11. **10-minute delay timer** (kept from the build): "Wait 10 minutes before you decide anything", with a countdown.
12. Button **"The urge passed. I'm okay now."** It logs an urge (time + trigger) and shows a toast with Bukhari 6491 / Muslim 131 (a bad deed intended but not done is written as a good deed).

### 4.4 Slip flow
- Heading: "You slipped. You're not finished."
- Shows Qur'an 39:53 (meaning) and Tirmidhi 1987 ("Follow a bad deed with a good deed…").
- Text: make wudu, pray, ask forgiveness, start again. Your best streak is saved.
- **Reset and start again:** saves the current streak to history, updates the best streak, and sets a new start time. A **Go back** button cancels.

### 4.5 Journey tab
- Stats: current streak, best streak, urges beaten, fresh starts (relapse count).
- **Check-in calendar:** the last 30 days as dots (gold = checked in, today outlined), plus totals.
- **Your danger times:** bars by time of day (Morning 05–12, Afternoon 12–17, Evening 17–22, Night 22–05) and the top 3 triggers. If there's no data, an explanation of how this fills up.
- **Why I'm doing this:** edit and save the user's reasons.
- **Milestones list:** 1, 3, 7, 14, 30, 40, 60, 90, 180, 365 days, each with a badge (gold when reached) and its message.
- **Streak history:** past streaks with start date, end date and length.

### 4.6 Protect tab
- Step-by-step guides with clear headings:
  - **iPhone:** Settings → Screen Time → Content & Privacy Restrictions → Content Restrictions → Web Content → Limit Adult Websites. Tip: give the Screen Time passcode to someone you trust.
  - **Android:** Settings → Private DNS → hostname `family-filter-dns.cleanbrowsing.org`.
  - **Computer / router:** DNS `185.228.168.168` and `185.228.169.168` (CleanBrowsing Family).
  - **Install Purity to your home screen** (iPhone Safari Share → Add to Home Screen; Android Chrome menu → Add to Home screen). Needed for notifications on iPhone.
- Add a note that real in-app blocking will come in the future native app.

### 4.7 Settings
- Notification preferences: morning reminder time (default 08:00), evening check-in reminder (default 20:30), optional late-night warning (default 23:00). Each can be switched on or off.
- Theme: system / light / dark.
- Language (when available).
- **Account:** "Secure my progress" upgrades the anonymous account to email, Google or Apple so data survives a phone change. Sign out.
- **Export my data** (JSON download).
- **Delete my account and all data:** a confirmation screen, then a real hard delete in Supabase (Edge Function using the service role) and OneSignal unsubscribe.
- Links: Privacy Policy, Terms, About, Contact.

### 4.8 Notifications (discreet)
The lock-screen text must NEVER mention porn, relapse or anything embarrassing. Examples:
- Morning: "Purity · Your reminder for today is ready 🌿"
- Evening: "Purity · Time for tonight's check-in"
- Late night: "Purity · It's late. Rest well."
- Milestone: "Purity · You reached a new milestone. Alhamdulillah."

Scheduling: a pg_cron job runs every 15 minutes and calls an Edge Function. The function finds users whose local time matches their chosen times (using their timezone) and who haven't been notified for that slot today, then sends through the OneSignal REST API. Record sends in `notification_log` so nothing is sent twice.

### 4.9 Admin panel (`/admin`, role = admin only)
- Manage teachings: create, edit, set status (`needs_review` / `approved` / `rejected`), with "reviewed by" and notes fields. Only `approved` content is ever shown to users.
- Manage challenges, milestone messages and benefit messages (with translations).
- Simple stats with no personal data: total users, active users in the last 7 days, total urges beaten, average streak.

### 4.10 Premium (late phase, optional)
- Free forever: streak, panic screen, daily teaching, check-ins, blocking guide.
- Premium ideas: extra content packs (e.g. 40-day program), detailed insights, custom themes, multiple devices (accounts are free anyway). A donation option ("Support this sadaqah project") as an alternative.
- Billing goes through `/lib/billing` with provider webhooks → `subscriptions` table → an `is_premium` check.

---

## 5. Data model (Supabase / Postgres)

All user tables have `user_id uuid references auth.users on delete cascade`, plus **RLS: users can only select/insert/update/delete their own rows.** Content tables: everyone can read approved rows, only admins can write.

- `profiles`: id (= auth user id), created_at, timezone, locale, theme, reasons (text), is_admin (bool, default false), onboarding_done
- `streaks`: user_id (unique), current_start (timestamptz), best_days (int)
- `streak_history`: id, user_id, started_at, ended_at, days
- `intentions`: user_id, day (date, the "check-in day"), created_at, unique(user_id, day)
- `checkins`: user_id, day (date), created_at, unique(user_id, day)
- `challenge_completions`: user_id, day, challenge_id, unique(user_id, day)
- `urge_logs`: id, user_id, created_at, trigger (text, nullable)
- `notification_settings`: user_id, morning_on, morning_time, evening_on, evening_time, latenight_on, latenight_time
- `notification_log`: user_id, slot (morning/evening/latenight/milestone), day, sent_at, unique(user_id, slot, day)
- `teachings`: id, type (quran/hadith), reference, text_en, text_sq (nullable), status, reviewed_by, review_notes, sort_order
- `challenges`, `milestone_messages` (day, text_en, text_sq), `benefit_messages`: same idea, with status and translations
- `subscriptions` (late phase): user_id, provider, status, current_period_end

**Part B/C/D tables (add in the phase that needs them):**
- `content_sources`: id, kind (quran/hadith), ref (e.g. "24:30", "bukhari:6474"), arabic, translation, translation_name, language, grading, source_api, fetched_at
- `reviews`: id, teaching_id, reviewer_id, decision, notes, created_at (audit log)
- `user_roles`: user_id, role (admin/reviewer/moderator)
- `prayer_settings`: user_id, method, city_label (no exact coordinates stored on the server), reminders_on
- `salah_log`: user_id, day, fajr, dhuhr, asr, maghrib, isha (booleans)
- `workouts`: user_id, created_at, type, minutes
- `programs`, `program_days`, `program_progress`
- `partnerships`: id, user_id, partner_user_id, share_level, status, created_at; `partner_messages`: id, partnership_id, from_user, kind (sos/encourage/weekly), body, created_at
- `journal_entries`: user_id, day, mood, ciphertext, iv (encrypted on the device; the server never sees plain text)
- `ai_usage`: user_id, day, message_count (for rate limits; no chat content)
- `content_embeddings`: teaching_id, embedding (pgvector), for Rafiq retrieval
- `circles`, `circle_members` (nickname, gender, age_confirmed), `circle_posts`, `reports`
- `organizations`, `org_members` (for B2B, aggregate stats only)
- `feature_flags`: key, enabled, rollout

Provide SQL migrations in `/supabase/migrations` and a seed file built from the appendices.

---

## 6. Architecture rules

- `/lib/data/` holds a single data-access layer. Components never call Supabase directly.
- **Offline-friendly:** the streak and today's content must display even with no connection (cache the last state locally, sync when back online).
- Everything that depends on the current time or user data renders on the client only, to avoid hydration errors.
- Never use `dangerouslySetInnerHTML` for user text.
- **Daily content selection is deterministic:** `index = daysSinceEpoch(localDate) % approvedCount` (ordered by sort_order), so everyone sees the same teaching on the same day.

---

## 7. Time rules (put all of this in `/lib/time.ts`, fully unit-tested)

All rules use the user's **local** time.
- **Streak days** = floor((now − current_start) / 24h). Live h/m/s are shown under it.
- **Check-in day:** between 00:00 and 03:59 it counts as the previous date; otherwise today's date.
- **Intention** is available until 19:59 for the current check-in day.
- **Evening check-in** is available from 20:00 to 03:59 only.
- **Late-night banner:** 23:00–03:59.
- **Daily teaching and challenge** change at local midnight.
- **Milestones:** [1, 3, 7, 14, 30, 40, 60, 90, 180, 365]. The ring shows progress from the previous milestone to the next.
- **Danger-time slots:** Morning 05–12, Afternoon 12–17, Evening 17–22, Night 22–05.

Write unit tests for every rule, including edge cases: 19:59, 20:00, 23:59, 00:00, 03:59, 04:00, daylight-saving changes, and a start date in a different timezone.

---

## 8. Privacy & security

- Anonymous by default: no email is required to use the app.
- RLS on every table. Test that user A cannot read user B's data.
- No analytics or trackers in phase 1–5. If added later, they must be privacy-friendly and aggregate-only, with no session recording.
- Rate-limit Edge Functions.
- Delete account = a real hard delete of all rows plus the auth user.
- Export data = everything the app stores about the user.
- Privacy Policy and Terms pages (placeholders for now; I will provide the legal text).
- Discreet app name, icon and notifications. Nothing on the lock screen reveals the topic.

---

## 9. Religious content rules (very important)

- From Part B on, Qur'an text and translations come ONLY from the Quran Foundation API, and hadith text ONLY from the Sunnah.com API, stored with their source IDs (surah:ayah, collection + hadith number, translation name, grading). Show the source under every teaching. Follow both providers' terms (e.g. the Quran text must never be modified, and API content must not be sold or redistributed).
- Use ONLY the teachings in Appendix A or ones that I add through the admin panel.
- All seeded teachings start as `needs_review`. During development, show `needs_review` content too, but add a DEV flag so that in production **only `approved` content is shown**.
- Do NOT generate, paraphrase, translate or "improve" any Qur'an or hadith text. If something is missing, leave a TODO for me.
- Arabic text (duas) must be copied exactly as written in this spec.

---

## 10. Copy & tone guide

- Speak like a kind older brother: short sentences, warm, direct.
- Never use shaming words like "dirty", "failure" or "weak".
- After a slip: mercy plus action (wudu, prayer, start again).
- Don't use the word "porn" on the home screen, in notifications or in the app's store name. Use "guard your eyes", "stay strong", "stay clean". The onboarding and the about page can name it honestly.

---

## 11. Non-functional requirements

- Lighthouse: Performance, Accessibility, Best Practices and PWA all at 90+ on mobile.
- First load under 200KB of JS where possible.
- Works on iPhone Safari (iOS 16.4+ for push) and Android Chrome.
- Error states and empty states are designed for every screen. Loading uses skeletons, not spinners everywhere.

---

## 11B. PART B: Next-level features (what puts Purity ahead of the market)

Build these only after the Part A foundation (Phases 0–5) is stable. Every feature below follows the privacy rules (section 8) and religious content rules (section 9).

### B1. Verified content engine
- Import the Qur'an (Arabic Uthmani text + chosen translations per language) and selected hadith through the official APIs into a `content_sources` cache, with source IDs, translation name, grading and attribution.
- Admins pick teachings by reference (e.g. "24:30", "bukhari:6474"). The app pulls the exact text, so nobody types religious text by hand anymore.
- Every teaching card shows: Arabic (optional toggle) + translation + reference + "Reviewed by [name]" once approved by a scholar.
- **Scholar review board:** an admin role `reviewer`, plus a review queue with comments and an approve/reject history (audit log).
- **Tap a reference** → open a detail sheet with the full ayah, the surrounding ayat, recitation audio (Quran Foundation audio), and a short approved reflection.

### B2. Rafiq: the AI companion (name it "Rafiq", meaning companion)
- A chat screen and a "Talk to Rafiq" button inside the Struggling flow.
- Purpose: help in the moment of an urge, help the user reflect after a slip, help plan the day around danger times, and encourage prayer and real-life action.
- **Hard guardrails (system prompt + server checks):**
  - Never gives fatwas or religious rulings. For fiqh questions it says to ask a qualified scholar.
  - Never writes Qur'an or hadith text from its own memory. It may only quote teachings retrieved from the approved content database (RAG), always with the reference shown as a card.
  - Not a therapist. If the user mentions self-harm, suicide, abuse or a crisis, it stops coaching, responds with care, and shows crisis resources and an encouragement to contact local emergency services or a trusted person.
  - No sexual content, no explicit descriptions, short answers, warm tone (section 10).
- **Context it may use (only if the user allows it in Settings):** streak, recent triggers, danger times, reasons, today's check-in. Never send identity data to the LLM.
- **Privacy:** chats are not stored on the server by default (kept on the device only). An optional "save my chats" setting stores them encrypted. A clear notice says chats go to an AI provider.
- **Cost control:** per-user daily message limit, server-side rate limiting, short context, a cheaper model for simple turns.

### B3. Accountability partner (the human edge)
- The user invites ONE trusted person (brother/sister/friend/spouse/mentor) with an invite link. The partner can use the app or just a simple web page.
- **The user chooses exactly what is shared:** streak only / streak + check-ins / nothing but SOS.
- **SOS button** in the Struggling flow: "Message my partner". It sends a discreet push: "[Name] could use a call right now 🤍". No details are ever shared.
- **Weekly summary** to the partner (if allowed): "X days strong this week."
- **Slip honesty option:** the user can choose to tell the partner after a slip, with a pre-written gentle message. It's never automatic.
- The partner can send encouragement (preset messages + short custom text).
- Either side can end the partnership at any time.

### B4. Circles: anonymous small groups (later, carefully)
- Small private groups of 6–10 people, **separated by gender**, **18+ only** (age confirmation at entry), with anonymous nicknames and no photos.
- Daily check-in thread, shared group streak ("all 8 of us made it through today"), encouragement reactions.
- **Safety first:** AI moderation on every message before it posts, a report button, blocking, human moderators (an admin role `moderator`), and auto-removal of links and contact details. No direct messages between strangers. Clear community rules at entry.
- Gated behind a feature flag until moderation is proven.

### B5. Prayer-connected recovery
- Prayer times calculated on the device with `adhan` (the user picks a calculation method and their city, or allows location once with the result kept on the device).
- **Salah tracker:** tick each of the 5 prayers (optional, private).
- Today screen: "Next prayer: Asr in 42 min". In the Struggling flow: "Asr is in 18 minutes. Make wudu now and wait for it."
- Optional reminders before each prayer (discreet text).
- Jumu'ah reminder, Hijri date, special modes for **Ramadan** (suhoor/iftar times, extra content) and the **first 10 days of Dhul Hijjah**.

### B6. Insights engine ("Know yourself")
- Computed **on the device** from the user's own data: urges, triggers, check-ins, slips, salah ticks, challenges, training, sleep time (optional input).
- Weekly insight cards in plain language, e.g. "On days you prayed all 5 prayers, you logged 60% fewer urges." "Most of your urges happen between 23:00 and 01:00 when you're alone." Only show an insight when there's enough data. Never make medical claims.
- Weekly reflection screen every Friday: 3 questions + the week's numbers + one goal for next week.
- A personal "risk radar": if a high-risk time is coming (based on the user's own history), send a gentle heads-up notification ("Heads up: evenings have been hard lately. Plan something for tonight.").

### B7. Body + soul (fitness module)
- **"Urge workouts":** 2-, 5- and 10-minute no-equipment routines (push-ups, squats, burpees, shadowboxing, plank) with a timer and simple illustrations. Later, videos recorded by me (the founder, a fitness/kickboxing trainer).
- A training log (simple: type + minutes). Feeds into insights.
- Challenge: a "40-day discipline program" that combines a daily workout, a daily Qur'an page and the streak.

### B8. Structured programs
- Day-by-day programs: **"First 7 Days"**, **"40 Days of Tazkiyah"**, **"90-Day Reset"**. Each day has a short lesson (text + optional audio), one action, and one reflection question.
- All program content is written by me/scholars and approved in the admin panel. The AI does not write it.
- Progress and completion badges.

### B9. Private journal
- Daily mood (1–5) + a short journal entry + gratitude (3 things).
- **End-to-end encrypted:** encrypted on the device with a key derived from a user passphrase (Web Crypto API, AES-GCM). The server stores only ciphertext. If the passphrase is lost, the journal is lost, and this is explained clearly.
- An optional PIN/biometric-style app lock (passcode screen) for the whole app.

### B10. Gentle progress visuals
- Instead of childish game points: a calm, original **garden** illustration that grows a little with each clean day and each good deed (new leaf, flower, tree). A slip does not destroy the garden. It shows a "new season" starting, to keep the mercy-focused tone.
- Milestone cards that can be shared as a discreet image ("Day 40 · Purity") with no embarrassing text.

### B11. Languages and global reach
- Launch languages after English: Albanian, Arabic (full RTL layout), Turkish, Bosnian, Urdu (RTL), Indonesian, Malay, French.
- All UI strings in message files. Religious content uses translations from the official APIs for each language.
- Right-to-left layout tested on every screen.

### B12. Safety net and wellbeing
- An "I'm not okay" option in settings and in Rafiq, with crisis resources by country and an encouragement to speak to a professional or a trusted person.
- A clear "Purity is not therapy or medical care" notice in onboarding and the about page.
- A content warning-free, non-explicit app everywhere: no images of people, no explicit words in the UI.

### B13. Full Qur'an reader & listener (already started, keep it)
A complete, beautiful Qur'an inside Purity, so users can read and listen any time, not only in hard moments.

**Source and integrity rules (strict):**
- Arabic text, translations and recitation audio come ONLY from the Quran Foundation (Quran.com) Content API, called server-side with OAuth2 client credentials (client_secret never in browser code), OR from an official verified dataset (e.g. the KFGQPC Uthmani Hafs text with its matching font). Write down the exact source, version and license in `/docs/quran-source.md`.
- Never type, generate, scrape, edit or "fix" any Qur'an text. The Quran text must not be modified in any way.
- Integrity check (automated test): 114 surahs and 6,236 ayat, and the text of sample ayat (1:1, 2:255, 24:30, 112:1–4) matches the source exactly.
- Show the translation name and translator under every translation. Arabic uses the proper Uthmani font, RTL.
- Follow the provider's terms: content shown only inside the app, never sold or redistributed. Check what the terms allow for offline caching before adding offline downloads.

**Reading:**
- Surah list (number, Arabic name, transliteration, English meaning, ayah count, Meccan/Medinan) and a juz list.
- Reader view: Arabic + translation (toggle Arabic only / translation only / both), adjustable font size, light/dark/sepia, ayah numbers.
- Translation choice per language (English, Albanian when available, and others as the app grows).
- Search by surah name and by reference (e.g. "24:30"). Text search in translations if the API supports it.
- **Continue reading:** remembers the last surah:ayah. Bookmarks and favourite ayat (saved to the user's account, private).

**Listening:**
- Reciter choice (from the API's list of reciters).
- Play a surah or from any ayah, with the current ayah highlighted and auto-scroll.
- Controls: play/pause, next/previous ayah, repeat ayah (1x/3x/5x/loop), repeat a range (good for memorising), playback speed, sleep timer.
- Background playback with Media Session API controls (lock screen / notification controls on phones).
- Keep playing while the user moves between tabs (a mini player above the bottom navigation).

**Connections to recovery features:**
- Struggling flow: a **"Listen to Qur'an"** button that starts a calm recitation (default: a short list of surahs I choose in the admin panel, e.g. Al-Mulk, Ar-Rahman, Yusuf).
- Daily teachings and Rafiq references open the exact ayah in the reader.
- Daily challenge "Read one page of Qur'an" opens the reader at the user's last position and marks the challenge done after reading.
- Optional **reading streak** ("pages/ayat read today"), shown in Journey and used by the insights engine.

**Quality:** fast loading (cache surah data after first load, lazy-load audio), works well on slow connections, full keyboard and screen-reader support, Playwright tests for reading and playback (with mocked API in tests, real API in the app).

---

## 11C. PART C: Real blocking (beyond the web)

### C1. Browser extension (can be built with the web stack)
- Chrome / Edge / Firefox (Manifest V3).
- Blocks adult domains using a maintained blocklist + keyword rules. Turns on SafeSearch on Google, Bing and YouTube Restricted Mode.
- When a blocked page is hit, it shows a calm Purity page: an ayah, the user's streak, and a button "Open the Struggling screen".
- **Lock mode:** turning the blocker off requires waiting 24h, or approval from the accountability partner.
- Syncs with the user's account (streak, partner).

### C2. Native mobile app (Expo / React Native)
- The same Supabase backend and accounts, the same features as the web app, plus:
- **iOS:** Screen Time API (FamilyControls / ManagedSettings / DeviceActivity) to block adult websites and chosen apps. This needs a special entitlement from Apple, so apply early. Plus a Safari content blocker extension and home-screen widgets (streak, next prayer).
- **Android:** a local VPN-based DNS filter (VpnService) blocking adult domains in all apps, an optional app-blocking accessibility service (follow Google Play policy strictly), and widgets.
- **Uninstall protection:** turning protection off or uninstalling triggers a waiting period and/or a notification to the accountability partner (only if the user enabled it).
- Native push notifications instead of web push.

---

## 11D. PART D: Business and growth

- **Free core forever** (streak, Struggling screen, daily teaching, check-ins, blocking guide).
- **Purity Plus** (subscription): Rafiq AI companion, programs, insights engine, journal sync, accountability partner extras, browser extension lock mode, themes. Keep a **"pay what you can / sponsored"** option: users who can't afford it can request free Plus, funded by donors ("Sponsor a brother's recovery" as sadaqah).
- **Purity for Communities (B2B):** mosques, Islamic schools and youth organizations get a dashboard with **aggregate, anonymous numbers only** (e.g. "120 members, average streak 18 days") plus bulk Plus access. No individual data ever.
- **Discreet referral:** "Share Purity" link with a neutral message ("An app that helped me get closer to Allah").
- **Content marketing hooks** built in: shareable milestone cards, a public "daily reminder" page for SEO.
- Check the Quran Foundation and Sunnah.com terms about paid apps before enabling payments, and make sure their content is never part of what is sold.

---

## 12. Build phases (do them IN ORDER. Show a plan first, wait for my OK, then build.)

**Phase 0: Setup**
Next.js + TypeScript + Tailwind + ESLint/Prettier + Vitest + Playwright. Folder structure, design tokens, fonts, logo, app shell with bottom tabs, light/dark theme.
✅ Done when: `npm run dev` shows the empty app shell, and lint, build and tests pass.

**Phase 1: Full app, local-only**
Every feature in 4.1–4.6 working with local storage behind the `/lib/data` interface (no Supabase yet). Content comes from typed seed files built from the appendices. Full `/lib/time.ts` with unit tests.
✅ Done when: the whole app works offline in the browser, all time-rule tests pass, and a Playwright test covers onboarding → struggling → urge passed → check-in → slip.

**Phase 2: Supabase accounts & sync**
Migrations + RLS + seed. Anonymous sign-in on first open. The data layer switches to Supabase with a local cache. One-time migration of existing local data to the account. Upgrade the anonymous account to email, Google or Apple. Settings: export and delete account.
✅ Done when: the same account shows the same streak on two browsers, the RLS test passes, and delete really removes everything.

**Phase 3: PWA & notifications**
Serwist service worker, manifest, install prompts and instructions. OneSignal integration, notification settings, and the pg_cron + Edge Function scheduler with `notification_log`. Discreet texts only.
✅ Done when: the app installs on Android and iPhone, and the morning and evening notifications arrive at the right local times without duplicates.

**Phase 4: Admin & content management**
`/admin` with role check, CRUD for teachings, challenges and messages, the review status workflow, and the production rule that only approved content shows.
✅ Done when: I can add and approve a teaching in the admin panel and see it in the app the next day.

**Phase 5: Albanian language**
next-intl setup, all UI strings in message files, Albanian translations of UI strings. Teachings use `text_sq` only if approved, otherwise they fall back to English.
✅ Done when: switching the language changes all UI text and no strings are hard-coded.

**Phase 6: Launch v1** (Part A complete)
Lighthouse 90+, full Playwright suite, SEO meta for the landing/about page, Privacy/Terms pages, Vercel production deploy, custom domain, error monitoring (privacy-friendly).
✅ Done when: real users can use the app at my domain.

**— PART B: one feature per phase, in this order —**

**Phase 7: Verified content engine (B1)** + scholar review board.
✅ Done when: an admin adds "24:30" and the app shows the exact API text with its source.

**Phase 7B: Full Qur'an reader & listener (B13)**, already started. Finish and verify it before moving on.
✅ Done when: the integrity test passes (114 surahs, 6,236 ayat, sample ayat match the source exactly), `/docs/quran-source.md` documents the source and license, reading + listening + continue reading + bookmarks work on a phone, and the "Listen to Qur'an" button works in the Struggling flow.

**Phase 8: Prayer-connected recovery (B5)** + Ramadan mode.
✅ Done when: correct prayer times for my city, calculated on the device, show on Today and in the Struggling flow.

**Phase 9: Fitness module (B7)** + structured programs (B8).
✅ Done when: the user can start "First 7 Days" and do an urge workout from the Struggling flow.

**Phase 10: Insights engine (B6)** + weekly Friday reflection + risk radar.
✅ Done when: with seeded test data, the right insight cards appear, with unit tests for every insight rule.

**Phase 11: Accountability partner (B3).**
✅ Done when: the partner receives an SOS push and sees only what the user chose to share (tested).

**Phase 12: Rafiq AI companion (B2).**
✅ Done when: Rafiq answers using only approved teachings (with references), refuses fatwas, shows crisis resources for crisis messages (automated test prompts for each guardrail), and respects the rate limits.

**Phase 13: Private encrypted journal (B9)** + app lock + garden visuals (B10).
✅ Done when: the server stores only ciphertext (verified), and the app lock works.

**Phase 14: Purity Plus, donations and sponsored access (Part D)** (only when I say so).
`/lib/billing` abstraction, provider checkout + webhooks, `subscriptions` table, gating. The free core is never locked.

**Phase 15: More languages (B11)** with full RTL.

**Phase 16: Browser extension (C1).**

**Phase 17: Circles (B4)**, behind a feature flag, only after moderation tools are ready.

**Phase 18: Native app with real blocking (C2)**, as a separate Expo project in a monorepo (`/apps/web`, `/apps/mobile`, `/packages/shared` for shared types, time logic and content logic).

**Phase 19: Purity for Communities (B2B dashboard).**

---

## 12B. Decisions log (latest decisions win over anything older in this file)

- 2026-12-04: Bottom tabs are Today · Qur'an · Journey · Protect.
- 2026-12-04: The if-then plan and the 10-minute delay timer stay in the Struggling flow.
- 2026-12-04: All religious text in feature sections 4.3 and 4.4 (e.g. Tirmidhi 1987, Bukhari 6491 / Muslim 131, Sahih Muslim 2721, Qur'an 39:53) counts as part of Appendix A with status needs_review, and must later be verified against Sunnah.com / Quran Foundation.
- 2026-12-04: The admin page must never be reachable in production without real authentication and a server-side role check. Remove any NEXT_PUBLIC admin flag before launch.
- 2026-12-04: Order of work: (1) close the Phase 1 gaps, (2) Qur'an Step 1, proof: /docs/quran-source.md + integrity test, (3) Phase 2 accounts & sync done properly, (4) Qur'an reading, then listening, (5) remaining phases in order.
- 2026-12-04: A placeholder is not "done". A phase is only done when its "Done when" line passes with real services, not mocks.

## 13. How to work with me

1. Read this whole spec first. Ask me questions if anything is unclear BEFORE coding.
2. Work on one phase at a time. Start each phase with a short plan (files, components, decisions) and wait for my OK.
3. After each phase: run `npm run lint`, `npm run build` and `npm test` and fix everything. Then give me a short summary of what was built, how to test it, and anything left open.
4. Use small, clear git commits.
5. Never put secrets in code. Tell me which environment variables I need to set and where to get them (Supabase, OneSignal, Vercel).
6. Explain things simply. I'm still learning, so when I need to do something myself (create a Supabase project, get API keys), give me exact click-by-click steps.
7. Follow section 9 strictly: no invented religious content, ever.

---

## Appendix A: Seed teachings (copy EXACTLY, mark all as status = "needs_review")

Type: quran = plain-English rendering of the meaning (show "Meaning of" before the reference). hadith = hadith text.

| # | Type | Reference | Text |
|---|---|---|---|
| 1 | quran | Qur'an 24:30 | Tell the believing men to lower their gaze and guard their chastity. That is purer for them. Allah knows well what they do. |
| 2 | hadith | Sahih al-Bukhari 6474 | Whoever guarantees me what is between his jaws and what is between his legs, I guarantee him Paradise. |
| 3 | quran | Qur'an 39:53 | Say: O My servants who have wronged themselves, do not lose hope in Allah's mercy. Allah forgives all sins. He is the Forgiving, the Merciful. |
| 4 | hadith | Sahih Muslim 2822 | Paradise is surrounded by hardships, and the Fire is surrounded by desires. |
| 5 | quran | Qur'an 94:5–6 | So surely with hardship comes ease. Surely with hardship comes ease. |
| 6 | hadith | Sahih al-Bukhari 6309, Sahih Muslim 2747 | Allah is more pleased with the repentance of His servant than one of you who finds his lost camel in the desert. |
| 7 | quran | Qur'an 13:28 | Truly, it is in the remembrance of Allah that hearts find rest. |
| 8 | hadith | Sahih al-Bukhari 660, Sahih Muslim 1031 | Among the seven whom Allah will shade on the Day when there is no shade but His: a man who is invited by a woman of beauty and status, and he says, 'I fear Allah.' |
| 9 | quran | Qur'an 29:69 | Those who strive for Our sake, We will surely guide them to Our paths. |
| 10 | hadith | Sahih al-Bukhari 6464, Sahih Muslim 783 | The most beloved deeds to Allah are those done consistently, even if they are small. |
| 11 | quran | Qur'an 65:2–3 | Whoever is mindful of Allah, He will make a way out for him, and provide for him from where he never expected. |
| 12 | hadith | Sahih al-Bukhari 5066, Sahih Muslim 1400 | O young people, whoever of you can afford to marry should marry, for it helps lower the gaze and guard chastity. Whoever cannot, let him fast, for it is a shield for him. |
| 13 | quran | Qur'an 2:222 | Allah loves those who turn back to Him in repentance, and He loves those who keep themselves pure. |
| 14 | hadith | Sahih Muslim 2759 | Allah stretches out His hand at night to accept the repentance of the one who sinned during the day, and stretches out His hand during the day to accept the repentance of the one who sinned at night. |
| 15 | quran | Qur'an 79:40–41 | As for the one who feared standing before his Lord and held his soul back from its desires, Paradise will be his home. |
| 16 | hadith | Jami' at-Tirmidhi 2499 | Every son of Adam makes mistakes, and the best of those who make mistakes are those who repent. |
| 17 | quran | Qur'an 2:186 | When My servants ask you about Me, I am near. I answer the call of the one who calls on Me. |
| 18 | hadith | Jami' at-Tirmidhi 2516 | Be mindful of Allah and He will protect you. Be mindful of Allah and you will find Him before you. |
| 19 | quran | Qur'an 2:286 | Allah does not burden any soul with more than it can bear. |
| 20 | hadith | Sahih al-Bukhari 1, Sahih Muslim 1907 | Actions are judged by intentions, and every person will have what they intended. |
| 21 | quran | Qur'an 25:70 | Except those who repent, believe and do good deeds: for them Allah will replace their bad deeds with good ones. |
| 22 | quran | Qur'an 2:153 | O you who believe, seek help through patience and prayer. Truly, Allah is with the patient. |
| 23 | quran | Qur'an 57:4 | He is with you wherever you are, and Allah sees what you do. |
| 24 | quran | Qur'an 50:16 | We are closer to him than his jugular vein. |
| 25 | hadith | Sahih al-Bukhari 6491, Sahih Muslim 131 | Whoever intends to do a bad deed and does not do it, Allah records it with Him as a complete good deed. |
| 26 | quran | Qur'an 7:201 | When those who are mindful of Allah are touched by a whisper from Shaytan, they remember Allah, and at once they see clearly. |
| 27 | hadith | Sahih Muslim 2564 | Allah does not look at your bodies or your appearance, but He looks at your hearts and your deeds. |
| 28 | quran | Qur'an 12:33 | Yusuf said: My Lord, prison is dearer to me than what they invite me to. |
| 29 | hadith | Sahih al-Bukhari 6502 | Allah said: My servant keeps coming closer to Me with voluntary deeds until I love him. And when I love him, I become the hearing with which he hears and the sight with which he sees. |
| 30 | quran | Qur'an 23:1–5 | Successful indeed are the believers: those who are humble in their prayer, who turn away from idle talk, who give charity, and who guard their chastity. |
| 31 | quran | Qur'an 4:28 | Allah wants to lighten your burden, for mankind was created weak. |
| 32 | quran | Qur'an 3:133 | Hurry towards forgiveness from your Lord and a Garden as wide as the heavens and the earth, prepared for those who are mindful of Him. |
| 33 | quran | Qur'an 96:14 | Does he not know that Allah sees? |

## Appendix B: Milestone messages (day → message)

- **0**: You've started. Getting through the next 24 hours is your first win. Keep this page close.
- **1**: Day 1. Deciding is the hardest part, and you've done it. The first days can bring strong urges. That's normal, not a sign you're failing.
- **3**: Three days. Urges may still come in waves. Each wave passes if you don't feed it, usually within minutes.
- **7**: One full week. You've proven to yourself that you can. Many people notice more energy and less guilt by now.
- **14**: Two weeks. For many people urges come less often now. Watch out for 'just one look' thoughts. They're a trap, not a reward.
- **30**: 30 days. A real habit is forming. Many people describe clearer thinking, a better mood, and prayer that feels lighter.
- **40**: 40 days. Keep your guard up. Confidence is good, carelessness isn't.
- **60**: 60 days. The old habit is losing its grip. Put this strength into building something: training, Qur'an, a skill.
- **90**: 90 days. Huge. Your brain has had months to learn new patterns. You're not the same person who started.
- **180**: Half a year. Think how many urges you beat to get here. Now help someone else start.
- **365**: One year. Alhamdulillah. Remember the One who helped you get here, and stay humble. The Shaytan doesn't quit.

## Appendix C: Daily benefit messages (rotate on days with no milestone)

- Your time is yours again. Hours that used to disappear can go to training, family, work or Qur'an.
- Every urge you ride out without acting makes the next one a little easier to beat. Self-control grows like a muscle.
- No more hiding, no more guilt afterwards. That weight on your chest gets lighter every day.
- Prayer often feels more present when you're not carrying this. Notice it in your next salah.
- Many people find they sleep better once the late-night scrolling stops.
- You start seeing people as people again, not as images.
- Keeping a promise to yourself builds real confidence, the kind nobody else can give you.
- Your focus is coming back. Spend it on one thing today that really matters.
- You're protecting your future marriage and the people who will one day depend on you.
- Your eyes are an amanah, a trust from Allah. Every day you guard them, you honour that trust.

## Appendix D: Daily challenges

- Read one page of Qur'an, slowly, with its meaning.
- Pray every prayer on time today.
- After one prayer, say SubhānAllāh, Alhamdulillāh and Allāhu Akbar 33 times each.
- Train for 30 minutes. A tired body has fewer urges.
- No phone in bed tonight. Charge it in another room.
- Do one good deed in secret that only Allah sees.
- Make dua for someone else by name.
- Walk outside for 20 minutes without your phone.
- Call your parents and ask how they are.
- Say Astaghfirullāh 100 times during the day.
- Delete one app or unfollow accounts that pull you back.
- Tell one trusted friend you're working on yourself.

## Appendix E: Triggers

Bored, Alone, Late night, Stressed, Social media, Tired, Phone in bed, Other
