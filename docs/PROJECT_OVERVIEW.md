# Project Overview

> **Audience:** new developers, team members and AI coding assistants.
> **Evidence base:** source code, configuration, migrations and the live development database schema, as of 2026-11-20. Items marked **Unverified** or **Needs clarification** could not be confirmed from the repository.

---

## 1. What OrganTRACK is

OrganTRACK is a mobile-first web application for **lifestyle-based organ health tracking**. It turns simple multiple-choice answers into AI-generated, per-organ health insights.

It has two main loops:

1. **Daily habit check-in.** Once a day, the user answers a questionnaire about their habits (62 active daily questions exist in the development database; each user is asked the ones for their gender: 59 for men, 61 for women). The backend sends the answers, together with the user's previous organ scores, to an AI model. The model returns a score (0–100), a summary, positive and negative effects, identified conditions and recommendations for each of 15 organs.
2. **Symptom tracking.** The user picks one organ, answers symptom questions about it, and receives a risk report: a risk level, possible indicators, immediate recommendations, lifestyle adjustments, and when to seek medical help.

The AI output is explicitly framed as **not a medical diagnosis**: every AI prompt in the backend says so.

## 2. Problem the application solves

| Problem | How OrganTRACK addresses it |
|---|---|
| People rarely link everyday habits (sleep, diet, hydration, stress) to the health of specific organs | The daily check-in maps habits to per-organ scores and explanations |
| Health trends are hard to see over time | Scores are stored per day in `organ_score_histories` and charted by week, month or year |
| Symptoms are hard to interpret without guidance | The symptom tracker produces a calm, structured risk report with red-flag symptoms to watch for |
| Burmese-speaking users are under-served | Questions, options and most UI text exist in English and Burmese |

### Product goal (stated by the owner, 2026-11-24)

**Small things, done every day, become big health problems.** People ignore small daily habits (one drink, one salty meal, one day sitting) and small signs, because one day seems harmless. Repeated for years, they add up to liver disease, kidney disease, heart disease or cancer, and families suffer. OrganTRACK should make people **notice their health every day**: see how today's small habits add up for each organ, change one thing at a time, and act on small warning signs before they become serious.

- **Who:** everyone, with Myanmar as the main market (Burmese first, English second). Older users must be able to use it comfortably.
- **What the app is not:** a diagnosis or a replacement for a doctor. It must not frighten people or give false reassurance, and its health claims must be evidence-based and checked by a clinician.
- **Success means:** people keep checking in; their habits measurably improve over 30–90 days; people who report warning signs go to a doctor; users understand and trust why each score is what it is.

Design consequences are in `docs/PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md` (section 0).

## 3. Target users and roles

| Role | Exists in code? | Notes |
|---|---|---|
| Anonymous visitor | Yes | Can view `/Landing`, `/login`, `/register`, `/verify-email`, `/Terms` |
| Registered user | Yes | The only authenticated role. All authenticated users share the same API permissions |
| Administrator / content manager | **No** | There is no admin role, admin UI or admin API. Questions are not managed through the app (see §6) |
| Clinician / reviewer | **No** | Not implemented |

Every user record carries a `gender` (`male` / `female`). Gender determines the 15th organ shown and scored: Prostate for male users, Uterus for female users.

## 4. Main modules

| Module | Frontend (organ-track-fe) | Backend (organ-track-be) |
|---|---|---|
| Authentication | `pages/Login.jsx`, `pages/Register.jsx`, `pages/VerifyEmail.jsx`, `pages/GoogleDone.jsx`, `components/PrivateRoute.jsx`, `context/UserContext.jsx` | `Api/AuthController` (register, login, logout), `Auth/EmailVerificationController`, `Auth/GoogleAuthController`, `Services/EmailVerificationService` |
| Profile and settings | `pages/EditProfile.jsx`, `pages/Settings.jsx` | `Api/AuthController` (profile), `Api/MeController` (me, language) |
| Questionnaire engine | `pages/Questions.jsx` (daily and symptom) | `Api/OrganController` (questions), `Api/AnswerController` (submissions) |
| Daily check-in | `pages/Countdown.jsx`, `components/ReportBubble.jsx`, `components/ProgressRing.jsx` | `Api/AnswerController@submitDaily/check/reportStatus/retryReport`, `Services/DailyCheckInService`, `Jobs/GenerateDailyHealthReportJob`, `Services/AiReportService` |
| Organ dashboard | `pages/Home.jsx`, `components/home/` | `OrganScoreController@getLatestOrganStatus` |
| Organ detail | `pages/EachOrgan.jsx`, `components/organ/` | `Api/OrganReportController`, `Api/OrganChartController` |
| Symptom tracking | `pages/TrackSyms.jsx`, `components/symptoms/`, `pages/Thanks.jsx`, `pages/Track.jsx` | `Api/AnswerController@submitAndGenerateReport/getReportById`, `Services/SymptomReportService`, `Api/TrackController` |
| Report Store (incomplete) | `pages/Report.jsx`, `pages/ReportInput.jsx`, `pages/ReportDetails.jsx`, `components/TrackReport.jsx` | `Api/HealthAnalysisController` |
| Marketing / legal | `pages/LandingPage.jsx` and its section components, `pages/Terms.jsx` | — |

