# Technical Decisions

Decision records reconstructed from the code, configuration, design specs, and Git history through **2026-12-10** (Phase 3A).

**Conventions:**
- Each decision cites its **evidence**.
- Status: **Active** (in force), **Superseded**, or **Retired**.

---

## Summary

| # | Decision | Status |
|---|---|---|
| TD-01 | Separate React SPA and Laravel API in one repository | Active |
| TD-02 | Sanctum personal access tokens (bearer) with keep-5-newest pruning | Active |
| TD-03 | 7-day per-token expiry + daily pruning | Active |
| TD-04 | MariaDB/MySQL as working DB; SQLite in-memory in PHPUnit | Active |
| TD-05 | Server-side AI through `OpenRouterClient` using `config()` | Active |
| TD-06 | Asynchronous daily AI reflection note via database queue | Active |
| TD-07 | Database queue driver (`jobs` / `failed_jobs`) | Active |
| TD-08 | Global simulated `ReportBubble` polling | **Retired** (2026-12-10) |
| TD-09 | Per-organ numeric score tables (`organ_score_histories`) & score endpoints | **Superseded / Retired** (2026-12-07 – 2026-12-10) |
| TD-10 | Score continuity (±2/day, default 75) | **Superseded** (replaced by rule-based Habit Build-Up) |
| TD-11 | Bilingual content (`*_en`/`*_mm` DB pairs + inline UI translation objects) | Active |
| TD-12 | Client-supplied timezone + configurable night-shift day-reset hour | Active |
| TD-13 | Drafts in `localStorage` wiped completely on logout/reset/401/delete | Active (updated 2026-12-10) |
| TD-14 | Symptom reports generated synchronously per organ | Active |
| TD-15 | Organ IDs `1–16` fixed across seeders and `src/data/organ.js` | Active |
| TD-16 | Live MariaDB is the schema source of truth; guarded migrations mirror it | Active |
| TD-17 | `tracks` table superseded by `ai_reports` | Superseded |
| TD-18 | Report Store mock UI deleted; rebuilt as `/clinic-summary` | Superseded |
| TD-19 | On-demand Burmese AI translation saved inside `ai_response.mm` | Active |
| TD-20 | Check-in v3 rules-only Habit Build-Up (**To watch / Helping**, never grades) | Active |
| TD-21 | Deterministic clinical red-flag triage + strict water-advice ban | Active |
| TD-22 | Persistent `user_open_signs` + 30-day doctor-known chronic snooze allowlist | Active |
| TD-23 | Encrypted Health Profile (`APP_KEY`) + consent isolation | Active |
| TD-24 | Revocable SHA-256 Caregiver Shares returning `404` (never `401`) on invalid links | Active |
| TD-25 | Lightweight PWA with network-only-API Service Worker | Active |
| TD-26 | Cross-device preference sync (`day_reset_hour`, `privacy_mask_default`) on `users` | Active |
| TD-27 | Self-service JSON export (`GET /account/export`) & verified deletion (`DELETE /account`) | Active |

---

## Core Architecture & Legacy Evolution (TD-01 – TD-19)

### TD-01 – TD-07: Decoupled React + Laravel API, Sanctum Tokens & OpenRouter Queue
- **`organ-track-fe` + `organ-track-be` (TD-01):** Two decoupled apps in one repository over JSON REST + `VITE_API_URL`.
- **Sanctum Bearer Auth (TD-02, TD-03):** `AuthTokenService` issues 7-day tokens and prunes tokens above the 5 newest per user. Daily console schedule (`routes/console.php`) runs `sanctum:prune-expired --hours=24` and `cache:prune-expired`. On `401`, Axios clears client data (`clearUserClientData()`) and redirects to `/login`.
- **Database Strategy (TD-04, TD-16):** Production/dev runs MariaDB (`mysql` driver). Every schema change uses a migration (`Schema::hasTable` / `Schema::hasColumn` guarded where needed); tests run rapidly on SQLite in-memory.
- **OpenRouter & Queued Daily Notes (TD-05, TD-06, TD-07):** Every AI call goes through `App\Services\OpenRouterClient` using `config('services.openrouter')` (safe under `config:cache`). Daily reflection notes run asynchronously via `GenerateDailyHealthReportJob` on `QUEUE_CONNECTION=database`; `DailyCheckInService::revise` (`PUT /api/submit-daily`) allows same-day revision without duplicate reports (`POST` returns `409`).

