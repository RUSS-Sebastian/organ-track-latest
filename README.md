# OrganTRACK

OrganTRACK is a bilingual (English / Burmese) web application that helps people keep an eye on their organ health. Users answer a daily lifestyle questionnaire, and AI turns the answers into health scores for 15 organs. They can also check symptoms for one organ and get an AI-generated risk report.

> **Not a medical device.** The AI prompts used by the backend state explicitly that the output "is NOT a medical diagnosis".

---

## Key features

| Feature | Status | Summary |
|---|---|---|
| Account registration and login | Implemented | Email/password accounts, Laravel Sanctum bearer tokens (7-day expiry) |
| Profile management | Implemented | Edit name, gender and password; upload a profile image |
| Language preference | Implemented | `Eng` / `Bur` stored per user; most screens render both languages |
| Daily habit check-in | Implemented | One questionnaire per day; the AI report is generated asynchronously by a queued job |
| Home organ dashboard | Implemented | Organ grid with *Good / Moderate / Needs Attention* badges |
| Per-organ detail | Implemented | Score ring, summary, habits, conditions, recommendations, and week/month/year charts |
| Symptom tracking | Implemented | Pick an organ, answer symptom questions, receive an AI risk report; rename and delete history |
| Questionnaire drafts | Implemented | Answers in progress are auto-saved to `localStorage` |
| Report Store (date-range analysis) | **Incomplete** | UI exists; backend endpoint does not return a result and the list/detail screens use mock data |

For details, see [docs/FEATURES_AND_USER_FLOWS.md](docs/FEATURES_AND_USER_FLOWS.md).

---

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, React Router 7, Tailwind CSS 4, Axios, Recharts, GSAP |
| Backend | Laravel 12 (PHP ^8.2), Laravel Sanctum 4 |
| Database | MySQL-compatible (local development uses MariaDB 10.4 on port 3307) |
| Background work | Laravel queue, `database` driver |
| AI | OpenRouter Chat Completions API, called from the backend only |

Verified versions are listed in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#2-technology-stack-verified-versions).

---

## Architecture at a glance

```mermaid
flowchart LR
    U[Browser] --> FE["organ-track-fe<br/>React SPA (Vite, :5173)"]
    FE -- "REST + Bearer token" --> BE["organ-track-be<br/>Laravel API (:8000/api)"]
    BE --> DB[(MySQL / MariaDB)]
    BE -- "dispatch job" --> Q[["jobs table<br/>(database queue)"]]
    W[Queue worker] --> Q
    W --> AI[OpenRouter API]
    BE -- "symptom reports (synchronous)" --> AI
```

The repository holds two independent applications:

```
OrganTRACK/
├── organ-track-fe/   React single-page application
├── organ-track-be/   Laravel REST API, queue job, AI service
└── docs/             Project documentation
```

---

## Quick start

Prerequisites: PHP 8.2+, Composer, Node.js and npm, a MySQL/MariaDB server, and an OpenRouter API key.

```bash
# Backend
cd organ-track-be
composer install
cp .env.example .env            # then set DB_* and OPENROUTER_API_KEY
php artisan key:generate
php artisan storage:link        # see setup guide if "link already exists"
php artisan serve               # http://127.0.0.1:8000

# Queue worker (second terminal) — required for daily reports
cd organ-track-be
php artisan queue:work

# Frontend (third terminal)
cd organ-track-fe
npm install
npm run dev                     # http://localhost:5173
```

> **Deploying check-in v3:** run `php artisan migrate`, then `php artisan db:seed --class=CheckInQuestionSeeder`, in that order (back up first; the seeder switches the old daily questions off). Details in [docs/SETUP_AND_DEVELOPMENT.md](docs/SETUP_AND_DEVELOPMENT.md).
>
> **Database:** `php artisan migrate --seed` creates every table plus the organs and the bilingual question bank. On the existing XAMPP database, `migrate` only records the migrations. See [docs/SETUP_AND_DEVELOPMENT.md](docs/SETUP_AND_DEVELOPMENT.md#4-database-setup).

---

## Documentation

| Document | What it covers |
|---|---|
| [Project overview](docs/PROJECT_OVERVIEW.md) | Purpose, users, modules, business concepts, scope |
| [Features and user flows](docs/FEATURES_AND_USER_FLOWS.md) | Every feature end to end: UI, API, data, rules, edge cases |
| [Architecture](docs/ARCHITECTURE.md) | System design, layers, request lifecycle, data flows, directory structure |
| [Database schema](docs/DATABASE_SCHEMA.md) | Tables, columns, keys, ER diagram, migration drift |
| [API documentation](docs/API_DOCUMENTATION.md) | All endpoints with request and response details |
| [Authentication and authorization](docs/AUTHENTICATION_AND_AUTHORIZATION.md) | Sanctum tokens, guards, ownership checks, security notes |
| [Setup and development](docs/SETUP_AND_DEVELOPMENT.md) | Onboarding, environment variables, commands, troubleshooting |
| [Testing guide](docs/TESTING_GUIDE.md) | Current test tooling, results, gaps, suggested scenarios |
| [Technical decisions](docs/TECHNICAL_DECISIONS.md) | Decision records established from code and Git history |

Older design notes are kept in [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md) and [docs/Daily-Habit-Submission-Proess-new -Architecture.md](<docs/Daily-Habit-Submission-Proess-new -Architecture.md>). Parts of them no longer match the code. The documents above take precedence.

---

## Screenshots and demo

No screenshots or demo links are in the repository yet.
