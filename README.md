# OrganTRACK

OrganTRACK is a bilingual (English / Burmese) web application built especially for everyday and older-adult users in Myanmar to track daily lifestyle habits, health measurements, and per-organ symptoms. Daily check-ins map habits cleanly to 15 organs (**To watch / Helping** habit build-up — never diagnostic scores) alongside deterministic clinical warning checks, an optional encrypted Health Profile, a printable 30-day **Show-at-Clinic** doctor summary, a daily **"One Small Step"** habit loop, and privacy-safe **Caregiver / Family Helper** sharing links.

> **Not a medical diagnosis.** The app and every AI prompt explicitly state that outputs are wellness and self-tracking guidance only — not a medical diagnosis.

---

## Key features

| Feature | Status | Summary |
|---|---|---|
| Account registration, verification & Google sign-in | Implemented | Email/password signup with verification links, Sanctum bearer tokens (7-day expiry, keep-5-newest pruning), forgot/reset password, Google OAuth + Socialite PKCE |
| Optional encrypted Health Profile | Implemented | Multi-step encrypted health context (Body with Myanmar `ft/in` & `lb` defaults + Age/Birth Year sync, Conditions, Medicines with details & `[No]`, Operations, Allergies, Pregnancy & Menopause, Family history, Readings) with explicit consent |
| Daily check-in v3 & habit build-up | Implemented | Seeded question bank (`check_in_bank.json` + `check_in_overlay.json`), same-day edit (`PUT /submit-daily`), numeric BP/glucose/HbA1c/weight/waist checks, gestational week rules, mood screening, measurement sparklines, 7-day improvement badges, and an async queued AI daily reflection note |
| Deterministic warnings & open signs | Implemented | Immediate warning banners for red-flag answers and 3-day dengue post-fever watches (`user_open_signs`) with 30-day doctor-known snooze for chronic numeric trends |
| One Small Step daily habit loop | Implemented | Picks one concrete habit step (from watched habits or universal presets) with 7-day check-off streaks (`user_small_steps`) |
| 30-day Show-at-Clinic summary (`/clinic-summary`) | Implemented | Printer-friendly OPD/clinic summary with Privacy Mask unmask confirmation, typed medicines, measurement trends, recent warnings, and habits |
| Caregiver / Family Helper mode | Implemented | 1-tap bilingual weekly Viber/Messenger text copy + revocable, SHA-256-hashed, expiring (`/caregiver/:token`) read-only links that never leak private conditions, medicines, or raw sign details |
| Symptom tracking | Implemented | Single-organ symptom questionnaires (with explicit `Not sure`, no auto-advance, deterministic red-flag floors, fluid-advice ban, and rename/delete history + on-demand Burmese AI translation) |
| Senior accessibility & offline PWA | Implemented | `17px`/`18px` base & Normal/Large text sizing, `1.85` Burmese script line height, Home organ filter (`All \| To watch \| Helping`), opt-in daily check-in reminders, night-shift day reset hour, Web App Manifest, and network-only-API Service Worker |
| Cross-device sync, data export & deletion | Implemented | Server-synced `day_reset_hour` & `privacy_mask_default`, downloadable JSON export (`GET /api/account/export`), permanent self-service deletion (`DELETE /api/account`), and full client draft cleanup on logout |

For step-by-step product rules and flows, see [docs/reference/FEATURES_AND_USER_FLOWS.md](docs/reference/FEATURES_AND_USER_FLOWS.md).

---

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, React Router 7, Tailwind CSS 4, Axios, GSAP, `lucide-react`, `date-fns`, PWA (`manifest.webmanifest`, `public/sw.js`) |
| Backend | Laravel 12 (PHP ^8.2), Laravel Sanctum 4, Laravel Socialite 5 |
| Database | MySQL-compatible / MariaDB (local dev via XAMPP; automated tests on SQLite) |
| Background work | Laravel database queue (`php artisan queue:work`) for asynchronous daily reflection notes |
| AI | OpenRouter Chat Completions API, called server-side only via `App\Services\OpenRouterClient` |

