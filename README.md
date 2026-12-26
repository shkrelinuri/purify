# Purity

A private web app that helps Muslims leave a bad habit behind, one day at a time. It has a streak counter, a short daily reminder and a Quran reader, and it can be installed on a phone.

**Live demo:** https://shkrelinuri-purify.vercel.app

![Quran reader](docs/quran.webp)

## Features

- Daily page with the current streak, an intention, a challenge and an evening check-in
- Journey page with best streak, milestones, common triggers and the last 30 days
- Quran reader with search, translations, tafsir and audio recitation
- Setup guide for a family-safe DNS on iPhone, Android and routers
- Light and dark theme
- Works without an account. Progress is saved in the browser

Scheduled notifications and payments are not finished yet.

## Tech stack

- Next.js, React, TypeScript, Tailwind CSS
- Supabase (optional, for saving progress online)
- Quran Foundation API, called from the server
- Vitest and Playwright for tests

## Run locally

```sh
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The Quran pages need `QF_CLIENT_ID` and `QF_CLIENT_SECRET` from the Quran Foundation.

```sh
npm test
```
