# Architecture

This document describes how OrganTRACK is built: its components, layers, communication, data flows and directory layout. Feature-level behavior is in [FEATURES_AND_USER_FLOWS.md](FEATURES_AND_USER_FLOWS.md).

---

## 1. System architecture

OrganTRACK is a **decoupled client–server** system. Two independent applications live in one Git repository:

- **organ-track-fe:** a React single-page application (SPA) built with Vite.
- **organ-track-be:** a Laravel application used purely as a JSON REST API, plus a queued background job.

```mermaid
flowchart TB
    subgraph Client["Browser"]
        SPA["React 19 SPA<br/>(Vite dev server :5173)"]
        LS[("localStorage<br/>token, pendingReportId, drafts")]
        SPA <--> LS
    end

    subgraph Server["organ-track-be (Laravel 12)"]
        direction TB
        MW["Middleware<br/>HandleCors → auth:sanctum"]
        C["Controllers<br/>app/Http/Controllers"]
        M["Eloquent models<br/>app/Models"]
        J["GenerateDailyHealthReportJob<br/>app/Jobs"]
        S["AiReportService<br/>app/Services"]
        MW --> C --> M
        C -- dispatch --> QT
        WK["Queue worker<br/>php artisan queue:work"] --> QT
        WK --> J --> S
        J --> M
    end

    DB[("MySQL / MariaDB<br/>organ_track")]
    QT[["jobs / failed_jobs tables"]]
    FS[("storage/app/public/profiles<br/>(served via public/storage)")]
    OR["OpenRouter<br/>/api/v1/chat/completions"]

    SPA -- "HTTP JSON + Bearer token<br/>http://localhost:8000/api" --> MW
    M --> DB
    QT --- DB
    C -- "symptom & range reports<br/>(synchronous)" --> OR
    S -- "daily reports" --> OR
    C --> FS
```

### Integration points

| Integration | Direction | Where | Notes |
|---|---|---|---|
| OpenRouter Chat Completions | Backend → external | `Services/OpenRouterClient.php`, used by `AiReportService` (daily), `Services/SymptomReportService` (symptom) and `HealthAnalysisController` (range) | Key, URL, model and timeouts from `config('services.openrouter')` (`OPENROUTER_*` env vars). Prompts in `app/Prompts/` |
| Database queue | Backend internal | `QUEUE_CONNECTION=database`, `jobs` table | Requires a running worker |
| Local public disk | Backend | `Storage::disk('public')`, `profiles/` | Profile images |
| Health check | Ops | `GET /up` (configured in `bootstrap/app.php`) | Laravel default health route |

Since 2026-11-20 all AI settings are read with `config()`, so they keep working after `php artisan config:cache`. `OpenRouterClient` strips Markdown fences and control characters, rejects truncated replies and returns `null` on any failure. Each caller decides what failure means: the daily job retries, symptom reports save `[]`.

---

## 2. Technology stack (verified versions)

Versions come from `composer.lock`, installed `node_modules`, and local tool output on 2026-12-05.

### Backend (`organ-track-be`)

| Component | Constraint (`composer.json`) | Installed |
|---|---|---|
| PHP | `^8.2` | 8.3.37 (local CLI) |
| laravel/framework | `^12.0` | v12.75.0 |
| laravel/sanctum | `^4.3` | v4.5.0 |
| laravel/tinker | `^2.10.1` | v2.11.1 |
| guzzlehttp/guzzle (via Laravel HTTP client) | transitive | 7.17.2 |
| phpunit/phpunit (dev) | `^11.5.3` | 11.5.58 |
| laravel/pint (dev, code style) | `^1.24` | v1.32.3 |
| laravel/pail (dev, log tailing) | `^1.2.2` | v1.3.0 |
| laravel/sail (dev, Docker helper) | `^1.41` | v1.71.0 (installed; no `docker-compose.yml` in repo) |
| Database server (dev) | — | MariaDB 10.4.32 via the `mysql` driver |

The backend also has a default Laravel `package.json` and `vite.config.js` (Tailwind 4, laravel-vite-plugin) that only serve the default `welcome` Blade page. They are not part of the product UI.

### Frontend (`organ-track-fe`)

| Component | Constraint (`package.json`) | Installed |
|---|---|---|
| react / react-dom | `^19.2.0` | 19.2.4 |
| react-router-dom | `^7.18.7` | 7.18.7 |
| vite | `^7.3.8` | 7.3.8 |
| @vitejs/plugin-react | `^5.1.1` | 5.1.4 |
| tailwindcss + @tailwindcss/vite | `^4.1.18` | 4.1.18 |
| axios | `^1.22.0` | 1.22.0 |
| recharts | `^3.8.0` | 3.8.0 |
| gsap / @gsap/react | `^3.15.0` / `^2.1.2` | 3.15.0 |
| animejs | `^4.3.6` | 4.3.6 |
| eslint | `^9.39.1` | 9.39.2 |
| Node.js / npm (local) | — | v24.22.2 / 12.2.2 |

