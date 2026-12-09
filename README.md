# SPES Hub — Davao Oriental Provincial Capitol (PESO)

A full-stack **Web-Based Monitoring, Work Documentation, and Interactive Gamified Learning Platform** built for **SPES (Special Program for Employment of Students)** Beneficiaries, Administrators, and Office Heads of the **Davao Oriental Provincial Capitol (PESO)**.

- **Beneficiary Portal (Live):** https://spes-hub.vercel.app
- **Staff Portal (Admin & Office Head):** https://spes-hub.vercel.app/admin.html
- **Repository:** https://github.com/JHONLLOY31/spes-hub

---

## Key Features

### 1. Multi-Role RBAC (3 Distinct Roles)
- **SPES Beneficiary:** Email-verified & Google OAuth sign-up, post-login 7-section Personal Information Sheet (PIS), dual-mode Attendance (Photo Proof & Back QR Pass), formal Golden Yellow/White/Black Front & Back **SPES ID + Scannable QR Pass** (300-DPI PNG export), Day 1–20 Daily Work Journals with multi-photo uploads, 20 server-graded Learning Games, Leaderboard & Badges, Same-Batch Messenger (images, emoji reactions, edit/unsend), Bug Reports, and **Jarvis** (Gemini holographic AI assistant).
- **Administrator:** Account approval/decline with automatic email notifications and sequential SPES ID assignment upon approval, Batch creation & management, **Admin Live QR Scanner** (with Check-In / Check-Out voice & red fail feedback), **Attendance Review with All Batches Summary** (Present, Absent, Excused, Late, Very Early), Manual Present override (clears late/deductions), Calendar Holiday declaration (+1 patch-up workday), 4-level Journal Review + Admin point awards, Batch Announcements, Messenger, and Bug Report resolution.
- **Office Head:** Executive Glass Attendance & **Analytics Dashboard** (KPIs, 10-day bar chart, Top 5 Most Punctual, Late/Absent alerts, Batch Completion bars), On-Demand Secure PIS Viewer, Password-Protected Server-Verified **Game Answer Key**, and 1-Click Organized Full Backups (`.zip` Database + Photos or `.json`).

### 2. Official 4-Day Compressed Workweek Attendance Rules (`Asia/Manila`)
| Slot | Opens | Closes | Late Rule |
|---|---|---|---|
| **Morning Time-In (`AM_IN`)** | 6:00 AM | 12:00 PM | 7:30 AM+ (−2 pts/min) |
| **Morning Time-Out (`AM_OUT`)** | 12:00 PM | 11:59 PM | 12:30 PM+ (−2 pts/min) |
| **Afternoon Time-In (`PM_IN`)** | 12:30 PM | 6:00 PM | 1:01 PM+ (−2 pts/min) |
| **Afternoon Time-Out (`PM_OUT`)** | 6:00 PM | 11:59 PM | No late deduction |

- **Friday:** Work From Home (WFH — no upload required). **Sat–Sun:** Rest days.
- **Declared Holidays & Approved Excuses:** Automatically add **+1 patch-up/make-up workday** to the beneficiary's 20-day schedule.

### 3. Security & Data Privacy (RA 10173)
- **Server-Only Learning Games Answers (`server/gameBank.js`):** Zero plaintext answers in frontend JS; instant 0ms hashed feedback + authoritative server-side grading.
- **Strict HTTP Security Headers (`vercel.json`):** `Content-Security-Policy` (CSP), `Strict-Transport-Security` (HSTS), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- **Persistent DB Rate Limiting (`public.rate_limits`):** Blocks brute-force login, registration, and 6-digit OTP guessing across serverless restarts.
- **Supabase Auth + Row Level Security (RLS):** Enabled on all **20 PostgreSQL tables**, HttpOnly/Secure/SameSite session cookies, private photo storage proxy (`/api/photos`), and on-demand Office Head PIS loading (`GET /api/profile/:id/pis`).

---

## Architecture & Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Modular Vanilla JavaScript (MVC: Models, Views, Controllers), Responsive Glassmorphic CSS3, HTML5 Canvas (300-DPI ID/QR) |
| **Backend API** | Node.js Serverless REST API (`server/server.js`, `api/index.js`, `server/gameBank.js`, `server/mailer.js`, `server/backupBuilder.js`) |
| **Database & Storage** | Supabase PostgreSQL (20 normalized 3NF tables, 13 SQL migrations, RLS, 2 SQL Views, 1 Trigger Function), Private Storage Bucket |
| **AI & Integrations** | Google Gemini API (`gemini-flash-lite-latest`), Nodemailer SMTP / Resend Email, Google OAuth |
| **Deployment & CI/CD** | Vercel Production Hosting + GitHub Actions Automated 3-Day Backup Workflow (`.github/workflows/backup.yml`) |

---

## Project Structure

```text
spes-hub/
├── index.html                  # Beneficiary portal entry
├── admin.html                  # Staff (Admin & Office Head) portal entry
├── vercel.json                 # Rewrites, edge caching & CSP/security headers
├── api/index.js                # Vercel serverless entry wrapper
├── css/style.css               # Responsive Light/Dark Glassmorphism & Jarvis HUD
├── img/                        # Transparent seals, logos & Jarvis avatar assets
├── js/
│   ├── models/                 # db.js, BatchModel, UserModel, AttendanceModel, GameModel, GameData, etc.
│   ├── views/                  # View, View2, IdCard, QrView, ChatView, PisView, AssistantView, GameView, Sound
│   └── controllers/            # AppController.js, GameController.js
├── server/
│   ├── server.js               # REST API, RBAC, Attendance rules, Jarvis AI, TTS, Backups
│   ├── supabase.js             # Supabase admin/auth client & private storage helpers
│   ├── gameBank.js             # Server-only 20-room answer key & grading engine
│   ├── mailer.js               # Verification, OTP reset, approval & announcement emails
│   └── backupBuilder.js        # Organized Batches/Beneficiaries ZIP backup builder
├── supabase/                   # 001..013 SQL migrations (schema, RLS, indexes, views, triggers)
└── .github/workflows/          # backup.yml (automated every-3-days backup)
```

---

## Environment Variables (Vercel / `server/.env`)

| Variable | Exposed to Browser? | Purpose |
|---|---|---|
| `SUPABASE_URL` | No (Server) | Supabase project REST endpoint |
| `SUPABASE_SECRET_KEY` | **No (Secret)** | Backend service-role key for admin operations |
| `SUPABASE_PUBLISHABLE_KEY` | No (Server) | Supabase auth client key |
| `GEMINI_API_KEY` | **No (Secret)** | Powers Jarvis AI assistant (`POST /api/ai/chat`) |
| `GMAIL_USER` / `GMAIL_APP_PASSWORD` | **No (Secret)** | Sends email verification, OTP reset & announcements |

---

## Local Development

```bash
npm install
# Create server/.env with SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_PUBLISHABLE_KEY, GEMINI_API_KEY
npm start
# Open http://localhost:3000 (Beneficiary) or http://localhost:3000/admin.html (Staff)
```

## Authors
- **Jhon Lloyd Javilles** — Davao Oriental State University (FCET)
- **Kent Rafael Larrobis** — Davao Oriental State University (FCET)
- **Rachel Mae Lemente** — Davao Oriental State University (FCET)
