# DEEPSEEK.md — work record

Date: 2026-12-05
Branch: `deepseek-fixes` (created from `develop`, merged into `develop` with `--no-ff`)
Commits:
- `eaebcc7` — `chore(deps): update dependencies with published security advisories`
- `042279d` — `docs: add DEEPSEEK.md work record`
- `7d47dd5` — `fix(auth): reject CR/LF/NUL in email addresses`
- `a4b888a` — `docs: record Report Store removal and rebuild plan`
- `b20193f` — `chore: remove incomplete Report Store code`

This file records the security review and the dependency fixes done in this session. It separates
what was **implemented and verified** from what is still **analysis / recommendation**.

> Git does not allow spaces in branch names, so the requested `"Deepseek fixes"` branch is
> `deepseek-fixes`. The branch is local; it has not been pushed.

---

## 1. Implemented and committed

### 1.1 Backend dependencies (`composer update`)

`composer audit` before: **86 advisories across 15 packages**. After: **no advisories**.

| Package | Before | After |
|---|---|---|
| `laravel/framework` | 12.48.1 | **12.75.0** |
| `laravel/sanctum` | 4.3.0 | **4.5.0** |
| `laravel/socialite` | 5.31.0 | **5.33.0** |
| `symfony/*` (http-foundation, http-kernel, mime, mailer, routing, yaml, …) | 7.4.4 | **7.4.24 / 7.4.25** |
| `guzzlehttp/guzzle` | 7.10.0 | **7.17.2** |
| `guzzlehttp/psr7` | 2.8.0 | **2.13.6** |
| `league/commonmark` | 2.8.0 | **2.10.11** |
| `league/flysystem` | 3.31.0 | **3.36.0** |
| `phpunit/phpunit` (dev) | 11.5.49 | **11.5.58** |
| `psy/psysh` (dev) | 0.12.18 | **0.12.24** |
| `laravel/pint` (dev) | 1.27.0 | **1.32.3** |
| `laravel/pail` (dev) | 1.2.4 | **1.3.0** |
| `laravel/sail` (dev) | 1.52.0 | **1.71.0** |

Notable advisories closed:

- **Laravel: CRLF injection in the default `email` validation rule** (fixed in 12.60.0).
- **Laravel: DoS via crafted JSON request body** and **numeric-validation resource exhaustion**
  (fixed in 12.74.0).
- **Laravel: Sanctum guard lowest-ID user resolution**, mass-assignment guard bypass, validation
  bypasses.
- **`symfony/http-foundation`: ReDoS via the `Cache-Control` request header** (fixed in 7.4.19) —
  remotely reachable and unauthenticated.
- **`symfony/mime`: CVE-2026-45067 email header / SMTP command injection via CRLF** (fixed in
  7.4.12).
- **`guzzlehttp/guzzle`: non-canonical host bypass / cookie-scope issues** (fixed in 7.15.2).
- **`league/commonmark`: DoS advisories**.

The critical Laravel "TokenGuard authentication bypass" (fixed in 12.68.0) is **not exploitable in
this app** because the API uses `auth:sanctum`, not Laravel's `TokenGuard`. It is fixed by the same
update.

### 1.2 Frontend dependencies

`npm audit` before: high/moderate advisories. After: **0 vulnerabilities**.

| Package | Before | After | `package.json` range |
|---|---|---|---|
| `axios` | 1.18.1 | **1.22.0** | `^1.13.5` → `^1.22.0` |
| `react-router-dom` | 7.18.2 | **7.18.7** | `^7.13.0` → `^7.18.7` |
| `vite` | 7.3.6 | **7.3.8** | `^7.3.1` → `^7.3.8` |
| `cross-spawn` (dev, via eslint) | 7.0.6 | **7.1.2** | transitive |

Most axios advisories target the Node adapters; the browser exposure was limited, but the bump was
cheap. `npm audit fix` also refreshed a handful of transitive packages.

The backend's own Laravel Vite `package.json` was checked too: `npm audit` reports **0
vulnerabilities** there, so it was left unchanged.

### 1.3 Test-environment fix (`phpunit.xml`)

