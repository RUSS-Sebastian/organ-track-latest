# Project Overview

> **Audience:** new developers, clinicians, reviewers, and AI coding assistants.
> **Evidence base:** source code, configuration, migrations, seeders, and live schema verification as of **2026-12-10** (through Phase 3A).

---

## 1. What OrganTRACK is

OrganTRACK is a mobile-first, bilingual (English and Burmese) web application for **preventive lifestyle-based organ health tracking**, designed especially for everyday and older-adult users in Myanmar.

Its core workflows cover:

1. **Daily habit check-in (v3) & habit build-up.** Users answer a smart, schedule-driven check-in covering core daily habits, clinical gates (tobacco, alcohol, pregnancy + gestational weeks), symptom sweeps, multi-day rechecks of open warning signs, conditional follow-up drills, and periodic vitals/measurements (BP, glucose, HbA1c, weight, waist, PHQ-2/GAD-2 mood screenings). Deterministic rules (`HabitBuildUpService`, `NumericWarningService`) map answers to per-organ **To watch / Helping** counts without storing AI grades or numeric scores, while an optional background job generates a short daily reflection note (`GenerateDailyHealthReportJob`).
2. **One Small Step Today & 7-day improvement loop.** Users pick one concrete daily action (or create their own) from `SmallStepCard` (`user_small_steps`), check off completion daily with a 7-day streak, and see positive `"0 of last 7 days — improving"` badges when stopping a watched habit.
3. **Symptom tracking (per organ).** Users choose an organ, answer its symptom questionnaire (with explicit **`Not sure`** support and no forced auto-advance), and receive structured guidance (`Good`, `Moderate`, `High`, or `Unknown` when all answers are `"Not sure"`). Deterministic red-flag floors (`SymptomRedFlagRules`) prevent OpenRouter under-triaging, serious red flags open `user_open_signs`, and no AI output is allowed to recommend drinking extra water/fluids.
4. **30-day Show-at-Clinic doctor summary & Caregiver weekly sharing.** Users can print/show a 30-day OPD clinic summary (`/clinic-summary`) with Privacy Mask protection, export/delete their account data (`/settings`), or generate revocable read-only family links (`/caregiver/:token`) that share only high-level check-in counts, Watch/Helping counts, non-sensitive small steps, and urgent visit flags.

All outputs are explicitly framed as **not a medical diagnosis**.

---

## 2. Problem the application solves

| Problem | How OrganTRACK addresses it |
|---|---|
| People rarely connect everyday habits to long-term organ disease | Daily v3 check-ins map concrete habits cleanly to 15 organs (**To watch / Helping** + explanations from `check_in_links.json`) |
| Small warning signs & dangerous vitals often go unnoticed | Immediate deterministic warnings (BP crisis, pre-eclampsia, hypoglycemia, dengue 3-day post-fever watch) persist in `user_open_signs` until clinic review or 30-day doctor-known snooze |
| Health apps overwhelm older users and Burmese readers | Base `17px`/`18px` UI + Large text toggle, `1.85` Burmese script line height, `48px+` tap targets, Myanmar `ft/in` & `lb` defaults, Age↔Birth Year sync, offline PWA shell |
| Patients struggle to summarize 30 days of vitals & pills in a 3-minute clinic visit | Printable `/clinic-summary` aggregates vitals, measurement sparklines, typed medicines (`medicine_details`), recent warnings, and habit highlights |
| Adult children want to check on aging parents without invading privacy | Caregiver Mode (`/caregiver/:token`) & Viber/Messenger weekly copy share status signals while strictly hiding medical conditions, pills, allergies, and sensitive habits |

### Product goal

**Small things, done every day, become big health problems.** OrganTRACK helps users notice daily habits, practice one small doable step at a time, watch real measurements smoothly over 7–30 days, and seek medical attention promptly when warning signs appear—without scary language, false reassurance, or fluid advice.

---

## 3. Target users and roles

| Role | Exists in code? | Notes |
|---|---|---|
| Anonymous visitor / Caregiver | Yes | Can view public `/Landing`, auth/reset/verify pages, `/Terms`, and public revocable `/caregiver/:token` summaries |
| Registered & verified user | Yes | Standard authenticated role (`auth:sanctum` + `verified`). All endpoints scope strictly by caller (`$request->user()` / `Auth::id()`) |
| Administrator / Clinician portal | **No** | No admin role or API; reference banks (`check_in_bank.json`, `check_in_overlay.json`, `check_in_links.json`, `questions.json`) are managed through versioned seeders |

User `gender` (`male` / `female`) controls gender-specific questions (`GATE-PREG-*`, pregnancy gestational rules, `ACT-SLEEP-04` side-sleep `>= 28w`) and the 15th tracked organ (`Prostate` for men, `Uterus` for women).

---

## 4. Main modules

