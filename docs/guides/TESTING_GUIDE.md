# Testing Guide

> **Current state in one line:** after adding Mouth & Teeth, Eyes, and Breasts (19 organs total) and completing all 29 audit fixes on 2026-12-15, the backend has **563** tests (`5313` assertions, `0` failures) and the frontend has **167** unit tests (`node --test`), `0` ESLint errors/warnings (`npm run lint`), and a clean Vite production build (`npm run build`). Results below include earlier Phase 3A baselines from 2026-12-10 alongside the latest 2026-12-15 full-suite run.

---

## 1. Testing tools present

| Area | Tool | Configured in | Test files |
|---|---|---|---|
| Backend unit + feature | PHPUnit 11.5.58 (run via `php artisan test`) | `organ-track-be/phpunit.xml` | 27 files in `tests/Feature/` (one is the example test) plus `tests/Unit/ExampleTest.php`. Email header injection: `EmailHeaderInjectionTest` (CR/LF/NUL rejected on register, login, forgot-password and resend; normal address still accepted). Password reset: `PasswordResetTest` (link, Burmese `lang=my`, uniform answers, Google-only notice and its language link, token consumption, session revocation, rate limit, expiry line from config). Health profile: `HealthProfileApiTest`, `HealthProfileModelTest`, `HealthProfileSummaryTest`, `HealthProfileDailyReportTest`, `HealthProfileSymptomAndStatusTest`, with fixtures `tests/fixtures/daily_prompt_no_profile.txt` and `health-profile-keys.json` |
| Backend mocking | Mockery 1.6, Laravel HTTP/queue fakes (built in) | `composer.json` (dev) | `Http::fake()` for OpenRouter, `Queue::fake()`, Socialite's `Socialite::shouldReceive` for Google |
| Backend factories | `UserFactory` (sets `gender`) | `database/factories/` | `TrackFactory` was removed with the `tracks` code (2026-11-20) |
| Backend seeders | `OrganSeeder`, `QuestionSeeder`, `DatabaseSeeder` | `database/seeders/` | Idempotent; JSON data in `database/seeders/data/` |
| Backend style | Laravel Pint | `composer.json` (dev) | no `pint.json` |
| Frontend lint | ESLint 9 (flat config) with `react-hooks` and `react-refresh` plugins | `organ-track-fe/eslint.config.js` | — |
| Frontend tests | Node's built-in runner (`node --test`) for pure logic only; no Vitest/Jest/Testing Library/Playwright/Cypress | none (plain ES modules) | `src/components/auth/*.test.js` (auth/verification text & Burmese digits in `authText.test.js`; reset link parsing, form validation and API error mapping in `resetPassword.test.js`), `src/components/settings/*.test.js` (password validation), `src/components/report/*.test.js` (report progress card), `src/components/healthProfile/*.test.js` (health profile) |
| CI | GitHub Actions (`php artisan test` + `node --test`, `npm run lint`, `npm run build`) | `.github/workflows/ci.yml` | Runs on every push and pull request |

## 2. Test environment (backend)

`phpunit.xml` overrides the environment for tests:

| Variable | Test value | Effect |
|---|---|---|
| `DB_CONNECTION` / `DB_DATABASE` | `sqlite` / `:memory:` | Isolated in-memory database |
| `QUEUE_CONNECTION` | `sync` | Jobs run immediately inside the request |
| `CACHE_STORE` / `SESSION_DRIVER` | `array` | No persistence |
| `MAIL_MAILER` | `array` | No mail sent |
| `BCRYPT_ROUNDS` | `4` | Faster hashing |
| `APP_URL` | `http://localhost` | Keeps test request URLs independent of the developer's `.env`; Laravel 12.75 resolves relative test URLs with `url()` |