Laravel 12.75 changed `MakesHttpRequests::prepareUrlForRequest()` to resolve relative test URLs with
`url()` (i.e. `APP_URL`) instead of the fixed `http://localhost`. With the developer's
`APP_URL=http://127.0.0.1:8000`, four `GoogleAuthTest` redirect tests started failing because the
request host no longer matched the configured callback host.

Fix: pin the test environment only.

```xml
<env name="APP_URL" value="http://localhost"/>
```

This is test-only; production behaviour is unchanged.

### 1.4 Documentation

- `docs/ARCHITECTURE.md` — refreshed the verified version tables (backend and frontend).
- `docs/TESTING_GUIDE.md` — PHPUnit version, new `APP_URL` row in the test-environment table.

### 1.5 Verification

| Check | Result |
|---|---|
| `composer audit` | ✅ No security vulnerability advisories |
| `npm audit` (frontend) | ✅ 0 vulnerabilities |
| `php artisan test` | ✅ **327 passed** (1389 assertions) — 320 after the dependency update, 327 after §1.6 |
| Frontend unit tests (`node --test`) | ✅ **71 passed** |
| `npm run build` | ✅ succeeds |
| `composer validate` | ✅ valid |
| `git diff --check` | ✅ clean |

### 1.6 Email header-injection guard (defence in depth)

The dependency update already rejects CR/LF in email addresses, but the app now enforces the rule
itself so the guarantee does not depend on a library version.

- **New** `app/Support/EmailRules.php` — `basic()` = `required|string|email|not_regex:/[\r\n\x00]/`,
  `unique()` adds `unique:users`, plus a shared message (follows the existing `PasswordRules` style).
- Applied to `AuthController::register` / `login`, `ForgotPasswordRequest`, `ResendVerificationRequest`
  and `ResetPasswordRequest`. Every email endpoint now returns **422** for CR, LF or NUL before a user
  is created or mail is queued.
- **New** `tests/Feature/EmailHeaderInjectionTest.php` — 7 tests: the
  `"a\r\nBcc: attacker@evil.test"@example.com` payload and bare CR/LF variants are rejected on
  register/login/forgot-password/resend, no user or notification is produced, a normal address still
  returns `201`, and NUL is rejected by the rule.
- Docs updated: `API_DOCUMENTATION.md` (email-field note), `AUTHENTICATION_AND_AUTHORIZATION.md`
  (security row 16), `TESTING_GUIDE.md` (327 tests, new file).

### 1.7 Report Store removed (2026-12-05)

The hidden, unfinished Report Store was deleted; no working feature used it. Full record, defects
and rebuild plan: `docs/FUTURE_WORK.md`.

- Deleted frontend: `pages/Report.jsx`, `pages/ReportInput.jsx`, `pages/ReportDetails.jsx`,
  `components/TrackReport.jsx`; removed their imports and routes from `App.jsx` and the stale
  "hidden on purpose" comment in `components/app/navItems.js`.
- Deleted backend: `Api/HealthAnalysisController`, `Prompts/HealthRangeAnalysisPrompt`,
  `Models/HealthRangeReport`; removed the `POST /api/health-report/generate` route and its import.
- Kept `utils/reportUtils.js` (used by `completeLogin.js`), `ReportBubble.jsx`, `OpenRouterClient`,
  `HealthReport` and `HealthReportOrgan`.
- Docs: new `docs/FUTURE_WORK.md`; updated FEATURES §9, PROJECT_OVERVIEW, ARCHITECTURE,
  API_DOCUMENTATION, DATABASE_SCHEMA, AUTHENTICATION, TECHNICAL_DECISIONS (TD-18),
  PROJECT_ANALYSIS, SYSTEM_DESIGN, the `CLAUDE.md` index and the CSP comment.
- Verification: 327 backend tests, 71 frontend tests, `npm run build` succeeds, lint drops from 7 to
  4 pre-existing errors (the deleted files held 3), no dangling references, no `health-report` route.

---

## 2. Security review — findings not yet fixed

These were identified by reading the code and, where stated, by executing a check. No code has been
changed for them except where noted.

### 2.1 Summary

