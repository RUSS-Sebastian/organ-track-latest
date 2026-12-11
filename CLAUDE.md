# OrganTRACK

Bilingual (English/Burmese) organ-health tracking web app. Users complete a daily check-in v3 questionnaire or a per-organ symptom questionnaire; deterministic rules track per-organ habit build-up (To watch / Helping), open warning signs, and small steps, while OpenRouter writes short non-diagnostic daily reflection notes and symptom guidance. AI output is explicitly "not a medical diagnosis".

## Repository layout

```
organ-track-fe/   React 19 + Vite 7 SPA (React Router 7, Tailwind 4, Axios)  → http://localhost:5173
organ-track-be/   Laravel 12 REST API (PHP 8.2, Sanctum bearer tokens)        → http://127.0.0.1:8000/api
docs/             Project documentation (see index below)
```

Key entry points: `organ-track-be/routes/api.php`, `organ-track-be/app/Http/Controllers/Api/`, `organ-track-be/app/Jobs/GenerateDailyHealthReportJob.php`, `organ-track-fe/src/App.jsx`, `organ-track-fe/src/api/axios.js`.

## Running locally

```bash
cd organ-track-be && php artisan serve        # API
cd organ-track-be && php artisan queue:work   # required for daily reports
cd organ-track-fe && npm run dev              # SPA
```

Checks: `php artisan test` (be), `npm run lint` and `npm run build` (fe).

## Essential rules

- **Read the relevant doc in `docs/` before any substantial change.** Do not load every doc; pick the one that matches the task.
- **The live database is the schema source of truth; only its tables are valid.** The dev DB `organ_track` was built by hand in XAMPP (MariaDB, port 3307). Since 2026-11-20 the migrations mirror it exactly (live constraint names, collations), and `create` migrations skip existing tables. Every schema change needs a migration that keeps that match. Never add tables the DB lacks (e.g. `tracks`) without asking. Check `docs/reference/DATABASE_SCHEMA.md` before touching models or queries.
- **Reference data** (organs, questions, options) is seeded from `organ-track-be/database/seeders/data/*.json`. Never commit full DB dumps: they contain real users' personal and health data.
- **Organ IDs:** the backend reads them from the `organs` table (the daily job matches organs by name). The frontend still hard-codes IDs 1–16 in `organ-track-fe/src/data/organ.js`; keep that file in sync with the seeded organs.
- Google sign-in uses session-based Socialite: its two browser routes (`/auth/google/redirect`, `/auth/google/callback`) are in `routes/web.php`, the JSON routes (`/api/auth/google/exchange`, `/complete`) in `routes/api.php`. The SPA finishes on `/auth/google/done`. Needs `SESSION_DRIVER=file` and the `GOOGLE_*` env vars (`docs/guides/SETUP_AND_DEVELOPMENT.md`). Issue API tokens only through `AuthTokenService`.
- Protected endpoints go inside the `auth:sanctum` group and must scope data with `Auth::id()`. There are no roles.
- Frontend calls go through `src/api/axios.js` only. Its interceptor attaches the bearer token from `localStorage["token"]`, calls `clearUserClientData()` on any 401 (except credential endpoints), and sends the user to `/login`. Do not add `Authorization` headers by hand. The base URL comes from `VITE_API_URL`.
- UI text is bilingual through inline `translations` objects and `user.language_preference` (`Eng`/`Bur`). New UI strings need both languages.
- AI calls are server-side only and go through `App\Services\OpenRouterClient`, which reads key, URL, model and timeouts from `config('services.openrouter')` (never `env()` in app code). Prompts live in `app/Prompts/`. Never expose secrets or `.env` values in code, docs or logs.
- Keep controllers thin. Business logic lives in `app/Services/` (`AccountService`, `CaregiverShareService`, `DailyCheckInService`, `SymptomReportService`, `SymptomRedFlagRules`, `SymptomHistoryService`, `AiTranslationService`, `CheckInScheduleService`, `CheckInAnswerParser`, `NumericWarningService`, `PregnancyWeeks`, `OpenSignService`, `WarningFactory`, `HabitLinks`, `HabitBuildUpService`, `SmallStepService`, `ClinicSummaryService`, `AiReportService`, `OpenRouterClient`, `GoogleAuthService`, `AuthTokenService`, `OrganScoreService` legacy fallback), input checks in `app/Http/Requests/`, response shaping in `app/Http/Resources/`. Do not call one controller from another.
- **Daily check-in questions** (v3, since 2026-12-07) come from the seeded bank (`check_in_bank.json` + `check_in_overlay.json`, design in `docs/archive/superpowers/specs/2026-12-06-question-delivery-v3-design.md`). Never make a warning level less cautious than the bank states, and never show an all-clear from empty or "Not sure" answers. No clinician has reviewed the bank or the Burmese yet.
- **Results are habit build-up, never scores or grades** (since 2026-12-07, design in `docs/archive/superpowers/specs/2026-12-07-habit-build-up-results-design.md`). Organ links live in `check_in_links.json` and must match the bank. Never show an all-clear without enough answers, and never advise drinking water.
- Distinguish verified behavior from assumptions; several known defects are listed in `docs/reference/FEATURES_AND_USER_FLOWS.md`.