### TD-08 & TD-09 & TD-10: Retired Score Endpoints & `<ReportBubble />`
- **Status:** **Retired** between 2026-12-07 and 2026-12-10.
- Check-in v3 replaced AI-assigned numeric organ scores (`Good / Moderate / Needs Attention`) with rule-based **Habit Build-Up** (TD-20). Daily reports no longer read or store `formattedQA` in `job_params`/`jobs`. In Phase 3A (2026-12-10), `<ReportBubble />`, `pendingReportId` plumbing, and the unused v1 score/chart endpoints (`/latest-organ-status`, `/organ-chart/*`, `/organ-report*`, `/organ-report-specific/*/translate`) were deleted (`GET /report-status/{id}`, `POST /retry-report/{id}`, and `POST /ai-report/{report}/translate` remain active).

### TD-11 – TD-15 & TD-17 – TD-19: Localization, Clocks, Draft Hygiene & On-Demand Translation
- **Bilingual Copy (TD-11):** Database banks pair `*_en` / `*_mm` columns; UI strings live in bilingual component objects toggled by `user.language_preference` (`Eng` / `Bur`). Burmese AI translations of symptom reports generate on demand via `AiTranslationService` and cache into `ai_response.mm` (TD-19).
- **User Clocks & Draft Hygiene (TD-12, TD-13):** Check-in dates resolve in the user's client timezone (`±1` day server clamp on write/snooze endpoints) shifted by `user.day_reset_hour` (`0/4/6/12`). Questionnaire drafts live in `localStorage` for offline resilience, and **`clearUserClientData()`** (Phase 3A) wipes all `draft_organ_*`, `draft_daily_user_*`, `checkin-v3-draft-*`, `privacyMask`, and `token` keys on logout, `401`, reset, and deletion to protect shared family phones.
- **Organ IDs (TD-15):** Seeded `organs` rows (`1–16`) stay aligned with `organ-track-fe/src/data/organ.js`.
- **Symptom Tracking & Clinic Summary (TD-14, TD-17, TD-18):** Legacy `tracks` (`GET /me/organs`) and mock `Report Store` UI were removed; symptom checks persist in `ai_reports` (`SymptomReportService`), and clinical summaries live in `GET /api/clinic-summary` (`/clinic-summary`).

---

## Check-In v3, Clinical Safety, Senior UX & Privacy Records (TD-20 – TD-27)

### TD-20: Rules-Only Habit Build-Up Results (`check_in_links.json`)
- **Decision:** Organ summaries (`HabitBuildUpService`) never show AI scores or grades. They count deterministic strong/moderate `watch` (harms) and `helping` rules over the last 30 days, highlight 7-day improvement (`recent_7_days === 0 && days >= 1`), and require sufficient answers (`enough`) before clearing an organ—never treating skipped or `"Not sure"` answers as safe.
- **Evidence:** `app/Services/HabitBuildUpService.php`, `database/seeders/data/check_in_links.json`, `OrganController`/`BuildUpController`.

### TD-21: Deterministic Clinical Safety Floors & Strict Fluid-Advice Ban
- **Decision:** Serious warnings—including Check-in v3 vitals (`NumericWarningService`), pregnancy gestational weeks (`PregnancyWeeks` with 42-week cap & timestamp precedence), PHQ-2/GAD-2 mood thresholds, and Organ Symptom Tracker red flags (`SymptomRedFlagRules`)—evaluate deterministically on the server before saving. Symptom submissions with **all** `"Not sure"` (`status: "unknown"`) answers short-circuit to `risk_level: "Unknown"` (`No result`) rather than risking an AI all-clear. `AiReportService::stripWaterAdvice()` strips fluid-drinking recommendations across both daily notes and symptom reports so fluid-restricted cardiac/kidney users are never given unsafe water advice.
- **Evidence:** `NumericWarningService.php`, `SymptomRedFlagRules.php`, `SymptomReportService.php`, `AiReportService.php`, `PregnancyWeeks.php`.