| # | Finding | Practical risk | Status |
|---|---|---|---|
| 1 | Outdated dependencies with CVEs | High | **Fixed** (§1) |
| 2 | AI endpoints can be abused for cost/DoS | High | Open |
| 3 | Missing input validation (timezone, answers, dates) | Medium | Open |
| 4 | API returns HTML 500s instead of JSON | Medium | Open |
| 5 | Email CRLF injection chain | Medium | **Fixed** (§1 + §1.6, verified) |
| 6 | Health answers stored in plaintext (`job_params`, `failed_jobs`) | Medium (privacy) | Open |
| 7 | Production config and hygiene | Low–Medium | Open |

### 2.2 Unthrottled AI endpoints (biggest app-specific risk)

- `POST /api/submit-and-generate-report` (`routes/api.php:52`) has **no throttle**. One request runs
  one **synchronous** AI call per organ group (up to ~15), each with a timeout
  (`SymptomReportService::createReports()`).
- `POST /api/health-report/generate` (removed 2026-12-05, §1.7) had no throttle, called
  `set_time_limit(240)`, and had **no cap on the date range**.
- `POST /api/retry-report/{id}` (`routes/api.php:57`) has no throttle and does not set the report
  back to `pending` before dispatching, so repeated calls can queue duplicate jobs.
- `SubmitAnswersRequest` only validates `answers => required` — no array, shape, count, or
  existence checks. A single authenticated account can send large or repeated payloads and burn the
  OpenRouter budget or tie up PHP workers.
- `SymptomReportService::groupByOrgan()` accepts **any** question ID (including Daily questions)
  and looks up the option independently, so an option belonging to another question is accepted.
  This lets an attacker choose how many organ groups (i.e. AI calls) are created.
- The same service saves **every** answer once **per organ report**, creating duplicate
  `user_answers` rows.

Additional functional bug (fixed by removal, §1.7): `HealthAnalysisController::generatePrompt()`
returned `null` on success (no `return response()->json(...)`), so the frontend's
`response.data.success` path never ran.

Suggested fix: named per-user limiters in `AppServiceProvider` (the project already defines
`RateLimiter::for` there), e.g. symptom submission 3/min + a daily cap, health-range 5/min, retry
5/min; a maximum date span; set `pending` atomically before retry dispatch; validate the answer
shape and question/option ownership.

### 2.3 Validation gaps

- `timezone` comes straight from the request body into `new \DateTimeZone()` in
  `DailyCheckInService::submit()` and `SymptomReportService::createReports()`. An invalid zone
  causes a 500. `OrganTrendService::resolveTimezone()` already validates correctly — reuse or
  extract it.
- Because `report_date` is derived from the client-supplied timezone, switching zones can produce
  more than one "daily" report in a 24-hour window, bypassing the once-per-day rule.
- `OrganReportController::showspecific()` uses `?date=` and `AnswerController::check()` uses
  `?today=` without validating the format before `whereDate`. Not SQL injection (parameterized),
  but malformed values can error or behave oddly.

### 2.4 API error responses are HTML, not JSON (verified after the update)

`GET /api/me` with no `Accept: application/json` header returns **HTTP 500 with an HTML error
page** instead of `401 {"message":"Unauthenticated."}`. Laravel tries to redirect to a `login` route
that does not exist. With `APP_DEBUG=true` (the `.env.example` default) that page exposes stack
traces and environment details.

Fix: `forceJsonResponse` / `shouldRenderJsonWhen` in `bootstrap/app.php`, and keep
`APP_DEBUG=false` in production.

### 2.5 Email CRLF injection (fixed and verified)

Before the update:

- `"a\r\nBcc: attacker@evil.test"@example.com` passed Laravel's `email` validation rule.
- Symfony Mime kept the raw CRLF in the generated header.

The dependency update closed both layers: the `email` rule and Symfony Mime's `Address` now reject
control characters (re-verified 2026-12-05). §1.6 adds an explicit `not_regex:/[\r\n\x00]/` to every
email field and a regression test, so the app rejects the payload with **422** even if a future
library version regresses.

### 2.6 Health data at rest

- `HealthReport` encrypts `profile_snapshot` but **not** `job_params`, which holds the full daily
  Q&A (`formattedQA`) in plaintext (`DailyCheckInService::submit()`).
