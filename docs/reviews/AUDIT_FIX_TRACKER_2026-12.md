# OrganTRACK Audit Fix Tracker (Dec 2026)

Tracks every confirmed UX, safety, privacy, and logic issue found during the full project audit (`2026-12-14`), separated into remaining work and completed fixes.

**Progress:** `29 / 29` completed (`0` remaining)

---

## Remaining Work (0 items)

All 29 confirmed audit items from the `2026-12-14` review are now complete. *(Note: the untested `/emergency` directory remains hidden by default behind `VITE_ENABLE_EMERGENCY_HELP=false` until phone numbers are verified.)*

---

## Completed (29 items)

### 5. Small Polish & Test Cleanup — ✅ Done (`2026-12-15`)

- [x] **27.** Upgraded remaining sub-48px tap targets to 48px+ (`min-h-12` / `h-12 w-12`) across `TrackSyms.jsx`, `SymptomParts.jsx`, `EachOrgan.jsx`, `Track.jsx`, `EditProfile.jsx`, `Questions.jsx`, `AiLanguageSwitch.jsx`, `AppNav.jsx`, and `EmergencyHelp.jsx`, and wired **Large Text** preference (`data-text-size="large"` + `textSizeChanged`) to `EmergencyHelp.jsx` and `index.css`.
- [x] **28.** Added safe Back fallbacks (`window.history.length > 1 ? navigate(-1) : navigate("/")`) on `DailyCheckIn.jsx` and `Questions.jsx`; preserved return to `/settings` when opening `Terms.jsx` from Settings; moved `Countdown.jsx`'s screen-reader status outside `aria-hidden="true"`; guarded empty `report_ids` in `Questions.jsx`; enforced `PasswordRules::strong()` on `POST /api/register` (`AuthController.php`); validated non-empty array `answers` in `SubmitAnswersRequest.php` and added clean timezone fallbacks in `AnswerController.php`, `DailyCheckInService.php`, and `SymptomReportService.php`; fixed field/key lookups in `scripts/generate-clinician-catalog.php` and `DemoLongTermUserSeeder.php`.
- [x] **29.** Updated `HabitLinksTest.php` (line 143) to read `../docs/reviews/research/check-in-questions.md`, bringing `php artisan test` to `558 passed` (`0` failures).

### 4. Health Logic & Tracking Bugs — ✅ Done (`2026-12-15`)

- [x] **24.** Weight-loss baseline now uses the highest recorded weight across the past 180 days (catching gradual multi-month drops >5%) and ignores undated or >180-day-old Health Profile weights (`NumericWarningService.php`).
- [x] **25.** Editing today's check-in (`savedForEdit`) now treats Health Profile diabetes as an active `GATE-DIAB-01` gate just like `planFor()`, keeping blood-sugar follow-up cards visible (`CheckInScheduleService.php`).
- [x] **26.** Caregiver shared summary now recalculates `streak_7d` live for today (`SmallStepService::streak7d`) and hides chronic signs while `snoozed_until >= today` to match Home (`CaregiverShareService.php`, `SmallStepService.php`).

### 2. Privacy Shield Leaks (Shared-Phone Privacy) — ✅ Done (`2026-12-15`)

- [x] **8.** Private single/multiple-choice check-in cards now hide answer options and prompt hints behind *"Show the question"* while Privacy Shield is ON (`CheckInCards.jsx`).
- [x] **9.** Private number check-in cards now show the unit label and input immediately once *"Show the question"* is tapped (`CheckInCards.jsx`).
- [x] **10.** Private Symptom Check results (`SymptomCheckResult.jsx`) and legacy Symptom Tracker reports (`Track.jsx`) cover AI guidance, modifier reasons, safety notices, and watch-for signs behind tap-to-reveal while Privacy Shield is ON.
- [x] **11.** Clinic Summary (`ClinicSummary.jsx`, `clinicSummaryLogic.js`, `clinicSummaryText.js`) masks sensitive conditions (HIV, TB, Hepatitis B/C, Depression, Anxiety) and pregnancy status behind *"Tap to reveal"*.
- [x] **12.** Skipping the private panel on Weekly safety check (`SIGN-SCREEN-01`) keeps it closed when stepping back or reloading drafts, and re-closes when Privacy Shield turns ON (`CheckInCards.jsx`).
- [x] **13.** Added `useMaskReveal` and `useMaskRevealMap` (`usePrivacyMask.js`) across Home, Daily Check-In, Organ details, Check-In results, WarningBanner, Clinic Summary, and Symptom Checker so toggled Privacy Shield immediately re-hides all previously revealed items.
- [x] **14.** Home's due-date check banner (`Home.jsx`, `HomeParts.jsx`) and Daily Check-In's pregnancy notice (`DailyCheckIn.jsx`, `CheckInCards.jsx`) respect Privacy Shield with neutral labels until tapped.

