# OrganTRACK Developer Guide — How the Whole Codebase Works

Welcome! If you are joining the project, reviewing the code, or pulling `develop` to add a feature, this guide explains **how OrganTRACK works from a developer's point of view**, in simple, practical terms.

For quick tables of every column or endpoint, see the reference docs in `docs/reference/` ([ARCHITECTURE.md](../reference/ARCHITECTURE.md), [DATABASE_SCHEMA.md](../reference/DATABASE_SCHEMA.md), [API_DOCUMENTATION.md](../reference/API_DOCUMENTATION.md)). This file focuses on **the mental model and end-to-end code flows**.

---

## 1. The Big Picture (5-Minute Mental Model)

OrganTRACK is split into two independent apps inside one repository:

- **`organ-track-fe/`** — A React 19 + Vite 7 single-page application (SPA) styled with Tailwind CSS v4. It talks to the backend exclusively through one configured Axios client (`src/api/axios.js`) using Sanctum bearer tokens stored in `localStorage`.
- **`organ-track-be/`** — A Laravel 12 REST API (PHP 8.2+) backed by MySQL / MariaDB (or TiDB Cloud in production). It owns **every health rule, encryption boundary, database query, email, and AI call**.

```mermaid
flowchart LR
    Browser["Browser SPA (organ-track-fe)"] -->|"HTTPS + Bearer token (/api/*)"| API["Laravel API (organ-track-be)"]
    API -->|"SQL queries"| DB["MySQL / MariaDB / TiDB"]
    API -->|"Stores pending daily note job"| Jobs["jobs table (QUEUE_CONNECTION=database)"]
    Worker["Queue Worker (php artisan queue:work)"] -->|"Polls jobs table"| Jobs
    Worker -->|"Non-diagnostic note prompt"| AI["OpenRouter API"]
    API -->|"Sync guidance / translation"| AI
    API -->|"Verification & reset emails"| Mail["Brevo HTTPS API or SMTP"]
    Browser -->|"Full-page OAuth redirect (/auth/google/redirect)"| Google["Google OAuth"]
    Google -->|"Session callback (/auth/google/callback)"| API
```

### Three Design Rules to Know Before Editing Anything

1. **Deterministic Rules Decide Health Risks — Never AI:**
   All warning banners (*Emergency now*, *See a doctor today*, etc.), 30-day organ habit counts, and symptom triage urgency levels are calculated by **PHP rule services** (`CheckInAnswerParser`, `WarningFactory`, `NumericWarningService`, `HabitBuildUpService`, `SymptomTriageService`). OpenRouter AI *only* writes short human-friendly daily reflection notes and optional symptom comfort tips—and the UI still finishes safely even if OpenRouter fails or times out.
2. **Controllers Stay Thin; Logic Lives in Services:**
   Controllers (`app/Http/Controllers/Api/*.php`) validate inputs (or use FormRequests) and delegate work to classes in `app/Services/`. Do not call one controller from another.
3. **Everything Is Bilingual (`Eng` / `Bur`) at Both UI and Data Layers:**
   - The logged-in app reads `user.language_preference` (`"Eng"` or `"Bur"` stored in the database) and maps it in UI code to `"en"` or `"mm"`.
   - Landing and auth pages use `"en"` / `"my"` (`LandingPage.jsx`, `authText.js`), and seeded questions store paired `question_text_en` / `question_text_mm` and `option_text_en` / `option_text_mm` columns.

---

## 2. Repository Map: "Where Do I Find X?"

### Frontend (`organ-track-fe/src/`)