Other runtime dependencies: Font Awesome, lucide-react, react-icons, react-spinners, react-datepicker, date-fns, react-circular-progressbar, `@tsparticles/react` + `@tsparticles/slim`, and `@openrouter/sdk`. **`@openrouter/sdk`, `@tsparticles/*` and `animejs` are declared but not imported anywhere in `src/`** (the last two were only used by the old landing page).

---

## 3. Backend architecture

### 3.1 Layers

| Layer | Location | Responsibility |
|---|---|---|
| Bootstrap and middleware | `bootstrap/app.php` | Registers `web`, `api`, `console` routes and `/up`; prepends `HandleCors` |
| Routes | `routes/api.php` (all API), `routes/web.php` (welcome page) | URL → controller mapping. Every authenticated route is inside one `auth:sanctum` group |
| Controllers | `app/Http/Controllers/Api/*`, `app/Http/Controllers/OrganScoreController.php` | Receive the request, call a service, return the response. Only `AnswerController` has been slimmed down this way; the other controllers still hold their own queries and logic |
| Job | `app/Jobs/GenerateDailyHealthReportJob.php` | Asynchronous daily AI report: build prompt, call AI, persist results, manage status |
| Services | `app/Services/*` | `DailyCheckInService` (save a daily check-in, queue the job), `SymptomReportService` (symptom reports), `SymptomHistoryService` (symptom history list for `/tracks`), `AiTranslationService` (on-demand Burmese copy of AI text, saved in `ai_response.mm`), `OrganScoreService` (latest score per organ), `AiReportService` (daily AI call), `OpenRouterClient` (every HTTP call to OpenRouter) |
| Models | `app/Models/*` | Eloquent mappings, fillable fields, casts, relationships |
| Persistence | `database/migrations`, `database/seeders` | Schema (incomplete, see [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)), organ seed |

Form Requests (`app/Http/Requests/SubmitAnswersRequest`) and API Resources (`app/Http/Resources/AiReportResource`, `HealthReportStatusResource`) exist for the answer endpoints only. There are no policies, gates, events, listeners or custom middleware. Other controllers build responses inline with `response()->json([...])`.

### 3.2 Controller responsibilities

| Controller | Responsibility |
|---|---|
| `Api/AuthController` | Register, login, logout, profile read/update, profile image |
| `Api/MeController` | Current user, language preference, legacy organ status from `tracks` |
| `Api/OrganController` | Organ list; symptom questions per organ; daily questions |
| `Api/AnswerController` | Thin: validates through `SubmitAnswersRequest` and delegates to `DailyCheckInService` (daily) and `SymptomReportService` (symptom, synchronous AI); also report status/retry, daily completion check and symptom report retrieval |
| `OrganScoreController` (not in `Api/` namespace) | Home dashboard statuses (`getLatestOrganStatus`) |
| `Api/OrganReportController` | Organ report for the latest or a specific date |
| `Api/OrganChartController` | Current vs. previous period score series |
| `Api/TrackController` | List (via `SymptomHistoryService`, newest first), rename, delete symptom reports (`ai_reports`) |
| `Api/HealthAnalysisController` | Date-range analysis (incomplete) |

`AnswerController::submitDaily` used to call another controller directly. Since 2026-11-20 the previous scores come from `OrganScoreService::latestScores()`.

### 3.3 Hard-coded configuration in code

| Value | Location |
|---|---|
| Organ IDs (1–16) | The backend reads them from the `organs` table by name (`GenerateDailyHealthReportJob`). The frontend still hard-codes them in `src/data/organ.js` |
| AI model, URL, timeouts | `config/services.php` (`openrouter`), defaults overridable with `OPENROUTER_MODEL`, `OPENROUTER_URL`, `OPENROUTER_TIMEOUT` (240 s), `OPENROUTER_CONNECT_TIMEOUT` (30 s). Symptom reports use 30 s (`SymptomReportService::AI_TIMEOUT`) |
| Default score 75; status thresholds 75 / 60 | `OrganScoreService` (default score, also used by `GenerateDailyHealthReportJob`), `OrganScoreController` (thresholds) |
| Prompt texts | `app/Prompts/DailyHealthReportPrompt`, `SymptomReportPrompt`, `HealthRangeAnalysisPrompt` |

---

## 4. Frontend architecture

### 4.1 Structure

