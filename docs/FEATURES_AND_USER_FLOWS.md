# Features and User Flows

This document describes every major feature end to end, from the user's screen through the API to the database.

**Status labels**

| Label | Meaning |
|---|---|
| ✅ Implemented | Works end to end in the current code |
| ⚠️ Partial | Works with known gaps or defects noted in the section |
| ❌ Incomplete | UI or backend exists but the feature does not deliver its result |
| 🗄️ Legacy | Still routed but superseded and likely broken |

Paths are relative to `organ-track-fe/src/` (frontend) or `organ-track-be/` (backend) unless stated otherwise. Endpoint details are in [API_DOCUMENTATION.md](API_DOCUMENTATION.md); table details are in [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md).

---

## Contents

1. [Registration](#1-registration--implemented)
2. [Login and session restore](#2-login-and-session-restore--implemented)
3. [Logout](#3-logout--implemented)
4. [Profile and avatar](#4-profile-and-avatar--implemented)
5. [Language preference](#5-language-preference--implemented)
6. [Daily habit check-in](#6-daily-habit-check-in--implemented-with-known-gaps)
7. [Home organ dashboard](#7-home-organ-dashboard--implemented)
8. [Organ detail and score charts](#8-organ-detail-and-score-charts--implemented)
9. [Report Store (date-range analysis)](#9-report-store-date-range-health-analysis--incomplete)
10. [Symptom tracking](#10-symptom-tracking--implemented)
11. [Symptom history (tracks)](#11-symptom-history-tracks--implemented)
12. [Questionnaire drafts](#12-questionnaire-drafts--implemented)
13. [Landing and Terms pages](#13-landing-and-terms-pages--implemented)
14. [Legacy organ status (removed)](#14-legacy-organ-status-removed)

---

## 1. Registration ✅ Implemented

**Purpose:** create a user account. **Roles:** anonymous visitor.

**User journey**

1. User opens `/register` (`pages/Register.jsx`).
2. User fills in name, email, password, confirm password and gender, and ticks the terms checkbox.
3. The "Terms of Service" link navigates to `/terms`, passing the in-progress form (without the passwords) and language in router state. The passwords are kept in memory only (`utils/registerDraft.js`), so they never enter browser history. `Terms.jsx` can send the user back with `termsAccepted`, and the form, passwords included, is restored.
4. On submit, the client validates fields, then sends `POST /api/register`.
5. On success the app goes to `/login` with `{lang, registered: true, email}` in router state: Login shows "Your account has been created" and pre-fills the email. **No token is issued at registration.**

**Backend:** `AuthController::register` validates, hashes the password with `Hash::make` (bcrypt) and creates the `User`.

**Data:** `users`.

**Validation and rules**

| Field | Server rule | Client rule |
|---|---|---|
| `name` | required, string, max 255 | required |
| `email` | required, email, unique in `users` | required, format |
| `password` | required, string, **min 8**, `confirmed` | 8+ characters with upper- and lowercase, number and special character |
| `password_confirmation` | must match `password` | must match |
| `gender` | required, `male` or `female` | required |
| terms | — (not sent to the server) | must be accepted |

**Edge cases**

- On an API error the form keeps what the user typed (since 2026-11-21; it used to reset). A 422 "email taken" shows a bilingual message on the email field; 429 and network errors have their own messages.
- The 2026-11-21 redesign (`components/auth/`) shows a live password checklist, gender as two large choices with a note on why it is needed, and all validation messages in English and Burmese.
- Registration and profile update both require at least 8 characters (aligned on 2026-11-20; registration used to accept 6).
- `POST /register` is limited to 5 requests per minute per IP.

---

## 2. Login and session restore ✅ Implemented

**Purpose:** authenticate and obtain an API token. **Roles:** anonymous visitor.

**User journey**

1. User opens `/login` (`pages/Login.jsx`) and enters email and password.
2. Client validates presence and email format, then sends `POST /api/login`. Errors are shown in English or Burmese: wrong email or password (401/422), too many attempts (429) or no connection. After a failed attempt only the password is cleared. The page language comes from router state, `?lang=`, or the landing page choice.
3. On success the token is saved to `localStorage["token"]` and pushed into `UserContext` with `setToken`.
4. If `localStorage["pendingReportId"]` exists, `validatePendingReport` (`utils/reportUtils.js`) calls `GET /api/report-status/{id}` with the new token. If the report belongs to this user it is kept and the progress bubble resumes; otherwise (404/401) it is removed.
5. Navigate to `/`.

**Session restore:** on every app load, `UserProvider` (`context/UserContext.jsx`) reads the token and calls `GET /api/me`. While the first user data loads (token present, no user yet), a branded loading screen replaces the app; it fades in after 0.25 s so fast loads do not flash it. Later refreshes (`refreshUser()`, e.g. after a language change) keep the current page on screen (since 2026-11-21; before, every refresh replaced the whole app with a spinner). If the call fails, `user` becomes `null`, but the token is **not** removed.

**Backend:** `AuthController::login` looks up the user by email, checks the password with `Hash::check`, and creates a Sanctum token named `api-token` that expires **7 days** after creation.

**Known defects**

- An invalid or expired token stays in `localStorage`. `PrivateRoute` checks only that a token exists, so the user still sees protected pages, but API calls fail. See [AUTHENTICATION_AND_AUTHORIZATION.md](AUTHENTICATION_AND_AUTHORIZATION.md).

---

## 3. Logout ✅ Implemented

1. In `/settings` (`pages/Settings1.jsx`) the user confirms logout in `ConfirmModal`.
2. Client sends `POST /api/logout`.
3. Backend `AuthController::logout` deletes the **current** access token only. Other devices' tokens remain valid.
4. Client removes `token` and `pendingReportId` from `localStorage` and navigates to `/login`.

**Edge cases**

- If the API call fails (for example because the token already expired), the `localStorage` entries are **not** cleared and an error alert is shown.
- `UserContext` keeps its in-memory `token` state until the next full page load (`Settings1.jsx` does not call `setToken`).
- Questionnaire drafts in `localStorage` are not cleared at logout.

---

## 4. Profile and avatar ✅ Implemented

**Purpose:** view and edit name, gender, password and profile image. **Route:** `/EditProfile` (`pages/EditProfile.jsx`).

**Flow**

1. Page loads `GET /api/profile`, which returns the `image` as an absolute URL built with `asset('storage/...')`.
2. On save:
   - If a new image was chosen → `POST /api/profile/image` (multipart, field `image`).
   - If name, gender or password changed → `PUT /api/profile`, sending `password` and `password_confirmation` with the same value.

**Backend:** `AuthController::profile`, `updateProfile`, `updateImage`. The image is stored on the `public` disk under `profiles/`, and the previous image file is deleted.

**Rules**

| Field | Rule |
|---|---|
| `name` | sometimes, string, max 255 |
| `gender` | sometimes, `male` / `female` |
| `password` | nullable, string, min 8, confirmed (only updated when non-empty) |
| `image` | required, image, jpg/jpeg/png/gif, max 10 240 KB |

**Edge cases**

- Changing gender changes which gender-specific organ is scored and shown **from the next daily report**. Existing history is unchanged.
- Images are served from `public/storage`, so the storage symlink must exist (see [SETUP_AND_DEVELOPMENT.md](SETUP_AND_DEVELOPMENT.md#44-storage-link-for-profile-images)).

---

## 5. Language preference ✅ Implemented

**Purpose:** choose English or Burmese UI. **Route:** `/settings`.

**Flow:** the user picks a language → `PUT /api/user/language` with `language_preference: "Eng" | "Bur"` → `refreshUser()` re-fetches `/api/me` → components re-render.

**How translation works**

- There is **no i18n library**. Each component holds an inline `translations` object with `en` and `mm` (or `my`) strings and checks `user?.language_preference === "Bur"`.
- Questions and options come from the API with both `*_en` and `*_mm` fields. `Questions.jsx` also has a local toggle that changes the display language without saving it.
- The public Landing page has its own language switch (`EN` / `မြန်မာ`). The choice is remembered in `localStorage["landingLang"]`, can be set with a `?lang=my` or `?lang=en` link, and is passed to Login, Register and Terms as router `state.lang` (`en`/`my`).
- AI output is always English. Only the English question and option text is sent to the AI.

---

## 6. Daily habit check-in ✅ Implemented (with known gaps)

**Purpose:** collect the day's habits and generate scores for 15 organs. **Roles:** registered user.

### Components

| Layer | Items |
|---|---|
| Frontend | `pages/Countdown.jsx` (`/checkin`), `pages/Questions.jsx` (`/questions/daily`), `components/ReportBubble.jsx` (mounted globally in `App.jsx`), `components/ProgressRing.jsx`, `pages/Home.jsx` |
| API | `GET /api/daily-check`, `GET /api/daily-questions`, `POST /api/submit-daily`, `GET /api/report-status/{id}`, `POST /api/retry-report/{id}` |
| Backend | `AnswerController::check / submitDaily / reportStatus / retryReport`, `Services/DailyCheckInService`, `Services/OrganScoreService`, `Jobs/GenerateDailyHealthReportJob`, `Services/AiReportService` |
| Data | `questions`, `question_options`, `user_answers`, `health_reports`, `health_report_organs`, `organ_score_histories`, `jobs`, `failed_jobs` |

### User journey

```mermaid
sequenceDiagram
    actor U as User
    participant FE as React SPA
    participant API as Laravel API
    participant DB as Database
    participant W as Queue worker
    participant AI as OpenRouter

    U->>FE: Open /checkin
    FE->>API: GET /daily-check?today=YYYY-MM-DD
    API-->>FE: answered_today
    alt already answered
        FE-->>U: Countdown to local midnight
    else not answered
        U->>FE: Start → /questions/daily
        FE->>API: GET /daily-questions
        U->>FE: Answer all questions (draft auto-saved)
        FE->>API: POST /submit-daily {answers, timezone}
        API->>DB: insert user_answers (one per answer)
        API->>DB: insert health_reports (status=pending, job_params)
        API->>DB: insert jobs row (dispatch job)
        API-->>FE: {health_report_id, status:"processing"}
        FE->>FE: localStorage.pendingReportId, event "pendingReportChanged"
        FE-->>U: Navigate to Home; floating progress bubble appears
        loop every 3 s
            FE->>API: GET /report-status/{id}
        end
        W->>DB: status = processing
        W->>AI: prompt (answers + previous scores)
        AI-->>W: JSON {organs:[...15]}
        W->>DB: insert health_report_organs ×15, organ_score_histories ×15
        W->>DB: status = completed
        API-->>FE: status completed (+ organs)
        U->>FE: Tap green bubble
        FE->>FE: clear pendingReportId, fire event "reportCompleted"
        FE->>API: Home re-fetches GET /latest-organ-status
    end
```

### Backend processing (`AnswerController::submitDaily` → `DailyCheckInService::submit`)

1. Resolve the user's timezone from the request `timezone` field (default `config('app.timezone')` = `UTC`). `answered_date` and `report_date` are computed in that timezone.
2. Return `400 {"message":"No answers provided"}` if `answers` is missing or empty (checked by `SubmitAnswersRequest` before the service runs).
3. For each answer, look up the question and option. Only the **first** element is used if `option_ids` is an array. Save a `UserAnswer` (`ai_report_id = NULL`). Unknown IDs are silently skipped.
4. Build the Q&A text ("Q1: …\nAnswer: …").
5. The gender organ is `Prostate` for male users and `Uterus` otherwise.
6. Read the previous scores via `OrganScoreService::latestScores()`: the latest score per organ, or 75 if none.
7. Create `HealthReport` (`status = pending`), storing `formattedQA`, `prevScores` and `genderOrgan` in `job_params` so a retry can rebuild the job.
8. Dispatch `GenerateDailyHealthReportJob` and return immediately.

### Background job (`GenerateDailyHealthReportJob`)

| Property | Value |
|---|---|
| Attempts | `$tries = 3` |
| Delay between attempts | `$backoff = 10` seconds |
| AI model | `inclusionai/ling-3.0-flash:free` (in `AiReportService`) |
| HTTP timeout | 240 s (connect 30 s) |
| Job timeout | `$timeout = 280` s; queue `retry_after` is 300 s (`config/queue.php`) so a slow job is not started twice |

Steps (since 2026-11-20):
1. Skip if the report is already `completed`, so a duplicate run never calls the AI again.
2. Set `processing`, build the prompt and call `AiReportService::generateDailyHealthReportAI`. On `null`, throw, which triggers a retry.
3. **Validate** the result. Every expected organ (14 common + the gender organ) must be present; names are matched case-insensitively and extra organs are ignored. A missing organ throws, which triggers a retry, and nothing is saved.
4. **Bound scores:** round to an integer, keep within previous score ±2 and within 0–100. A missing or non-numeric score keeps the previous score. The previous score defaults to 75. The bounded score is also written into the saved organ JSON. Adjustments are logged.
5. In **one transaction**, `updateOrCreate` each `HealthReportOrgan` and `OrganScoreHistory` row and set `completed`. A retry after a failure, or a duplicate run, overwrites rows instead of duplicating them.

`failed()` sets `failed` after the final attempt.

`AiReportService` strips Markdown code fences and control characters, rejects output that does not end with `}`, and requires an `organs` key.

### Business rules

- **One report per user per day.** `submitDaily` checks for an existing report first and returns **409** with that report's ID and status. The database unique key `unique_user_report (user_id, report_date)` is the backstop for two simultaneous submissions, which also return 409.
- **Answered today** = (non-symptom answers dated `today`) ≥ (count of active daily questions).
- **Score change is limited to ±2 per day, within 0–100.** The AI is told this in the prompt, and since 2026-11-20 the job also enforces it before saving.
- The client requires every question to be answered before submitting. The server does **not** check completeness.

### Edge cases and known gaps

| Situation | Current behavior |
|---|---|
| Second submission on the same day | **409** `{code: "already_submitted", health_report_id, status}` before anything is saved. Answers and report are written in one transaction, so a rejected submission leaves no answers. The client shows a bilingual "already submitted today" message, shows the existing report's progress bubble if it is not completed, and returns Home. *(Fixed 2026-11-20; before, this was a 500 that left duplicate answers.)* |
| Queue worker not running | The report stays `pending` forever and the bubble keeps polling. The development database contains 6 `pending` reports. |
| AI fails 3 times | Status becomes `failed` → red bubble → **Try Again** calls `POST /retry-report/{id}` |
| Retry after partial save | *Fixed 2026-11-20:* results are saved in one transaction with `updateOrCreate`, so a retry cannot duplicate rows or hit `unique_user_organ_date`. Covered by tests |
| Long AI call vs. queue `retry_after` | *Fixed 2026-11-20:* `retry_after` is 300 s (was 90 s), above the job's 280 s timeout. A duplicate run of a completed report is skipped |
| AI returns too few organs or bad scores | Missing organ → attempt fails and retries (up to 3). Out-of-range or non-numeric scores are bounded, not rejected |
| Page refresh during generation | `pendingReportId` persists. The bubble restarts polling and its simulated progress (which climbs to 90 % and holds until real completion). |
| Bubble "Cancel" on failure | Clears `pendingReportId`. The bubble disappears, but the report stays `failed` in the DB. |
| Countdown test mode | `ENABLE_TEST_MODE = false` in `Countdown.jsx`. When enabled, it shows controls to simulate the timer. |

---

## 7. Home organ dashboard ✅ Implemented

**Route:** `/` (`pages/Home.jsx`). **API:** `GET /api/latest-organ-status`.

**Flow**

1. Fetch the latest `HealthReport` for the user, ordered by `report_date` (any status).
2. For each `health_report_organs` row, convert the AI organ name to camelCase (`"Gall Bladder"` → `gallBladder`) and derive the status: **≥ 75 Good, ≥ 60 Moderate, else Needs Attention**.
3. The frontend counts statuses for a summary row, shows one card per non-null organ with `ConditionBadge`, and maps names to organ IDs (`data/organ.js`). Clicking a card navigates to `/each-organ/:organId`.
4. The page fetches statuses on mount, and again when the `reportCompleted` window event fires (dispatched by `ReportBubble` when the user taps a completed report). Both use the same `fetchOrganStatus` function inside one effect.

**Edge cases**

- With no report, every organ is `null` and the grid is empty.
- If the latest report is still `pending`/`processing`, it has no organ rows yet, so the dashboard shows an empty grid until it completes.
- The response template has `maleOrgan`/`femaleOrgan` keys, but real data arrives under `prostate`/`uterus`. The template keys stay `null` and are filtered out.

---

## 8. Organ detail and score charts ✅ Implemented

**Route:** `/each-organ/:organId` (`pages/EachOrgan.jsx`, `components/DatePickerPopover.jsx`).

| Data | API | Backend |
|---|---|---|
| Report for a date | `GET /api/organ-report-specific/{organId}?date=YYYY-MM-DD` | `OrganReportController::showspecific` |
| Chart series | `GET /api/organ-chart/{organId}?range=week\|month\|year` | `OrganChartController::getOrganChart` |

**Behavior**

- The page shows a score ring, a summary, positive and negative habits, identified conditions and recommendations for the selected date.
- If no report exists for that date, or the organ is missing from it, the API returns a **fallback** (`is_fallback: true`): the latest known score (0 if never scored) and an explanatory summary.
- The chart compares the **current** period with the **previous** one: calendar week (Mon–Sun), calendar month, or calendar year, using the **server's** date (UTC). The response maps `report_date → score`.
- An invalid `range` returns `400 {"error":"Invalid range"}`.

---

## 9. Report Store (date-range health analysis) ❌ Incomplete

**Intended purpose:** summarize a date range of daily reports into an overall score, per-organ statistics, habit streaks and recommendations.

| Piece | Location | State |
|---|---|---|
| List of saved reports | `pages/Report.jsx` → `components/TrackReport.jsx` | **Mock data.** It simulates 47 reports with a delay; rename/delete only change local state |
| Date selection and generate | `pages/ReportInput.jsx` (`/ReportInput`) | Calls `POST /api/health-report/generate` with `start_date`/`end_date` formatted `M/D/YYYY`. Shows success only if `response.data.success` is true |
| Report detail | `pages/ReportDetails.jsx` (`/report-details`) | **Hard-coded** sample data |
| Backend | `Api/HealthAnalysisController::generatePrompt` | Builds a prompt and calls the AI, but **returns no response on success** |
| Persistence | `Models/HealthRangeReport` → table `health_range_reports` | **Table does not exist** in migrations or in the development DB; the model is unused |
| Navigation | — | No navigation item links to `/report`. A comment in `components/app/navItems.js` records that the Report Store tab is hidden on purpose |

**Defects visible in the code** (inferred by reading; the endpoint was not executed because it calls a paid external API):

- `orderBy('report.report_date')` references a relation that is not joined, which is likely a SQL error.
- `$item->report->report_date->toDateString()` assumes a date cast, but `HealthReport` has no casts, so `report_date` is a string.
- The AI parser requires an `organs` key, which the prompt does not request.
- No `return` after a successful AI call, so the client receives an empty `200` and treats it as failure.

---

## 10. Symptom tracking ✅ Implemented

**Purpose:** structured risk insight for one organ. **Routes:** `/track` → `/questions/:organId` → `/thanks/syms/:reportId` → `/trackResult/:reportId`.

**User journey**

1. On `/track` (`pages/TrackSyms.jsx`), the user taps to start. `components/OrganSelectOverlay.jsx` lists the 14 common organs plus Prostate or Uterus based on `user.gender`. The list comes from **static** data in `data/organ.js`, not the API.
2. Selecting an organ navigates to `/questions/{organId}`. `Questions.jsx` loads `GET /api/organs/{id}` (active symptom questions with options).
3. The user answers every question. A draft is auto-saved.
4. Submit sends `POST /api/submit-and-generate-report` with `{answers, timezone}`.
5. The response is `{report_ids: {"<OrganName>": <id>}}`. The client takes the first ID and navigates to `/thanks/syms/{id}`, then **View Now** → `/trackResult/{id}`.
6. `pages/Track.jsx` loads `GET /api/ai-report/{id}` and renders the risk level, indicators, immediate recommendations, lifestyle adjustments and "seek medical help if" items.

**Backend processing (`submitAndGenerateReport`)**

1. Group the answered questions by their organ name (`General` if a question has no organ).
2. For each organ group, synchronously:
   - Build the prompt and call OpenRouter (`callOpenRouter`, model `inclusionai/ling-3.0-flash:free`, default HTTP timeout).
   - Create `AiReport` with `ai_response`, then set `report_name = "Track - {id}"`.
   - Save **all** submitted answers as `UserAnswer` rows linked by `ai_report_id`.
3. Return `report_ids`.

**Edge cases**

- If the AI call fails or returns invalid JSON, `callOpenRouter` returns `[]`, a report is **still created**, and the result page shows `riskLevel: "Unknown"` with empty lists.
- If answers span several organs, every answer is saved once **per organ group** (duplicates). The UI only submits one organ at a time, so this does not happen in normal use.
- `organ_name` is passed to `AiReport::create` but is not fillable and has no column, so it is silently dropped.
- The request runs while the user waits. There is no queue for symptom reports.

---

## 11. Symptom history (tracks) ✅ Implemented

**Location:** the history list on `/track` (`components/TrackHistory.jsx`).

| Action | API | Notes |
|---|---|---|
| List | `GET /api/tracks?page=&perPage=` | Paginated `ai_reports` of the user, **oldest first** (`answered_date asc`) |
| Rename | `PUT /api/tracks/{id}` `{report_name}` | Max 255 characters |
| Delete | `DELETE /api/tracks/{id}` | Linked `user_answers` rows are removed by the live-DB FK `ON DELETE CASCADE` |
| Open | navigate to `/trackResult/{id}` | |

`TrackHistory.jsx` uses the shared Axios instance like the rest of the app (since 2026-11-20; it used to call `fetch` with its own hard-coded URL).

---

## 12. Questionnaire drafts ✅ Implemented

Answers in progress are saved to `localStorage` on every change by `pages/Questions.jsx`.

| Key | Used for |
|---|---|
| `draft_daily_user_{userId}` | Daily check-in |
| `draft_organ_{organId}_user_{userId}` | Symptom questionnaire |

**Rules**

- Draft content: `{organId, organName, answers, currentIndex, version: 1, timestamp, userId?}`.
- When questions load and a draft exists, a **resume overlay** lets the user continue or start over.
- A daily draft from a previous calendar day (device local time) is discarded.
- The draft is removed after a successful submit, or when all answers are cleared.
- `/track` lists symptom drafts in progress (`utils/draftStorage.js → getUserDrafts`), with **Resume** and **Delete**.

---

## 13. Landing and Terms pages ✅ Implemented

- `/Landing` (`pages/LandingPage.jsx`): the public marketing page, redesigned on 2026-11-21. Sections live in `components/landing/` (header, hero with an HTML dashboard preview, how it works, features, organs, results guide with a safety note, FAQ, final call to action, footer); all text is in `components/landing/content.js` in English and Burmese. Copy describes only real features: the old fabricated testimonials, statistics and claims (HIPAA, doctor-reviewed, PDF downloads, no registration needed) were removed. Animations use GSAP, run once, and are skipped when the device asks for reduced motion. Organ images are resized copies in `assets/landing/`; prostate and uterus are shown as icons.
- `/Terms` (`pages/Terms.jsx`): bilingual terms, redesigned on 2026-11-21 to match the landing page (same fonts, colours and language switch; `?lang=my` also works). Text lives in `components/terms/termsContent.js`. It opens with a plain-language "In short" summary, then 12 numbered sections with a contents list (sticky on desktop, collapsible on phones). When opened from registration (`state.from === "register"`) it shows an Accept / Decline box and returns the user to `/register` with the form state and the acceptance flag; Back returns to `/register`, otherwise to `/`. The text was corrected to match the app: results are written by an AI model (not fixed rules), and answers, previous scores and gender are sent to an external AI service (not name or email). The terms have not had legal review and have no real contact address yet.
- `/` shows Home to a logged-in user. An anonymous visitor who opens the root URL is sent to `/Landing` (since 2026-11-21; before, they were sent to `/login` with an alert). Other protected pages still redirect to `/login`.

---

## 14. Legacy organ status (removed)

`GET /me/organs` (`MeController::organs`) derived organ statuses from the legacy `tracks` table, which does not exist. Nothing in the frontend called it. At the project owner's request, the endpoint, the `Track` model, `TrackFactory` and the `tracks` migration were removed on 2026-11-20. Organ statuses come from `GET /latest-organ-status` (§7).