| If you want to work on… | Open these files |
|---|---|
| App entry point & Service Worker registration | `main.jsx`, `public/sw.js` |
| All URL routes & lazy page imports | `App.jsx`, `components/PrivateRoute.jsx`, `utils/publicPaths.js` |
| Logged-in user state & splash loader | `context/UserContext.jsx`, `context/OrganContext.jsx` |
| Logged-in frame (desktop sidebar, mobile tabs, language toggle) | `Layout.jsx`, `components/app/AppNav.jsx`, `components/app/navItems.js` |
| API client, Bearer token injection & 401 auto-logout | `api/axios.js`, `utils/clearUserClientData.js` |
| Feature flags (e.g. Emergency Help route/cards) | `utils/featureFlags.js` (`VITE_ENABLE_EMERGENCY_HELP`) |
| Production Security Policy (`CSP`) & Vite build | `vite.config.js`, `vite/cspPlugin.js`, `vercel.json` |
| Public Landing page (hero, features, organs, FAQ, EN/MM copy) | `pages/LandingPage.jsx`, `components/landing/content.js`, `components/landing/DashboardPreview.jsx` |
| Auth pages (Login, Register, Verify, Reset, Google Done) | `pages/Login.jsx`, `pages/Register.jsx`, `pages/GoogleDone.jsx`, `utils/inAppBrowser.js` |
| Settings, Caregiver links, Account Export/Delete & Edit Profile | `pages/Settings.jsx`, `pages/EditProfile.jsx`, `utils/resizeAvatarImage.js` |
| 9-step Encrypted Health Profile form | `pages/HealthProfile.jsx`, `components/healthProfile/*` |
| Home dashboard & organ habit details | `pages/Home.jsx`, `pages/EachOrgan.jsx`, `components/organ/buildUpLogic.js` |
| Daily Check-In v3 (sweep, 12 cards, inline follow-ups, drafts) | `pages/DailyCheckIn.jsx`, `components/checkin/CheckInCards.jsx`, `components/checkin/checkinLogic.js` |
| One Small Step Today habit loop & Privacy Mask | `components/checkin/SmallStepCard.jsx`, `components/checkin/smallStepLogic.js`, `components/checkin/usePrivacyMask.js` |
| Symptom Check v2 (and collapsed v1 history archive) | `pages/TrackSyms.jsx`, `pages/SymptomCheckWizard.jsx`, `pages/SymptomCheckResult.jsx` |
| Printable 7/14/30-day Doctor Summary & Caregiver Public View | `pages/ClinicSummary.jsx`, `pages/CaregiverView.jsx` |
| Static list of organ IDs & names | `data/organ.js` *(must match the seeded `organs` table)* |

### Backend (`organ-track-be/`)

| If you want to work on… | Open these files |
|---|---|
| JSON API routes, Sanctum middleware & rate limits | `routes/api.php`, `app/Providers/AppServiceProvider.php`, `bootstrap/app.php` |
| Web browser routes (Google OAuth & Email verification clicks) | `routes/web.php` |
| CORS allowed origin (`FRONTEND_URL`) | `config/cors.php` |
| Sign-up, Login, Profile, Password & Persistent Avatar upload | `app/Http/Controllers/Api/AuthController.php`, `app/Services/ProfileImageService.php`, `app/Models/User.php` |
| Current user endpoint, language & preference sync | `app/Http/Controllers/Api/MeController.php`, `app/Http/Controllers/Api/AccountController.php`, `app/Services/AccountService.php` |
| Google Socialite OAuth + PKCE + nonce exchange | `app/Http/Controllers/Auth/GoogleAuthController.php`, `app/Services/GoogleAuthService.php` |
| Brevo HTTPS transactional email transport | `app/Mail/BrevoTransport.php`, `app/Services/EmailVerificationService.php` |
| Seeded Check-In v3 bank, scheduling, links & red-flag rules | `database/seeders/data/check_in_bank.json`, `check_in_overlay.json`, `check_in_links.json`, `database/seeders/CheckInQuestionSeeder.php` |
| Check-in card selection & inline follow-up rules | `config/check_in.php`, `app/Services/CheckInScheduleService.php`, `app/Http/Resources/CheckInCardResource.php` |
| Check-in submission, numeric thresholds & AI note job | `app/Services/DailyCheckInService.php`, `CheckInAnswerParser.php`, `NumericWarningService.php`, `WarningFactory.php`, `app/Jobs/GenerateDailyHealthReportJob.php` |
| 30-day Organ Habit Build-Up counter | `app/Services/HabitBuildUpService.php`, `app/Http/Controllers/Api/BuildUpController.php` |
| Open Warning Signs & Fever Watch lifecycle | `app/Services/OpenSignService.php`, `app/Http/Controllers/Api/OpenSignController.php` |
| One Small Step daily check-off, Undo & Privacy checks | `app/Services/SmallStepService.php`, `app/Http/Controllers/Api/SmallStepController.php` |
| Encrypted Health Profile & AI consent enforcement | `app/Models/HealthProfile.php`, `app/Services/HealthProfileService.php`, `HealthProfileSummary.php` |
| Symptom Check v2 catalog, triage & AI guidance | `app/Services/SymptomCheckCatalog.php`, `SymptomTriageService.php`, `SymptomRedFlagRules.php`, `SymptomGuidanceService.php` |
| Doctor Clinic Summary & Caregiver Share links | `app/Services/ClinicSummaryService.php`, `app/Services/CaregiverShareService.php` |
| OpenRouter HTTP client & AI prompts | `app/Services/OpenRouterClient.php`, `app/Prompts/*`, `config/services.php` |
| Docker startup script (Railway / Render deployment) | `Dockerfile`, `docker/start.sh` |