| Folder | Responsibility |
|---|---|
| `src/main.jsx` | Root render: `StrictMode` → `UserProvider` → `OrganProvider` → `App` |
| `src/App.jsx` | `BrowserRouter`, global `ReportBubble`, all route definitions |
| `src/Layout.jsx` | Authenticated shell (redesigned 2026-11-21): desktop sidebar (`components/app/AppNav.jsx` `SideNav`, 1024px+), phone/tablet top bar and bottom tab bar (`TopBar`, `TabBar`), page `Outlet` in a max-1200px area. On every route change it scrolls to the top and fades the page in (GSAP, skipped for reduced motion). Nav items, labels (en/my) and the active-tab rules live in `components/app/navItems.js` |
| `src/pages/` | Route-level screens |
| `src/components/` | Reusable UI and feature widgets |
| `src/context/` | `UserContext` (auth user), `OrganContext` (selected organ ID) |
| `src/components/landing/` | Landing page sections, bilingual `content.js`, shared `styles.js`/`ui.jsx` |
| `src/api/axios.js` | The only API client: `baseURL` from `VITE_API_URL` (default `http://localhost:8000/api` when unset or empty), `withCredentials: true`, `Accept: application/json`. Interceptors attach the token and handle 401 |
| `src/utils/` | `draftStorage.js` (draft keys), `reportUtils.js` (checks at login that a stored pending report belongs to the user) |
| `src/data/` | Static organ list with IDs and display order (`organ.js`). Organ pictures and localized names come from `components/questions/organVisuals.js` |
| `src/assets/` | Organ images/SVGs, logo |

### 4.2 Routes

| Path | Component | Access | Layout |
|---|---|---|---|
| `/login` | `Login` | Public | None |
| `/register` | `Register` | Public | None |
| `/Terms` | `Terms` | Public | None |
| `/Landing` | `LandingPage` | Public | None |
| `/` | `Home` | Private | Bottom nav |
| `/checkin` | `Countdown` | Private | Bottom nav |
| `/questions/:organId` | `Questions` (`organId` = number or `daily`) | Private | Bottom nav |
| `/thanks/:type/:reportId?` | `Thanks` (`type` = `daily` / `syms`) | Private | Bottom nav |
| `/track` | `TrackSyms` | Private | Bottom nav |
| `/trackResult/:reportId` | `Track` (`TrackAnalysisPage`) | Private | Bottom nav |
| `/each-organ/:organId` | `EachOrgan` | Private | Bottom nav |
| `/settings` | `Settings` | Private | Bottom nav |
| `/EditProfile` | `EditProfile` | Private | Bottom nav |
| `/report` | `Report` | Private | Bottom nav |
| `/ReportInput` | `ReportInput` | Private | Bottom nav |
| `/report-details` | `ReportDetails` | Private | Bottom nav |

React Router matches paths case-insensitively by default, so `navigate("/terms")` reaches `/Terms`. There is no catch-all (404) route.

Bottom-nav tabs: Home `/`, Check-in `/checkin`, Track Symptoms `/track`, Settings `/settings`.

> **File-name casing:** imports must match file names exactly, including case. Windows ignores case, but Linux build servers do not. All relative imports in `src/` were checked to match exactly on 2026-11-20.

### 4.3 State management

| Mechanism | What it holds |
|---|---|
| `UserContext` | `user` (from `/api/me`), `setToken`, `refreshUser()`. Blocks rendering with a spinner while loading |
| `OrganContext` | Currently selected organ ID for the questionnaire |
| Component state | All page data. No global store (no Redux/Zustand/React Query) |
| `localStorage` | `token`, `pendingReportId`, questionnaire drafts |
| Window events | `pendingReportChanged` (Questions → ReportBubble), `reportCompleted` (ReportBubble → Home, which re-fetches organ statuses) |

### 4.4 Styling and UI

Tailwind CSS 4 through the Vite plugin, plus some component CSS files (`Navbar.css`; `EditProfile.css` was removed on 2026-11-21 together with the `index.css` rules that cancelled its global `body` padding). `src/input.css` / `src/output.css` are a Tailwind CLI setup that `main.jsx` does not import (it imports `index.css`). Layout is mobile-first (many screens are constrained to about 402 px wide).

---

## 5. Frontend ↔ backend communication

| Aspect | Implementation |
|---|---|
| Protocol | JSON over HTTP; multipart for the profile image |
| Base URL | `VITE_API_URL` (see `organ-track-fe/.env.example`), default `http://localhost:8000/api` (when unset or empty), used by every call |
| Authentication | A request interceptor adds `Authorization: Bearer <token>` from `localStorage["token"]` to every request |
| Expired session | A response interceptor treats any 401 (except from `/login`, `/register`) as an expired session: it removes `token` and `pendingReportId` and loads `/login` |
| `Accept` header | The instance sends `Accept: application/json`, so Laravel returns JSON. Clients that omit a JSON `Accept` header get **500** ("Route [login] not defined") instead of 401 on protected routes (verified with an in-process request) |
| CORS | `config/cors.php`: paths `api/*`, `sanctum/csrf-cookie`; origin `http://localhost:5173` only; credentials allowed |
| Environment-specific configuration | `VITE_API_URL` only |

