# Technical Decisions

Decision records reconstructed from the code, configuration, existing design notes and Git history.

**Rules used in this document**

- Each decision cites its **evidence**.
- **Reasoning** is recorded only when a document or commit states it. Otherwise it is marked **❓ Unknown (needs clarification)**. Nothing is guessed.
- Status: **Active** (in force), **Superseded**, or **In progress**.

Older notes referenced as evidence:
- `docs/Daily-Habit-Submission-Proess-new -Architecture.md` (added 2026-07-10/12, "new system architecture").
- `docs/SYSTEM_DESIGN.md` (added 2026-07-10). Parts of it are now out of date (it lists AI models, a `/ai` route and an `AiTest.jsx` page that no longer exist, and a SQLite default that the dev setup does not use).

---

## Summary

| # | Decision | Status | Reasoning documented? |
|---|---|---|---|
| TD-01 | Separate React SPA and Laravel API in one repository | Active | ❓ No |
| TD-02 | Sanctum personal access tokens (bearer) for API auth | Active | ❓ No |
| TD-03 | 7-day per-token expiry | Active | ❓ No |
| TD-04 | MySQL/MariaDB as the working database | Active | ❓ No |
| TD-05 | Server-side AI through OpenRouter, using free-tier models | Active | Partly |
| TD-06 | Asynchronous daily report generation with a queued job | Active | ✅ Yes |
| TD-07 | Database queue driver | Active | Partly |
| TD-08 | Client polling with simulated progress (Report Bubble) | Active | ✅ Yes |
| TD-09 | Store full AI JSON per organ plus a separate score history table | Active | ❓ No |
| TD-10 | Score continuity: ±2/day and 0–100, asked in the AI prompt and enforced by the job (default 75) | Active | ❓ No |
| TD-11 | Bilingual content in paired `_en` / `_mm` columns; inline UI translations | Active | ❓ No |
| TD-12 | User-local dates from a client-supplied timezone | Active | ❓ No |
| TD-13 | Questionnaire drafts in `localStorage` | Active | ❓ No |
| TD-14 | Symptom reports generated synchronously | Active | ❓ No |
| TD-15 | Organ IDs hard-coded in the frontend (the backend reads the table) | Active | ❓ No |
| TD-16 | Part of the schema maintained outside migrations | Active (practice) | ❓ No |
| TD-17 | `tracks` table superseded by `ai_reports` | Superseded | ❓ No |
| TD-18 | Report Store built UI-first with mock data | In progress | ❓ No |

---

## TD-01: Separate React SPA and Laravel API in one repository

| | |
|---|---|
| **Decision** | Two independent applications, `organ-track-fe` (React + Vite) and `organ-track-be` (Laravel), versioned in one Git repository |
| **Context** | The first commit (2026-02-13) is "Initial commit: add frontend and backend folders" |
| **Reasoning** | ❓ Unknown |
| **Alternatives** | Not documented (for example a Laravel + Inertia monolith, or separate repositories) |
| **Consequences** | CORS configuration needed (`config/cors.php`); API URL hard-coded in the SPA; two dependency trees and two dev servers; the backend still contains unused Laravel front-end scaffolding (`resources/`, `vite.config.js`, `package.json`) |
| **Evidence** | Repository layout; Git history |

## TD-02: Sanctum personal access tokens for API authentication

| | |
|---|---|
| **Decision** | Authenticate with Sanctum **bearer tokens** stored in `localStorage`, not Sanctum's cookie-based SPA mode |
| **Context** | `AuthController::login` calls `createToken`. In `bootstrap/app.php` the import of `EnsureFrontendRequestsAreStateful` is commented out, which suggests cookie mode was considered or tried |
| **Reasoning** | ❓ Unknown |
| **Alternatives** | Sanctum SPA cookie authentication (suggested by the commented import); JWT packages were not used |
| **Consequences** | The token is attached by an Axios interceptor, which also logs the user out on 401 (since 2026-11-20); the token is exposed to scripts (XSS risk); no CSRF handling needed. See [AUTHENTICATION_AND_AUTHORIZATION.md](AUTHENTICATION_AND_AUTHORIZATION.md) |
| **Evidence** | `AuthController.php`, `bootstrap/app.php`, `src/pages/Login.jsx` |

## TD-03: 7-day per-token expiry

| | |
|---|---|
| **Decision** | Each login token expires 7 days after creation; the global Sanctum `expiration` stays `null` |
| **Reasoning** | ❓ Unknown |
| **Consequences** | Users are logged out server-side after 7 days, but the SPA does not detect this (no 401 handling) |
| **Evidence** | `createToken('api-token', [], now()->addDays(7))`; `config/sanctum.php` |

