# Architecture

This document describes how OrganTRACK is built: its components, layers, communication, data flows, PWA caching rules, and directory layout. Feature-level behavior is in [FEATURES_AND_USER_FLOWS.md](FEATURES_AND_USER_FLOWS.md).

---

## 1. System architecture

OrganTRACK is a **decoupled client–server** system with two independent applications in one Git repository:

- **`organ-track-fe`:** React 19 SPA built with Vite 7, Tailwind CSS 4, Web App Manifest, and a network-only-API Service Worker (`public/sw.js`).
- **`organ-track-be`:** Laravel 12 REST API (`auth:sanctum` bearer tokens + `verified` email guard) with a synchronous rules engine and an asynchronous database-queued AI reflection job.

```mermaid
flowchart TB
    subgraph Client["Browser / PWA"]
        SPA["React 19 SPA<br/>(Vite / static dist)"]
        SW["Service Worker (sw.js)<br/>Caches app shell & assets ONLY;<br/>strictly bypasses /api/"]
        ST[("localStorage / sessionStorage<br/>token, preferences, per-user drafts<br/>(cleared on logout/delete)")]
        SPA <--> ST
        SPA --- SW
    end

    subgraph Server["organ-track-be (Laravel 12)"]
        direction TB
        MW["Middleware<br/>HandleCors → auth:sanctum → verified"]
        C["Thin API Controllers & FormRequests<br/>app/Http/Controllers/Api"]
        S["Domain Services<br/>DailyCheckInService, HabitBuildUpService,<br/>NumericWarningService, ClinicSummaryService,<br/>CaregiverShareService, AccountService, ..."]
        M["13 Eloquent Models<br/>app/Models"]
        J["GenerateDailyHealthReportJob<br/>app/Jobs"]
        MW --> C --> S --> M
        S -- dispatch --> QT
        WK["Queue worker<br/>php artisan queue:work"] --> QT
        WK --> J --> S
    end

    DB[("MariaDB / MySQL<br/>organ_track")]
    QT[["jobs / failed_jobs tables"]]
    FS[("storage/app/public/profiles<br/>(served via public/storage)")]
    OR["OpenRouter<br/>/api/v1/chat/completions"]

    SPA -- "HTTPS/HTTP JSON + Bearer token<br/>(VITE_API_URL)" --> MW
    M --> DB
    QT --- DB
    S -- "symptom reports & Burmese translation<br/>(synchronous)" --> OR
    S -- "daily reflection notes<br/>(queued job)" --> OR
    S --> FS
```

### Integration points

| Integration | Direction | Where | Notes |
|---|---|---|---|
| OpenRouter Chat Completions | Backend → external | `Services/OpenRouterClient.php`, used by `AiReportService` (daily note), `SymptomReportService` (symptom guidance), `AiTranslationService` (Burmese translation) | Key, URL, model, and timeouts from `config('services.openrouter')` (`OPENROUTER_*` env vars). Prompts live in `app/Prompts/` |
| Database queue | Backend internal | `QUEUE_CONNECTION=database`, `jobs` table | Requires a running worker (`php artisan queue:work --timeout=300`) for daily AI notes |
| Encrypted profile storage | Backend internal | `HealthProfile` & `HealthReport::$profile_snapshot` | Encrypted using `APP_KEY` via Laravel's encrypted casts |
| Local public disk | Backend | `Storage::disk('public')`, `profiles/` | Profile photos (deleted automatically on avatar replacement or `DELETE /api/account`) |
| Google OAuth / Socialite | Browser ↔ Backend | `Auth/GoogleAuthController` (`routes/web.php` + `/api/auth/google/*`) | Uses file-backed Laravel session (`SESSION_DRIVER=file`) + PKCE + tab-bound SHA-256 nonce |
| Health check | Ops | `GET /up` (configured in `bootstrap/app.php`) | Laravel default health check |

`OpenRouterClient` reads all settings via `config()` (safe under `php artisan config:cache`), strips Markdown fences and control characters, rejects truncated replies, and returns `null` on failure. Deterministic clinical rules (`NumericWarningService`, `SymptomRedFlagRules`, `HabitBuildUpService`, `OpenSignService`) run independently so clinical warnings and habit summaries still save and render cleanly even if OpenRouter is slow or unavailable.

---

## 2. Technology stack (verified versions)

Checked against `organ-track-be/composer.json` and `organ-track-fe/package.json` on **2026-12-10**.

### Backend (`organ-track-be`)

