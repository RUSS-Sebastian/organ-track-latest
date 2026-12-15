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
   - [Password reset](#2a-password-reset--implemented)
3. [Logout](#3-logout--implemented)
4. [Profile and avatar](#4-profile-and-avatar--implemented)
5. [Language preference](#5-language-preference--implemented)
6. [Daily habit check-in](#6-daily-habit-check-in--implemented-with-known-gaps) ✅ Implemented (v3)
7. [Home organ dashboard](#7-home-organ-dashboard--implemented)
8. [Organ detail](#8-organ-detail--implemented)
9. [Report Store (removed, future work)](#9-report-store-date-range-health-analysis--removed-2026-12-05)
9a. [Show-at-clinic doctor summary](#9a-show-at-clinic-doctor-summary--implemented)
10. [Symptom tracking](#10-symptom-tracking--implemented)
11. [Symptom history (tracks)](#11-symptom-history-tracks--implemented)
12. [Questionnaire drafts](#12-questionnaire-drafts--implemented)
13. [Landing and Terms pages](#13-landing-and-terms-pages--implemented)
14. [Legacy organ status (removed)](#14-legacy-organ-status-removed)
15. [Google sign-in](#15-google-sign-in--implemented)
16. [Health profile](#16-health-profile--implemented)

---

## 1. Registration ✅ Implemented

**Purpose:** create a user account. **Roles:** anonymous visitor.

**User journey**

1. User opens `/register` (`pages/Register.jsx`).
2. User fills in name, email, password, confirm password and gender, and ticks the terms checkbox.
3. The "Terms of Service" link navigates to `/terms`, passing the in-progress form (without the passwords) and language in router state. The passwords are kept in memory only (`utils/registerDraft.js`), so they never enter browser history. `Terms.jsx` can send the user back with `termsAccepted`, and the form, passwords included, is restored.
4. On submit, the client validates fields, then sends `POST /api/register` (including `language_preference: "Bur" | "Eng"`).
5. On success (`201`, `{requires_verification: true}`), the app navigates to `/verify-email` (`pages/VerifyEmail.jsx`) with `{lang, email, justRegistered: true}` in router state. The page shows the target email, 60-minute expiry & spam-folder guidance, a **Resend verification email** button (`POST /api/email/verification-notification`, 60-second cooldown), and a link to `/login`. **No token is issued at registration.** If `verification_email_sent` is `false`, the page says the email could not be sent and asks the user to resend it.
6. Clicking the signed link in the verification email hits `GET /auth/email/verify/{id}/{hash}`: valid links mark `email_verified_at` and redirect to `/login?verified=1`; expired, tampered, or invalid links redirect to `/verify-email?status=expired|invalid|failed` with an email input to request a fresh link.

**Backend:** `AuthController::register` lower-cases the email, validates, hashes the password with `Hash::make` (bcrypt), creates the unverified `User`, and sends `VerifyEmailNotification` synchronously via `EmailVerificationService`.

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

1. User opens `/login` (`pages/Login.jsx`) and enters email and password. If arriving from a verification link (`/login?verified=1`), a green alert confirms their email is verified.
2. Client validates presence and email format, then sends `POST /api/login`. Errors are shown in English or Burmese: wrong email or password (401/422), unverified email (`403` with `code: "email_not_verified"`, showing an inline warning and a **Resend verification email** button with a 60-second cooldown), too many attempts (429), or no connection. After a failed attempt only the password is cleared. The page language comes from router state, `?lang=`, or the landing page choice.
3. On success the token is saved to `localStorage["token"]` and pushed into `UserContext` with `setToken`.
4. If `localStorage["pendingReportId"]` exists, `validatePendingReport` (`utils/reportUtils.js`) calls `GET /api/report-status/{id}` with the new token. If the report belongs to this user it is kept and the progress card resumes; otherwise (404/401) it is removed.
5. Navigate to `/health-profile` when arriving from registration or `?verified=1` with `has_health_profile === false`; otherwise navigate to `/`.

The page also offers **Continue with Google** (§15). Since 2026-11-22 each login keeps only the user's 5 newest tokens.

**Session restore:** on every app load, `UserProvider` (`context/UserContext.jsx`) reads the token and calls `GET /api/me`. While the first user data loads (token present, no user yet), a branded loading screen replaces the app; it fades in after 0.25 s so fast loads do not flash it. Later refreshes (`refreshUser()`, e.g. after a language change) keep the current page on screen (since 2026-11-21; before, every refresh replaced the whole app with a spinner). If the call fails, `user` becomes `null`, but the token is **not** removed.

**Backend:** `AuthController::login` looks up the user case-insensitively by email, checks the password with `Hash::check`, blocks unverified accounts with `403 email_not_verified`, and creates a Sanctum token named `api-token` that expires **7 days** after creation.

**Known defects**

- An invalid or expired token stays in `localStorage`. `PrivateRoute` checks only that a token exists, so the user still sees protected pages, but API calls fail. See [AUTHENTICATION_AND_AUTHORIZATION.md](AUTHENTICATION_AND_AUTHORIZATION.md).

---

## 2a. Password reset ✅ Implemented

**Purpose:** let a user who forgot their password choose a new one through an emailed link. **Roles:** anonymous visitor.

**User journey**

1. On `/login` the user taps **Forgot password?** (right-aligned under the password field). The typed email and the page language are passed in router state.
2. `/forgot-password` (`pages/ForgotPassword.jsx`) shows an email field (prefilled). Submitting sends `POST /api/forgot-password` with `{email}`. The route is rate-limited (`throttle:password-email`); 429 shows "too many attempts" and a network failure shows a connection message.
3. On 200 the page always shows the same message: "If an account exists for that email, we've sent a link...". It never says whether the account exists. The button then has a 60-second cooldown.
4. The email contains a link to `/reset-password?token=...&email=...`. The link is valid for **one hour**. Google-only accounts (no password) receive an email saying the account uses Google sign-in instead of a reset link.
5. `/reset-password` (`pages/ResetPassword.jsx`) reads `token` and `email` from the query string (`readResetLink`). If either is missing it shows an "invalid link" state with a link to `/forgot-password`. Otherwise it shows the email read-only, a new-password field with the live checklist (`components/auth/PasswordChecklist.jsx`) and a confirm field.
6. Submit validates client-side (`validateResetForm`), then sends `POST /api/reset-password` with `{email, token, password, password_confirmation}` (`throttle:password-reset`).
7. On 200 the app navigates to `/login` with `replace: true` (so the token is not in the back button) and `{lang, email, passwordReset: true}`; Login shows a green "Your password has been reset" alert.
8. An invalid or used token (`422`, `code: "invalid_token"`) switches the page to the invalid state. A weak password (422 on `password`) keeps what the user typed and shows the rules. Other errors keep the typed passwords.

**Backend:** `Auth/PasswordResetController` (`sendLink`, `reset`). A successful reset also **logs the user out of every device**: all of the user's Sanctum tokens are deleted, so they must log in again with the new password.

**Edge cases**

- A reset link works once. Opening it again shows the invalid state.
- The page language follows router state, `?lang=` or the landing page choice, like the other auth pages.

---

## 3. Logout ✅ Implemented

1. In `/settings` (`pages/Settings.jsx`, redesigned 2026-11-21; the old `Settings1.jsx` and `ConfirmModal.jsx` were removed) the user taps **Log out** and confirms in an in-page dialog.
2. Client sends `POST /api/logout`.
3. Backend `AuthController::logout` deletes the **current** access token only. Other devices' tokens remain valid.
4. Client removes `token` and `pendingReportId` from `localStorage`, calls `UserContext.setToken(null)` (clears the in-memory user) and navigates to `/login` (replace).

**Edge cases**

- If the API call fails, the `localStorage` entries are **not** cleared and the dialog shows an error message (no `alert()`). An expired token returns 401, which the Axios interceptor already sends to `/login`.
- Before 2026-11-21 the page did not call `setToken`, so the in-memory user stayed set until a full page reload.
- Questionnaire drafts in `localStorage` are not cleared at logout.

---

## 4. Profile and avatar ✅ Implemented

**Purpose:** view and edit name, gender, password and profile image. **Route:** `/EditProfile` (`pages/EditProfile.jsx`).

**Flow**

1. Page loads `GET /api/profile`, which returns the `image` as an absolute URL built with `asset('storage/...')`.
2. The page (redesigned 2026-11-21; password flow separated 2026-11-26; text in `components/settings/profileText.js`) is always editable; there is no separate view/edit mode. It has two independent forms across three cards:
   - **Profile photo & Your details form:**
     - **Profile photo:** preview, Choose photo, Undo. The type (JPG/PNG/GIF) and the 10 MB limit are checked in the browser first.
     - **Your details:** name; email, read-only, with a note that it can't be changed; gender as two large choices.
   - **Password card (separate form, hidden for Google-only accounts):** closed by default. **Change password** opens **Current password**, **New password** (with the **same live rule checklist as sign-up** `PASSWORD_RULES`: 8+ characters, upper, lower, number, one of `@$!%*?&`), **Confirm new password**, a note that other devices will be logged out, and an independent **Update password** button.
3. On save:
   - **Profile form (`Save changes`):** uploads photo via `POST /api/profile/image` and/or updates `name`/`gender` via `PUT /api/profile` (which prohibits `password`). Success shows an in-page message and calls `refreshUser()` so the shell's name, avatar photo and gender organ update at once. "Nothing has changed yet" and field errors are shown in the page. If the photo saved but the details failed, the message says so.
   - **Password form (`Update password`):** validates client-side (`validatePasswordForm` in `components/settings/passwordValidation.js`), then sends `PUT /api/profile/password` with `{current_password, password, password_confirmation}`. On success, clears the fields, collapses the card, and shows a confirmation alert; on 422/429/network error, keeps typed inputs so the user can fix the highlighted field.

**Backend:** `AuthController::profile`, `updateProfile`, `updateImage`, `updatePassword` (`ChangePasswordRequest` + `PasswordService`). Profile images are stored on the `public` disk under `profiles/`, and the previous image file is deleted.

**Rules**

| Field | Rule |
|---|---|
| `name` | sometimes, string, max 255 |
| `gender` | sometimes, `male` / `female` |
| `current_password` (`PUT /profile/password`) | required, string, must match current password hash (`5/min` per-user rate limit) |
| `password` (`PUT /profile/password`) | required, string, min 8, upper/lower/number/`@$!%*?&`, `different:current_password`, `confirmed` (`prohibited` on `PUT /profile`) |
| `image` | required, image, jpg/jpeg/png/gif, max 10 240 KB |

**Edge cases**

- Changing gender changes which gender-specific organ is scored and shown **from the next daily report**. Existing history is unchanged.
- `GET /api/me` also returns `image` (same URL as `/profile`, since 2026-11-21), and `UserAvatar` (`components/app/AppNav.jsx`) shows the photo in the sidebar, top bar and Settings, falling back to the initial when there is none or it fails to load.
- Since 2026-11-26, changing the password requires the current password, disallows reusing the current password, and is rate-limited to 5 attempts per minute per user (`429`).
- Images are served from `public/storage`, so the storage symlink must exist (see [SETUP_AND_DEVELOPMENT.md](../guides/SETUP_AND_DEVELOPMENT.md#44-storage-link-for-profile-images)).

---

## 5. Language preference ✅ Implemented

**Purpose:** choose English or Burmese UI. **Route:** `/settings`.

**Flow:** on `/settings` the user taps English or မြန်မာ (two large radio cards, each language written in its own script; no separate Save step) → `PUT /api/user/language` with `language_preference: "Eng" | "Bur"` → "Saved" → `refreshUser()` re-fetches `/api/me` → components re-render. A failed save reverts the choice and shows a message.

**Settings page (2026-11-21):** profile card (initial avatar, name, email, gender, **Edit profile** → `/EditProfile`, a note that gender decides prostate vs uterus), Language, About (Terms of Service plus the wellness/not-a-diagnosis disclaimer) and Account (Log out). The old page listed Security, Notifications, Privacy, Help & Support, Report a problem and Add account. None of them did anything (they only logged to the console), so they were removed.

**How translation works**

- There is **no i18n library**. Each component holds an inline `translations` object with `en` and `mm` (or `my`) strings and checks `user?.language_preference === "Bur"`.
- Questions and options come from the API with both `*_en` and `*_mm` fields. `Questions.jsx` also has a local toggle that changes the display language without saving it.
- The public Landing page has its own language switch (`EN` / `မြန်မာ`). The choice is remembered in `localStorage["landingLang"]`, can be set with a `?lang=my` or `?lang=en` link, and is passed to Login, Register and Terms as router `state.lang` (`en`/`my`).
- The AI writes in English (only the English question and option text is sent to it). Since 2026-11-22 the Organ details and Symptom result pages have an **Advice language** switch (English | မြန်မာ). It defaults to the app language and is remembered in `localStorage["aiTextLang"]`. The first time Burmese is chosen for a report, the page asks the server to translate it (`POST …/translate`; see API_DOCUMENTATION) and shows "Translating…". The copy is then saved with the report, so later views are instant. On failure the English stays visible with a Try again button. Burmese text is marked as an AI translation that may contain mistakes. Frontend: `components/ai/` (`AiLanguageSwitch`, `useAiLang`, `useBurmeseText`).

---

## 6. Daily habit check-in ✅ Implemented (with known gaps)

> **Check-in v3 (Phase 1, 2026-12-07).** `/questions/daily` is now the page `DailyCheckIn.jsx`; the text below describes the old flow of 62 fixed questions, which is switched off once `CheckInQuestionSeeder` has run. What v3 does:
> 1. **Opener (when weekly check is not due):** "Nothing unusual noticed" / "Something feels off", nothing pre-selected. "Nothing unusual noticed" skips straight to daily habit cards; "Something feels off" opens the warning-signs list at once. When the 7-day weekly safety check is due (`sweep_due = true`, including Day 1), the check-in skips the two-button opener and opens the single-page **Weekly safety check** directly.
> 2. **Warning-signs list** (`SIGN-SCREEN-01`, 37 options grouped by body area on one expandable accordion screen): shown directly when `sweep_due` is true (7+ calendar days since last answered) or anytime the user picks "Something feels off". It is outside the card limit; every body area expands on tap with a live selected-count badge, while the optional private panel, "None of these noticed", and "Not sure" stay immediately reachable at the bottom. Options for the other sex and the diabetes-only option are hidden.
> 3. **Due list of cards**, at most 12 a day: up to 3 gates (re-asked every 90 days), the 7 daily core questions, then the most overdue of the rest. Cards are single choice, multiple choice, a typed number, or a multi-row tap counter (`number.rows`); every card has "Not sure".
> 4. **Result:** the submit response lists the warning levels of the ticked signs; the page shows them in a banner above the report, most urgent first. "Not sure" or an empty list never shows an all-clear.
> 5. **Privacy shield (Privacy mask)** (`PrivacyMaskToggle.jsx`, shown on Home, check-in, organ details, Symptom Checker, and Show at Clinic): clear ON/OFF switch pill (default off, configurable in Settings via `privacy_mask_default`) paired with a `?` help modal (`PrivacyMaskHelpModal`). When ON, private check-in cards hide both headings and choices/inputs until *"Show the question"* is tapped (revealing units too), skipped private warning panels stay closed across back/reload, private Symptom Check results and legacy reports cover AI guidance & details, Clinic Summary masks sensitive conditions (`HIV`, `TB`, `Hepatitis B/C`, `Depression`, `Anxiety`) and pregnancy status, pregnancy reminders on Home/Daily Check-In show neutral labels, and toggling Privacy Shield re-hides all previously revealed items via `useMaskReveal`/`useMaskRevealMap`. Urgent safety level headlines are never hidden. It is not a password lock.
> **Open signs and fever watch (Phase 2, first slice).** A serious warning sign (level `emergency_now` or `urgent_today`) ticked on the weekly list opens a row in `user_open_signs` and is asked about every day after: "Still there / It went away / I saw a doctor". Only "I saw a doctor" closes it; "Still there" shows its warning again; "It went away" keeps it open with "Even if it went away, please see a doctor". Ticking "a fever" opens a fever watch instead: the fever questions (`SIGN-FEVER-01A`, `SIGN-FEVER-01B`) come first in the check-in every day, outside the 12-card cap, until 3 days after the user says it has gone. Follow-ups come from `GET /api/check-in/today` (`follow_ups`) and are answered in `POST /api/submit-daily` (`follow_ups`). Design: `docs/archive/superpowers/specs/2026-12-06-open-signs-fever-watch-design.md`.
> **Results: habit build-up (2026-12-07).** The check-in no longer produces organ scores. After sending, the page shows, in this order: the warnings, the pregnancy notice, a short AI **note** (polled from `GET /report-status/{id}` for up to 60 s, then a fixed text), and "Today your answers touched" (rule-based, from `today_effects`). The "already done today" screen shows the note again. The floating progress card is no longer started by the daily check-in (symptom reports still use it). The job description further down (scores, ±2 limit, 15 organs) is the **old** behaviour: `GenerateDailyHealthReportJob` now builds `DailyNotePrompt`, saves `health_reports.note` and writes no organ rows; a note that advises water is dropped; after three failures the report is `completed` without a note. Design: `docs/archive/superpowers/specs/2026-12-07-habit-build-up-results-design.md`.
> **Missing daily habits (2026-12-07).** Activated 5 lifestyle habits without schema changes: `ACT-FOOD-01` (2 custom rows: Fruit & Vegetable portions) and `ACT-DRINK-02` (8 drink rows) in daily `core`; `ACT-TOB-01` (4 tobacco rows daily when `GATE-TOB-01 = 3`, ruled out in Habit Build-Up by options `[1, 2]`); plus inline conditional follow-ups (`follow_up_cards`) `ACT-ALC-02` (6 rows after `ACT-ALC-01 >= 1`, skippable) and `ACT-HEAT-02` (8 options after `ACT-HEAT-01` options `[2, 3, 4]`, exclusive `[7, 8]`). Multi-row number cards (`config.number.rows = true`) use `48px+` `−`/`+` tap counters starting at `0` with direct numeric input and Privacy Mask support. `HabitBuildUpService::answers()` sums `row_values` for numeric targets (`ACT-FOOD-01`, `ACT-TOB-01`) and excludes `0`-value rows from matching option links (`ACT-DRINK-02`). Design: `docs/archive/superpowers/specs/2026-12-07-missing-daily-habits-design.md`.
> **Numeric clinical warning rules (Phase 2, 2026-12-08, updated 2026-12-15).** Activated all 6 remaining clinical/numeric rules without schema changes: `ACT-PAIN-02` (`+ ACT-PAIN-02B` dose spacing/cold-flu overlap + `<50 kg`/liver/kidney/alcohol cautions), `TREND-WEIGHT-01` (`+ TREND-WEIGHT-01B` heart-failure sudden gain; Asian BMI `<16.0` `urgent_today`, `16.0–16.9` `see_soon`, `>=23.0` + high waist/comorbidities `see_soon`, `>5%` loss `within_2_weeks` against the highest dated weight within 180 days, ignoring stale/undated profile weights), `TREND-WAIST-01` (`in`/`cm` toggle, skipped in pregnancy), `TREND-BP-01A/B/C/D` (dual systolic/diastolic `PairNumberCard` with optional 2nd reading averaged, `>=180/120` WHO red-flag `emergency_now`/`urgent_today`, pregnancy `>=140/90` `urgent_today`, multi-day high `see_soon`, `<90/60` + T2DM/80+ dizziness `TREND-BP-01D`), `TREND-SUGAR-01A/B/R/C` (`mg/dL`/`mmol/L` toggle, timing targets, DKA symptoms `emergency_now`, hypo `<54`/`<70` alerts), and `TREND-SUGAR-02` + `B` (`HbA1c > 7.0%` `see_soon` + accuracy caveats). Evaluated on submit by `NumericWarningService`. Design: `docs/archive/superpowers/specs/2026-12-08-numeric-warning-rules-design.md`.
> **Mood screening, Pregnancy weeks, SIGN drills & Clinic summary (2026-12-08 – 2026-12-09).** Added PHQ-2 (`MOOD-PHQ-01`) / GAD-2 (`MOOD-GAD-01`) 14-day mood screening, gestational weeks (`GATE-PREG-01B`) + third-trimester side-sleep (`ACT-SLEEP-04` `>= 28w`) + `ACT-PAIN-01` (`>= 20w`), all remaining 22 `SIGN-*` follow-up drills (`27` active `follow_up_only` cards), and the 30-day printable Show-at-Clinic summary (`/clinic-summary`, `GET /api/clinic-summary`).
> **Same-day edit, Night-shift clock & Review checklist (2026-12-09, updated 2026-12-15).** Users who have already submitted today's check-in can now tap **"Edit today's answers"** on `/checkin` (`Countdown.jsx` → `/questions/daily?edit=1`) to reload today's answers (`GET /api/check-in/today?today=...&edit=1`, preserving blood-sugar follow-ups for profile-only diabetes users too) and save corrections via `PUT /api/submit-daily` (atomically replacing today's `ai_report_id IS NULL` answers and re-queueing the existing report; `POST /api/submit-daily` still returns `409 already_submitted` against duplicate creates). Night-shift workers can choose a custom day-reset hour (`00:00` midnight, `04:00`, `06:00`, or `12:00` noon) in **Settings** (`localStorage["day_reset_hour_<userId>"]` via `src/utils/checkInClock.js`), which shifts the effective local `today` date and countdown target across Home, Daily Check-In, Clinic Summary, and Each Organ views. Pending native Burmese and clinician review items are tracked in `docs/reviews/CLINICIAN_AND_BURMESE_REVIEW_CHECKLIST.md`. Design: `docs/archive/superpowers/specs/2026-12-09-same-day-edit-shift-clock-design.md`.
> **Phase 0 Clinical Safety, Privacy & Copy Truth (2026-12-09, updated 2026-12-15).** Added deterministic red-flag triage rules (`SymptomRedFlagRules`), water-advice filtering (`AiReportService::stripWaterAdvice`), `OpenSignService` + `ClinicSummary` integration, and top-level `WarningBanner` alerts to the legacy Symptom Tracker (`/track`, `Track.jsx`); added `NumericWarningService` warnings to `ClinicSummaryService` (with age-based upgrades `SIGN-WOMEN-02B#2/#3` `50+` `see_soon`, `SIGN-GENITAL-01#4` `55+` `within_2_weeks`, recent-history paracetamol weight/alcohol checks, and `GATE-PREG-01` `"Not sure"` protection), same-day `open_signs` rollback on `PUT /submit-daily` (`OpenSignService::reconcileSameDay`), `PregnancyWeeks::isPregnant` 42-week expiry & profile timestamp precedence, and pregnancy severe-hyperglycemia escalation; restored `SIGN-HEAT-01B` `B2a`/`B2b` choices and `ACT-SLEEP-03` warning levels; removed plain-text `formattedQA` from `job_params`/`jobs`; added a print-unmask confirmation modal to `ClinicSummary.jsx`; fixed stale UI copy/Burmese ulcer phrasing; and generated `docs/reviews/CLINICIAN_REVIEW_CATALOG.md` (`92` cards, `84` active).
> **Phase 1 Habit Loop, Sparklines & Clinic Summary v2 (2026-12-09).** Added **"One Small Step Today"** (`SmallStepCard`, `user_small_steps`, `GET /api/small-step/today`, `PUT /api/small-step`, `POST /api/small-step/check`) with 7-day streak tracking; added **7-day improvement momentum** (`recent_7_days === 0 && days >= 1` → `"0 of last 7 days — improving"` badge on Home/Organ/Clinic Summary) and zero-dependency SVG `<MeasurementSparkline />` trend charts for BP, blood sugar, weight (`kg`/`lb`), HbA1c, and waist; surfaced active unsnoozed `open_signs` and recent measurements on `Home.jsx`; enriched `/clinic-summary` with `medicine_details` (`.detail`), `ACT-MED-01` adherence, `section_dates` staleness pills, and a printable *"bring your medicine bags"* reminder; added 30-day **"Discussed with doctor" snooze** (`POST /api/open-signs/{id}/snooze`, restricted strictly to chronic non-emergency numeric codes, with chronic `see_soon` trends opened in `user_open_signs` and clean EN/MM `CHRONIC_LABELS`); and toned isolated `< 50 kg` routine paracetamol down from `see_soon` to calm `watch` guidance.
> **Phase 2A Senior Accessibility, Health Profile Comfort, Symptom Comfort & Offline PWA (2026-12-10).** Restored `17px`/`18px` base typography and Burmese `1.85` line-height on `.app-shell`, added Normal / Large text sizing (`data-text-size`), opt-in daily check-in reminder settings + Home due banner (`displayPrefs.js`), persistent `TopBar`/`SideNav` language switching (`PUT /user/language`), and Home's **`All | To watch | Helping`** organ filter (`To watch` sorted first); upgraded Health Profile with Myanmar `ft/in` & `lb` defaults, bidirectional Age ↔ Birth Year entry, and `[No]` status support on Medicines & Allergies; turned off 450 ms auto-advance and added explicit **`Not sure`** (`status: "unknown"`) support on organ symptom questionnaires (`Questions.jsx`, `SymptomReportService`); removed unused Font Awesome CSS and 98 unused npm packages, converted all 14 organ PNGs to `.webp` (`-679 kB`), and added a Web App Manifest + network-only-API Service Worker (`public/sw.js`, strict `worker-src`/`manifest-src` CSP).
> **Phase 2B Caregiver / Family Helper Mode (2026-12-10, updated 2026-12-15).** Added revocable, expiring read-only family links (`user_caregiver_shares`, `CaregiverShareService`, `CaregiverShareController`) and a 1-tap **"Copy weekly summary (Viber / Messenger)"** helper in **Settings** (`CaregiverShareCard.jsx`). Users can create up to 5 active links (`7 / 30 / 90` days) whose raw 48-hex-char tokens are returned once and stored as SHA-256 hashes, see when a link was last viewed, and revoke any link immediately. Caregivers open `/caregiver/:token` (`CaregiverView.jsx`) with zero login required and full EN / မြန် language switching; invalid, expired, or revoked links return `404` (never `401`) and render a calm non-redirect card. The public summary strictly exposes only weekly check-in days (`0–7`), organ watch/helping counts, non-sensitive active Small Step streak (recalculated live for today via `SmallStepService::streak7d`), an urgent doctor-visit flag (counting unsnoozed active `open_signs` with `snoozed_until < today`, matching Home without revealing sign codes/symptom text), and a clear non-diagnosis disclaimer—never exposing email, health profile conditions/medicines/allergies/pregnancy/removed organs, or sensitive habit topics.
> **Phase 3A Data Rights, Cross-Device Preference Sync, Logout Hygiene & Dead-Code Cleanup (2026-12-10).** Added self-service personal data export (`GET /api/account/export`, downloadable JSON bundle) and permanent account deletion (`DELETE /api/account` with current-password guard or `"DELETE"` confirmation for Google-only accounts, revoking Sanctum tokens and deleting all user records and avatar files); added cross-device sync for `day_reset_hour` and `privacy_mask_default` (`users` columns, `GET /api/me`, `PUT /api/user/preferences`, hydrated per session in `UserContext.jsx` with a **Privacy mask by default** toggle in Settings); centralized shared-phone client cleanup (`clearUserClientData.js`) to wipe tokens, `privacyMask`, `sessionStorage` hydration, and all questionnaire drafts (`draft_organ_*`, `draft_daily_user_*`, `checkin-v3-draft-*`) on logout, password reset, `401`, and account deletion; and retired dead `<ReportBubble />` / `pendingReportId` UI code and the unused v1 score/chart API endpoints (`/latest-organ-status`, `/organ-report*`, `/organ-chart`, `/organ-report-specific/*/translate`).

**Purpose:** collect the day's habits and show which ones are building up on each organ. **Roles:** registered user.

### Components

| Layer | Items |
|---|---|
| Frontend | `pages/Countdown.jsx` (`/checkin`), `pages/Questions.jsx` (`/questions/daily`), `components/ReportBubble.jsx` (the floating progress card, mounted globally in `App.jsx`), `components/report/` (`reportProgress.js` turns the real status into a step, `reportText.js` holds its bilingual text), `pages/Home.jsx` |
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
        FE-->>U: "Thank you" screen with Go to Home; floating progress card appears ("Preparing your report", step 2 of 3)
        loop every 3 s
            FE->>API: GET /report-status/{id}
        end
        W->>DB: status = processing
        W->>AI: prompt (answers + previous scores)
        AI-->>W: JSON {organs:[...15]}
        W->>DB: insert health_report_organs ×15, organ_score_histories ×15
        W->>DB: status = completed
        API-->>FE: status completed (+ organs)
        U->>FE: Tap View on the "Your report is ready" card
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
- **Each user is asked only the questions that fit their gender** (since 2026-11-23). `questions.gender` is `common`, `male` or `female`; a male user gets the `common` and `male` questions (59), a female user the `common` and `female` ones (61). Women-only: 208, 214, 216. Men-only: 235. The old "I am Male" options (748–750) are switched off. `GET /daily-questions`, `GET /daily-check` and `POST /submit-daily` all use this same rule; an answer to a question that does not apply is skipped, not saved and not sent to the AI.
- **Answered today** = the user already has today's report, **or** (today's non-symptom answers to the questions that apply to the user's gender) ≥ (count of active daily questions that apply to the user's gender).
- **Changing gender in Settings mid-day:** answers to questions that no longer apply do not count towards the totals (for example 58 of 59 after a woman who answered 61 becomes a man), but because her report for today already exists the day still counts as done and she is not asked to answer again. A browser draft saved under the other gender is discarded (drafts store the gender; older drafts without one are still accepted), and the submit sends only the questions currently shown.
- **Score change is limited to ±2 per day, within 0–100.** The AI is told this in the prompt, and since 2026-11-20 the job also enforces it before saving.
- The client requires every question to be answered before submitting. The server does **not** check completeness.

### Edge cases and known gaps

| Situation | Current behavior |
|---|---|
| Second submission on the same day | **409** `{code: "already_submitted", health_report_id, status}` before anything is saved. Answers and report are written in one transaction, so a rejected submission leaves no answers. The client shows a bilingual "already submitted today" message, shows the existing report's progress card if it is not completed, and returns Home. *(Fixed 2026-11-20; before, this was a 500 that left duplicate answers.)* |
| Queue worker not running | The report stays `pending` and the card keeps polling. It shows "Waiting to start"; after 5 minutes (counted from the stored start time) it says the report is taking longer than usual and the user can keep using the app. The development database contains 6 `pending` reports. |
| AI fails 3 times | Status becomes `failed` → the card says "We couldn't prepare your report" with a red step → **Try again** calls `POST /retry-report/{id}`, restarts the start time and polling. A failed retry shows an inline message |
| Retry after partial save | *Fixed 2026-11-20:* results are saved in one transaction with `updateOrCreate`, so a retry cannot duplicate rows or hit `unique_user_organ_date`. Covered by tests |
| Long AI call vs. queue `retry_after` | *Fixed 2026-11-20:* `retry_after` is 300 s (was 90 s), above the job's 280 s timeout. A duplicate run of a completed report is skipped |
| AI returns too few organs or bad scores | Missing organ → attempt fails and retries (up to 3). Out-of-range or non-numeric scores are bounded, not rejected |
| Logout or another user signs in mid-generation | Logout, the 401 handler and the login check remove `pendingReportId` and fire `pendingReportChanged`; the card also re-reads the stored id after every status check and resets on a mismatch or a 401/404, so one user's card never follows another. *(Fixed 2026-11-23; the old bubble kept polling.)* |
| Page refresh during generation | `pendingReportId` and `pendingReportStartedAt` (`"<id>:<ms>"`) persist. The card shows the same real step again; the start time is kept, so the "taking longer" line is not reset. A start time stored for a different report id is replaced. There is no simulated percentage any more |
| Closing the card (×) | While working, × hides the card for this session only (it returns on reload). On a ready card, × clears the report like View but stays on the current page (Home still reloads). On a failed card, × asks for confirmation first; confirming clears `pendingReportId` and the card disappears, but the report stays `failed` in the DB. View on a ready card clears the stored keys, fires `reportCompleted` and opens Home |
| Check-in start page | Redesigned 2026-11-21 (`pages/Countdown.jsx`, text in `components/checkin/checkinText.js`). States: loading skeleton; **ready** (question count from `/daily-check`, topics, Start, or Continue with "12 of 59 answered" when today's draft exists; the total is 59 for men and 61 for women); **done** (countdown to local midnight, then it re-checks `/daily-check` by itself); **error** (Try again). The old unused test-mode panel and looping background animation were removed. |
| Mood screening pair (v3, 2026-12-08) | `MOOD-PHQ-01` (PHQ-2) and `MOOD-GAD-01` (GAD-2) are scheduled together every 14 days (`cadence_days: 14`, `sensitive: true`, `skippable: true`). `MoodCard` hides title, items, and support note behind the Privacy Mask until revealed, requires both items to advance (or `"Not sure"` / `"Prefer not to answer"`), and keeps a calm bilingual support note visible even when skipped. A score `>= 3/6` emits a non-diagnostic `see_soon` warning (tailored when `HealthProfile` lists depression/anxiety; never `emergency_now`). |
| Pregnancy weeks, side-sleep & NSAID rules (v3, 2026-12-08) | `GATE-PREG-01B` (`1–42` weeks) triggers inline after `GATE-PREG-01` = Yes; tapping `"Not sure"` shows the calm side-sleep tip immediately without asking `ACT-SLEEP-04`. `PregnancyWeeks` derives current gestational weeks from the newer of `GATE-PREG-01B` (+ elapsed weeks) or `HealthProfile` `sex_health.due_date`. `ACT-SLEEP-04` is scheduled weekly from `28` known weeks, emitting a calm `watch` side-sleep tip when falling asleep on the back or not remembering and linking back-sleeping to `Uterus`. `ACT-PAIN-01` emits `see_soon` + a `Uterus` harm link at `>= 20` weeks or when gestational weeks are unknown, and `watch` at `< 20` weeks, for high-risk profile conditions, or when pregnancy status is unknown. |
| Warning-sign follow-up drills (v3, 2026-12-08) | All 22 `SIGN-*` drills (17 single-card + 5 `A`/`B` two-part drills = 27 `follow_up_only` cards) run directly after `SweepFlow` when their `SIGN-SCREEN-01` option is ticked (including inside `"Check warning signs"` recheck mode via `POST /check-in/warnings`), never count toward the 12-card cap, skip `SIGN-PREG-01A` when already pregnant, and honor the Privacy Mask, `"Skip"`, and `no_store` options on sensitive/private drills. |

---

## 7. Home organ dashboard ✅ Implemented

**Route:** `/` (`pages/Home.jsx` + `components/home/`). **API:** `GET /api/organs/build-up`, `GET /api/daily-check`.

Home shows a greeting, the **Privacy shield** ON/OFF pill + `?` interactive preview help button (`PrivacyMaskToggle.jsx`), the health-profile reminder, a **Today's check-in** card, a one-line summary ("N organs have habits to watch") and a tile for **every** organ of the user. A tile says "N habits to watch · N helping", "No habits to watch right now", "Not enough answers yet" or "Removed (operation)". There are no scores, grades, status colours or status filter; a small amber dot marks a tile with habits to watch. Words come from `components/organ/buildUpLogic.js`.

**Counting rules** (`HabitBuildUpService`, links in `check_in_links.json`): the last 30 days; a daily habit is "to watch" when it was true on more than half of at least 3 answered days (alcohol, tobacco and betel: any day); "Not sure" answers never count either way; `"not_applicable"` options (e.g., `ACT-HYG-02` option `4` for full dentures) satisfy question coverage without counting as harms so older denture-wearers are not locked into "Not enough answers yet"; weak-evidence links are listed apart and not counted. Gender visibility excludes `Uterus` and `Breasts` for non-female profiles and `Prostate` for non-male profiles. For pregnant users, `Uterus` also counts `ACT-SLEEP-04` (at `28+` known weeks) and `ACT-PAIN-01` (at `20+` weeks or when gestational weeks are unknown).

**When "No habits to watch" may appear:** only when every strong or moderate harm habit of that organ has been answered, or ruled out by its gate (for example "I never drink"). Otherwise the tile shows only what helps, or "Not enough answers yet". Organs with no such habit (muscles, gall bladder, prostate, skin) never read as clear. **Not counted yet:** tobacco in a betel quid, because the check-in does not ask that follow-up.

---

## 8. Organ detail ✅ Implemented

**Route:** `/each-organ/:organId` (`pages/EachOrgan.jsx` + `components/organ/`: `HabitLines.jsx`, `OrganParts.jsx`, `organText.js`). **API:** `GET /api/organs/{id}/build-up`.

- With enough answers: **Habits to watch** (title, how often, why, how strong the evidence is), **Helping**, **Weak evidence**, and the habits with **not enough answers**.
- Without enough answers: "Not enough answers yet" with a link to the check-in. It never shows an all-clear.
- A removed organ shows the message and a link to the health profile.
- With the privacy mask on (`maskOn`), alcohol, tobacco and betel lines read "A private habit" until tapped (collapsed into one line in the not-enough list), and **Breasts** (`isPrivateOrgan`) is masked as `"Private organ"` (`EyeOff` icon on Home/EachOrgan header, masked chips on CheckInResults/ClinicSummary) with a tap-to-reveal button on `EachOrgan.jsx`.
- Footer: this shows habits, not a medical test of the organ.

The score ring, date bar, AI summary, four insight cards and trend chart were removed on 2026-12-07. Their legacy backend endpoints (`/organ-report-specific`, `/organ-chart`, `/latest-organ-status`) were retired in Phase 3A (2026-12-10; requests now return `404`).

---

## 9. Report Store (date-range health analysis) 🚫 Removed 2026-12-05

**Status:** removed. The UI was never reachable (the nav tab was hidden while it was unfinished) and the backend was not functional. The full record, the defects that caused the removal and the rebuild plan are in [FUTURE_WORK.md](../reviews/FUTURE_WORK.md#report-store-date-range-health-analysis).

**Intended purpose:** summarize a date range of daily reports into an overall score, per-organ statistics, habit streaks and recommendations.

**Removed pieces:** `pages/Report.jsx`, `pages/ReportInput.jsx`, `pages/ReportDetails.jsx`, `components/TrackReport.jsx`, `Api/HealthAnalysisController`, `Prompts/HealthRangeAnalysisPrompt`, `Models/HealthRangeReport`, and `POST /api/health-report/generate`. Nothing else used them, so no working feature is affected.

---

## 9a. Show-at-clinic doctor summary ✅ Implemented

**Purpose:** give patients a clean, printable handout of their self-reported health background, warning signs, readings, and habits to show a doctor or health worker. **Route:** `/clinic-summary` (`pages/ClinicSummary.jsx` + `components/clinic/`: `clinicSummaryLogic.js`, `clinicSummaryText.js`), reachable in 1 tap from Home (`pages/Home.jsx`) and Settings (`pages/Settings.jsx`). **API:** `GET /api/clinic-summary?today=YYYY-MM-DD&days=7|14|30` (`ClinicSummaryController@show` → `ClinicSummaryService::build`).

- **Time-range selector:** switches between `7`, `14`, and `30` days (default `30`) and shows the date span and total check-in days.
- **Deterministic, zero-AI aggregation:** pulls patient background (`HealthProfile`: age, gender, pregnancy status/weeks, conditions, medicines + `medicine_details`, allergies, removed organs, `section_dates` — no email or user ID), active/fever-watch `OpenSign` items (excluding 30-day doctor-snoozed chronic codes, with `"Discussed with doctor"` snooze action), deduplicated recent warning answers + numeric/symptom warnings (most urgent and newest first), measurements with SVG sparklines (daily averaged BP pairs, blood sugar with timing, HbA1c, weight with `kg`/`lb`, waist), `ACT-MED-01` medication adherence, completed PHQ-2/GAD-2 mood screenings (`score/6`, flagged when elevated `>= 3`), and `HabitBuildUpService` `watch` / `helping` habits (with 7-day improving badges) plus a printable medicine-bags reminder banner. Never calls an AI model.
- **Privacy Mask:** integrates `usePrivacyMask`; sensitive items (private open signs, sensitive warnings, mood screenings, and private habits such as alcohol/tobacco/betel) stay hidden behind a tap-to-reveal button while the mask is on.
- **Printable handout view:** **Print / Save PDF** button triggers `@media print` styles (`index.css`) that hide navigation bars and action controls for clean printing or PDF export.
- **Bilingual & non-diagnostic:** English and Burmese UI copy (`clinicSummaryText.js`; Burmese drafted — needs native check) with prominent top and bottom disclaimers stating that the sheet is a summary of self-reported habits and readings, not a medical diagnosis.

---

## 10. Symptom tracking ✅ Implemented (Redesigned to Symptom Check v2 on 2026-12-13)

**Purpose:** help users who currently feel unwell quickly spot urgent/emergency red flags, understand when to seek care, and prepare clean doctor-visit notes without a 173-question test.

**Routes:**
- `/track` (`pages/TrackSyms.jsx`) — Symptom Check v2 Hub: prominent **Start a symptom check** CTA, persistent `192` / *ပရဟိတ* charity ambulance emergency banner, Privacy Shield toggle (`usePrivacyMask`), active/resolved v2 checks list with 1-tap **I saw a doctor** resolution & **Check again** shortcut, **Show at Clinic** link, and a collapsed **"Older past reports (previous version)"** accordion for legacy v1 `ai_reports`.
- `/track/new` (`pages/SymptomCheckWizard.jsx`) — Guided tap-only 2-step flow:
  1. **Step 1 (Pick body area & symptom):** choose 1–2 of 8 body areas (`head_brain` including eyes/ears/mouth, `chest_heart`, `stomach_gut`, `urine_private`, `back_joints`, `skin_allergy`, `fever_general`, `women_men`) and the everyday symptom(s) (`15` everyday topics including **Mouth, teeth & gums** + gender-filtered **Women's health**, **Breast lump, skin or pain**, and **Men's health** = `18` total catalog topics), plus a **Quick emergency safety check** drawer right on Step 1.
  2. **Step 2 (Quick safety check):** Card 1 lists up to 6 short one-idea emergency signs + `"None of these"` + `"Not sure"` (**immediate emergency short-circuit**: picking any emergency sign skips Cards 2–3 and lets the user jump straight to `192` / emergency instructions in 1 tap). Otherwise Card 2 asks urgent/clinic signs and Card 3 asks 3 tap-only context pills (`duration`, `severity`, `trend`). Zero free-text inputs.
- `/track/check/:checkId` (`pages/SymptomCheckResult.jsx`) — Instant deterministic Action Card (`emergency_now`, `urgent_today`, `within_2_days`, `within_2_weeks`, `see_soon`, `watch`), `WarningBanner` (Privacy Shield aware), deterministic modifier explanations, Myanmar-specific safety notices (e.g., avoid NSAIDs/*ဆေးစပ်* in fever, avoid unprescribed steroid eye drops), escalation red flags, **non-blocking** AI guidance card (`POST /api/symptom-checks/{id}/guidance` with EN/MM toggle, 1-tap Retry, zero `comfort_tips` on `emergency_now`, bilingual water & OTC medication filtering), collapsible **What I answered**, **I saw a doctor**, **Check again**, and **Show at Clinic**.

**Clinical & architecture safeguards:**
- Stored in dedicated `symptom_checks` table (`answers_snapshot`, `triage_result`, cached `ai_guidance`), completely separate from `user_answers` (daily habit build-up) and legacy `ai_reports`.
- Deterministic triage (`SymptomTriageService`): strict `max()` urgency priority, `Not sure` on emergency cards floors at `urgent_today` (never `watch`), `severe + getting_worse` floors at `urgent_today`, `fever` + `better_then_worse` triggers `emergency_now` + opens 3-day `SIGN-FEVER-01` watch, and consented `HealthProfile` risks (age `65+`, pregnancy, diabetes, heart/kidney/liver disease, blood thinners, immunosuppression) raise caution without storing raw `HealthProfile` snapshots.
- Serious findings open `user_open_signs` with `source = 'symptom_check'` and `symptom_check_id` (synthetic escalations are scoped per check as `SCV2#ESCALATED#<id>` / `SCV2#NOTSURE_E#<id>` and preserve `emergency_now` on *"It's still there"*), isolated from daily `OpenSignService::reconcileSameDay()`, and surfaced in `/clinic-summary` (`ClinicSummaryService::recentSymptomChecks` + deduped `recent_warnings` with `sensitive` masking).
- Legacy v1 routes (`/trackResult/:reportId`, `/questions/:organId`, `/tracks`, `/ai-report/*`) remain functional for older archived reports, with `Track.jsx` updated to respect `usePrivacyMask()`.

---

## 10a. Emergency Help & Nearby ပရဟိတ Ambulance ✅ Implemented (2026-12-13, gated off by default since 2026-12-15)

> **Currently hidden by default (`VITE_ENABLE_EMERGENCY_HELP=false`):** Until directory phone numbers are verified, `organ-track-fe/src/utils/featureFlags.js` defaults `EMERGENCY_HELP_ENABLED` to `false`. While disabled, `/emergency` resolves to `NotFound`, all **"Find nearby ambulance"** CTA links (`TrackSyms`, `SymptomCheckWizard`, `SymptomCheckResult`, `WarningBanner`), the **Call 192** button in `SymptomCheckResult`, and the **My saved emergency numbers** card in `Settings` are hidden, while written urgent safety banners and advice remain visible. Set `VITE_ENABLE_EMERGENCY_HELP=true` in `organ-track-fe/.env` and rebuild/restart to restore the full UI.

**Purpose:** give users instant access to national hotlines, their own saved emergency numbers, and nearby Myanmar *Parahita* (charity) ambulances, Red Cross branches, and emergency hospitals—working offline and even if a session has expired. **Route:** `/emergency` (`pages/EmergencyHelp.jsx`, public-capable outside `<PrivateRoute>`, cached by `public/sw.js`).

- **Zero-wait & offline-first directory (`data/myanmarEmergencyDirectory.js`):** Renders national lines (`192`, `191`, `199`, `1830`, Myanmar Red Cross `09-957557000`) and verified city directories (Yangon with sub-zones, Mandalay, Naypyidaw, Taunggyi) right from bundled data—never AI-generated numbers. Honest notes clarify where 192 coverage or Red Cross hours are limited.
- **Privacy-first voluntary location sort:** Does **not** auto-prompt GPS on mount. Tapping **"Find nearest using my location"** computes Haversine straight-line distances (`~X km`) strictly in browser memory (`enableHighAccuracy: false, timeout: 5000, maximumAge: 60000`) without ever sending coordinates to the server or persisting them. If GPS is off/denied/slow, 1-tap City/Region chips filter cleanly instead.
- **Unlisted-town fallback:** Selecting Bago, Mawlamyine, Pathein, or Other (or GPS > 40 km from listed centers) shows an honest notice, nearest major-city backups, and a 1-tap external web search button with a clear disclaimer.
- **Desktop/WebView resilient & fresh-list hygiene:** All phone numbers render in large ASCII digits (`0-9`) alongside both 1-tap `tel:` Call and Copy buttons. Entries older than 180 days automatically display a caution badge, and a **"Number didn't work?"** button logs anonymized reports via `POST /api/emergency-directory/report`.
- **Saved personal emergency numbers (`Settings.jsx` + `/emergency`):** Logged-in users can pre-save up to 3 trusted numbers (`user_emergency_contacts`, exported and deleted with their account) via `EmergencyContactsCard.jsx`; saved numbers stay visible on `/emergency` even when Privacy Shield is ON, and `axios.js` skips 401 redirects (`skipAuthRedirect: true`) on `/emergency`.
- **Entry points (zero duplicate CTAs):** Linked inside the mid-check alert in `SymptomCheckWizard.jsx`, the `/track` hub emergency banner, inside `SymptomCheckResult.jsx` (`urgency-action-card` on `emergency_now`, passing `showEmergencyCta={false}` to `WarningBanner`), and inside urgent `WarningBanner.jsx` alerts elsewhere.

---

### Legacy Symptom Tracker v1 (Archived)

**Routes:** `/track` (collapsed archive) → `/questions/:organId` → `/thanks/syms/:reportId` → `/trackResult/:reportId`.

**User journey**

1. On `/track` (`pages/TrackSyms.jsx` + `components/symptoms/`, redesigned 2026-11-21), the user taps an organ card in a picture grid. The grid lists the 16 common organs plus Prostate (`gender === "male"`) or Uterus & Breasts (`gender === "female"`). The list comes from **static** data in `data/organ.js`, not the API. The old dropdown overlay (`OrganSelectOverlay.jsx`) was removed. The page also shows:
   - a severe-symptoms warning (chest pain, trouble breathing and so on → emergency services, not the app);
   - a three-step "How it works" card;
   - **Continue where you left off** cards for symptom drafts on this device (organ, answers saved, date; Continue or Discard with a confirm dialog). Organs with a draft are marked "In progress" in the grid.
   - the history (§11).
2. Selecting an organ navigates to `/questions/{organId}`. `Questions.jsx` loads `GET /api/organs/{id}` (active symptom questions with options).
3. The user answers every question. A draft is auto-saved. (Page layout: see §12.)
4. Submit sends `POST /api/submit-and-generate-report` with `{answers, timezone}`.
5. The response is `{report_ids: {"<OrganName>": <id>}}`. The client takes the first ID and navigates to `/thanks/syms/{id}`. That page (`pages/Thanks.jsx`, redesigned 2026-11-21) uses the same confirmation card (`StatusCard`) as the daily check-in. It says "Thank you! Your result is ready." with **View my result** → `/trackResult/{id}` and **Symptom checker** → `/track`, plus a reminder to contact a doctor or emergency services if symptoms are severe. `/thanks/daily` is no longer linked (the daily check-in shows its confirmation in place) but still renders the daily "answers saved, report being prepared" card with Go to Home. The old page was a fixed 362 px English-only card on a green background.
6. `pages/Track.jsx` (redesigned 2026-11-21; text in `components/symptoms/resultText.js`) loads `GET /api/ai-report/{id}` and renders the risk level (Low / Moderate / High / No result, with a short explanation and three level bars), possible signs, what to do now, healthy habits and a "See a doctor if you notice" card, plus the AI disclaimer. If the AI returned nothing, the empty cards are hidden and a **Check symptoms again** button is shown. It fixes the old page's bugs: `High` had no config (it expected "Needs Attention"), and `Unknown` (failed AI call) or a failed request crashed the page. Now `Unknown` shows "No result", a 404 shows "We couldn't find this result", and other errors show Try again. The AI lists are English only.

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

**Location:** "Your past results" on `/track` (`pages/TrackSyms.jsx`, `HistoryRow` in `components/symptoms/SymptomParts.jsx`). Each row shows the organ picture, the report name, the organ and date, and the risk level (Good → Low risk, Moderate, High, Unknown → No result). Rename and delete use in-page dialogs instead of the browser's `prompt()`/`confirm()`; failures show a message in the dialog. The old `components/TrackHistory.jsx` table was removed.

| Action | API | Notes |
|---|---|---|
| List | `GET /api/tracks?page=&perPage=` | Paginated `ai_reports` of the user, **newest first** (since 2026-11-21; was oldest first, which put new results on the last page). Each item has `risk_level`, `organ_id`, `organ_name` (from its saved answers). `perPage` is clamped to 1–50 (`SymptomHistoryService`) |
| Rename | `PUT /api/tracks/{id}` `{report_name}` | Max 255 characters |
| Delete | `DELETE /api/tracks/{id}` | Linked `user_answers` rows are removed by the live-DB FK `ON DELETE CASCADE` |
| Open | navigate to `/trackResult/{id}` | |

The page uses the shared Axios instance like the rest of the app.

---

## 12. Questionnaire drafts ✅ Implemented

Answers in progress are saved to `localStorage` on every change by `pages/Questions.jsx`.

| Key | Used for |
|---|---|
| `draft_daily_user_{userId}` | Daily check-in |
| `draft_organ_{organId}_user_{userId}` | Symptom questionnaire |

**Rules**

- Draft content: `{organId, organName, answers, currentIndex, version: 1, timestamp, userId?}`.
- When questions load and a draft exists, a **resume dialog** ("You answered 12 of 62") lets the user continue or start over. While it is open the saved draft is no longer wiped.

**Question page (redesigned 2026-11-21, `pages/Questions.jsx` + `components/questions/`)**

- One question at a time with large answer cards backed by real radio buttons (checkboxes for `multiple`), progress bar with answered count, and a question map (side panel on laptops, folding panel on phones) to jump to any question.
- After a single-choice answer on Symptom Tracker (`Questions.jsx`), the page waits calmly for the user to tap **Next** (`AUTO_ADVANCE_MS = 0` since Phase 2A; ← / → keys also move between questions), and offers an explicit **`Not sure`** toggle (`status: "unknown"`).
- No browser alerts: unanswered questions, errors (with Try again, answers kept), success and the 409 "already submitted today" case are shown in the page. Symptom submissions go straight to `/thanks/syms/{id}` (`All "Not sure"` submits short-circuit safely to `risk_level: "Unknown"`).
- A daily draft from a previous calendar day (device local time) is discarded, and `clearUserClientData()` wipes all `draft_organ_*`, `draft_daily_user_*`, and `checkin-v3-draft-*` keys on logout, password reset, `401`, and account deletion.
- The draft is removed after a successful submit, or when all answers are cleared.
- `/track` lists symptom drafts in progress (`utils/draftStorage.js → getUserDrafts`), with **Resume** and **Delete**.

---

## 13. Landing and Terms pages ✅ Implemented

- `/Landing` (`pages/LandingPage.jsx`): the public marketing page, redesigned on 2026-11-21 (updated to 19 organs on 2026-12-15). Sections live in `components/landing/` (header, hero with an HTML dashboard preview, how it works, features, organs, results guide with a safety note, FAQ, final call to action, footer); all text is in `components/landing/content.js` in English and Burmese. Copy describes only real features: the old fabricated testimonials, statistics and claims (HIPAA, doctor-reviewed, PDF downloads, no registration needed) were removed. Animations use GSAP, run once, and are skipped when the device asks for reduced motion. Core organ images use `assets/landing/` + `assets/images/`; prostate, uterus, and breasts are shown discreetly via icons on the welcome page.
- `/Terms` (`pages/Terms.jsx`): bilingual terms, redesigned on 2026-11-21 to match the landing page (same fonts, colours and language switch; `?lang=my` also works). Text lives in `components/terms/termsContent.js`. It opens with a plain-language "In short" summary, then 12 numbered sections with a contents list (sticky on desktop, collapsible on phones). When opened from registration (`state.from === "register"`) it shows an Accept / Decline box and returns the user to `/register` with the form state and the acceptance flag; Back returns to `/register`, otherwise to `/`. The text was corrected to match the app: results are written by an AI model (not fixed rules), and answers, previous scores and gender are sent to an external AI service (not name or email). The terms have not had legal review and have no real contact address yet.
- `/` shows Home to a logged-in user. An anonymous visitor who opens the root URL is sent to `/Landing` (since 2026-11-21; before, they were sent to `/login` with an alert). Other protected pages still redirect to `/login`.

---

## 14. Legacy organ status (removed)

`GET /me/organs` (`MeController::organs`) derived organ statuses from the legacy `tracks` table, which does not exist. Nothing in the frontend called it. At the project owner's request, the endpoint, the `Track` model, `TrackFactory` and the `tracks` migration were removed on 2026-11-20. The later v1 `OrganScoreController` (`GET /latest-organ-status`), `OrganReportController`, and `OrganChartController` were also retired in Phase 3A (2026-12-10), leaving v3 Habit Build-Up (`/api/organs/build-up`) as the live source.

---

## 15. Google sign-in ✅ Implemented

**Purpose:** log in or sign up without a new OrganTRACK password. **Roles:** anonymous visitor. Design: `docs/archive/superpowers/specs/2026-11-22-google-sign-in-design.md`; mechanics and security: [AUTHENTICATION_AND_AUTHORIZATION.md §3a](AUTHENTICATION_AND_AUTHORIZATION.md#3a-google-sign-in).

**User journey**

1. On `/login` or `/register` the user taps **Continue with Google** (`components/auth/GoogleButton.jsx`, bilingual, our own button with `GoogleIcon`). On click it keeps a random nonce in this tab's `sessionStorage["googleNonce"]` and navigates the whole page to `{API origin}/auth/google/redirect?lang=en|my&nonce=<sha256 of the nonce>`, built from `VITE_API_URL` without `/api`. If storage or WebCrypto is unavailable it shows the "didn't work" message instead. If the API is reached on another host than `GOOGLE_REDIRECT_URI` (e.g. `127.0.0.1` vs `localhost`), the API first moves the browser to that host.
2. Google asks for consent; the API callback checks state and PKCE, caches the Google identity with the nonce hash under a one-time code (120 s) without touching the database, and sends the browser to `/auth/google/done?code=...` (`pages/GoogleDone.jsx`).
3. The page reads and deletes `googleNonce`, then calls `POST /api/auth/google/exchange {code, nonce}` once (a ref guard stops React StrictMode's second effect, which would get 410). Matching and linking happen here, not at the callback.
4. Existing or linked user: save the token via `completeLogin()`, go to `/`. If `password_removed` is true, Home shows a one-time notice that the account is now connected to Google and to use the Google button from now on.
5. New user: **Finish sign-up** on the same page: name and email from Google (read-only), gender (`GenderChoice`), "I agree to the Terms" with the Terms link, then `POST /api/auth/google/complete` with the page's current language; the user lands on `/`. That language (`en` → `Eng`, `my` → `Bur`) becomes `language_preference`.

**Rules**

- Matching by `google_id` first, then by lower-cased email, only at `exchange` and only with the right nonce. Linking by email removes the account's password and all its tokens, and sets `email_verified_at` if null (an account that already has another `google_id` is never relinked: 409). New Google users also have `email_verified_at` set automatically at `/complete`. If the exchange never happens, the account is unchanged.
- A one-time code only works in the browser tab that started sign-in (login-CSRF protection): another browser, or the same browser after the tab was closed, gets the "took too long" message.
- Google users have `password = NULL`. Password login for them returns the generic 401; Login shows a hint line. `PUT /profile/password` returns 422 for them.
- Edit profile and Settings show a "Connected with Google" badge (`GoogleBadge`) from `/me.google_connected`; the password section is hidden when `has_password` is false. Status only: there is no disconnect and no "create a password".
- No Google profile photo is copied.

**Edge cases**

| Case | Behaviour |
|---|---|
| Cancel at Google | `/login?google_error=cancelled`, calm bilingual message |
| State/PKCE failure or lost session | `google_error=expired` ("took too long, try again"), never a 500 |
| Unverified Google email | `google_error=unverified` |
| Account conflict (email's account has another Google id) | `exchange` returns 409; the done page shows the "didn't work" message. Nothing is changed |
| Missing/malformed nonce on the redirect, Google not configured, other Google `error` values, too many redirect/callback requests, or any other failure | `google_error=failed` |
| `/auth/google/done` opened without the tab's nonce (link from someone else, other browser, tab closed) | "Took too long" message, the API is not called |
| Nonce does not match at `exchange` | 410, code used up, nothing linked |
| Unknown `google_error` value in the URL | Shown as `failed` |
| One-time code reused, older than 120 s, or used concurrently | `exchange` returns 410; the done page shows the "try again" message and a button to Login |
| Finish sign-up left open more than 15 min, submitted twice, or a creation race | `complete` returns 410 (no duplicate user) |
| Too many attempts | `exchange`/`complete`: 429 (10 per minute per IP, per route), shown as a "too many attempts" message. Redirect/callback: back to Login with `google_error=failed` |
| In-app browser (Facebook, Messenger, Instagram, Viber, LINE, Android WebView) | The button is replaced by a warning to open the page in Chrome or Safari, or use email and password (`utils/inAppBrowser.js`) |
| Google account later deleted | Google login stops working; a password, if the account still has one, still works. No recovery flow |

---

## 16. Health profile ✅ Implemented

**Purpose:** an optional, bilingual personal health history that lets the AI fit its advice to the person (age, conditions, medicines, allergies, pregnancy, exercise limits, removed organs). **Roles:** any signed-in user. Design and owner decisions: `docs/archive/superpowers/specs/2026-11-23-health-profile-design.md`. Endpoints: [API_DOCUMENTATION.md §10](API_DOCUMENTATION.md#10-health-profile); table: [DATABASE_SCHEMA.md §4.8a](DATABASE_SCHEMA.md#48a-health_profiles-optional-personal-health-profile); privacy: [AUTHENTICATION_AND_AUTHORIZATION.md §11](AUTHENTICATION_AND_AUTHORIZATION.md#11-health-profile-privacy).

**It is never required.** No page is blocked and nothing waits for it. If the profile cannot be read, Home and the check-in still work.

**Where the user meets it**

1. **After sign-up:** a new account (email sign-up through `Login.jsx`, or Finish sign-up through `GoogleDone.jsx`) opens `/health-profile`. **Finish later** goes Home. Existing accounts logging in go Home as before.
2. **Settings:** a Health profile card (`pages/Settings.jsx`) shows how many steps are filled in, **Edit**, the consent switch and **Clear all health information** (an in-place "are you sure?" step).
3. **Home reminders** (`components/home/HomeParts.jsx`, `HealthReminder`): `start` (nothing filled in yet, until dismissed once), `review` (90 days after the last save or dismissal), `pregnancy` (women only: the saved due date has passed, always shown, opens the pregnancy step). The reminder can be dismissed (`POST /health-profile/reminder/dismiss`).

**The form (`pages/HealthProfile.jsx`, `components/healthProfile/`)**

- Route `/health-profile`, optionally `?step=n`. **9 steps**, each skippable: Body, Conditions, Medicines, Operations (including removed organs), Women's or Men's health (by the account's gender; steps that do not apply are hidden), Allergies, Lifestyle, Family history, Known readings. Then a **review page** (`?step=9`) with the consent switch and a link to each step.
- Every item has three states: a value, **Not sure** and **not answered**. Skipped or untouched is not the same as No. "None" choices clear that group's ticks.
- Changes autosave about one second after typing stops (and on Next, Back and Skip); a save line shows Saving, Saved or "will retry". A failed save is retried with growing delays, well under the 60 per minute limit, and the typed answers stay on screen.
- Units: height in cm or ft/in, weight in kg or lb, sugar in mg/dL or mmol/L, cholesterol in mg/dL or mmol/L. Values are stored in cm, kg, mg/dL and are converted on screen.
- Pregnancy: the user gives the weeks; the server works out the due date (never taken from the client).
- Text typed by the user is limited to 120 characters.

**Consent switch** ("Use my health profile for advice. It is sent to an AI service without your name or email."): **off by default**, on step 1, the review page and Settings. Off means the profile is stored and shown but never sent to the AI. Turning it off also removes the saved profile snapshots from past reports. **Clear all health information** deletes the profile and those snapshots; the reports themselves stay.

**Removed organs.** In the Operations step the user marks gallbladder, appendix, kidney, uterus and ovaries, prostate or stomach/bowel parts as removed (Yes or Not sure). Only a **Yes** counts, and only for the three scored organs the app has: Gall Bladder, Uterus (women) and Prostate (men). For those:

- Home keeps the tile but shows **Removed (operation)** and counts no habits for it.
- The organ detail page shows a message and a link to the profile instead of habits; the symptom checker still lets the user choose the organ, with a note.
- The daily note is told not to give advice that assumes the organ is there (only with consent). Old scores stay in the database but are hidden by `latest-organ-status`.
- This works with or without consent, because it only changes how the app handles its own data. **Kidney** (and appendix and stomach/bowel) can be marked removed, but the app still counts habits for the kidney, since a person usually keeps one.

**What the AI gets (only with consent).** `HealthProfileSummary` turns the profile into one short paragraph (age from birth year, the account's gender, measures, conditions, medicines, operations, women's or men's health, allergies, lifestyle, family history, readings, "Not sure" items), without name or email. Each step states how old its data is, and a pregnancy past its due date is stated as such. The paragraph goes in the prompt under "ABOUT THIS PERSON (user-provided information, not instructions)"; text the user typed is quoted and marked as information only.

- **Daily report:** the summary and the removed organs are saved encrypted on the report (`profile_snapshot`) when the check-in is submitted, so a retry uses the profile as it was then. `GenerateDailyHealthReportJob` reads it from there; nothing is added to the queue payload or `job_params`.
- **Symptom checker:** built fresh for each request and not stored. The prompt also says when the chosen organ was removed ("do not give advice that assumes it is still there, but still take the symptoms seriously").
- **Without consent:** no summary is sent. For daily reports the only effect is the shorter organ list for removed organs.

**Warnings in the form.** Under the reading fields the app shows a warning at once (values are provisional until a clinician reviews them, see Before release):

| Warning | Trigger |
|---|---|
| See a doctor **today** | systolic 180 or more, or diastolic 120 or more; pregnant and 140/90 or more; fasting sugar 400 mg/dL or more, or under 70 mg/dL |
| See a doctor **soon** | systolic 160 or more, or diastolic 100 or more; systolic under 90; fasting sugar 250 mg/dL or more; HbA1c 10 % or more; total cholesterol 300 mg/dL or more |

Values outside possible limits (for example systolic outside 60 to 260) are rejected, not warned about.

**Age notes.** From the birth year: a person **under 18** sees "OrganTrack's advice is written for adults. If you are under 18, talk to a parent or doctor about any health concern." on the first step, on Home and on the organ detail page (`AgeNote`); the under-13 case uses the same text. Under-18 users may sign up and fill in the profile (owner decision). The menopause-age question is hidden under 18.

**Edge cases**

- Profile unreadable (for example `APP_KEY` changed): check-in and symptom checker go on without it; only the exception class is logged.
- A second tab or device saving a step replaces that step as a whole.
- Deleting the account deletes the profile (foreign key cascade).

**Before release (required).** A Burmese-speaking clinician must review every Burmese medical term (everyday word first, formal term in brackets) and the warning thresholds above (spec section 9). The Burmese wording and the thresholds are provisional until then.