## TD-04: MySQL/MariaDB as the working database

| | |
|---|---|
| **Decision** | The application runs on MySQL-compatible storage (local MariaDB 10.4 on port 3307) rather than Laravel's default SQLite |
| **Context** | `.env.example` and `config/database.php` still default to `sqlite`; the local `.env` uses `mysql`. A `database/database.sqlite` file exists locally (git-ignored) |
| **Reasoning** | ❓ Unknown. The older architecture note mentions "Development (XAMPP / local)", which indicates the tooling but not the reason |
| **Consequences** | Live-only features (MariaDB JSON `CHECK` constraints, unique keys created by hand) are not reproduced by migrations; tests run on SQLite and may behave differently |
| **Evidence** | `.env` (keys only), `.env.example`, `php artisan migrate:status`, live `SHOW CREATE TABLE` |

## TD-05: Server-side AI through OpenRouter, using free-tier models

| | |
|---|---|
| **Decision** | All AI calls are made by the backend over HTTP to OpenRouter's Chat Completions API, with prompts that require JSON-only output |
| **Context** | The model was changed several times. Git history and older notes reference `stepfun/step-3.5-flash:free`, `openrouter/owl-alpha` and `tencent/hy3:free`; the current code uses `inclusionai/ling-3.0-flash:free` in all three call sites |
| **Reasoning** | Keeping the key server-side is consistent with the "Hardcoded API key … exposed in browser" issue recorded in `SYSTEM_DESIGN.md` §13 (an `AiTest.jsx` page that has since been removed). Reasons for choosing OpenRouter, free models, and each model change: ❓ Unknown |
| **Alternatives** | A client-side SDK (`@openrouter/sdk` is still listed in the frontend `package.json` but unused) |
| **Consequences** | Results depend on free-model availability and output quality; the AI JSON is parsed defensively (fence stripping, truncation check); since 2026-11-20 one `OpenRouterClient` holds the call and parsing, settings come from `config('services.openrouter')` (safe with config caching), and prompts are in `app/Prompts/` |
| **Evidence** | `OpenRouterClient.php`, `config/services.php`, `app/Prompts/`, `git log -S` on model names |

## TD-06: Asynchronous daily report generation with a queued job

| | |
|---|---|
| **Decision** | `POST /submit-daily` saves the answers, creates a `pending` `health_reports` row and dispatches `GenerateDailyHealthReportJob`; the AI call happens in a queue worker |
| **Context** | Introduced July 2026 (migrations `2026_07_11_*`; "new system architecture" commit). The previous synchronous implementation was deleted on 2026-11-20 (it remains in git history) |
| **Reasoning** (documented) | From the architecture note: the synchronous flow took "2–3 min" with a "~50%" success rate and "No retries"; the asynchronous flow returns instantly and gains automatic retries |
| **Alternatives** (documented) | The previous synchronous request–response flow |
| **Consequences** | A queue worker is mandatory; new `status` and `job_params` columns; retry endpoint; client polling (TD-08). Since 2026-11-20 the job saves in one transaction with `updateOrCreate`, skips already completed reports, has a 280 s timeout, and the database queue's `retry_after` is 300 s (was 90 s). A duplicate same-day submission returns **409 Conflict** (implemented 2026-11-20) |
| **Evidence** | `Jobs/GenerateDailyHealthReportJob.php`, `Services/DailyCheckInService.php`, `AnswerController::submitDaily/reportStatus/retryReport`, architecture note §1, §3 |

## TD-07: Database queue driver

| | |
|---|---|
| **Decision** | `QUEUE_CONNECTION=database` (`jobs`, `failed_jobs` tables) |
| **Reasoning** | Partly documented: the architecture note lists `database` for development and recommends **Redis + Supervisor** for production. The reason for that split is not stated |
| **Consequences** | No extra infrastructure in development; no production setup exists yet |
| **Evidence** | `.env`, `config/queue.php`, architecture note §10 |

## TD-08: Client polling with simulated progress (Report Bubble)