| Component | Version / Constraint | Notes |
|---|---|---|
| PHP | `^8.2` | Tested on PHP 8.2 / 8.3 |
| Laravel Framework | `^12.0` | REST API + queue + scheduler |
| Laravel Sanctum | `^4.3` | Bearer tokens (7-day expiry, max 5 active tokens per user via `AuthTokenService`) |
| Laravel Socialite | `^5.31` | Google sign-in |
| PHPUnit / Mockery / Pint | `^11.5.3` / `^1.6` / `^1.24` (dev) | Automated feature/unit tests (SQLite `:memory:` by default in `phpunit.xml`) |
| Database | MariaDB / MySQL | Live dev DB runs MariaDB (`mysql` driver); migrations match live constraints cleanly |

### Frontend (`organ-track-fe`)

| Component | Version / Constraint | Notes |
|---|---|---|
| `react` / `react-dom` | `^19.2.0` | UI runtime with `React.lazy` route splitting |
| `react-router-dom` | `^7.18.7` | Client routing (`/caregiver/:token` is public outside `Layout`) |
| `vite` / `@vitejs/plugin-react` | `^7.3.8` / `^5.1.1` | Build tooling + inline build-time CSP generator (`vite/cspPlugin.js`) |
| `tailwindcss` / `@tailwindcss/vite` | `^4.1.18` | Utility CSS |
| `axios` | `^1.22.0` | Single shared HTTP client (`src/api/axios.js`) |
| `gsap` / `@gsap/react` | `^3.15.0` / `^2.1.2` | Subtle entrance transitions (skipped cleanly under `prefers-reduced-motion`) |
| `lucide-react` / `date-fns` | `^0.563.0` / `^4.1.0` | Tree-shaken SVG icons & date utilities |
| ESLint | `^9.39.1` | Flat config (`eslint.config.js`) with `react-hooks` & `react-refresh` |

All unused legacy packages (Font Awesome CSS/fonts, Recharts, `@openrouter/sdk`, `@tsparticles/*`, `animejs`, etc.) were removed in Phase 2A. Measurement trend charts render via zero-dependency inline SVG (`<MeasurementSparkline />`).

---

## 3. Backend architecture

### 3.1 Layers

| Layer | Location | Responsibility |
|---|---|---|
| Bootstrap and middleware | `bootstrap/app.php` | Registers `web`, `api`, `console` routes, `/up`, `HandleCors`, trusted headers/rate limiters |
| Routes | `routes/api.php`, `routes/web.php` | Public auth/caregiver routes + `auth:sanctum` & `verified` protected API groups |
| Controllers | `app/Http/Controllers/Api/*`, `Auth/*` | 14 thin API controllers + auth/verification controllers |
| Requests & Resources | `app/Http/Requests/*`, `app/Http/Resources/*` | Input validation (`SubmitAnswersRequest`, `DeleteAccountRequest`, `UpdatePreferencesRequest`, `CreateCaregiverShareRequest`, `SaveHealthProfileSectionRequest`, etc.) & response formatting |
| Job | `app/Jobs/GenerateDailyHealthReportJob.php` | Asynchronous daily AI reflection note saved to `health_reports.note` |
| Domain Services | `app/Services/*` | 31 focused services encapsulating clinical rules, scheduling, privacy filtering, and persistence |
| Models | `app/Models/*` | 13 Eloquent models (`User`, `Organ`, `Question`, `QuestionOption`, `UserAnswer`, `HealthProfile`, `HealthReport`, `HealthReportOrgan`, `OrganScoreHistory`, `AiReport`, `OpenSign`, `SmallStep`, `CaregiverShare`) |
| Prompts | `app/Prompts/*` | `DailyNotePrompt`, `SymptomReportPrompt`, `BurmeseTranslationPrompt` |
| Seeders & Data | `database/migrations/`, `database/seeders/data/` | 27 migrations + idempotent JSON-backed seeders (`organs.json`, `questions.json`, `question_options.json`, `check_in_bank.json`, `check_in_overlay.json`, `check_in_links.json`) |

### 3.2 API controller responsibilities