- `failed_jobs.payload` contains the job's health answers (the job constructor receives
  `formattedQA`), and there is **no `queue:prune-failed` schedule** — only `sanctum:prune-expired`
  and `cache:prune-expired` are scheduled in `routes/console.php`.
- `OpenRouterClient` logs provider error response bodies.

### 2.7 Production hardening / hygiene

- `.env.example`: `APP_DEBUG=true`; no `SESSION_SECURE_COOKIE` (needed for the Google OAuth session
  over HTTPS).
- Public `/api/test` route in `routes/api.php` — remove.
- Docs mention a dev token with no expiry and `["*"]` abilities — revoke it on deploy.
- `withCredentials: true` in `src/api/axios.js` is unnecessary with bearer tokens (harmless given
  the locked-down CORS origin, but removable).
- Unused `@openrouter/sdk` in the frontend — remove to reduce supply-chain surface.
- Token in `localStorage` remains the accepted XSS trade-off; the CSP mitigates it. Moving to an
  httpOnly cookie is a larger architectural change.

### 2.8 What is already solid

- Every protected route is behind `auth:sanctum` + `verified`, and data is scoped with
  `Auth::id()`. No IDOR was found in reports, tracks, translations, charts, or profiles.
- Passwords are hashed with strong rules; reset tokens are hashed and expire; tokens are revoked on
  password change/reset; API tokens expire in 7 days and are capped at 5.
- CORS is restricted to `FRONTEND_URL`; the SPA has a CSP; no `dangerouslySetInnerHTML` / `eval`;
  SQL is parameterized; uploads are image-only, ≤10 MB.
- No `.env` or DB dumps are committed.

---

## 3. Recommended next phases

### Phase 2 — abuse and validation (highest value after dependencies)

1. Add per-user rate limiters for the AI endpoints and a maximum date span.
2. Tighten `SubmitAnswersRequest`: `array|min:1|max:N`, `answers.*.question_id` exists,
   `option_ids` exists/array, question category check (Daily vs Symptom), option belongs to the
   question.
3. Reuse `OrganTrendService::resolveTimezone()` (or extract a support class) in
   `DailyCheckInService` and `SymptomReportService`.
4. ✅ Done 2026-12-05: the incomplete `HealthAnalysisController` was removed (§1.7).
5. Mark the report `pending` before `retryReport` dispatch.
6. Validate `date` / `today` query parameters.

### Phase 3 — privacy and hardening

1. Encrypt `job_params` (migration + cast) and prune failed jobs on a schedule.
2. Trim `OpenRouterClient` error logging.
3. ✅ Done 2026-12-05: explicit CRLF/NUL guard on email fields (`EmailRules`, §1.6).
4. Production checklist: `APP_DEBUG=false`, `SESSION_SECURE_COOKIE=true`.
5. Remove `/api/test`, the unused `@openrouter/sdk`, and `withCredentials: true`.

Every schema change must keep the migrations matching the live `organ_track` database (see
`CLAUDE.md` and `docs/DATABASE_SCHEMA.md`).

---

## 4. Commands used

```bash
# Backend
cd organ-track-be
composer update --no-interaction --prefer-dist
composer audit
composer validate --no-check-publish
php artisan test --filter=EmailHeaderInjectionTest
php artisan test

# Frontend
cd organ-track-fe
npm install axios@^1.22.0 react-router-dom@^7.18.7
npm install -D vite@^7.3.8
npm audit fix
npm audit
node --test "src/components/auth/*.test.js" "src/components/settings/*.test.js" \
  "src/components/report/*.test.js" "src/components/healthProfile/*.test.js"
npm run build
```

---

## 5. Notes and caveats

- `composer update` is intentionally broad: it updates all packages within the existing
  `composer.json` constraints. The `composer.lock` diff is large, but the full backend test suite
  passes.
- `npm audit fix` also refreshed transitive packages; the frontend unit tests and production build
  pass.
- The `phpunit.xml` `APP_URL` pin is a test-environment change only.
- The live database was not touched. No migrations were added.
- No secrets or `.env` values are recorded in this file.
- The branch is local and unpushed. Push with `git push -u origin deepseek-fixes` or merge into
  `develop`.