| | |
|---|---|
| **Decision** | A globally mounted `ReportBubble` polls `GET /report-status/{id}` every 3 s and shows simulated progress (random increments up to 90 %, then a jump to 100 % on completion). The pending ID is kept in `localStorage` |
| **Reasoning** (documented) | "Frontend does NOT know real AI progress. It fakes progress for smooth UI, polls backend for real status." |
| **Alternatives** | Not documented (for example WebSockets or broadcasting; `BROADCAST_CONNECTION=log`) |
| **Consequences** | Survives reloads; adds polling load; progress is not real. At login, `utils/reportUtils.js` checks that a stored report ID belongs to the new user |
| **Evidence** | `components/ReportBubble.jsx`, architecture note §5 |

## TD-09: Full AI JSON per organ plus a separate score history table

| | |
|---|---|
| **Decision** | Each daily organ result is stored twice: the whole AI object in `health_report_organs.ai_response` (JSON) and the score in `organ_score_histories` |
| **Reasoning** | ❓ Unknown |
| **Consequences** | Charts and "previous score" lookups use a simple indexed table; detail screens read the flexible JSON; both copies are written in one transaction (since 2026-11-20), so they no longer diverge after partial failures |
| **Evidence** | `GenerateDailyHealthReportJob::handle`, `OrganChartController`, `OrganReportController` |

## TD-10: Score continuity enforced by the AI prompt

| | |
|---|---|
| **Decision** | The daily prompt passes the previous scores and instructs the model to change each score by at most ±2 within 0–100; missing history defaults to 75 |
| **Reasoning** | ❓ Unknown (the intent appears to be smooth trends, but this is not documented) |
| **Consequences** | Since 2026-11-20 the job also enforces the rule: scores are rounded and kept within previous ±2 and 0–100, a non-numeric score keeps the previous one, and a missing organ makes the attempt fail and retry. Question-option `score` values in the DB are not used in any calculation |
| **Evidence** | Prompt in `GenerateDailyHealthReportJob`, `Services/OrganScoreService` |

## TD-11: Bilingual content storage and UI translation

| | |
|---|---|
| **Decision** | Question/option text is stored as `*_en` / `*_mm` column pairs; UI strings live in per-component `translations` objects keyed by `en` / `mm` (or `my`); the user preference is stored as `Eng` / `Bur` |
| **Reasoning** | ❓ Unknown |
| **Alternatives** | Not documented (for example react-i18next or translation tables) |
| **Consequences** | Adding a language means schema changes and edits to every component; three different language codes are used (`Bur`, `mm`, `my`); AI output is English only |
| **Evidence** | Migrations for `questions`/`question_options`; `MeController::updateLanguage`; components |

## TD-12: User-local dates from a client-supplied timezone

| | |
|---|---|
| **Decision** | Submissions include `timezone` (from `Intl.DateTimeFormat`); the server computes `answered_date` / `report_date` in that zone. `/daily-check` takes the client's `today` |
| **Reasoning** | ❓ Unknown |
| **Consequences** | "Today" follows the user's clock. However, chart periods (`OrganChartController`) use the server date (UTC), and `config/app.php` hard-codes `UTC`, so dates near midnight may be inconsistent |
| **Evidence** | `Questions.jsx`, `AnswerController`, `OrganChartController` |

## TD-13: Questionnaire drafts in `localStorage`

| | |
|---|---|
| **Decision** | Answers in progress are saved client-side per user and organ (`draft_daily_user_{id}`, `draft_organ_{organId}_user_{id}`); daily drafts expire at local midnight |
| **Reasoning** | ❓ Unknown |
| **Consequences** | No server storage or API; drafts are per device and survive logout |
| **Evidence** | `pages/Questions.jsx`, `utils/draftStorage.js` |

## TD-14: Symptom reports generated synchronously

| | |
|---|---|
| **Decision** | `POST /submit-and-generate-report` calls the AI inside the HTTP request and returns the report ID |
| **Reasoning** | ❓ Unknown. TD-06 moved only the daily flow to a queue |
| **Consequences** | The user waits for the AI; a failed AI call still creates a report with empty content |
| **Evidence** | `Services/SymptomReportService.php` |

## TD-15: Organ IDs hard-coded in the frontend

| | |
|---|---|
| **Decision** | IDs 1–16 are fixed by seeder order. Until 2026-11-20 they were also duplicated in an `$organMap` in the backend; the backend now reads them from the `organs` table, and only `src/data/organ.js` (frontend) still hard-codes them |
| **Reasoning** | ❓ Unknown |
| **Consequences** | Re-seeding or reordering organs breaks the frontend's organ pages and navigation; the AI's organ names must match the `organs.name` values (case-insensitive) |
| **Evidence** | `OrganSeeder.php`, `Jobs/GenerateDailyHealthReportJob.php`, `data/organ.js` |

