# OrganTRACK — System Design Documentation

OrganTRACK is a bilingual (English / Burmese) organ-health tracking web application that helps users monitor daily lifestyle habits and track organ-specific symptoms. Deterministic clinical rules drive daily habit build-up (**Helping** / **To watch** / **No result yet**), warning signs, and small daily goals, while OpenRouter writes short non-diagnostic reflection notes and symptom guidance. AI output is explicitly **not a medical diagnosis**.

> **Related deep-dive docs:** [ARCHITECTURE.md](ARCHITECTURE.md), [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md), [API_DOCUMENTATION.md](API_DOCUMENTATION.md), [AUTHENTICATION_AND_AUTHORIZATION.md](AUTHENTICATION_AND_AUTHORIZATION.md), [FEATURES_AND_USER_FLOWS.md](FEATURES_AND_USER_FLOWS.md), and [WINDOWS_SETUP_GUIDE.md](../guides/WINDOWS_SETUP_GUIDE.md).

---

## Table of Contents

1. [Overview](#1-overview)
2. [Architecture](#2-architecture)
3. [Technology Stack](#3-technology-stack)
4. [Project Structure](#4-project-structure)
5. [Core Features](#5-core-features)
6. [Authentication & Authorization](#6-authentication--authorization)
7. [API Design](#7-api-design)
8. [Database Design](#8-database-design)
9. [Data Flows](#9-data-flows)
10. [AI Integration](#10-ai-integration)
11. [Frontend Architecture](#11-frontend-architecture)
12. [Deployment & Infrastructure](#12-deployment--infrastructure)
13. [Known Gaps & Technical Debt](#13-known-gaps--technical-debt)

---

## 1. Overview

### Purpose

OrganTRACK enables users to:

- Complete a **daily check-in v3** questionnaire (`check_in_bank.json` + `check_in_overlay.json`) backed by deterministic rules that track per-organ habit build-up (**Helping** / **To watch**), open warning signs, and a queued non-diagnostic AI daily reflection note
- **Track symptoms** for a specific organ with red-flag safety triage (`SymptomRedFlagRules`), OpenRouter guidance, and on-demand Burmese translation
- View **per-organ dashboards** with habit build-up cards, unsnoozed open warning signs (with 30-day doctor-known snooze), inline SVG measurement sparklines, and linked symptom reports
- Maintain an optional **encrypted Health Profile** (`health_profiles`) that enriches warning rules, pregnancy context, and AI summaries
- Track **One Small Step Today** daily goals (`user_small_steps`), view/print a **30-day Clinic Summary** (`/clinic-summary`), and generate revocable **Caregiver Share Links** (`/caregiver/:token`)
- Use the app bilingually (**Eng** / **Bur**) with an all-ages accessible UI and PWA app-shell support

### Users

Single user type — all authenticated, email-verified users share the same API access, scoped strictly to `Auth::id()`. There is no role-based access control (RBAC).

### Organs Tracked

19 organs are seeded in the database (`OrganSeeder`); 17 are active for male users and 18 for female users based on gender:

| Common (16) | Gender-Specific |
|-------------|-----------------|
| Heart, Brain, Lungs, Liver, Kidney, Stomach, Muscles, Intestine, Gall Bladder, Pancreas, Skin, Bladder, Blood Vessels, Bone, Mouth & Teeth, Eyes | Prostate (male), Uterus (female), Breasts (female) |

---

## 2. Architecture

OrganTRACK uses a **decoupled client–server architecture** with two independent applications in one Git repository.

```mermaid
flowchart TB
    subgraph Client["Browser / PWA (organ-track-fe)"]
        SPA["React 19 SPA<br/>(Vite 7 + Tailwind CSS 4)"]
        SW["Service Worker (public/sw.js)<br/>Caches static shell & assets ONLY;<br/>strictly bypasses /api/"]
        ST[("localStorage / sessionStorage<br/>Sanctum token, prefs, per-user drafts<br/>(wiped by clearUserClientData)")]
        SPA <--> ST
        SPA --- SW
    end

    subgraph Server["organ-track-be (Laravel 12 REST API)"]
        MW["Middleware<br/>HandleCors → auth:sanctum → verified"]
        C["14 Thin API Controllers + Auth Controllers<br/>& FormRequests"]
        S["31 Domain Services<br/>DailyCheckInService, HabitBuildUpService,<br/>NumericWarningService, SymptomRedFlagRules,<br/>ClinicSummaryService, CaregiverShareService, ..."]
        M["13 Eloquent Models"]
        J["GenerateDailyHealthReportJob<br/>(app/Jobs)"]
        MW --> C --> S --> M
        S -- dispatch --> QT
        WK["Queue Worker<br/>php artisan queue:work --timeout=300"] --> QT
        WK --> J --> S
    end

    DB[("MariaDB / MySQL<br/>organ_track")]
    QT[["jobs / failed_jobs tables"]]
    FS[("storage/app/public/profiles<br/>(served via public/storage)")]
    OR["OpenRouter Chat Completions<br/>/api/v1/chat/completions"]

    SPA -- "HTTP/HTTPS JSON + Bearer token<br/>(VITE_API_URL)" --> MW
    M --> DB
    QT --- DB
    S -- "symptom guidance & Burmese translation<br/>(synchronous)" --> OR
    S -- "daily reflection notes<br/>(queued job)" --> OR
    S --> FS
```

### Communication

| Aspect | Detail |
|--------|--------|
| Protocol | REST over HTTP / HTTPS |
| API base URL | `VITE_API_URL` (defaults to `http://localhost:8000/api` in `src/api/axios.js` — must use the same host as `GOOGLE_REDIRECT_URI` so OAuth session cookies match) |
| Auth header | Attached automatically by Axios request interceptor: `Authorization: Bearer <sanctum_token>` |
| 401 handling | Interceptor calls `clearUserClientData()` and redirects to `/login` (except credential endpoints) |
| CORS | Allows `http://localhost:5173` (configured in `config/cors.php`) with credentials |

---

## 3. Technology Stack

### Frontend (`organ-track-fe`)

| Layer | Technology |
|-------|------------|
| Framework | React `^19.2.0` (`React.lazy` code splitting) |
| Build tool & CSP | Vite `^7.3.8`, `@vitejs/plugin-react` `^5.1.1`, inline build-time CSP (`vite/cspPlugin.js`) |
| Routing | React Router DOM `^7.18.7` |
| Styling | Tailwind CSS `^4.1.18` |
| HTTP client | Axios `^1.22.0` (`src/api/axios.js`) |
| Charts | Zero-dependency inline SVG `<MeasurementSparkline />` (Recharts removed in Phase 2A) |
| Animation | GSAP `^3.15.0` / `@gsap/react` `^2.1.2` (respecting `prefers-reduced-motion`; Anime.js removed) |
| Icons & dates | `lucide-react` `^0.563.0`, `date-fns` `^4.1.0` (Font Awesome CSS/fonts removed) |
| PWA | `public/manifest.webmanifest` + `public/sw.js` |
| Linting | ESLint `^9.39.1` (`eslint.config.js`) |

### Backend (`organ-track-be`)

| Layer | Technology |
|-------|------------|
| Framework | Laravel `^12.0` |
| Language | PHP `^8.2` |
| Authentication | Laravel Sanctum `^4.3` (API bearer tokens) + Laravel Socialite `^5.31` (Google OAuth) |
| HTTP client | Laravel HTTP (`OpenRouterClient`) |
| Live database | MariaDB / MySQL (`mysql` connection in `.env.example`, database `organ_track`); PHPUnit tests run on SQLite `:memory:` by default |
| Queue & cache | Database drivers (`QUEUE_CONNECTION=database`, `CACHE_STORE=database`) |
| Session driver | `SESSION_DRIVER=file` (required for Google OAuth; there is no `sessions` table) |
| Mailer | `smtp` (e.g., Gmail App Password) or `log` for offline local dev |
| File storage | Local `public` disk (`storage/app/public/profiles/`) |
| Testing & lint | PHPUnit `^11.5.3`, Mockery `^1.6`, Laravel Pint `^1.24` |

### External Services

| Service | Purpose |
|---------|---------|
| OpenRouter | Non-diagnostic daily reflection notes, symptom guidance, and Burmese report translation |
| Google OAuth | Session-based Socialite sign-in (with PKCE + tab-bound SHA-256 nonce) |
| AWS S3 | Env placeholders exist in Laravel defaults, but unused (avatars stored on local `public` disk) |

---

## 4. Project Structure

```text
organ-track-latest/
├── docs/                                 # Architecture, schema, API, flows, setup, & checklists
├── organ-track-fe/                       # React 19 SPA
│   ├── public/                           # manifest.webmanifest, sw.js, PWA icons
│   ├── src/
│   │   ├── api/axios.js                  # Shared Axios client + Bearer + 401 wipe interceptor
│   │   ├── components/                   # Shared UI, FormControls, MeasurementSparkline, Layout parts
│   │   ├── context/                      # UserContext, OrganContext
│   │   ├── data/organ.js                 # 16 organ definitions (synced with OrganSeeder)
│   │   ├── pages/                        # Lazy-loaded route pages (Home, DailyCheckIn, EachOrgan, ...)
│   │   ├── utils/                        # checkInClock, clearUserClientData, completeLogin, displayPrefs, draftStorage, ...
│   │   ├── App.jsx                       # Route definitions (public, caregiver, verified private)
│   │   └── Layout.jsx                    # Authenticated shell (SideNav, TopBar, TabBar, EN/မြန် switcher)
│   ├── vite/cspPlugin.js                 # Build-time Content Security Policy injector
│   └── package.json
└── organ-track-be/                       # Laravel 12 REST API
    ├── app/
    │   ├── Http/Controllers/Api/         # 14 thin API controllers
    │   ├── Http/Controllers/Auth/        # EmailVerificationController, GoogleAuthController, PasswordResetController
    │   ├── Http/Requests/                # Input validation (FormRequests)
    │   ├── Http/Resources/               # API response shaping
    │   ├── Jobs/                         # GenerateDailyHealthReportJob
    │   ├── Models/                       # 13 Eloquent models
    │   ├── Prompts/                      # DailyNotePrompt, SymptomReportPrompt, BurmeseTranslationPrompt
    │   ├── Services/                     # 31 domain & AI services
    │   └── Support/                      # HealthProfileSchema
    ├── database/
    │   ├── migrations/                   # 27 migrations matching live MariaDB schema
    │   └── seeders/data/                 # organs.json, questions.json, question_options.json, check_in_*.json
    ├── routes/
    │   ├── api.php                       # Public auth/caregiver + auth:sanctum + verified API routes
    │   └── web.php                       # Google redirect/callback & email verification link
    └── config/                           # app, cors, sanctum, services (openrouter, google)
```

---

## 5. Core Features

### 5.1 Authentication, Verification & Account Lifecycle

| Feature | Frontend | Backend |
|---------|----------|---------|
| Register & resend verification | `Register.jsx`, `VerifyEmail.jsx` | `AuthController@register`, `EmailVerificationController@resend` |
| Verify email link | `/verify-email` | `EmailVerificationController@verify` (`routes/web.php`) |
| Login & Logout | `Login.jsx`, `Settings.jsx` | `AuthController@login`, `AuthController@logout` |
| Google Sign-In | `Login.jsx`, `GoogleDone.jsx` | `GoogleAuthController` (`web.php` + `/api/auth/google/*`), `GoogleAuthService` |
| Forgot / Reset Password | `ForgotPassword.jsx`, `ResetPassword.jsx` | `PasswordResetController@sendLink`, `PasswordResetController@reset` |
| View / edit profile & password | `EditProfile.jsx` | `AuthController@profile`, `updateProfile`, `updatePassword`, `updateImage` |
| Language & cross-device prefs | `Layout.jsx`, `Settings.jsx` | `MeController@updateLanguage`, `MeController@updatePreferences` |
| Export data / delete account | `Settings.jsx` | `AccountController@export`, `AccountController@destroy` (`AccountService`) |

### 5.2 Home Dashboard

Displays the user's 15 active organs grouped/badged by deterministic habit build-up (**To watch** / **Helping** / **No result yet**), unsnoozed open warning signs, inline measurement sparklines, the **One Small Step Today** widget, and optional privacy masking (`privacy_mask_default`).

- **Route:** `/` (`Home.jsx`)
- **APIs:** `GET /organs/build-up`, `GET /small-step/today`, `POST /small-step/check`
- Tapping an organ navigates to `/each-organ/:organId`.

### 5.3 Daily Check-In v3

Users complete a rotating bank of daily habit, sleep, substance, and optional numeric measurement questions (`check_in_bank.json` + `check_in_overlay.json`), using a customizable night-shift day boundary (`day_reset_hour`).

| Step | Detail |
|------|--------|
| Gate & countdown | `/checkin` → `Countdown.jsx` (`GET /daily-check?today=...`) |
| Question plan & pre-fill | `/questions/daily` → `DailyCheckIn.jsx` (`GET /check-in/today`) |
| Live warning preview | `POST /check-in/warnings` (`NumericWarningService` + `WarningFactory`) |
| Submit / Edit same day | `POST /submit-daily` / `PUT /submit-daily` (`DailyCheckInService`, dispatches `GenerateDailyHealthReportJob`) |
| Reflection note polling | `GET /report-status/{id}`, `POST /retry-report/{id}` |

### 5.4 Per-Organ Detail

Deep-dive view for a single organ showing habit build-up drivers (**Helping** and **To watch** items from `check_in_links.json`), unsnoozed open warning signs (with 30-day doctor-known snooze), inline SVG measurement trend sparklines, and linked symptom reports.

- **Route:** `/each-organ/:organId` (`EachOrgan.jsx`)
- **APIs:** `GET /organs/{organId}/build-up`, `POST /open-signs/{id}/snooze`
- *(Legacy `/organ-report-specific`, `/organ-chart`, `/latest-organ-status`, and `/me/organs` were retired in Phase 3A.)*

### 5.5 Symptom Tracking

Users pick an organ, answer organ-specific symptom questions, run deterministic red-flag triage rules (`SymptomRedFlagRules`), and synchronously receive an OpenRouter guidance report with on-demand Burmese translation.

| Step | Detail |
|------|--------|
| Entry & organ selection | `/track` → `TrackSyms.jsx` (`OrganSelectOverlay`) |
| Questions | `/questions/:organId` → `Questions.jsx` (`GET /organs/{id}`) |
| Submit | `POST /submit-and-generate-report` (`SymptomReportService`) |
| Result & translation | `/thanks/syms/:reportId` → `/trackResult/:reportId` (`Track.jsx`, `GET /ai-report/{report}`, `POST /ai-report/{report}/translate`) |
| History | Rename / delete via `GET /tracks`, `PUT /tracks/{id}`, `DELETE /tracks/{id}` (`SymptomHistoryService`) |

### 5.6 Clinic Summary, Health Profile & Caregiver Sharing

- **Show-at-Clinic Summary:** `/clinic-summary` (`ClinicSummary.jsx`, `GET /clinic-summary`) compiles a 30-day printable clinical summary of open signs, habits, measurements, and symptom highlights.
- **Optional Encrypted Health Profile:** `/health-profile` (`HealthProfile.jsx`, `/api/health-profile/*`) stores conditions, medications, lifestyle flags, consent, and pregnancy weeks using Laravel encrypted casts.
- **Caregiver Share Links:** Managed in `Settings.jsx` (`GET/POST /caregiver/shares`, `DELETE /caregiver/shares/{id}`) and viewed publicly at `/caregiver/:token` (`CaregiverView.jsx` → `GET /caregiver/view/{token}`).

### 5.7 Report Store (Removed 2026-12-05)

The incomplete date-range analysis (`POST /health-report/generate`, `health_range_reports`) was removed. Its rebuild plan is documented in [FUTURE_WORK.md](../reviews/FUTURE_WORK.md#report-store-date-range-health-analysis).

### 5.8 Navigation

Authenticated pages share `Layout.jsx` (`SideNav`, `TopBar`, `TabBar`, persistent `EN | မြန်` switcher, accessible text size & Burmese line-height support):

| Tab | Route | Page |
|-----|-------|------|
| Home | `/` | `Home.jsx` |
| Check-in | `/checkin` | `Countdown.jsx` |
| Track Symptoms | `/track` | `TrackSyms.jsx` |
| Settings | `/settings` | `Settings.jsx` |

*(Plus direct navigation to `/clinic-summary`, `/health-profile`, `/each-organ/:organId`, and `/EditProfile`.)*

---

## 6. Authentication & Authorization

### Standard & Google Flows

```text
Register / Email Verification:
  Client ── POST /register ──────────────► Laravel (creates unverified user + queues/sends signed link)
  User clicks email link (/auth/email/verify/{id}/{hash}) ──► marks email_verified_at ──► redirects to SPA /verify-email

Password Login:
  Client ── POST /login ─────────────────► Laravel (validates credentials + email_verified_at)
         ◄── { user, token } ────────────── AuthTokenService issues Sanctum token (7-day expiry, max 5 active/user)

Google Sign-In (Socialite + PKCE + tab-bound SHA-256 nonce):
  Browser ─ GET /auth/google/redirect ───► Google OAuth ──► GET /auth/google/callback (session) ──► SPA /auth/google/done
  SPA ───── POST /api/auth/google/exchange (or /complete for gender) ──► AuthTokenService token

Authenticated Requests & Logout:
  Client ── GET /api/me (Bearer token) ──► auth:sanctum + verified middleware ──► 200 User + prefs
  Client ── POST /api/logout ────────────► Revokes current token; client calls clearUserClientData()
```

### Guards & Token Storage

- **Client-Side Guard:** `PrivateRoute.jsx` checks `localStorage.token` (redirecting `/` to `/Landing`, other private routes to `/login`); Axios response interceptor triggers `clearUserClientData()` on `401` (outside credential endpoints).
- **Server-Side Guards:** `auth:sanctum` wraps `/logout`, and `['auth:sanctum', 'verified']` wraps all health, check-in, symptom, profile, caregiver management, and account export/delete endpoints in `routes/api.php`. Every query scopes by `Auth::id()`.
- **Token Storage:** `localStorage["token"]` on the client; `personal_access_tokens` table on the server (7-day lifetime, up to 5 concurrent tokens per user via `AuthTokenService`).

---

## 7. API Design

Base path: `/api` (plus browser auth routes in `routes/web.php`). Full request/response schemas live in [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

### Public & Auth Endpoints (`routes/api.php` & `routes/web.php`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/register` | Create user & send verification email (throttled) |
| `POST` | `/api/login` | Authenticate verified user & issue Sanctum token |
| `POST` | `/api/email/verification-notification` | Resend verification link |
| `POST` | `/api/forgot-password` / `/api/reset-password` | Password reset flow |
| `GET` | `/auth/google/redirect`, `/auth/google/callback` (`web.php`) | Socialite Google OAuth browser leg |
| `POST` | `/api/auth/google/exchange`, `/api/auth/google/complete` | Exchange OAuth session / complete gender onboarding for token |
| `GET` | `/auth/email/verify/{id}/{hash}` (`web.php`) | Signed email verification link |
| `GET` | `/api/caregiver/view/{token}` | Public `404`-safe weekly caregiver summary |
| `GET` | `/api/test`, `/up` | API health checks |

### Protected (`auth:sanctum`) & Verified (`auth:sanctum`, `verified`) Endpoints

| Group | Method & Endpoints | Description |
|-------|--------------------|-------------|
| **Session & Account** | `POST /logout` (`auth:sanctum` only); `GET /me`, `PUT /user/language`, `PUT /user/preferences`, `GET /account/export`, `DELETE /account` | Current user, language/prefs sync, JSON export, permanent account wipe |
| **Profile** | `GET /profile`, `PUT /profile`, `PUT /profile/password`, `POST /profile/image` | Basic user profile, password change, local avatar upload |
| **Health Profile** | `GET /health-profile`, `PUT /health-profile/sections/{section}`, `PUT /health-profile/consent`, `DELETE /health-profile`, `POST /health-profile/reminder/dismiss` | Encrypted optional health profile (60/min autosave throttle) |
| **Organs & Check-In v3** | `GET /organs`, `GET /organs/build-up`, `GET /organs/{organId}/build-up`, `GET /daily-questions`, `GET /check-in/today`, `POST /check-in/warnings`, `POST /open-signs/{id}/snooze` | Active organs, habit build-up cards, v3 question bank scheduler, warning checks, 30-day open-sign snooze |
| **Daily Submission & Reflection** | `GET /daily-check`, `POST /submit-daily`, `PUT /submit-daily`, `GET /report-status/{id}`, `POST /retry-report/{id}` | Daily completion gate, check-in save/edit + queued AI reflection job, polling & retry |
| **Small Steps & Clinic** | `GET /small-step/today`, `PUT /small-step`, `POST /small-step/check`, `GET /clinic-summary` | Daily habit goal & streaks; 30-day doctor summary |
| **Symptom Tracking** | `GET /organs/{id}`, `POST /submit-and-generate-report`, `GET /ai-report/{report}`, `POST /ai-report/{report}/translate`, `GET /tracks`, `PUT /tracks/{id}`, `DELETE /tracks/{id}` | Symptom questions, synchronous AI report + red flags, on-demand Burmese translation, report history |
| **Caregiver Sharing** | `GET /caregiver/shares`, `POST /caregiver/shares`, `DELETE /caregiver/shares/{id}` | Create, list, and revoke hashed weekly summary links |

---

## 8. Database Design

### Tables in Live MariaDB Schema (`organ_track`) & Migrations

All 27 checked-in migrations match the live MariaDB schema (full column & ER details in [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)):

| Table | Eloquent Model | Purpose |
|-------|----------------|---------|
| `users` | `User` | Accounts, `email_verified_at`, `google_id`, `gender`, `image`, `language_preference`, preferences (`day_reset_hour`, `privacy_mask_default`) |
| `personal_access_tokens` | Sanctum | API bearer tokens |
| `password_reset_tokens` | — | Forgot-password reset tokens |
| `organs` | `Organ` | 16 organ definitions (`common` / `male` / `female`) |
| `questions` | `Question` | Daily v3 (`Daily`) and symptom (`Symptom`) questions (`question_text_en/mm`) |
| `question_options` | `QuestionOption` | Answer choices (`option_text_en/mm`, legacy score/metadata) |
| `user_answers` | `UserAnswer` | Submitted daily & symptom answers (plus optional numeric/note values & `ai_report_id`) |
| `health_reports` | `HealthReport` | One daily check-in report per user/day, async AI `note`, status, encrypted `profile_snapshot` |
| `health_report_organs` | `HealthReportOrgan` | Per-organ daily records attached to `HealthReport` |
| `organ_score_histories` | `OrganScoreHistory` | Historical per-organ daily time series (retained for backward compatibility) |
| `health_profiles` | `HealthProfile` | Optional per-user health profile (`APP_KEY` encrypted JSON/fields) |
| `user_open_signs` | `OpenSign` | Serious signs, chronic trends, and fever watches with doctor-known 30-day snooze |
| `user_small_steps` | `SmallStep` | Active/past "One Small Step Today" goals & 7-day completion streaks |
| `user_caregiver_shares` | `CaregiverShare` | Revocable SHA-256-hashed caregiver weekly summary tokens |
| `ai_reports` | `AiReport` | Per-organ symptom tracking reports (`ai_response` JSON, `report_name`, `organ_name`) |
| `jobs`, `failed_jobs`, `cache`, `cache_locks`, `migrations` | Laravel framework | Database queue, cache store, and migration history |

*(Removed/absent tables: `tracks` removed 2026-11-20; `health_range_reports` removed 2026-12-05.)*

### Daily Evaluation Rules (v3 Habit Build-Up)

- **Deterministic results, never scores or grades:** `HabitBuildUpService` combines recent daily answers via `HabitLinks` (`check_in_links.json`) into **Helping**, **To watch**, or **No result yet** (never shows an all-clear from empty or `"Not sure"` answers).
- **Deterministic warnings & open signs:** `NumericWarningService`, `WarningFactory`, and `OpenSignService` evaluate numeric readings (BP, glucose, weight, waist, temperature) and persistent symptoms into `user_open_signs`.
- **Legacy score fallback:** `OrganScoreService` remains only as a legacy fallback; v3 UI surfaces habit build-up and open signs instead of 0–100 grades.

---

## 9. Data Flows

### Flow 1: Daily Check-In v3

```text
User opens /checkin → GET /daily-check?today=YYYY-MM-DD (using day_reset_hour)
    │
    ├── Already completed today → Show countdown & option to edit today's check-in
    │
    └── Start / Edit → /questions/daily (DailyCheckIn.jsx)
                          │
                          ▼
                    GET /check-in/today → CheckInScheduleService builds rotating plan + pre-fills
                          │
                          ▼
                    User answers cards (auto-saved to draftStorage in localStorage)
                    Optional POST /check-in/warnings for live numeric/warning feedback
                          │
                          ▼
                    POST /submit-daily (or PUT /submit-daily)
                          ├── CheckInSubmission / DailyCheckInService saves UserAnswer rows
                          ├── OpenSignService updates user_open_signs
                          ├── Creates/updates HealthReport (deterministic results saved immediately)
                          └── Dispatches GenerateDailyHealthReportJob to database queue
                          │
                          ▼
                    /thanks/daily → polls GET /report-status/{id} until queued AI reflection note settles (or retry via POST /retry-report/{id})
                          │
                          ▼
                    Home (/) → GET /organs/build-up renders Helping / To watch / Open signs / Sparklines
```

### Flow 2: Symptom Track

```text
User opens /track → Select organ → /questions/:organId → GET /organs/:id
    │
    ▼
User submits answers → POST /submit-and-generate-report
    ├── SymptomRedFlagRules evaluates urgent red flags deterministically
    ├── SymptomReportService calls OpenRouterClient (SymptomReportPrompt) synchronously
    ├── Creates AiReport & links UserAnswers via ai_report_id
    │
    ▼
/thanks/syms/:reportId → /trackResult/:reportId (GET /ai-report/:report)
    └── Optional on-demand Burmese translation → POST /ai-report/:report/translate (AiTranslationService)
```

### Flow 3: Per-Organ Deep Dive

```text
Home → Tap organ → /each-organ/:organId (EachOrgan.jsx)
    │
    ├── GET /organs/:organId/build-up → Habit drivers (Helping / To watch), unsnoozed OpenSigns, SVG sparklines, symptom links
    └── Optional "Doctor knows" snooze → POST /open-signs/:id/snooze (30 days for chronic allowlisted codes)
```

### Flow 4: Client-Side Drafts & Shared-Device Wipe

- Auto-saved drafts live under `localStorage` (`draft_daily_user_{userId}`, `draft_organ_{organId}_user_{userId}`) via `src/utils/draftStorage.js`.
- Logout, `401` token expiration, password reset, and account deletion run `clearUserClientData()` (`src/utils/clearUserClientData.js`), wiping tokens, preferences, drafts, and session masks so shared-phone users leave no residual health data.

---

## 10. AI Integration

All AI calls run **server-side** through `App\Services\OpenRouterClient`, reading configuration strictly via `config('services.openrouter')` (never `env()` in app code).

| Use Case | Prompt Class | Caller Service | Execution |
|----------|--------------|----------------|-----------|
| Daily reflection note | `DailyNotePrompt` | `AiReportService` (via `GenerateDailyHealthReportJob`) | Asynchronous queue job (`health_reports.note`) |
| Symptom guidance | `SymptomReportPrompt` | `SymptomReportService` | Synchronous during `POST /submit-and-generate-report` |
| Burmese symptom translation | `BurmeseTranslationPrompt` | `AiTranslationService` | Synchronous on-demand (`POST /ai-report/{report}/translate`) |
| Date-range analysis | — | Removed 2026-12-05 | See [FUTURE_WORK.md](../reviews/FUTURE_WORK.md#report-store-date-range-health-analysis) |

### Configuration (`config/services.php`)

| Setting | Env Variable / Default |
|---------|------------------------|
| API URL | `OPENROUTER_URL` (default `https://openrouter.ai/api/v1/chat/completions`) |
| API key | `OPENROUTER_API_KEY` |
| Primary model | `OPENROUTER_MODEL` (default `google/gemma-4-26b-a4b-it:free`, automatic fallback to `openrouter/free`) |
| Translation model | `OPENROUTER_TRANSLATION_MODEL` (falls back to `OPENROUTER_MODEL`) |
| Timeouts | `OPENROUTER_TIMEOUT` (`240`s) and `OPENROUTER_CONNECT_TIMEOUT` (`30`s) |

`OpenRouterClient` strips reasoning tags/Markdown fences/control characters, extracts JSON objects when wrapped in prose, rejects truncated outputs, falls back to `OPENROUTER_FALLBACK_MODEL` (`openrouter/free`) on `402`/`404`/`429`/`503`, and returns `null` on upstream errors so deterministic clinical warnings, red flags, and habit build-up cards always save and render cleanly even if OpenRouter fails.

---

## 11. Frontend Architecture

### Routing (`src/App.jsx`)

All pages load via `React.lazy` with `<Suspense fallback={<RouteFallback />}>`.

| Access | Routes |
|--------|--------|
| **Public (no shell)** | `/Landing`, `/Terms`, `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`, `/auth/google/done`, `/caregiver/:token` |
| **Protected (`PrivateRoute` + `Layout`)** | `/`, `/checkin`, `/questions/daily`, `/track`, `/questions/:organId`, `/thanks/:type/:reportId?`, `/trackResult/:reportId`, `/each-organ/:organId`, `/clinic-summary`, `/health-profile`, `/settings`, `/EditProfile` |

### State Management & API Client

- **React Context:** `UserContext` (fetches `/api/me`, syncs `day_reset_hour` & session `privacy_mask_default`) and `OrganContext` (organ metadata & language state).
- **Axios (`src/api/axios.js`):** Single shared client using `VITE_API_URL`, attaching `Bearer` tokens from `localStorage` and calling `clearUserClientData()` on `401`.
- **Service Worker (`public/sw.js`) & CSP (`vite/cspPlugin.js`):** Caches static app-shell assets only, strictly bypasses `/api/` and cross-origin URLs, and injects strict production CSP directives (`worker-src 'self'`, `manifest-src 'self'`, `connect-src 'self' <VITE_API_URL origin>`).
- **Accessibility & Bilingual UI:** Inline `translations` objects (`Eng` / `Bur`), `17px`/Large text toggle (`data-text-size`), `1.85` Burmese line height, and 48px+ tap targets.

---

## 12. Deployment & Infrastructure

### Local Development

For zero-to-running Windows instructions (XAMPP MariaDB, `.env` setup, seeding, SMTP/Google OAuth), see [WINDOWS_SETUP_GUIDE.md](../guides/WINDOWS_SETUP_GUIDE.md) and [SETUP_AND_DEVELOPMENT.md](../guides/SETUP_AND_DEVELOPMENT.md).

```bash
# Backend API + required queue worker for daily AI notes
cd organ-track-be
php artisan serve
php artisan queue:work --timeout=300

# Frontend SPA
cd organ-track-fe
npm run dev      # http://localhost:5173
```

### Key Environment Variables

| Variable | App | Purpose |
|----------|-----|---------|
| `APP_KEY`, `APP_URL` | BE | Laravel encryption key (used for encrypted `HealthProfile` & snapshots) and backend origin |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE` | BE | MariaDB/MySQL settings (`mysql`, `organ_track`, port `3306` or XAMPP `3307`) |
| `SESSION_DRIVER`, `QUEUE_CONNECTION` | BE | `file` sessions (Google OAuth requirement) and `database` queue |
| `MAIL_MAILER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | BE | `smtp` (real emails) or `log` (offline dev links in `storage/logs/laravel.log`) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `FRONTEND_URL` | BE | Google Socialite sign-in and frontend redirect target (`http://localhost:5173`) |
| `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` | BE | OpenRouter API credentials & model selection |
| `VITE_API_URL` | FE | Backend `/api` base URL (`http://localhost:8000/api`) |

### Deployment Readiness

| Area | Current State |
|------|---------------|
| Automated checks | PHPUnit suite (`php artisan test`), ESLint (`npm run lint`), Vite build (`npm run build`) |
| HTTPS & CORS | Configured via env (`APP_URL`, `FRONTEND_URL`, `VITE_API_URL`, `config/cors.php`) for production origins |
| Health check | `GET /up` (Laravel) and `GET /api/test` |
| Docker / Supervised Queue / CI | Remaining optional Phase 3B steps (see [SYSTEM_REVIEW_AND_STRATEGY_2026-12.md](../reviews/SYSTEM_REVIEW_AND_STRATEGY_2026-12.md)) |

---

## 13. Known Gaps & Technical Debt

### Resolved Since Original Design

- **Schema drift closed:** All 27 migrations mirror the live MariaDB schema; legacy `tracks` table removed.
- **Hardcoded secrets/URLs removed:** `AiTest.jsx` deleted; all frontend calls route through `src/api/axios.js` (`VITE_API_URL`) and AI calls stay server-side in `OpenRouterClient`.
- **Legacy score/status endpoints retired:** Phase 3A removed `/organ-report-specific`, `/organ-chart`, `/latest-organ-status`, and `/me/organs`.

### Remaining Open Items

| Issue | Impact | Reference |
|-------|--------|-----------|
| **Clinician & Burmese review pending** | Check-in v3 warning rules and Burmese copy are provisional until reviewed by a clinician and native speaker | [CLINICIAN_AND_BURMESE_REVIEW_CHECKLIST.md](../reviews/CLINICIAN_AND_BURMESE_REVIEW_CHECKLIST.md) |
| **Phase 3B infrastructure optional** | Docker Compose, supervised `queue:work`, and CI MariaDB/Playwright jobs are not yet configured | [SYSTEM_REVIEW_AND_STRATEGY_2026-12.md](../reviews/SYSTEM_REVIEW_AND_STRATEGY_2026-12.md) |
| **Legacy score fallback retained** | `organ_score_histories` table & `OrganScoreService` remain in place for historical compatibility | `app/Services/OrganScoreService.php` |
| **Report Store deferred** | Incomplete date-range analysis removed 2026-12-05; rebuild plan documented | [FUTURE_WORK.md](../reviews/FUTURE_WORK.md#report-store-date-range-health-analysis) |
| **No RBAC** | Single user tier by design (no admin/clinician portal) | `routes/api.php` |

---

## Appendix: Key File Reference

| Area | Path |
|------|------|
| API & web routes | `organ-track-be/routes/api.php`, `organ-track-be/routes/web.php` |
| Auth & verification controllers | `organ-track-be/app/Http/Controllers/Api/AuthController.php`, `app/Http/Controllers/Auth/*` |
| Check-in & symptom controllers | `Api/CheckInController.php`, `Api/AnswerController.php`, `Api/BuildUpController.php`, `Api/ClinicSummaryController.php` |
| Core domain & AI services | `app/Services/DailyCheckInService.php`, `HabitBuildUpService.php`, `NumericWarningService.php`, `SymptomReportService.php`, `OpenRouterClient.php` |
| Async daily job & prompts | `app/Jobs/GenerateDailyHealthReportJob.php`, `app/Prompts/*` |
| Frontend routes & shell | `organ-track-fe/src/App.jsx`, `organ-track-fe/src/Layout.jsx` |
| API client & auth guard | `organ-track-fe/src/api/axios.js`, `organ-track-fe/src/components/PrivateRoute.jsx` |
| Check-in & symptom seeders | `organ-track-be/database/seeders/OrganSeeder.php`, `database/seeders/data/*.json` |
| Config & CSP | `organ-track-be/config/cors.php`, `organ-track-be/config/services.php`, `organ-track-fe/vite/cspPlugin.js` |

---

*Last updated: December 2026*
