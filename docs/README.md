# OrganTRACK Documentation Index

Welcome to the OrganTRACK documentation. Files are organized by audience and lifecycle:

---

## 1. Setup, Testing & User Guides (`guides/`)

Start here when onboarding, running locally, verifying changes, or learning how to use the app.

| Document | Purpose |
|---|---|
| [WINDOWS_SETUP_GUIDE.md](guides/WINDOWS_SETUP_GUIDE.md) | Zero-to-running Windows installation guide (`git clone`, XAMPP/PHP/MariaDB, Composer, Node, `.env`, `git pull` workflow) |
| [FREE_HOSTING_GUIDE.md](guides/FREE_HOSTING_GUIDE.md) | Step-by-step free cloud deployment guide (Vercel + Render Docker + TiDB Cloud MySQL + Brevo HTTPS email + QR codes) |
| [SETUP_AND_DEVELOPMENT.md](guides/SETUP_AND_DEVELOPMENT.md) | Environment variables, queue worker, Google OAuth setup, MariaDB migration rules & troubleshooting |
| [TESTING_GUIDE.md](guides/TESTING_GUIDE.md) | Test tooling (`php artisan test`, `npm test`, `npm run lint`, Vite build, browser QA checklists) & coverage status |
| [DEVELOPER_GUIDE.md](guides/DEVELOPER_GUIDE.md) | Developer walkthrough of how the whole codebase works under the hood (data flows, services, AI/rule boundaries, hosting) |
| [USER_GUIDE.md](guides/USER_GUIDE.md) | Non-technical, plain-English walkthrough for everyday users |

---

## 2. Technical Reference (`reference/`)

Living source-of-truth documentation describing the current Phase 0–3A system.

| Document | Purpose |
|---|---|
| [PROJECT_OVERVIEW.md](reference/PROJECT_OVERVIEW.md) | Product purpose, user model, organ list, and core domain concepts |
| [SYSTEM_DESIGN.md](reference/SYSTEM_DESIGN.md) | End-to-end system overview (architecture, tech stack, flows, AI integration, deployment, open debt) |
| [ARCHITECTURE.md](reference/ARCHITECTURE.md) | Detailed layers, controllers, domain services, PWA Service Worker (`sw.js`) & CSP rules |
| [DATABASE_SCHEMA.md](reference/DATABASE_SCHEMA.md) | Live MariaDB schema, ER diagram, encrypted profile columns, and 27 migrations |
| [API_DOCUMENTATION.md](reference/API_DOCUMENTATION.md) | Request/response contracts, validation errors, rate limits, and auth boundaries |
| [AUTHENTICATION_AND_AUTHORIZATION.md](reference/AUTHENTICATION_AND_AUTHORIZATION.md) | Sanctum bearer tokens, email verification, Google Socialite PKCE flow, CSP, ownership checks |
| [FEATURES_AND_USER_FLOWS.md](reference/FEATURES_AND_USER_FLOWS.md) | End-to-end rules, edge cases, and implemented workflows for every screen |
| [TECHNICAL_DECISIONS.md](reference/TECHNICAL_DECISIONS.md) | Decision records explaining architectural and clinical-rule choices |

---

## 3. Clinical Review, Language & Strategy (`reviews/`)

Release gates, human-review checklists, roadmap tracking, and check-in bank research.

| Document | Purpose |
|---|---|
| [CLINICIAN_AND_BURMESE_REVIEW_CHECKLIST.md](reviews/CLINICIAN_AND_BURMESE_REVIEW_CHECKLIST.md) | Sign-off checklist for clinician review of provisional rules & native Burmese copy |
| [CLINICIAN_REVIEW_CATALOG.md](reviews/CLINICIAN_REVIEW_CATALOG.md) | Auto-generated side-by-side EN/MM catalog of all check-in cards, warnings & organ links (`organ-track-be/scripts/generate-clinician-catalog.php`) |
| [SYSTEM_REVIEW_AND_STRATEGY_2026-12.md](reviews/SYSTEM_REVIEW_AND_STRATEGY_2026-12.md) | Multi-perspective audit and Phase 0–3B roadmap status |
| [AUDIT_FIX_TRACKER_2026-12.md](reviews/AUDIT_FIX_TRACKER_2026-12.md) | Dec 2026 UX, safety, privacy, and bug-fix checklist (`29/29` done; `0` remaining) |
| [FUTURE_WORK.md](reviews/FUTURE_WORK.md) | Deferred features and rebuild plans (currently the Report Store) |
| [research/](reviews/research/check-in-questions.md) | Draft researched bilingual check-in bank (`check-in-questions.md`), cited sources (`check-in-questions-sources.md`), and verification report (`check-in-questions-check-report.md`) |

---

## 4. Historical Archive (`archive/`)

Superseded design notes, older analyses, and completed Nov–Dec 2026 specs/plans preserved for historical context:

- `archive/Daily-Habit-Submission-Proess-new -Architecture.md` — pre-v3 habit submission architecture note
- `archive/CLAUDE_FINAL_REVIEW_PLAN.md` — earlier review plan prior to v3 stabilization
- `archive/PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md` — initial review proposing Check-in v3 & habit build-up
- `archive/PROJECT_ANALYSIS_AND_ROADMAP.md` — Nov 2026 baseline project analysis
- `archive/superpowers/` — completed implementation specs (`specs/`) and step plans (`plans/`)