## TD-16: The live database is the schema source of truth; migrations mirror it

| | |
|---|---|
| **Decision** | The XAMPP database `organ_track` defines the valid schema ("only tables in the database are valid", project owner, 2026-11-20). Since 2026-11-20 the migrations and seeders reproduce it exactly |
| **Context** (confirmed by the project owner) | The development database was created directly in XAMPP (MariaDB) and connected through `.env`; it was not built by running the migrations. Only the July 2026 migrations had been run against it |
| **Reasoning** | ❓ Why the database was originally built in XAMPP rather than through migrations is not documented |
| **Consequences** | New environments can be built with `migrate --seed`. `create` migrations skip existing tables, so the dev DB only records them. From now on, schema changes must go through migrations |
| **Evidence** | Owner statements (2026-11-20); schema diff of a fresh build against `organ_track` (identical). See [DATABASE_SCHEMA.md §5](DATABASE_SCHEMA.md#5-migrations-vs-live-database) |

## TD-17: `tracks` superseded by `ai_reports`

| | |
|---|---|
| **Decision** | Symptom history moved from the original `tracks` table to `ai_reports` (the UI and API still call them "tracks"). The `tracks` table is invalid; its migration was removed on 2026-11-20 at the owner's request |
| **Reasoning** | ❓ Unknown |
| **Consequences** | All `tracks` code (migration, `Track` model, `TrackFactory`, `GET /me/organs`) was removed on 2026-11-20 |
| **Evidence** | `TrackController` uses `AiReport`; the removed `MeController::organs` used `Track` |

## TD-19: Burmese AI text is translated on demand and saved with the report

| | |
|---|---|
| **Decision** | (2026-11-22) The AI keeps writing English. A Burmese copy is made only when a reader first asks for it (`AiTranslationService`) and is stored in the report's own `ai_response` JSON under `mm` |
| **Reasoning** | Asking the daily scoring prompt for both languages would roughly double its output. A cut-off reply fails the whole daily report, so that risk was not taken. On demand also covers every existing report, costs nothing for reports nobody reads in Burmese, and needs no schema change. Replies are accepted only with the same keys and list sizes, and only if the text is mostly Myanmar script. That check catches gibberish but **not** a wrong translation, so the UI labels it as an AI translation |
| **Consequences** | The first Burmese view of a report waits for one AI call. The translation model is configured separately (`OPENROUTER_TRANSLATION_MODEL`) because many models cannot write Burmese. A Burmese speaker should review samples |
| **Evidence** | `app/Services/AiTranslationService.php`, `app/Prompts/BurmeseTranslationPrompt.php`, `tests/Feature/BurmeseTranslationTest.php` |

---

## TD-18: Report Store built UI-first with mock data

| | |
|---|---|
| **Decision** | The date-range Report Store screens were built with hard-coded/simulated data while the backend endpoint was unfinished |
| **Reasoning** | ❓ Unknown |
| **Consequences** | **Removed 2026-12-05.** The mock UI, endpoint, prompt and unused model were deleted; the rebuild plan (30-day doctor summary) is in [FUTURE_WORK.md](FUTURE_WORK.md#report-store-date-range-health-analysis) |
| **Evidence** | Formerly `components/TrackReport.jsx`, `pages/ReportDetails.jsx`, `HealthAnalysisController.php` (deleted) |

---

## Open questions for the team

1. Why bearer tokens rather than Sanctum's SPA cookie mode (TD-02)?
2. Which AI model is the intended long-term choice, and is a paid model planned (TD-05)?
3. ~~Should the backend enforce the ±2 daily score limit (TD-10)?~~ Enforced since 2026-11-20 with the owner's approval. Why ±2 was chosen is still undocumented.
4. ~~Should the XAMPP schema be turned into migrations and seeders (TD-16)?~~ Done 2026-11-20.
5. ~~Should the legacy `tracks` code be removed (TD-17)?~~ Done 2026-11-20.
6. ~~What is the intended design and timeline for the Report Store (TD-18)?~~ Resolved 2026-12-05: the incomplete code was removed and the rebuild plan is recorded in [FUTURE_WORK.md](FUTURE_WORK.md#report-store-date-range-health-analysis).
7. ~~Should changing the password require the **current** password?~~ Resolved 2026-11-26: password updates moved to `PUT /api/profile/password`, which requires `current_password`, enforces complexity rules and `different:current_password`, rate-limits attempts (`5/min` per user), and revokes other tokens; `PUT /api/profile` now prohibits `password`.
