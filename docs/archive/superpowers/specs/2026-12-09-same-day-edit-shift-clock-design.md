# Same-Day Edit, Night-Shift Clock & UI Polish: design

Status: implemented on branch `feat/same-day-edit-shift-clock`, 2026-12-09. Allows users to revise today's submitted daily check-in, lets shift workers configure when their check-in day resets, polishes tap targets/draft detection, and requires zero database migrations.

## 1. Goals & Constraints

- **Same-day revision without extra tables:** Uses `PUT /api/submit-daily` and `GET /api/check-in/today?today=YYYY-MM-DD&edit=1` against the existing schema (`organ_track` live DB untouched; zero migrations).
- **Device-local night-shift day boundary:** Night-shift day reset hour (`0`, `4`, `6`, `12` presets) is stored per user in `localStorage` (`day_reset_hour_<userId>`), keeping the backend stateless and requiring no DB column changes.
- **Accessible & bilingual (`Eng`/`Bur`):** `48px+` (`min-h-12`) tap targets across all new and updated controls (`LanguageToggle`, preset buttons, edit buttons), `aria-pressed` states, and live status announcements.

## 2. Backend Contract (Already Implemented)

- **`GET /api/check-in/today?today=YYYY-MM-DD&edit=1`:**
  - When today's report already exists and `edit=1` is passed, returns:
    - `editing: true`
    - `questions`: today's answered root cards
    - `follow_up_cards`: conditional follow-up cards
    - `saved_entries`: object keyed by `question_id` -> `{ optionNos }` | `{ raw, unit }` | `{ rowValues }` | `{ items }` | `{ unknown: true }`
    - `sweep`, `sweep_due`, `pregnant`, `context`
- **`PUT /api/submit-daily`:**
  - Body: `{ answers, timezone, today, follow_ups? }`
  - Returns `200 OK`: `{ message: "Daily check-in updated", health_report_id, status: "processing", warnings, today_effects, revised: true }`.
  - `POST /api/submit-daily` continues to return `409 already_submitted` when a report already exists for `today`.

## 3. Night-Shift Clock (`organ-track-fe/src/utils/checkInClock.js`)

- **`DAY_RESET_PRESETS`:** `[0, 4, 6, 12]`
- **`getDayResetHour(userId)`:** Guarded read of `localStorage.getItem(\`day_reset_hour_\${userId}\`)`, parsed integer clamped/validated to `0..23`, returning `0` if missing, invalid, or `!userId`.
- **`setDayResetHour(userId, hour)`:** Clamps integer to `0..23`, writes to `localStorage` when `userId` exists, and dispatches `window.dispatchEvent(new Event("dayResetHourChanged"))` in browser environments.
- **`localDateString(date)`:** Formats local `YYYY-MM-DD`.
- **`checkInDateString(date, resetHour)`:** Returns `localDateString(date)` when `resetHour <= 0` or `date.getHours() >= resetHour`; otherwise subtracts 1 calendar day before formatting.
- **`nextDayReset(from, resetHour)`:** Returns a `Date` at `resetHour:00:00.000` (today if `from.getHours() < resetHour`, else tomorrow).
- **`formatResetHour(hour, lang)`:** Localized labels for `0, 4, 6, 12` and `HH:00` fallback.

## 4. Frontend Integration & UI Polish

- **Settings (`Settings.jsx`, `settingsText.js`):**
  - Adds **"Day reset time (night shift)"** card (`Clock` icon) with `min-h-12` preset buttons (`[0, 4, 6, 12]`, `aria-pressed`) and immediate bilingual confirmation text.
- **Daily Check-In (`DailyCheckIn.jsx`, `checkinV3Text.js`):**
  - Computes `today` using `checkInDateString(new Date(), getDayResetHour(user?.id))`.
  - Reads `location.state?.edit` for direct edit navigation from `/checkin`.
  - Adds **"Edit today's answers"** (`btnSecondary`, `PencilLine` icon) on the `"already"` screen to reload with `edit=1`, prefill `entries = data.saved_entries ?? {}`, and show a calm `"Editing today's answers"` badge.
  - Submits revisions via `axios.put("/submit-daily", ...)` and shows `"Answers updated"` on the completion screen.
- **Countdown (`Countdown.jsx`, `checkinText.js`):**
  - Uses `checkInDateString` and `nextDayReset`, listening to `"dayResetHourChanged"`.
  - `readTodayDraft` checks `checkin-v3-draft-<userId>-<todayDate>` in addition to legacy drafts so v3 check-ins show `"Continue check-in"` and answered count.
  - Replaces `"0 questions"` when `total === 0` with `"Quick daily check-in"`.
  - On `status === "done"`, shows `formatResetHour(resetHour, lang)` when `resetHour !== 0` and provides **"Edit today's answers"** navigating to `/questions/daily` with `{ state: { edit: true } }`.
- **Consistent Check-In Date (`Home.jsx`, `ClinicSummary.jsx`, `EachOrgan.jsx`):**
  - All three pages pass `checkInDateString(new Date(), getDayResetHour(user?.id))` as `today` and refresh on `"dayResetHourChanged"`.
- **Tap Target Polish (`LandingHeader.jsx`):**
  - `LanguageToggle` buttons updated from `min-h-9 px-3` to `min-h-12 px-3.5` (`48px` height).

## 5. Documentation

- Consolidated clinician & native Burmese review checklist added in `docs/CLINICIAN_AND_BURMESE_REVIEW_CHECKLIST.md`.