## Documentation index

See [`docs/README.md`](docs/README.md) for the full folder overview.

| Document | Read it when you need… |
|---|---|
| `README.md` | A quick human-oriented introduction and quick start |
| `docs/reference/PROJECT_OVERVIEW.md` | Purpose, users, modules, business concepts (scores, statuses, tracks) |
| `docs/reference/FEATURES_AND_USER_FLOWS.md` | End-to-end behavior of a feature, its rules, edge cases and known defects |
| `docs/reference/SYSTEM_DESIGN.md` | High-level system design overview (stack, features, API, DB, flows, gaps) |
| `docs/reference/ARCHITECTURE.md` | Layers, routes, state management, request lifecycle, data flows, directory map |
| `docs/reference/DATABASE_SCHEMA.md` | Tables, columns, keys, ER diagram, migration vs. live-DB drift |
| `docs/reference/API_DOCUMENTATION.md` | Exact endpoint contracts (params, bodies, responses, errors) |
| `docs/reference/AUTHENTICATION_AND_AUTHORIZATION.md` | Sanctum token flow, Google sign-in, CSP, guards, ownership checks, security notes |
| `docs/guides/SETUP_AND_DEVELOPMENT.md` | Environment variables, DB provisioning, commands, troubleshooting |
| `docs/guides/WINDOWS_SETUP_GUIDE.md` | Step-by-step zero-to-running Windows install guide + `.env` / `git pull` checklist |
| `docs/guides/TESTING_GUIDE.md` | Test tooling, current results, gaps, scenarios to cover |
| `docs/reference/TECHNICAL_DECISIONS.md` | Why things are built the way they are, and open questions |
| `docs/reviews/FUTURE_WORK.md` | Removed or deferred features and their rebuild plans (currently the Report Store) |
| `docs/guides/USER_GUIDE.md` | Plain-English, non-technical step-by-step guide to using OrganTRACK |
| `docs/reviews/SYSTEM_REVIEW_AND_STRATEGY_2026-12.md` | Dec 2026 multi-perspective system audit, Old-vs-New pros/cons, weaknesses, and prioritized roadmap |
| `docs/reviews/CLINICIAN_AND_BURMESE_REVIEW_CHECKLIST.md` | Release-readiness checklist for clinician sign-off on provisional warning rules and native Burmese review |
| `docs/reviews/CLINICIAN_REVIEW_CATALOG.md` | Auto-generated side-by-side EN/MM catalog of all check-in cards, warnings, and habit links (`organ-track-be/scripts/generate-clinician-catalog.php`) |
| `docs/reviews/research/` | Researched bilingual check-in question bank (`check-in-questions.md`), cited sources (`check-in-questions-sources.md`), and independent check report (`check-in-questions-check-report.md`) — draft only, not yet doctor- or native-speaker-approved |

`docs/archive/` (`Daily-Habit-Submission-Proess-new -Architecture.md`, `CLAUDE_FINAL_REVIEW_PLAN.md`, `PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md`, `PROJECT_ANALYSIS_AND_ROADMAP.md`, and `superpowers/`) holds superseded or completed historical docs; prefer the documents above when they conflict.