| Module | Frontend (`organ-track-fe`) | Backend (`organ-track-be`) |
|---|---|---|
| Authentication & Account | `Login.jsx`, `Register.jsx`, `VerifyEmail.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx`, `GoogleDone.jsx`, `UserContext.jsx` | `AuthController`, `EmailVerificationController`, `GoogleAuthController`, `PasswordResetController`, `MeController`, `AccountController`, `AccountService`, `AuthTokenService` |
| Profile, Preferences & Caregiver | `EditProfile.jsx`, `Settings.jsx`, `CaregiverShareCard.jsx`, `CaregiverView.jsx`, `displayPrefs.js`, `checkInClock.js`, `clearUserClientData.js` | `MeController@updateLanguage/updatePreferences`, `CaregiverShareController`, `CaregiverShareService`, `AccountController@export/destroy` |
| Encrypted Health Profile | `HealthProfile.jsx`, `components/healthProfile/*` | `HealthProfileController`, `SaveHealthProfileSectionRequest`, `HealthProfileService`, `HealthProfileSummary` |
| Daily Check-In (v3) | `Countdown.jsx`, `DailyCheckIn.jsx`, `components/checkin/*` | `CheckInController`, `AnswerController@submitDaily/updateDaily/check/reportStatus/retryReport`, `CheckInScheduleService`, `DailyCheckInService`, `CheckInAnswerParser`, `NumericWarningService`, `OpenSignController`, `OpenSignService`, `WarningFactory`, `PregnancyWeeks` |
| Habit Build-Up & Small Step | `Home.jsx`, `EachOrgan.jsx`, `SmallStepCard.jsx`, `MeasurementSparkline.jsx`, `components/organ/*` | `BuildUpController`, `HabitBuildUpService`, `HabitLinks`, `SmallStepController`, `SmallStepService`, `GenerateDailyHealthReportJob`, `AiReportService` |
| Clinic Summary | `ClinicSummary.jsx`, `components/clinic/*` | `ClinicSummaryController`, `ClinicSummaryService` |
| Organ Symptom Tracker | `TrackSyms.jsx`, `Questions.jsx`, `Thanks.jsx`, `Track.jsx`, `components/symptoms/*` | `OrganController`, `AnswerController@submitAndGenerateReport/getReportById`, `SymptomReportService`, `SymptomRedFlagRules`, `SymptomHistoryService`, `TrackController`, `AiTranslationController` |
| Landing, Legal & PWA | `LandingPage.jsx`, `Terms.jsx`, `public/manifest.webmanifest`, `public/sw.js` | `routes/web.php` (`GET /up`, auth redirects) |

---

## 5. Feature summary

| Feature | Status |
|---|---|
| Register, log in, email verification, Google PKCE sign-in, forgot/reset password, change password | Implemented |
| Encrypted optional Health Profile (`body`, `conditions`, `medicines`, `operations`, `sex_health`, `allergies`, `lifestyle`, `family`, `readings`) with consent switch | Implemented |
| Check-in v3 scheduler, multi-row/unit/pair numeric inputs, conditional follow-up drills, same-day edit (`PUT /submit-daily`), night-shift day reset | Implemented |
| Deterministic clinical warning evaluation + `user_open_signs` tracking + 30-day chronic snooze | Implemented |
| Rule-based per-organ Habit Build-Up (**To watch / Helping / Enough**), 7-day improving badges, SVG measurement sparklines, async daily AI reflection note | Implemented |
| One Small Step daily habit goal + 7-day streak (`GET/PUT /small-step*`) | Implemented |
| 30-day printable Show-at-Clinic summary (`/clinic-summary`) with Privacy Mask unmount/print confirmation | Implemented |
| Caregiver / Family Helper Mode (Viber/Messenger weekly summary copy + SHA-256 revocable `/caregiver/:token` links) | Implemented |
| Per-organ Symptom Tracker with `Not sure` (`status: "unknown"`), all-`unknown` `No result` guard, deterministic red-flag floors, and Burmese translation | Implemented |
| Senior accessibility (`17px`+/Large text, Burmese `1.85` line height, `48px+` targets), opt-in reminders, offline PWA shell (`sw.js` skips `/api/`) | Implemented |
| Cross-device sync (`day_reset_hour`, `privacy_mask_default`), self-service JSON export (`GET /account/export`), permanent deletion (`DELETE /account`), shared-phone logout draft wipe | Implemented |
| Legacy numeric organ score dashboard/charts (`/latest-organ-status`, `/organ-chart`, `/organ-report*`) & Report Store | **Retired** (score/chart endpoints retired 2026-12-10; Report Store removed 2026-12-05, see [FUTURE_WORK.md](../reviews/FUTURE_WORK.md)) |

Step-by-step details for every feature are in [FEATURES_AND_USER_FLOWS.md](FEATURES_AND_USER_FLOWS.md).

---

## 6. Key domain concepts

| Concept | Definition | Source of truth |
|---|---|---|
| **Organ** | One of 16 seeded organs (`14` common + `Prostate` + `Uterus`), fixed IDs `1–16` matching frontend `src/data/organ.js` and seeded `organs` table | `OrganSeeder.php`, `organ-track-fe/src/data/organ.js` |
| **Habit Build-Up (v3)** | Computed on demand per organ from 30-day answers + `check_in_links.json`: **`watch`** (strong/moderate harms), **`helping`** (helps), **`weak`**, **`not_enough`**, and **`enough`** (`true` when harm rules are answered/ruled out—never an all-clear from missing/`Not sure`) | `HabitBuildUpService`, `check_in_links.json` |
| **Open Sign (`user_open_signs`)** | Persistent follow-up item created on serious warnings, 3-day post-fever dengue watches (`fever_watch`), or chronic `see_soon` numeric trends; stays open until doctor review, fever resolution, or 30-day chronic snooze (`snoozed_until`) | `OpenSignService`, `OpenSign` |
| **Small Step (`user_small_steps`)** | One active daily habit goal chosen from priority suggestions or custom text, tracking `done` / `not_today` over a 7-day rolling streak | `SmallStepService`, `SmallStep` |
| **Caregiver Share (`user_caregiver_shares`)** | Revocable, expiring read-only family link (`token_hash` SHA-256 stored, raw token shown once); public `/caregiver/:token` returns strict non-sensitive 7-day aggregates (`404` when invalid/revoked/expired) | `CaregiverShareService`, `CaregiverShare` |
| **Track / Symptom Report (`ai_reports`)** | Single-organ symptom submission analyzed synchronously via `OpenRouterClient` + `SymptomRedFlagRules`, stored with `risk_level` (`Good` / `Moderate` / `High` / `Unknown`), strict no-water-advice filter | `SymptomReportService`, `AiReport` |