---

## 3. Startup, Routing & Frontend Shell Lifecycle

When someone visits any URL in OrganTRACK:

1. **`main.jsx`** mounts `<UserProvider>` and `<OrganProvider>` around `<App />`.
   In production builds (`import.meta.env.PROD`), `main.jsx` also registers `public/sw.js`—an app-shell Service Worker that caches only static HTML/JS/CSS shell assets and **explicitly skips all `/api/` and cross-origin requests** so sensitive health data is never cached in the Service Worker.
2. **`UserContext.jsx`** checks `localStorage.getItem("token")`:
   - If a token exists, it renders `<Splash />` (except on public standalone routes like `/caregiver/:token` or `/emergency` listed in `utils/publicPaths.js`) and calls `GET /api/me`.
   - `GET /api/me` returns the user's `id`, `name`, `email`, `gender`, `language_preference`, `day_reset_hour`, `privacy_mask_default`, `image`, `google_connected`, and `has_password`.
   - `UserContext` initializes the day-reset clock (`setDayResetHour`) and hydrates `sessionStorage["privacyMaskHydratedFor"]` / `privacyMask` from the user's server preference (`privacy_mask_default`).
3. **`api/axios.js`** attaches `Authorization: Bearer <token>` on every API call. If any non-credential endpoint responds with **401**, the interceptor calls `clearUserClientData()` (wiping `token`, pending report flags, privacy mask state, and all local check-in drafts) and sends the browser to `/login`.
4. **`App.jsx`** separates:
   - **Public routes** (`/Landing`, `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`, `/auth/google/done`, `/Terms`, `/caregiver/:token`, plus `/emergency` when `EMERGENCY_HELP_ENABLED` is true).
   - **`<PrivateRoute>` protected routes** inside `<Layout />` (`/`, `/checkin`, `/questions/daily`, `/each-organ/:organId`, `/clinic-summary`, `/track`, `/track/new`, `/track/check/:checkId`, `/health-profile`, `/settings`, `/EditProfile`).
   - Logged-out visitors hitting `/` are redirected by `<PrivateRoute redirectTo="/Landing">` to `/Landing`.

---

## 4. Authentication, Privacy & Persistent Profile Photos

### Email Registration & Login
- **Endpoints:** `POST /api/register` (`throttle:5,1,register`) and `POST /api/login` (`throttle:10,1,login`) in `AuthController.php`.
- **Verification gate:** Registering creates the `User` row and sends a signed verification email (60-minute link). Users **cannot log in** (`403 email_not_verified`) until they click that email link (`/auth/email/verify/{id}/{hash}` in `routes/web.php`), which verifies the user and redirects to the SPA `/verify-email`. All protected health endpoints require `['auth:sanctum', 'verified']`.
- **Token cap & password security:** `AuthTokenService` issues Sanctum tokens; `AuthController::updatePassword` revokes all *other* tokens on the account when changing password, keeping only the current session active.
- **Email transport (`BrevoTransport.php`):** Because free cloud hosts (Render/Railway) often block standard outbound SMTP ports (`25`, `465`, `587`), production sets `MAIL_MAILER=brevo` + `BREVO_API_KEY` so Laravel sends mail over HTTPS (`port 443`).

### Google Sign-In Flow (Why It Uses Web Sessions + Exchange Code)
SPA cross-origin requests cannot complete OAuth redirects directly over JSON XHR, so Google Sign-In uses a 4-step bridge:
1. `Login.jsx` detects embedded in-app browsers (`utils/inAppBrowser.js` — Facebook, Messenger, Instagram, Viber, LINE, Android `; wv)`), because Google blocks OAuth in WebViews, and asks the user to open in Chrome/Safari.
2. Otherwise, the browser navigates full-page to `GET {API_ORIGIN}/auth/google/redirect?nonce=<sha256>&lang=...` (`GoogleAuthController@redirect`), which stores language + nonce in Laravel's **file-backed session** (`SESSION_DRIVER=file`, `PKCE` enabled) and redirects to Google.
3. Google calls back `/auth/google/callback`, creates/links the user (`GoogleAuthService`), stores a short-lived one-time exchange code in cache, and redirects back to `{FRONTEND_URL}/auth/google/done`.
4. `GoogleDone.jsx` sends `POST /api/auth/google/exchange` (or `/api/auth/google/complete` if gender still needs selecting for a new account) along with the matching `nonce` to receive the Sanctum bearer token.