| Controller | Responsibility |
|---|---|
| `Api/AuthController` | Register, login, logout, profile read/update, password change, avatar upload |
| `Api/MeController` | `/me` user payload (`day_reset_hour`, `privacy_mask_default`, auth flags), language update (`PUT /user/language`), cross-device preference sync (`PUT /user/preferences`) |
| `Api/AccountController` | Personal JSON data export (`GET /account/export`) and permanent account deletion (`DELETE /account`) |
| `Api/CaregiverShareController` | Create/list/revoke hashed share links (`GET/POST /caregiver/shares`, `DELETE /caregiver/shares/{id}`) and public `404`-safe weekly summary (`GET /caregiver/view/{token}`) |
| `Api/CheckInController` | Check-in v3 scheduler & pre-fill (`GET /check-in/today`) and warning preview (`POST /check-in/warnings`) |
| `Api/AnswerController` | Daily check-in submit/edit (`POST/PUT /submit-daily`, `/daily-check`, `/report-status/{id}`, `/retry-report/{id}`) and synchronous symptom submission/lookup |
| `Api/BuildUpController` | Per-organ habit build-up summaries (`GET /organs/build-up` including unsnoozed `open_signs` & sparkline measurements) and per-organ detail (`GET /organs/{organId}/build-up`) |
| `Api/ClinicSummaryController` | 30-day Show-at-Clinic clinical summary (`GET /clinic-summary`) |
| `Api/SmallStepController` | Daily Small Step status/suggestions (`GET /small-step/today`), set goal (`PUT /small-step`), log check-off (`POST /small-step/check`) |
| `Api/OpenSignController` | 30-day doctor-known snooze for chronic non-emergency numeric signs (`POST /open-signs/{id}/snooze`) |
| `Api/HealthProfileController` | Encrypted profile read/save/consent/clear/reminder dismissal |
| `Api/OrganController` | Active organ list and per-organ symptom questions |
| `Api/TrackController` | Symptom report history list (`SymptomHistoryService`), rename, delete |
| `Api/AiTranslationController` | On-demand Burmese translation of symptom reports (`POST /ai-report/{report}/translate`) |

### 3.3 Hard-coded / bank-driven configuration

| Value | Location |
|---|---|
| Organ IDs (`1–16`) | Seeded via `OrganSeeder`; backend reads from `organs` by name, frontend keeps matching order in `src/data/organ.js` |
| Check-in v3 questions, overlays & links | `database/seeders/data/check_in_bank.json`, `check_in_overlay.json`, `check_in_links.json` |
| AI model, URL & timeouts | `config/services.php` (`openrouter`), defaults overridable with `OPENROUTER_*` env vars |
| Snoozeable chronic sign allowlist | `OpenSignService::SNOOZEABLE_CODES` |

---

## 4. Frontend architecture

### 4.1 Structure & Core Files

| Path | Responsibility |
|---|---|
| `src/main.jsx` | Root render (`StrictMode` → `UserProvider` → `OrganProvider` → `App`) + production Service Worker registration (`/sw.js`) |
| `src/App.jsx` | `BrowserRouter` + `React.lazy` code-split route definitions |
| `src/Layout.jsx` | Authenticated app shell (`SideNav`, `TopBar`, `TabBar`, persistent `EN \| မြန်` switcher, `17px`/Large `data-text-size`, `1.85` Burmese line height) |
| `src/context/UserContext.jsx` | Fetches `/api/me`, syncs `day_reset_hour` & session `privacy_mask_default` |
| `src/api/axios.js` | Single Axios client reading `VITE_API_URL`; attaches Sanctum bearer token; clears client data via `clearUserClientData()` and redirects on `401` (except credential endpoints) |
| `src/utils/` | `checkInClock.js` (night-shift clock), `displayPrefs.js` (text size & reminders), `clearUserClientData.js` (shared-phone draft/token/mask wipe), `draftStorage.js`, `completeLogin.js`, `inAppBrowser.js`, `registerDraft.js` |
| `vite/cspPlugin.js` | Injects Content Security Policy (`worker-src 'self'`, `manifest-src 'self'`, `connect-src 'self' <VITE_API_URL origin>`) into production HTML |
| `public/` | `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `favicon.svg`, `apple-touch-icon.png` |

### 4.2 Routes

| Path | Page Component | Access | Shell |
|---|---|---|---|
| `/Landing`, `/Terms`, `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`, `/auth/google/done` | Public auth & info pages | Public | None |
| `/caregiver/:token` | `CaregiverView` | Public (`404`-safe, no auth) | None |
| `/` | `Home` | Private + Verified | `Layout` (Side/Tab nav) |
| `/checkin` | `Countdown` | Private + Verified | `Layout` |
| `/checkin/daily` | `DailyCheckIn` | Private + Verified | `Layout` |
| `/clinic-summary` | `ClinicSummary` | Private + Verified | `Layout` |
| `/health-profile` | `HealthProfile` | Private + Verified | `Layout` |
| `/each-organ/:organId` | `EachOrgan` | Private + Verified | `Layout` |
| `/track`, `/questions/:organId`, `/thanks/:type/:reportId?`, `/trackResult/:reportId` | `TrackSyms`, `Questions`, `Thanks`, `Track` | Private + Verified | `Layout` |
| `/settings`, `/EditProfile` | `Settings`, `EditProfile` | Private + Verified | `Layout` |

### 4.3 Service Worker & Offline Policy (`public/sw.js`)

- Pre-caches the static shell (`/`, `/index.html`, `/manifest.webmanifest`, `/favicon.svg`) and caches `/assets/*` hashed bundles cache-first.
- **Strict privacy boundary:** requests to `/api/*`, non-GET requests, and cross-origin URLs are **never** intercepted or cached by the Service Worker, ensuring sensitive health data stays out of offline Cache Storage and always goes straight to the network.