### TD-22: Persistent Open Signs & Chronic 30-Day Snooze Allowlist
- **Decision:** Serious warnings, 3-day dengue post-fever watches (`fever_watch`), and chronic `see_soon` numeric trends open rows in `user_open_signs`. Same-day revisions (`PUT /submit-daily`) reconcile newly opened same-day signs (`OpenSignService::reconcileSameDay`). Only specific non-emergency chronic codes (`OpenSignService::SNOOZEABLE_CODES`) may be snoozed for 30 days via `POST /api/open-signs/{id}/snooze`; emergency, acute symptom, fever, pregnancy sugar `#907`/`#908`, and paracetamol warnings cannot be snoozed.
- **Evidence:** `OpenSignService.php`, `OpenSignController.php`.

### TD-23: Encrypted Optional Health Profile
- **Decision:** `HealthProfile::$sections` and `HealthReport::$profile_snapshot` are encrypted with `APP_KEY`. Toggling consent off stops AI prompt injection and wipes stored snapshots (`HealthProfileController`), while removed-organ safety flags remain respected across visible organs.
- **Evidence:** `HealthProfile.php`, `HealthProfileService.php`, `HealthProfileSummary.php`.

### TD-24: Revocable SHA-256 Caregiver Links Returning `404` on Inactive Tokens
- **Decision:** Raw 48-hex-char share tokens are shown once at creation and stored solely as SHA-256 hashes (`user_caregiver_shares.token_hash`, capped at 5 active links per user). `GET /api/caregiver/view/{token}` exposes only check-in counts, non-removed organ watch/helping counts, non-sensitive active small steps, unsnoozed urgent-visit counts/flags, and a non-diagnosis disclaimer—never email, health profile conditions/medicines/allergies, or sensitive habit names. Invalid, expired, and revoked tokens strictly return **`404`** (never `401`) so `src/api/axios.js`'s `401` interceptor does not redirect family visitors to `/login`.
- **Evidence:** `CaregiverShareService.php`, `CaregiverShareController.php`, `CaregiverView.jsx`, `api/axios.js`.

### TD-25: Network-Only-API Offline PWA Shell
- **Decision:** `public/sw.js` caches only static shell/asset files and explicitly skips `/api/` and cross-origin requests so sensitive health payloads never enter Service Worker caches. Vite injects `worker-src 'self'` and `manifest-src 'self'` into the HTML CSP (`vite/cspPlugin.js`), and organ artwork uses compressed `.webp` assets (`~90 kB` total).
- **Evidence:** `organ-track-fe/public/sw.js`, `manifest.webmanifest`, `vite/cspPlugin.js`.

### TD-26: Cross-Device User Preference Sync
- **Decision:** `day_reset_hour` and `privacy_mask_default` live on `users` (`GET /api/me`, `PUT /api/user/preferences`) and hydrate per session in `UserContext.jsx`, keeping night-shift check-in clocks and Privacy Mask defaults consistent across phones while letting users override the mask live per session.
- **Evidence:** `2026_12_10_000004_add_preferences_to_users_table.php`, `MeController.php`, `UserContext.jsx`, `usePrivacyMask.js`, `Settings.jsx`.

### TD-27: Self-Service Data Export & Account Deletion
- **Decision:** Users can download a full non-secret JSON export (`GET /api/account/export`) and permanently delete their account (`DELETE /api/account`) gated by `current_password` (password accounts) or `"DELETE"` confirmation (Google-only accounts). `AccountService::deleteAccount()` atomically deletes all Sanctum tokens, reset tokens, user-owned health/habit/share records, the `users` row, and the stored avatar file on `Storage::disk('public')`.
- **Evidence:** `AccountService.php`, `AccountController.php`, `DeleteAccountRequest.php`, `Settings.jsx`.