### Privacy Shield & Shared-Phone Safety
- **`usePrivacyMask` (`components/checkin/usePrivacyMask.js`):** Stores `privacyMask` (`"1"`/`"0"`) synced across components via custom window events (`privacyMaskChanged`), defaulting from `user.privacy_mask_default`.
- **What gets masked:** Sensitive check-in questions (`alcohol`, `smoking`, `betel`, `mood`, `pregnancy` / `women_men`), private habits on organ pages & Clinic Summary, private organs (`Prostate`, `Uterus`, `Breasts`), sensitive Symptom Checks, AI daily notes, and sensitive Small Steps (`SmallStepCard.jsx`). Every masked element stays behind a neutral heading with a `48px+` (`min-h-12`) **"Tap to see"** button rather than removing warnings from urgent red/amber alerts.
- **`clearUserClientData.js`:** Runs on logout, 401, password reset, and account deletion so switching users on a shared phone never leaves old drafts or privacy flags behind.

### Encrypted Health Profile & AI Consent
- `HealthProfile` casts `sections` using Laravel's **`encrypted:array`** (`APP_KEY` encryption).
- Users explicitly control `consent` (`PUT /api/health-profile/consent`):
  - When `consent = false`, `HealthProfileSummary` omits health-profile facts from OpenRouter AI prompts, and toggling consent **off** runs `HealthProfileService::stripSummaries()` inside a transaction to wipe existing `health_reports.profile_snapshot` values.