## 5. Feature summary

| Feature | Status |
|---|---|
| Register, log in, log out, email verification, Google sign-in | Implemented |
| Password reset by emailed link (`/forgot-password`, `/reset-password`) | Implemented |
| View/edit profile, upload avatar | Implemented |
| Language preference (`Eng` / `Bur`) | Implemented |
| Daily check-in with asynchronous AI report and a progress bubble | Implemented |
| Home dashboard of organ statuses | Implemented |
| Organ detail by date, with week/month/year charts | Implemented |
| Symptom tracking with AI risk report | Implemented |
| Symptom history: list, rename, delete | Implemented |
| Questionnaire draft auto-save and resume | Implemented |
| Landing page and Terms page | Implemented (static content) |
| Date-range Report Store | **Incomplete**: see [FEATURES_AND_USER_FLOWS.md](FEATURES_AND_USER_FLOWS.md#9-report-store-date-range-health-analysis--incomplete) |
| Legacy organ status from the `tracks` table (`GET /api/me/organs`) | **Removed** 2026-11-20 (the `tracks` table never existed in the database) |

Step-by-step details for every feature are in [FEATURES_AND_USER_FLOWS.md](FEATURES_AND_USER_FLOWS.md).

## 6. Important business concepts

| Concept | Definition | Source of truth |
|---|---|---|
| **Organ** | One of 16 seeded organs. 14 are `common`; Prostate is `male`; Uterus is `female`. IDs 1–16 are fixed. The frontend hard-codes them; the backend reads them from the table | `database/seeders/OrganSeeder.php`, `organ-track-fe/src/data/organ.js`, `Models/Organ` |
| **Daily question** | A `questions` row with `category_type = 'Daily'` and `organ_id = NULL` | `questions` table |
| **Symptom question** | A `questions` row with `category_type = 'Symptom'` linked to one organ | `questions` table |
| **Question option** | An answer choice with English and Burmese text and a numeric `score` (0–3 in the development data). The `score` is **not used** by any backend logic; the AI receives only the English text | `question_options` table |
| **Health report** (daily) | One per user per calendar day (`UNIQUE(user_id, report_date)` in the live DB). Lifecycle: `pending → processing → completed / failed` | `health_reports` |
| **Organ score** | Integer 0–100 per organ per day. Defaults to **75** when no history exists. The AI prompt limits change to **±2 per day**, and the backend enforces it (and 0–100) before saving | `organ_score_histories`, `GenerateDailyHealthReportJob` prompt |
| **Organ status** | Derived from the score: **≥ 75 Good**, **60–74 Moderate**, **< 60 Needs Attention** | `OrganScoreController::getLatestOrganStatus` |
| **Track** (symptom report) | An `ai_reports` row with a user-editable `report_name` (default `Track - {id}`). The frontend calls these "tracks". Not the same thing as the legacy `tracks` table | `ai_reports` |
| **Risk level** | AI-provided `Good`, `Moderate` or `High` for a symptom report; `Unknown` if the AI response was empty | `AnswerController::getReportById` |
| **Answered today** | True when the user already has today's report, or when the user's count of today's non-symptom answers, to the questions that apply to their gender, is at least the number of active daily questions that apply to their gender (59 for men, 61 for women) | `AnswerController::check` |

## 7. Project scope

**In scope (implemented):** individual self-tracking, AI-generated lifestyle insights, bilingual UI, daily history and trends.

**Not implemented (no code exists):**

- Admin/content management for questions and options.
- Notifications or reminders.
- Sharing data with clinicians, or export.
- Automated tests beyond the framework's example tests.
- Deployment configuration (Docker, CI/CD, production web server config).

## 8. Questionnaire content (development database snapshot)

Question content is **not** seeded by the repository. Counts below are from the local development database (read-only query, 2026-11-20):

| Category | Organ | Active questions |
|---|---|---|
| Daily | — | 62 |
| Symptom | Stomach | 19 |
| Symptom | Uterus | 17 |
| Symptom | Brain, Heart, Lungs, Muscles | 14 each |
| Symptom | Intestine | 12 |
| Symptom | Pancreas, Prostate | 10 each |
| Symptom | Kidney | 9 |
| Symptom | Blood Vessels, Gall Bladder | 8 each |
| Symptom | Bone, Skin | 7 each |
| Symptom | Bladder, Liver | 5 each |

All questions are currently `single` choice. 750 options exist.

The question bank was created directly in the developer's XAMPP database. Since 2026-11-20 it is also in the repository as seeder data (`database/seeders/data/`), so `php artisan db:seed` recreates it (see [SETUP_AND_DEVELOPMENT.md §4](SETUP_AND_DEVELOPMENT.md#4-database-setup)).

## 9. Team and history

- Git history: 79 commits since 2026-02-13. Work happens on the `develop` branch, with feature branches merged through pull requests (e.g. `Symtoms`, `landingpage`, `editprofile`, `reportinput`, `symptonAi`).
- Contributors appear under several author names in Git history.
- Major milestones in Git history: symptom tracking (Feb–Mar 2026), daily check-in (Mar 2026), asynchronous report generation (Jul 2026), organ score UI work (Jul 2026 onward).