> Tests that use the database (`RefreshDatabase`) build the schema from migrations. Since 2026-11-20 the migrations create every table, and `migrate --seed` succeeds on in-memory SQLite (see [DATABASE_SCHEMA.md §5](../reference/DATABASE_SCHEMA.md#5-migrations-vs-live-database)). Call `$this->seed()` (or `OrganSeeder` / `QuestionSeeder`) in tests that need organs or questions. SQLite does not enforce MariaDB enums or JSON checks.

> ⚠️ With `QUEUE_CONNECTION=sync`, `POST /submit-daily` would call OpenRouter during the test. Use `Queue::fake()` or `Http::fake()`.

## 3. Running the checks

```bash
# Backend tests
cd organ-track-be
php artisan test            # or: composer test (clears config first)
php artisan test --filter=ExampleTest

# Frontend tests, lint and build
cd organ-track-fe
node --test "src/components/auth/*.test.js" "src/components/settings/*.test.js" "src/components/report/*.test.js" "src/components/healthProfile/*.test.js" "src/components/checkin/*.test.js" "src/components/organ/*.test.js" "src/components/clinic/*.test.js" "src/utils/*.test.js"   # needs quoted globs; a folder path does not work
npm run build
```

### Latest Results (`2026-12-15` after adding the 3 new organs & completing all 29/29 audit fixes)

| Command | Result |
|---|---|
| `php artisan test` | ✅ **563 passed** (`5313` assertions, `0` failed) on 2026-12-15 across all unit & feature suites (including `NewOrgansTest` gender visibility, `ACT-HEAT-02` `[1,2,3]` Eyes link, full-denture `ACT-HYG-02` option `4` exemption, and Audit Fix Tracker Items 1–29) |
| `npm test` (`node --test`) | ✅ **167 passed** (`0` failed) on 2026-12-15 |
| `npm run lint` | ✅ **0 errors, 0 warnings** (`eslint .`) on 2026-12-15 |
| `npm run build` | ✅ Vite production build succeeded in `37.50s` on 2026-12-15 |
| Live Browser QA (`http://localhost:5173`, 2026-12-15) | ✅ **PASS** across `1280x800` desktop & `360x780` mobile on `/Landing` (EN & MY, 19 organs), `/` Home, `/each-organ/17` (`Mouth & Teeth`), `/each-organ/18` (`Eyes`), and `/settings` (`0` overflow, `0` console errors/warnings, `0` failed API calls out of `733` requests, `0` broken images) |

### Results on 2026-12-10

| Command | Result |
|---|---|
| `php artisan test` | ✅ **532 passed** (4921 assertions) on 2026-12-10 after **Phase 3A** (`AccountController` / `AccountService` / `DeleteAccountRequest` for `GET /account/export` & `DELETE /account`, cross-device `day_reset_hour` & `privacy_mask_default` sync via `MeController` + `UpdatePreferencesRequest`, retirement of unused v1 score/chart endpoints and their legacy tests, `Phase3ADataRightsAndPreferencesTest`: 7 tests). Previously **560 passed** (4976 assertions) on 2026-12-10 after **Phase 2 Polish** (all-`"Not sure"` symptom tracker reports forced to `Unknown` / never `Good`/`Low`, `Phase2AAccessibilityTest`: 4 tests). Previously **559 passed** (4969 assertions) on 2026-12-10 after **Phase 2B** (`user_caregiver_shares`, `CaregiverShareService`, `CaregiverShareController`, strict privacy-safe 7-day weekly summary, SHA-256 token hashing, max-5 cap, `404` non-redirect invalid/expired/revoked handling, `Phase2BCaregiverShareTest`: 9 tests). Previously **550 passed** (4878 assertions) on 2026-12-10 after **Phase 2A** (`SaveHealthProfileSectionRequest` `'no'` support on medicines/allergies, `SymptomReportService` `status: "unknown"` handling, `Phase2AAccessibilityTest`: 3 tests). Previously **547 passed** (4834 assertions) on 2026-12-10 after **Phase 0 & Phase 1 Review Hotfixes** (`NumericWarningService` distinct pregnancy sugar `#907`/`#908` codes excluded from snooze, `OpenSignService` verified `NUMERIC_SIGN_LABELS` + `applyFollowUps()` `"still_there"` reconstruction for `SYMPTOM#` & numeric signs, `SymptomRedFlagRules::warningForSignCode()`, `AiReportService::stripWaterAdvice()` scoped to advice lists, `PregnancyWeeks::isPregnant()` undated profile 42-week expiry, `SymptomReportService::groupByOrgan()` multi-option iteration, `OpenSignController::snooze()` `±1` day clamping, and expanded `Phase0ClinicalSafetyTest` + `Phase1SmallStepAndClinicV2Test`). Previously **546 passed** (4818 assertions) on 2026-12-09 after completing **Phase 1 Habit Loop, Sparklines & Clinic Summary v2** (`SmallStepService` / `SmallStepController` / `user_small_steps`, `HabitBuildUpService` 7-day improving counts, `BuildUpController` open signs + measurement trends, `ClinicSummaryService` `medicine_details` / `medication_adherence` / `section_dates`, `OpenSignController::snooze()` + `OpenSignService::canSnooze()` allowlist & chronic `see_soon` tracking, `<50 kg` paracetamol `watch` refinement, `Phase1SmallStepAndClinicV2Test`: 7 tests). Previously **539 passed** (4726 assertions) on 2026-12-09 after completing **Phase 0 Clinical Safety, Privacy & Copy Truth** (`SymptomRedFlagRules`, `AiReportService::stripWaterAdvice()`, `PregnancyWeeks::isPregnant()` timestamp/42-week expiry + pregnancy hyperglycemia thresholds, `OpenSignService::reconcileSameDay()`, wider `serious_codes`, `ClinicSummaryService` dynamic numeric + symptom warnings, legacy `OrganScoreService` decoupling from daily persist, `Phase0ClinicalSafetyTest`: 6 new tests). Previously **533 passed** (4691 assertions) on 2026-12-09 after adding **Same-Day Edit** (`DailyCheckInService::revise`, `CheckInScheduleService::savedForEdit`, `GET /api/check-in/today?edit=1`, `PUT /api/submit-daily`, `CheckInEditTest`: 401/404 guards, reconstruction across numeric/multi-row/choice/unknown answers, duplicate POST 409, invalid PUT 422 preservation, atomic replacement). Previously **531 passed** (4667 assertions) on 2026-12-09 after adding **Show-at-Clinic / 30-Day Doctor Summary** (`ClinicSummaryService`, `ClinicSummaryController`, `GET /api/clinic-summary`, `ClinicSummaryTest`: auth/validation, empty structure, patient background, open & recent warnings, measurements, mood screenings, habit highlights, caller & window scoping). Previously **528 passed** (4632 assertions) on 2026-12-08 after activating the remaining 22 `SIGN-*` follow-up drills (17 single-card + 5 `A`/`B` two-part = 27 active `follow_up_only` cards), sweep reachability & `SIGN-PREG-01B` pregnant shortcut in `CheckInScheduleService`, and recheck preservation in `CheckInController::today` (`CheckInSeederTest`, `CheckInScheduleServiceTest`, `CheckInTodayTest`, `CheckInSubmitTest`). Previously **524 passed** (4225 assertions) on 2026-12-08 after activating Pregnancy Gestational Weeks & Side-Sleep (`GATE-PREG-01B`, `PregnancyWeeks`, `ACT-SLEEP-04` `>= 28w`, `ACT-PAIN-01` `>= 20w` / profile / unknown-pregnancy rules, and `Uterus` `pregnant_28w` + `pregnant_20w` habit links). Previously **519 passed** (4147 assertions) on 2026-12-08 after activating the Mood Screening Pair (`MOOD-PHQ-01` PHQ-2 & `MOOD-GAD-01` GAD-2, `config.items`, `CheckInAnswerParser::parseScoredItems`, `NumericWarningService::evaluateMood` `>= 3/6` `see_soon` threshold & profile-aware wording). Previously **516 passed** (4101 assertions) on 2026-12-08 after activating the 6 numeric clinical warning items (`ACT-PAIN-02`, `TREND-WEIGHT-01`, `TREND-WAIST-01`, `TREND-BP-01`, `TREND-SUGAR-01`, `TREND-SUGAR-02`), `NumericWarningService`, `per_option` & `pair` BP validation, and profile-aware scheduling (`NumericWarningServiceTest`, `CheckInSeederTest`, `CheckInScheduleServiceTest`, `CheckInTodayTest`, `CheckInSubmitTest`, `HabitBuildUpServiceTest`). Previously **507 passed** (3934 assertions) on 2026-12-07 after activating the 5 lifestyle habits (`ACT-FOOD-01`, `ACT-DRINK-02`, `ACT-TOB-01`, `ACT-ALC-02`, `ACT-HEAT-02`), multi-row number parser, conditional `follow_up_cards`, `ACT-TOB-01` `ruled_out_by` gate rule, and `HabitBuildUpService` multi-row sum/zero counting (`CheckInSeederTest`, `CheckInScheduleServiceTest`, `CheckInTodayTest`, `CheckInSubmitTest`, `HabitBuildUpServiceTest`, `HabitLinksTest`). Previously **327 passed** (1389 assertions) on 2026-12-05 after adding `EmailHeaderInjectionTest` (7 tests: the `"a\r\nBcc: …"@example.com` payload and bare CR/LF variants are rejected with `422` on registration, login, forgot-password and resend; no user is created and no notification is sent; a normal address still returns `201`; the NUL byte is rejected by `EmailRules`). Previously **320 passed** (1359 assertions) on 2026-11-30 after the forgot-password feature and its final-review fixes (`PasswordResetTest`: 18 tests, including the Google notice language link and the configurable expiry line). Previously **300 passed** (1267 assertions) on 2026-11-26 after adding and reviewing Email Verification (`EmailVerificationTest`: 15 tests covering registration sending `VerifyEmailNotification`, real `array`-mailer rendering without `Notification::fake()`, unverified login `403 email_not_verified`, wrong-password `401` enumeration guard, signed link verification & idempotency, Burmese `lang=my` preservation, expired/tampered/wrong-hash redirects, verify rate limit, uniform `200` resend, non-string `email` `422` guard & 3/min per-email rate limit, `has_health_profile` login flag, Google signup/linking auto-verification, `verified` middleware vs `/logout`, and migration backfill). Previously **285 passed** (1156 assertions) on 2026-11-26 after the password change flow update (`AuthSecurityTest` expanded to 10 tests covering `PUT /api/profile/password` current password verification, complexity, anti-reuse, 5/min rate limit, auth check, and `PUT /api/profile` prohibiting `password`; `AuthTokenTest` updated for `/api/profile/password`). Previously **280 passed** (1124 assertions) on 2026-11-24 after the health profile final-review fixes (8 new tests: undated pregnancy expiry in the summary and the reminder, reading date one day ahead, consent-off keeps the removed-organ list for a man and a woman, clearing wipes snapshots, no AI reply text in logs, `HealthReport` hides its snapshot). Before the fixes, **272 passed** (1097 assertions) after the health profile. New files: `HealthProfileApiTest` (endpoints, 404 for an unknown section, JSON numbers only, unknown keys rejected, ranges, consent on and off, clearing, reminders, owner-only), `HealthProfileModelTest` (encrypted columns, cascade delete, one row per user), `HealthProfileSummaryTest` (consent, gender, data age, "Not sure", no name or email, user text marked as information), `HealthProfileDailyReportTest` (snapshot on submit, job reads it, prompt without a profile identical to the old one, removed organs skipped, retry uses the saved snapshot, unreadable profile does not block the check-in) and `HealthProfileSymptomAndStatusTest` (symptom prompt with and without consent, removed organ, `removedOrgans` in `latest-organ-status`). Before that, **163 passed** (707 assertions) on 2026-11-23 after the gender-specific daily questions: new `QuestionGenderDataTest` (5: column defaults to `common`, the four gendered questions are seeded, the three "I am Male" options are off, `forGender` gives 59 / 61, running the migration again repairs existing rows) and `GenderSpecificDailyQuestionsTest` (14: 59 / 61 questions listed, no "I am Male" options, symptom options untouched, done-today totals and counts per gender, switching gender after answering, a user with today's report stays "done" after switching gender, a report from another day does not count, and submit dropping other-gender, switched-off-option and inactive-question answers while keeping a woman's own answers); sixteen of the nineteen failed before the change (the other three are guards: the symptom options stay complete, a woman's own answer is saved, and yesterday's report does not make today done), and the existing `AnswerEndpointsTest` daily-check assertion now expects the male total. Before that, **144 passed** (644 assertions) on 2026-11-23 after the organ trend fixes: new `OrganChartTest` (13: previous week on every weekday, inclusive week boundaries, previous month on the 29th–31st and in a leap year, January → December, year and leap day, Myanmar midnight with and without `timezone`, the browser's old zone names such as `Asia/Rangoon`, unknown time zone, invalid range 400, unknown organ and other gender's organ 404, own data only, empty chart) and `OrganReportTest` (6: a processing or failed newer report does not hide the last result, newest day wins over newest created, requested date without results gives the fallback, never-scored organ gives score 0, other users' reports unused); ten of the thirteen chart tests, and three of the six report tests, failed against the old code. Before that, 125 passed (532 assertions) on 2026-11-22 after the Google sign-in review fixes: `GoogleAuthTest` now 23 (nonce required and checked on the redirect, missing Google config, canonical callback host, trailing-slash `FRONTEND_URL`, `access_denied` vs other errors, no nonce in the session, PKCE called once, callback writes nothing even for an existing email user, unverified email never links, redirect/callback rate limits redirect to Login), `GoogleSignupTest` now 28 (link only at exchange, 409 conflict, wrong nonce 410 without linking, missing nonce 422, code valid at 119 s and expired at 121 s, keep-5-newest on Google login, `language` on `complete`), new `CachePruneTest` (4: daily `cache:prune-expired` schedule, deletes only expired rows, only for the `database` store, CORS origin from `FRONTEND_URL`). Before that, 103 passed (385 assertions). New then: `AuthTokenTest` (7: keep 5 newest tokens, expired tokens, other users untouched, no-password login 401, Google-only profile password 422, `/me` flags, daily prune schedule), `GoogleAuthTest` (14: `google_id` column, redirect, cancel, bad or missing state, unexpected failure, unverified email, new/existing/linked/changed-email/conflict/case-insensitive callbacks), `GoogleSignupTest` (19: exchange, single-use and expiry of code and signup token, `complete`, lock contention, 410 cases, per-route rate limits). Earlier on 2026-11-20 it was 63 passed (247 assertions): `BurmeseTranslationTest` (11), `AnswerEndpointsTest` (15), `LatestOrganStatusTest` (3), `TrackHistoryTest` (4), `ProfileTest` (2), `GenerateDailyHealthReportJobTest` (11), `DailySubmissionTest` (3), `AuthSecurityTest` (5), `OpenRouterClientTest` (5), `SymptomReportTest` (2), and the two example tests. The job, submission and auth tests were confirmed to **fail** against the old code where they cover a fix. 14 of the 15 `AnswerEndpointsTest` tests were written against the old `AnswerController` first and pass unchanged after it was split into services (step 4c), so they pin the behaviour; the 15th covers the retry parameters saved for new reports |
| `npm test` (`node --test "src/components/**/*.test.js" "src/utils/*.test.js"`) | ✅ **147 passed** (across 7 suites), 0 failed on 2026-12-10 (adds `clearUserClientData.test.js`; dead `reportProgress.test.js` & `reportText.test.js` retired with `<ReportBubble />`) |
| `npm run build` (Windows, 2026-12-10) | ✅ built in `22.51s` (`1904` modules transformed, `<ReportBubble />` removed) |
| `npm run lint` (repo-wide, 2026-12-10) | ✅ **0 errors, 0 warnings** across the entire frontend after Phase 3A edits |
| Live responsive browser check (Google Chrome DevTools MCP, 2026-12-10) | ✅ **PASS (Phase 3A, Phase 2 Polish, Phase 2B & Phase 2A)** — **Phase 3A:** `/settings` Day reset `4:00 AM` + Privacy mask default `PUT /api/user/preferences` `200 OK` persisting across reload & Home (`/`), `GET /api/account/export` `200 OK` (`attachment; filename="organtrack-export-2026-12-10.json"`, no `password`/`google_id`/`token_hash`), logout clearing all client drafts/`token`/`privacyMask`/`sessionStorage`, wrong-password `422` + valid-password `DELETE /api/account` `200 OK` redirecting to `/Landing` + post-delete `401` + untouched bystander account, `<ReportBubble />` absent, `>= 48px` primary buttons, `0px` horizontal overflow across `360x780` & `1280x800` in EN & MM, and `0` uncaught JS console errors. **Phase 2:** `/manifest.webmanifest`, `/icon-192.png`, `/icon-512.png`, Caregiver `/caregiver/:token` (`200` & `404`), all-`Not sure` symptom `No result` guard, `0px` overflow across mobile & desktop |

ESLint status: **0 problems** across `organ-track-fe` (`npm run lint` exits `0`). The earlier 12 historical issues (two `no-undef` runtime bugs fixed on 2026-11-20, 6 deleted-page items, and the final 4 items fixed on 2026-12-09) have all been resolved.

## 4. Current testing limitations

1. Covered since 2026-11-20: daily check-in and report job, symptom report creation, the OpenRouter client, login/register limits and token revocation. Also covered: the status, retry, daily-check and ai-report endpoints and the 400 for empty answers. Not covered: most ownership checks (only `report-status` and `ai-report` are tested), charts, profile images.
2. ~~The schema cannot be built from migrations.~~ Resolved 2026-11-20; database tests are now possible, but none have been written.
3. AI responses are non-deterministic and come from an external paid/free-tier service, so they must be faked.
4. Frontend tests cover only pure logic with `node --test`: auth/verification text & Burmese digits (3), password validation (8), the report progress card (16), and the health profile (40), 67 in total. No component or end-to-end tests; the form pages themselves are checked by hand (§6).
5. No CI, so lint and test failures are not caught before merge.
6. The build has only been verified on Windows. All relative imports were checked to match file-name casing exactly, but a Linux build has not been run.

## 5. Important scenarios to cover first

Recommended priorities, based on the risk found in the code. Rows marked ✅ exist; the others do not exist yet.

### Backend feature tests (PHPUnit)

| # | Scenario | Expected (current code) |
|---|---|---|
| 1 | Register with valid data / duplicate email / short password | 201 / 422 / 422 (✅ *password length and rate limit done*) |
| 2 | Login success / wrong password | 200 with `token` / 401 `Invalid credentials` |
| 3 | Protected route without token (JSON `Accept`) | 401 |
| 4 | Expired token (`expires_at` in the past) | 401 |
| 5 | ✅ *Done* `GET /report-status/{id}` for another user's report | 404 |
| 6 | `PUT/DELETE /tracks/{id}` for another user's track | 404 |
| 7 | ✅ *Done* `POST /submit-daily` with `Queue::fake()` | 200; `health_reports.status = pending`; job pushed |
| 8 | ✅ *Done* `GenerateDailyHealthReportJob::handle` with `Http::fake()` returning 15 organs | 15 `health_report_organs` + 15 `organ_score_histories`; status `completed` |
| 9 | Job with AI returning invalid JSON | Exception → retries; after the last attempt `failed()` sets `failed` |
| 10 | `POST /retry-report/{id}` when not failed / when failed | 400 / 200 and job dispatched (✅ *both done*) |
| 11 | ✅ *Done* Second `POST /submit-daily` on the same day | 409, nothing saved |
| 12 | `GET /daily-check` before and after answering all daily questions | `answered_today` false → true (✅ *counts and the false case done*) |
| 13 | `GET /latest-organ-status` status thresholds (59 / 60 / 74 / 75) | Needs Attention / Moderate / Moderate / Good |
| 14 | `GET /organ-report-specific/{id}?date=` with no report | `is_fallback: true` |
| 15 | `GET /organ-chart/{id}?range=invalid` | 400 |
| 16 | ✅ *Done* `POST /submit-and-generate-report` with `Http::fake()` success and failure | Report created; on failure `ai_response = []` |
| 17 | `POST /profile/image` with `Storage::fake('public')` | File stored, old file deleted |

### Frontend (once a runner such as Vitest + Testing Library is added)

- `PrivateRoute` redirects without a token.
- `Questions` saves and restores drafts, discards stale daily drafts, and blocks submission while questions are unanswered.
- `ReportBubble` rendering: retry, hide and confirm-hide, View (the status-to-step rules are already covered by `node --test`).
- `utils/draftStorage.js` key generation and listing.

## 6. Manual test checklist (until automation exists)

**Before release: health profile review (required).** A Burmese-speaking clinician must review all Burmese medical wording in the profile form (everyday word first, formal term in brackets) and the warning thresholds (see [FEATURES_AND_USER_FLOWS.md §16](../reference/FEATURES_AND_USER_FLOWS.md#16-health-profile--implemented), spec section 9). Both are provisional until then. The live database migration for the profile is also still an owner step.

Health profile by hand (after the live migration): sign up a new account and reach `/health-profile`; fill a step, reload, and see it saved; turn consent on and submit a check-in; turn consent off and confirm past snapshots are gone; mark the gallbladder as removed and check Home shows "Removed (operation)"; enter a blood pressure of 185/95 and see the "today" warning; use Clear all health information; check the page in English and Burmese at phone width.

Google sign-in (real Google round trip, Messenger user agent, production build under the CSP, Google Fonts, photo upload, questionnaire submit, translate): see the checklist in [SETUP_AND_DEVELOPMENT.md §3.4](SETUP_AND_DEVELOPMENT.md#34-manual-end-to-end-checklist-for-google-sign-in).


1. Register → log in → confirm `/me` returns `language_preference`.
2. Switch language in Settings → confirm Home, BottomNav and Questions switch.
3. With the queue worker **running**, complete a daily check-in → the bubble reaches the green check → reload Home → statuses appear.
4. Stop the worker and submit → the bubble stays in progress (expected).
5. Open an organ → change the date → switch week/month/year charts.
6. Track symptoms for one organ → result page shows a risk level → rename and delete in history.
7. Leave a questionnaire halfway → return → the resume overlay appears.
8. Log out → protected pages redirect to `/login`.