### Persistent Database Profile Photos (`users.avatar_data`)
Previously, storing avatars on local container disk (`public/storage/profiles/...`) failed whenever Railway/Render restarted or redeployed because container storage is temporary. The current flow works like this:
1. **Browser resize (`utils/resizeAvatarImage.js`):** On `/EditProfile`, before sending the file, the browser validates type/size (`JPG`/`PNG`/`GIF`, up to `10 MB`) and downscales it via `<canvas>` to max `256×256` pixels (`JPEG 0.85`, or compact `PNG <= 220 KB`), making uploads tiny (~10–50 KB) even on slow mobile networks.
2. **Backend optimize & DB store (`ProfileImageService.php`):** `POST /api/profile/image` validates the file (`max:10240` KB). When PHP's `gd` extension is available (as in `Dockerfile`), the server decodes, applies EXIF orientation, resizes to max `256×256` (stripping metadata), encodes as `data:image/jpeg;base64,...` or `data:image/png;base64,...`, and saves it in **`users.avatar_data`** (`MEDIUMTEXT`, hidden from raw model serialization). Any old disk path in `users.image` is cleared and deleted.
3. **Display everywhere (`User::avatarUrl()`):** `GET /api/me`, `GET /api/profile`, and `POST /api/profile/image` all return `$user->avatarUrl()` (the persistent `data:image/...` URI, or legacy disk URL if an older account hasn't re-uploaded). `vite/cspPlugin.js` already allows `data:` in `img-src`.

---

## 5. How Daily Check-In v3 Works

The Daily Check-In is **bank-driven**, not hardcoded per screen. Here is how a day's questionnaire goes from JSON files to your screen and database:

### Step A: Seeding (`CheckInQuestionSeeder`)
Three JSON files in `organ-track-be/database/seeders/data/` drive the entire Check-In v3:
- `check_in_bank.json` — Master bilingual questions, option numbers (`option_no`), wording, and clinical meanings.
- `check_in_overlay.json` — Runtime activation (`active`), `cadence_days`, `priority`, `eligible_if`, `triggered_by`, `option_levels` (`emergency_now`, `urgent_today`, `within_2_days`, `see_soon`, `watch`), `option_order`, `sensitive`, `skippable`, `number` bounds/alt units, and `parts`.
- `check_in_links.json` — Maps specific question codes + options/numbers to affected organs (`strong` / `moderate` / `weak` evidence, `harms` / `helps`, bilingual reason text).

Running `php artisan db:seed --class=CheckInQuestionSeeder` upserts rows by `code` and `option_no` into `questions` and `question_options` safely without breaking existing `user_answers` history.

### Step B: Scheduling Today's Cards (`GET /api/check-in/today`)
`CheckInController@today` asks `CheckInScheduleService::planFor($user, $today)` to assemble today's list:
1. **Resolving device clock & night-shift day (`checkInClock.js`):** The frontend passes `today=YYYY-MM-DD` shifted by the user's `day_reset_hour` (`0–23`). Backend validates it's within `±1` day of server clock in that timezone.
2. **Open-Sign & Fever follow-ups:** Any active serious warning signs or open fever watches due today (`OpenSignService::dueFor`) are placed first and **do not count** toward the daily card cap.
3. **Warning-Sign Sweep (`SIGN-SCREEN-01`):** Eligible every 7 days (`sweep_due: true/false`), always available to open manually anytime, and excluded from the 12-card cap.
4. **Gates, Core, Mood & Overdue Cards (capped at `max_cards = 12` in `config/check_in.php`):**
   - Up to `gates_per_day = 3` overdue screening gates from `GATE-PREG-01`, `GATE-MED-01`, `GATE-DIAB-01`, `GATE-TOB-01`, `GATE-BETEL-01`, `GATE-ALC-01`, `GATE-BPDEV-01` (gender-filtered: men never see `GATE-PREG-01`).
   - Example (`GATE-MED-01`): Preserves legacy IDs `1..4` (`1` = Yes I take it, `2` = No regular medicine prescribed, `3` = I don't know, `4` = Prefer not to answer) while adding **`5` (`"A doctor prescribed it, but I stopped / don't take it"`)** ordered `[1, 5, 2, 3, 4]` via `option_order` so stopped prescriptions still trigger `ACT-MED-01`.
   - Core daily items (`config('check_in.core')`), PHQ-2/GAD-2 mood pair (`ACT-MOOD-01`), then most-overdue remaining eligible cards.
5. **Inline Conditional Follow-ups (`follow_up_cards` + `activeCardsWithFollowUps()`):** Conditional follow-ups (like `GATE-PREG-01B` weeks, `ACT-ALC-02` drink rows, `SIGN-*` emergency drills after warning sweep) are pre-shipped in `follow_up_cards` and dynamically inserted by `checkinLogic.js` the instant the parent option triggers them.
6. **Frontend Choice Rendering (`CheckInCards.jsx`):**
   - Supports unit switching (`kg`/`lb`, `cm`/`in`, `mg/dL`/`mmol/L`) and Myanmar digit normalization (`၀–၉`).
   - Drafts auto-save in `localStorage` keyed by `checkin-v3-draft-{userId}-{date}` (`staleDraftKeys` purges prior days on load).
   - Single-choice cards that **already** list a standalone `"I don't know"` / `"I'm not sure"` / `"I don't remember"` option hide the bottom `"Not sure"` button (`hasExplicitUnknownOption`) to avoid duplicate choices and ensure option-level warning rules run.

### Step C: Validation, Warnings & Async AI Reflection (`POST /api/submit-daily`, `PUT /api/submit-daily`)
When the user submits (or revises same-day via `PUT`):
1. **`CheckInAnswerParser`** validates numbers/ranges and maps answers to rows + plain-text `qa` (`NOT_SURE` when `status === 'unknown'`), collecting any static `option->warning_level` alerts.
2. **`NumericWarningService`** checks cross-answer and clinical thresholds (using recent history + consented health profile): e.g., high/crisis blood pressure (`TREND-BP-01B`), preeclampsia BP in pregnancy (`>= 140/90`), dangerous paracetamol totals (`ACT-PAIN-02` + low weight `< 50 kg` + alcohol/liver risk), NSAID risk in CKD/pregnancy/ulcer, rapid heart-failure weight gain, fasting/random sugar extremes, and HbA1c anemia/thalassaemia caveat.
3. Inside one DB transaction (`DailyCheckInService::persist`), answers are saved to `user_answers`, red-flag signs are opened/updated in `user_open_signs`, and a pending `HealthReport` is created (`one report per user per day`, guarded by DB unique constraint / `409`).
4. **`GenerateDailyHealthReportJob`** is dispatched onto the `database` queue. The user sees deterministic warnings + touched organs **immediately**, while the frontend polls `GET /api/report-status/{id}` until the background queue worker finishes calling `OpenRouterClient`.
   - **Water-advice safety guard:** `GenerateDailyHealthReportJob::advisesWater()` drops any AI reflection note in English or Burmese that tells a user to drink more water (dangerous for heart/kidney fluid retention).

---

## 6. Habit Build-Up Results (`HabitBuildUpService`)

Why are there **zero 0–100 scores or letter grades** anywhere in the dashboard?
Because self-reported daily habits cannot measure organ health directly. Instead:
- **`BuildUpController` (`GET /api/organs/build-up` & `/api/organs/{organId}/build-up`)** calls `HabitBuildUpService`.
- Over a **30-day rolling window**, it evaluates `check_in_links.json` against the user's answered `user_answers` (`answer_status = 'answered'`). `"unknown"` (`Not sure`) and skipped answers **never count** as helping or harmless.
- Each organ reports:
  - `removed: true` if marked removed in Health Profile (`Operations` step).
  - `watch` count and `helping` count (from **`strong` and `moderate`** evidence links only; `weak` links appear separately on the organ detail page without inflating counts).
  - `enough`: false until minimum answered evidence (`MIN_DAYS = 3` or relevant cadence answers) is reached—preventing false all-clears.
  - **7-day improving badge (`buildUpLogic.js` `isImprovingHabit`):** Highlights watched habits with `>= 1` occurrence in the 30-day window but `0` occurrences in the last 7 days (`recent_7_days === 0`).

---

## 7. One Small Step Today & Open Signs Loop

- **One Small Step (`SmallStepService.php`, `SmallStepCard.jsx`):**
  - `GET /api/small-step/today` suggests up to 4 bilingual steps prioritized by the user's active watched habits (`HabitBuildUpService::watchHabitCodes`), falling back to 3 universal healthy steps (walk, sleep, sweet drink swap), or lets the user write a 120-char custom step (`PUT /api/small-step` archives any prior step).
  - **Same-day check-off & Undo (`POST /api/small-step/check`):** `needs_check` is `true` from Day 1 whenever `$today` has no entry in `recent_outcomes`. Users can tap `done`, `not_today`, or `clear` (Undo) cleanly; `streak_7d` counts `done` days over the last 7 days and `recent_outcomes` trims entries older than 14 days.
  - **Sensitive step filtering:** `SmallStepService::isSensitive()` checks `CaregiverShareService::SENSITIVE_HABIT_CODES` (`tobacco`, `betel`, `alcohol`), question `config['sensitive']`, and bilingual sensitive keywords—so Privacy Shield masks it on Home/Check-In and `CaregiverShareService` omits it automatically.
- **Open Signs (`OpenSignService.php`):**
  - Urgent/emergency signs (`user_open_signs`, plus active fever watches) stay open across days and reappear at the start of check-ins until the user taps `"I saw a doctor"` (`saw_doctor`) or, for eligible chronic non-emergency trends (`TREND-BP-01B`, `TREND-SUGAR-01R`, `TREND-WEIGHT-01`), snoozes for 30 days (`POST /api/open-signs/{id}/snooze`).

---

## 8. Symptom Check v2 (and Why Legacy `/tracks` Still Exists)

- **Active Symptom Check v2 (`/track` hub, `/track/new` wizard, `/track/check/:checkId` result):**
  1. **Catalog (`SymptomCheckCatalog`):** Returns gender-filtered body areas (`head_brain`, `chest_heart`, ..., `women_men`) and everyday symptom topics + red-flag check items.
  2. **Deterministic Triage FIRST (`POST /api/symptom-checks` → `SymptomTriageService`):** Immediately computes `urgency_level` (`emergency_now`, `urgent_today`, `within_2_days`, `within_2_weeks`, `see_soon`, `watch`), `opens_fever_watch`, and `triage_result` from checked red-flags, `"Not sure"` caution floors, symptom duration/worsening modifiers, and live Health Profile risk flags. Serious signs also open `user_open_signs` (`source = 'symptom_check'`).
  3. **Non-blocking AI Guidance (`POST /api/symptom-checks/{id}/guidance` → `SymptomGuidanceService`):** Loaded separately *after* the urgency result is already on screen! Reads consented Health Profile **live** at request time (never cached in queue payloads), calls `OpenRouterClient` in the active language (`translation_model` for Burmese when configured), caches `ai_guidance.en` / `ai_guidance.mm`, and runs strict bilingual regex filters to strip any water-drinking advice, unprescribed medicine/NSAID/antibiotic/ဆေးစပ် suggestions, and suppresses comfort tips on `emergency_now`. Supports lazy translation (`POST /api/symptom-checks/{id}/translate`).
- **Legacy v1 History (`TrackController` → `/tracks`, `/trackResult/:reportId`):**
  Older v1 per-organ reports (`ai_reports` table) remain accessible inside a **collapsed read-only Archive** on `/track`, kept strictly separate from v2 triage and Clinic Summary. New checks always use `/track/new`.

---

## 9. Clinic Summary & Caregiver Share Links

- **Show at Clinic (`/clinic-summary` → `ClinicSummaryController` → `ClinicSummaryService`):**
  Purely deterministic (**never calls AI**), supporting 7, 14, or 30 days. Aggregates check-in adherence, patient background (age/sex/pregnancy/conditions/medicines/allergies), open signs (splitting active vs. snoozed), recent severe warnings, recent Symptom Check v2 episodes, vitals/mood measurements (rendered with dual `kg/lb`, `mmHg`, `mg/dL` + SVG sparklines in `MeasurementSparkline.jsx`), medication adherence (`ACT-MED-01`), and top habit counts. Includes a one-tap EN/MM toggle and print stylesheet (`@media print`).
- **Caregiver / Family Share (`/caregiver/:token` → `CaregiverShareController` → `CaregiverShareService`):**
  - Creates up to `5` revocable expiring links (`default 30 days`) where **only the SHA-256 hash** (`token_hash`) is saved in `user_caregiver_shares` (plaintext token is shown once upon creation).
  - Public summary (`GET /api/caregiver/view/{token}`, rate-limited `30/min`) shares **only high-level counts** (display name, check-in days out of 7, organs helping/to watch counts, urgent visit banner + open sign count, non-sensitive small step + 7-day count)—strictly omitting emails, health conditions, medicines, specific warning labels, and sensitive habits.

---

## 10. Production Hosting & Runtime Differences

- **Frontend on Vercel (`organ-track-fe/`):**
  - `vercel.json` rewrites every SPA route (`/Landing`, `/caregiver/...`, `/track/new`) to `/index.html` and disables edge caching on `/index.html` and `/sw.js`.
  - **`VITE_API_URL` is baked in at build time** (`vite.config.js`), which also populates `connect-src` and `img-src` in `cspPlugin.js`. If you change `VITE_API_URL` on Vercel, you must **Redeploy** the frontend for it to take effect.
- **Backend on Railway / Render (`organ-track-be/`):**
  - Must deploy using **`Dockerfile`** -> **`docker/start.sh`**, which runs on every container boot:
    1. `php artisan storage:link`
    2. `php artisan migrate --force`
    3. Reference seeders (`OrganSeeder`, `QuestionSeeder`, `CheckInQuestionSeeder`)
    4. Caches config, routes, and views (`config:cache`, `route:cache`, `view:cache` — which is why application code must always call `config(...)`, **never** `env(...)` outside `config/*.php`!)
    5. Starts a looping background `php artisan queue:work --sleep=3 --tries=3 --timeout=280 --max-time=3600` inside the same container so Daily Check-In AI notes execute without separate worker billing
    6. Launches `php artisan serve` with `PHP_CLI_SERVER_WORKERS=4` on dynamic `$PORT` (`upload_max_filesize=12M`, `post_max_size=12M`).
  - Note that container local disk wipes on redeploy—this is why persistent user data lives in MySQL/TiDB (`health_profiles`, `users.avatar_data`, `user_answers`, `symptom_checks`, etc.), and why Railway should stay at **1 replica** while `SESSION_DRIVER=file` handles temporary Google OAuth handshake state.

---

## 11. Running Tests & Checks

```powershell
# Backend test suite (SQLite in-memory via phpunit.xml)
cd organ-track-be
php artisan test

# Regenerate Clinician & Burmese Review Catalog after editing check_in JSONs
php scripts/generate-clinician-catalog.php

# Frontend unit tests, ESLint, and production bundle check
cd ..\organ-track-fe
npm test
npm run lint
npm run build
```
