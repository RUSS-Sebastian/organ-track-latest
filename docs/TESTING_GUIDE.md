# Testing Guide

> **Current state in one line:** the backend has 280 tests (daily-report flow, symptom reports, OpenRouter client, auth security, token rule, Google sign-in, the cache sweep, the organ trend chart and organ report, gender-specific daily questions and the health profile), including Laravel's two example tests; the frontend has 56 unit tests for pure logic (16 report progress card, 40 health profile) (run with Node's built-in runner) and no component or end-to-end tests. Results below were produced by running the commands on 2026-11-20, except the `php artisan test`, node test and lint rows, refreshed on 2026-11-24.

---

## 1. Testing tools present

| Area | Tool | Configured in | Test files |
|---|---|---|---|
| Backend unit + feature | PHPUnit 11.5.49 (run via `php artisan test`) | `organ-track-be/phpunit.xml` | 24 files in `tests/Feature/` (one is the example test) plus `tests/Unit/ExampleTest.php`. Health profile: `HealthProfileApiTest`, `HealthProfileModelTest`, `HealthProfileSummaryTest`, `HealthProfileDailyReportTest`, `HealthProfileSymptomAndStatusTest`, with fixtures `tests/fixtures/daily_prompt_no_profile.txt` and `health-profile-keys.json` |
| Backend mocking | Mockery 1.6, Laravel HTTP/queue fakes (built in) | `composer.json` (dev) | `Http::fake()` for OpenRouter, `Queue::fake()`, Socialite's `Socialite::shouldReceive` for Google |
| Backend factories | `UserFactory` (sets `gender`) | `database/factories/` | `TrackFactory` was removed with the `tracks` code (2026-11-20) |
| Backend seeders | `OrganSeeder`, `QuestionSeeder`, `DatabaseSeeder` | `database/seeders/` | Idempotent; JSON data in `database/seeders/data/` |
| Backend style | Laravel Pint | `composer.json` (dev) | no `pint.json` |
| Frontend lint | ESLint 9 (flat config) with `react-hooks` and `react-refresh` plugins | `organ-track-fe/eslint.config.js` | — |
| Frontend tests | Node's built-in runner (`node --test`) for pure logic only; no Vitest/Jest/Testing Library/Playwright/Cypress | none (plain ES modules) | `src/components/report/*.test.js` (report progress card), `src/components/healthProfile/*.test.js` (health profile) |
| CI | **None** (no workflow files) | — | — |

## 2. Test environment (backend)

`phpunit.xml` overrides the environment for tests:

| Variable | Test value | Effect |
|---|---|---|
| `DB_CONNECTION` / `DB_DATABASE` | `sqlite` / `:memory:` | Isolated in-memory database |
| `QUEUE_CONNECTION` | `sync` | Jobs run immediately inside the request |
| `CACHE_STORE` / `SESSION_DRIVER` | `array` | No persistence |
| `MAIL_MAILER` | `array` | No mail sent |
| `BCRYPT_ROUNDS` | `4` | Faster hashing |