### 1. Safety & Emergency Bugs — ✅ Done (`2026-12-15`)

- [x] **1.** Public standalone pages (`/caregiver/:token`, `/emergency`) never redirect to `/login` on an expired token or block on `<Splash />` offline (`publicPaths.js`, `axios.js`, `UserContext.jsx`, `CaregiverView.jsx`). *(Note: `/emergency` itself remains hidden behind `VITE_ENABLE_EMERGENCY_HELP=false` until directory numbers are verified.)*
- [x] **2.** Restored missing urgent heat-illness choices `B2a` (*"Not waking up / unconscious"*, `emergency_now`) and `B2b` (*"Fainted and quickly woke up"*, `urgent_today`) to `SIGN-HEAT-01B` with `option_order` display ordering (`ParseCheckInBank.php`, `check_in_bank.json`, `check_in_overlay.json`, `CheckInQuestionSeeder.php`, `CheckInCardResource.php`).
- [x] **3.** Added `ACT-SLEEP-03` warning levels (`option 2` = `watch`; `options 3, 4, 5` = `see_soon`) in `check_in_overlay.json` and re-seeded.
- [x] **4.** Prevented older Health Profile *"Not pregnant"* from overriding today's *"Not sure"* or `unknown` on `GATE-PREG-01` (`NumericWarningService.php`).
- [x] **5.** Scoped synthetic `SCV2#ESCALATED` and `SCV2#NOTSURE_E` open signs per symptom check (`SCV2#ESCALATED#<id>`) and preserved `emergency_now` when *"It's still there"* is answered the next day (`OpenSignService.php`).
- [x] **6.** Paracetamol dosing caution now checks recent check-in weight (`< 50 kg`) and heavy drinking (`<= 30` days on `ACT-ALC-01` / `ACT-ALC-02`) even without Health Profile entries (`NumericWarningService.php`).
- [x] **7.** Added age-based stronger warnings (`SIGN-WOMEN-02B#2`/`#3` → `see_soon` at age `50+`, `SIGN-GENITAL-01#4` → `within_2_weeks` at age `55+`) and deduplicated merged warnings keeping the highest urgency (`NumericWarningService.php`, `WarningFactory.php`, `DailyCheckInService.php`, `CheckInController.php`, `ClinicSummaryService.php`).

### 3. UX, Language & Navigation Glitches — ✅ Done (`2026-12-15`, commit `d3be4dc`)

- [x] **15.** Top bar / sidebar language switch immediately updates Daily Check-In, Clinic Summary, and Organ Questions.
- [x] **16.** Settings language radio selector stays synced and clickable after switching from the top bar or sidebar (`UserContext.updateUser`).
- [x] **17.** Symptom Check AI guidance automatically translates when the app language changes, with accurate English/Burmese status labels (`AiLanguageSwitch.jsx`, `aiText.js`).
- [x] **18.** Logged-out Burmese visitors opening `/emergency` keep Burmese (`landingLang === "mm"` or `"my"`).
- [x] **19.** Changing chosen body area or symptom topic on Step 1 of Symptom Check clears old emergency/urgent selections that no longer apply.
- [x] **20.** Tapping *"I saw a doctor"* shows a clear bilingual alert when saving fails over a connection error.
- [x] **21.** *"Older past reports"* archive on `/track` includes Previous / Next pagination when more than 10 reports exist.
- [x] **22.** Unknown routes render a friendly bilingual *Page not found* screen (`NotFound.jsx`) with **Go to Home** and **Go back** buttons instead of a blank screen.
- [x] **23.** Emergency Help **Copy** button uses the cross-browser clipboard fallback (`copyTextSafe`).