### Request–response lifecycle (protected endpoint)

```mermaid
sequenceDiagram
    participant C as React component
    participant AX as Axios instance
    participant L as Laravel kernel
    participant CORS as HandleCors
    participant SA as auth:sanctum
    participant CT as Controller
    participant DB as Database

    C->>AX: axios.get("/organ-chart/1?range=week", {headers: {Authorization}})
    AX->>L: HTTP GET /api/organ-chart/1?range=week
    L->>CORS: add CORS headers / answer preflight
    CORS->>SA: resolve bearer token
    SA->>DB: personal_access_tokens lookup (hash, expires_at)
    alt invalid / expired token
        SA-->>C: 401 {"message":"Unauthenticated."} (JSON Accept)
    else valid
        SA->>CT: $request->user() / Auth::id()
        CT->>DB: Eloquent queries scoped to user_id
        CT-->>C: response()->json([...])
    end
```

---

## 6. Important data flows

### 6.1 Daily report generation (asynchronous)

```mermaid
stateDiagram-v2
    [*] --> pending: submitDaily creates HealthReport + dispatches job
    pending --> processing: worker starts job
    processing --> completed: AI JSON parsed, 15 organ rows saved
    processing --> processing: exception → retry (max 3, 10 s backoff)
    processing --> failed: failed() after last attempt
    failed --> pending: POST /retry-report/{id}
    completed --> [*]
```

Data written per completed report: 1 `health_reports` row, up to 15 `health_report_organs` rows (full AI JSON per organ), up to 15 `organ_score_histories` rows (score only), plus one `user_answers` row per submitted answer.

### 6.2 Symptom report (synchronous)

`POST /submit-and-generate-report` → group answers by organ → one OpenRouter call per organ inside the HTTP request → `ai_reports` row → `user_answers` linked by `ai_report_id` → `{report_ids}`.

### 6.3 Read paths

| Screen | Reads |
|---|---|
| Home | Latest `health_reports` + its `health_report_organs` |
| Organ detail | `health_reports` for a date + `health_report_organs` for the organ; fallback score from `organ_score_histories` |
| Charts | `organ_score_histories` by date range |
| Track result/history | `ai_reports` |
| Daily gate | `questions` count vs. today's `user_answers` |

---

## 7. Directory structure

```
OrganTRACK/
├── README.md
├── CLAUDE.md
├── docs/                              Project documentation (this folder)
├── organ-track-be/                    Laravel API
│   ├── app/
│   │   ├── Http/Controllers/
│   │   │   ├── Api/                   Auth, Me, Organ, Answer, Track, OrganReport, OrganChart, HealthAnalysis
│   │   │   ├── Controller.php
│   │   │   └── OrganScoreController.php
│   │   ├── Jobs/GenerateDailyHealthReportJob.php
│   │   ├── Models/                    11 Eloquent models
│   │   ├── Providers/AppServiceProvider.php
│   │   └── Services/                  DailyCheckInService, SymptomReportService, SymptomHistoryService, AiTranslationService, OrganScoreService, AiReportService, OpenRouterClient (also under app/: Http/Requests, Http/Resources, Exceptions, Prompts)
│   ├── bootstrap/app.php              Routing, middleware, exceptions
│   ├── config/                        Laravel config (cors, sanctum, services, queue, …)
│   ├── database/
│   │   ├── migrations/                13 migrations (incomplete schema)
│   │   ├── seeders/                   DatabaseSeeder, OrganSeeder
│   │   └── factories/                 UserFactory
│   ├── routes/api.php                 All API routes
│   ├── tests/                         Feature tests (see TESTING_GUIDE.md)
│   ├── composer.json / phpunit.xml / .env.example
│   └── public/                        index.php, storage link
└── organ-track-fe/                    React SPA
    ├── src/
    │   ├── api/axios.js
    │   ├── components/
    │   ├── context/
    │   ├── data/
    │   ├── pages/
    │   ├── utils/
    │   ├── App.jsx, Layout.jsx, main.jsx
    ├── index.html, vite.config.js, eslint.config.js
    └── package.json
```

---

## 8. Deployment

No deployment configuration exists in the repository: no Dockerfile or compose file, no CI/CD workflows, and no web server or Supervisor configuration. The frontend builds to `organ-track-fe/dist` with `npm run build`. What a production deployment needs is listed in [SETUP_AND_DEVELOPMENT.md](SETUP_AND_DEVELOPMENT.md#10-production-build-notes).

> **Needs clarification:** the target hosting environment, production domains, and whether a production deployment exists.