> Tests that use the database (`RefreshDatabase`) build the schema from migrations. Since 2026-11-20 the migrations create every table, and `migrate --seed` succeeds on in-memory SQLite (see [DATABASE_SCHEMA.md §5](DATABASE_SCHEMA.md#5-migrations-vs-live-database)). Call `$this->seed()` (or `OrganSeeder` / `QuestionSeeder`) in tests that need organs or questions. SQLite does not enforce MariaDB enums or JSON checks.

> ⚠️ With `QUEUE_CONNECTION=sync`, `POST /submit-daily` would call OpenRouter during the test. Use `Queue::fake()` or `Http::fake()`.

## 3. Running the checks

```bash
# Backend tests
cd organ-track-be
php artisan test            # or: composer test (clears config first)
php artisan test --filter=ExampleTest

# Frontend tests, lint and build
cd organ-track-fe
node --test "src/components/healthProfile/*.test.js"
npm run lint
node --test "src/components/report/*.test.js"   # needs the quoted glob; a folder path does not work
npm run build
```

### Results on 2026-11-20 (updated 2026-11-22 for Google sign-in)

| Command | Result |
|---|---|
| `php artisan test` | ✅ **280 passed** (1124 assertions) on 2026-11-24 after the health profile final-review fixes (8 new tests: undated pregnancy expiry in the summary and the reminder, reading date one day ahead, consent-off keeps the removed-organ list for a man and a woman, clearing wipes snapshots, no AI reply text in logs, `HealthReport` hides its snapshot). Before the fixes, **272 passed** (1097 assertions) after the health profile. New files: `HealthProfileApiTest` (endpoints, 404 for an unknown section, JSON numbers only, unknown keys rejected, ranges, consent on and off, clearing, reminders, owner-only), `HealthProfileModelTest` (encrypted columns, cascade delete, one row per user), `HealthProfileSummaryTest` (consent, gender, data age, "Not sure", no name or email, user text marked as information), `HealthProfileDailyReportTest` (snapshot on submit, job reads it, prompt without a profile identical to the old one, removed organs skipped, retry uses the saved snapshot, unreadable profile does not block the check-in) and `HealthProfileSymptomAndStatusTest` (symptom prompt with and without consent, removed organ, `removedOrgans` in `latest-organ-status`). Before that, **163 passed** (707 assertions) on 2026-11-23 after the gender-specific daily questions: new `QuestionGenderDataTest` (5: column defaults to `common`, the four gendered questions are seeded, the three "I am Male" options are off, `forGender` gives 59 / 61, running the migration again repairs existing rows) and `GenderSpecificDailyQuestionsTest` (14: 59 / 61 questions listed, no "I am Male" options, symptom options untouched, done-today totals and counts per gender, switching gender after answering, a user with today's report stays "done" after switching gender, a report from another day does not count, and submit dropping other-gender, switched-off-option and inactive-question answers while keeping a woman's own answers); sixteen of the nineteen failed before the change (the other three are guards: the symptom options stay complete, a woman's own answer is saved, and yesterday's report does not make today done), and the existing `AnswerEndpointsTest` daily-check assertion now expects the male total. Before that, **144 passed** (644 assertions) on 2026-11-23 after the organ trend fixes: new `OrganChartTest` (13: previous week on every weekday, inclusive week boundaries, previous month on the 29th–31st and in a leap year, January → December, year and leap day, Myanmar midnight with and without `timezone`, the browser's old zone names such as `Asia/Rangoon`, unknown time zone, invalid range 400, unknown organ and other gender's organ 404, own data only, empty chart) and `OrganReportTest` (6: a processing or failed newer report does not hide the last result, newest day wins over newest created, requested date without results gives the fallback, never-scored organ gives score 0, other users' reports unused); ten of the thirteen chart tests, and three of the six report tests, failed against the old code. Before that, 125 passed (532 assertions) on 2026-11-22 after the Google sign-in review fixes: `GoogleAuthTest` now 23 (nonce required and checked on the redirect, missing Google config, canonical callback host, trailing-slash `FRONTEND_URL`, `access_denied` vs other errors, no nonce in the session, PKCE called once, callback writes nothing even for an existing email user, unverified email never links, redirect/callback rate limits redirect to Login), `GoogleSignupTest` now 28 (link only at exchange, 409 conflict, wrong nonce 410 without linking, missing nonce 422, code valid at 119 s and expired at 121 s, keep-5-newest on Google login, `language` on `complete`), new `CachePruneTest` (4: daily `cache:prune-expired` schedule, deletes only expired rows, only for the `database` store, CORS origin from `FRONTEND_URL`). Before that, 103 passed (385 assertions). New then: `AuthTokenTest` (7: keep 5 newest tokens, expired tokens, other users untouched, no-password login 401, Google-only profile password 422, `/me` flags, daily prune schedule), `GoogleAuthTest` (14: `google_id` column, redirect, cancel, bad or missing state, unexpected failure, unverified email, new/existing/linked/changed-email/conflict/case-insensitive callbacks), `GoogleSignupTest` (19: exchange, single-use and expiry of code and signup token, `complete`, lock contention, 410 cases, per-route rate limits). Earlier on 2026-11-20 it was 63 passed (247 assertions): `BurmeseTranslationTest` (11), `AnswerEndpointsTest` (15), `LatestOrganStatusTest` (3), `TrackHistoryTest` (4), `ProfileTest` (2), `GenerateDailyHealthReportJobTest` (11), `DailySubmissionTest` (3), `AuthSecurityTest` (5), `OpenRouterClientTest` (5), `SymptomReportTest` (2), and the two example tests. The job, submission and auth tests were confirmed to **fail** against the old code where they cover a fix. 14 of the 15 `AnswerEndpointsTest` tests were written against the old `AnswerController` first and pass unchanged after it was split into services (step 4c), so they pin the behaviour; the 15th covers the retry parameters saved for new reports |
| `node --test "src/components/report/*.test.js" "src/components/healthProfile/*.test.js"` | ✅ **56 passed** (16 report progress card + 40 health profile), 0 failed on 2026-11-24 (unit conversion, mmol/L sugar stored as whole mg/dL, warnings, age notes, step visibility, cleaning, the schema keys matching the backend's `HealthProfileSchema`, English and Burmese text present for every item) |
| `npm run build` (2026-11-24) | ✅ built; main JS chunk ≈ 817 kB (Vite's > 500 kB chunk warning) |
| `npm run lint` | ❌ **7 problems: 7 errors** on 2026-11-24 after merging the report progress card and the health profile, all in files neither feature touched (9 before the progress card replaced `ReportBubble.jsx`, 10 before the symptom checker redesign, 12 before the organ detail redesign, 13 before the Home redesign, 17 before the check-in page redesign, 23 before the 2026-11-21 app shell and question page redesign, 25 before the Login/Register redesign, 33 before the landing redesign, 37 before the 2026-11-20 fixes). The new `components/landing/`, `auth/`, `terms/`, `app/`, `questions/`, `checkin/`, `home/`, `organ/`, `symptoms/` files `settings/` files, `pages/Track.jsx`, `pages/Settings.jsx`, `pages/EditProfile.jsx` and `pages/Thanks.jsx` have none |
| `npm run build` (Windows) | ✅ built; main JS chunk ≈ 752 kB (Vite's > 500 kB chunk warning) |
| `node --test "src/components/report/*.test.js"` | ✅ **16 passed** on 2026-11-23: `reportProgress.test.js` (14: pending, unknown and processing statuses, the 5-minute "taking longer" threshold at exactly 300 000 ms vs 299 999 ms, no start time, completed, failed, three for the stored start time: kept for the same id, replaced for a new id, created when missing, three for when polling resets or stops: stored id changed or removed, 401/404, final status, and one for what × does in each state) and `reportText.test.js` (2: Burmese and Western digits for the step label) |

ESLint breakdown:

| Count | Severity | Rule | Notable instances |
|---|---|---|---|
| 2 | warning | `react-hooks/exhaustive-deps` | missing effect dependencies |
| 4 | error | `no-unused-vars` | unused imports and variables across pages and components |
| 4 | error | `react-hooks/set-state-in-effect` | synchronous `setState` inside effects |
| 1 | error | `react-refresh/only-export-components` | context files exporting hooks alongside components |
| 1 | error | `no-empty` | empty `catch {}` in `utils/draftStorage.js` |

The two `no-undef` errors found earlier were real runtime defects: `axios` in `utils/reportUtils.js` and `fetchData` in `pages/Home.jsx`. Both were fixed on 2026-11-20. The remaining problems are code-quality issues and have not been confirmed as runtime bugs.

## 4. Current testing limitations

1. Covered since 2026-11-20: daily check-in and report job, symptom report creation, the OpenRouter client, login/register limits and token revocation. Also covered: the status, retry, daily-check and ai-report endpoints and the 400 for empty answers. Not covered: most ownership checks (only `report-status` and `ai-report` are tested), charts, profile images.
2. ~~The schema cannot be built from migrations.~~ Resolved 2026-11-20; database tests are now possible, but none have been written.
3. AI responses are non-deterministic and come from an external paid/free-tier service, so they must be faked.
4. Frontend tests cover only pure logic with `node --test`: the report progress card (16) and the health profile (40), 56 in total. No component or end-to-end tests; the form pages themselves are checked by hand (§6).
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

**Before release: health profile review (required).** A Burmese-speaking clinician must review all Burmese medical wording in the profile form (everyday word first, formal term in brackets) and the warning thresholds (see [FEATURES_AND_USER_FLOWS.md §16](FEATURES_AND_USER_FLOWS.md#16-health-profile--implemented), spec section 9). Both are provisional until then. The live database migration for the profile is also still an owner step.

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