Verified dependency versions and layer details are listed in [docs/reference/ARCHITECTURE.md](docs/reference/ARCHITECTURE.md#2-technology-stack-verified-versions).

---

## Architecture at a glance

```mermaid
flowchart LR
    U[Browser / PWA] --> FE["organ-track-fe<br/>React SPA (Vite, :5173)"]
    FE -- "REST + Bearer token<br/>(SW bypasses /api/)" --> BE["organ-track-be<br/>Laravel API (:8000/api)"]
    BE --> DB[(MariaDB / MySQL)]
    BE -- "dispatch job" --> Q[["jobs table<br/>(database queue)"]]
    W["Queue worker<br/>php artisan queue:work"] --> Q
    W --> AI[OpenRouter API]
    BE -- "symptom reports & Burmese translation" --> AI
```

The repository holds two independent applications plus documentation and CI:

```
OrganTRACK/
├── organ-track-fe/   React single-page application + unit tests
├── organ-track-be/   Laravel REST API, rules engine, queue job, PHPUnit tests
├── docs/             Architecture, DB schema, API contracts, safety checklists & guides
└── .github/          GitHub Actions CI (PHPUnit, ESLint, node --test, Vite build)
```

---

## Quick start

Prerequisites: PHP 8.2+, Composer, Node.js 20.19+/22+ and npm, MySQL/MariaDB, and an OpenRouter API key.

```bash
# 1. Backend
cd organ-track-be
composer install
cp .env.example .env            # configure DB_*, OPENROUTER_API_KEY, SESSION_DRIVER=file
php artisan key:generate
php artisan migrate --seed        # creates tables + organs, question banks, and test user
php artisan db:seed --class=CheckInQuestionSeeder   # seeds v3 check-in bank & overlay
php artisan storage:link
php artisan serve               # http://127.0.0.1:8000

# 2. Queue worker (second terminal — required for daily reflection notes)
cd organ-track-be
php artisan queue:work --timeout=300

# 3. Frontend (third terminal)
cd organ-track-fe
npm install
npm run dev                     # http://localhost:5173
```

Checks:
- Backend tests: `cd organ-track-be && php artisan test`
- Frontend checks: `cd organ-track-fe && npm run lint && npm test && npm run build`

See [docs/guides/WINDOWS_SETUP_GUIDE.md](docs/guides/WINDOWS_SETUP_GUIDE.md) for a step-by-step **Windows from-scratch** walkthrough, or [docs/guides/SETUP_AND_DEVELOPMENT.md](docs/guides/SETUP_AND_DEVELOPMENT.md) for environment variable details, Google OAuth setup, MariaDB migration rules, and troubleshooting.

---

## Documentation

Browse the full organized index in [docs/README.md](docs/README.md), or jump directly to a guide or reference below:

| Document | What it covers |
|---|---|
| [Project overview](docs/reference/PROJECT_OVERVIEW.md) | Purpose, users, modules, business concepts (v3 habit build-up, open signs, small steps, caregiver shares) |
| [Features and user flows](docs/reference/FEATURES_AND_USER_FLOWS.md) | Every feature end to end: UI, API, data, rules, edge cases |
| [System design](docs/reference/SYSTEM_DESIGN.md) | High-level system design overview (stack, features, API, DB, flows, gaps) |
| [Architecture](docs/reference/ARCHITECTURE.md) | System layers, routes, services, PWA cache rules, directory structure |
| [Database schema](docs/reference/DATABASE_SCHEMA.md) | Live MariaDB tables, columns, keys, ER diagram, migration history |
| [API documentation](docs/reference/API_DOCUMENTATION.md) | All API endpoints with exact request/response schemas and errors |
| [Authentication and authorization](docs/reference/AUTHENTICATION_AND_AUTHORIZATION.md) | Sanctum tokens, email verification, Google PKCE flow, CSP, ownership checks |
| [Windows setup guide](docs/guides/WINDOWS_SETUP_GUIDE.md) | Step-by-step setup from a clean Windows PC (Git, XAMPP/PHP/MariaDB, Composer, Node, `git clone` & `git pull`) |
| [Setup and development](docs/guides/SETUP_AND_DEVELOPMENT.md) | Onboarding, environment variables, commands, deployment checklist, troubleshooting |
| [Testing guide](docs/guides/TESTING_GUIDE.md) | Test tooling, verified counts (`php artisan test`, `npm test`, `eslint`, browser QA), gaps |
| [Technical decisions](docs/reference/TECHNICAL_DECISIONS.md) | Decision records from initial architecture through Phase 3A |
| [Clinician & Burmese review checklist](docs/reviews/CLINICIAN_AND_BURMESE_REVIEW_CHECKLIST.md) | Sign-off status & clinical/Burmese items needing human review before public launch |
| [User guide](docs/guides/USER_GUIDE.md) | Non-technical, plain-English walkthrough of the application |

Historical notes and completed Nov–Dec 2026 specs/plans are kept in [docs/archive/](docs/archive/).
