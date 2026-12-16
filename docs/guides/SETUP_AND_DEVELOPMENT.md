# Setup and Development Guide

A step-by-step onboarding and deployment guide checked against `organ-track-be/composer.json`, `organ-track-fe/package.json`, `phpunit.xml`, and the live Laravel configuration as of **2026-12-10**. Shell examples use bash syntax; notes are included where Windows PowerShell differs.

---

> **Deploying Check-in v3 (run in this order against any existing database):**
> 1. Back up the `organ_track` database.
> 2. `php artisan migrate --force`
> 3. `php artisan db:seed --class=CheckInQuestionSeeder` (seeds the v3 question bank and switches legacy daily questions off; safe to re-run).
>
> Migrating without seeding `CheckInQuestionSeeder` leaves the daily check-in unseeded (`GET /check-in/today` answers `503` *"The daily check-in is not ready yet"*).

---

## 1. Required software

| Software | Required version | Verified locally | Why |
|---|---|---|---|
| PHP | `^8.2` (`composer.json`) | 8.2 / 8.3 | Laravel 12 API & CLI |
| PHP extensions | Laravel 12 defaults + `pdo_mysql`, `pdo_sqlite`, `fileinfo`, `mbstring`, `openssl`, `gd` | — | DB access, uploads, SQLite testing |
| Composer | 2.x | 2.9+ | Backend dependencies |
| Node.js + npm | Vite 7 requires `20.19+` or `22.12+` | Node 22 / 24 | Frontend build & `node --test` unit tests |
| MariaDB / MySQL | 10.4+ | MariaDB (XAMPP / port 3306 or 3307) | Working relational database |
| OpenRouter API key | — | — | Daily reflection notes, symptom reports, Burmese translation |

---

## 2. Repository setup

```bash
git clone <repository-url> OrganTRACK
cd OrganTRACK
git checkout develop          # day-to-day integration branch
```

Branching convention: feature branches (`feat/<name>`) branched from and merged back into `develop` after full PHPUnit, lint, unit test, build, and live browser QA verification.

---

## 3. Backend setup (`organ-track-be`)

### 3.1 Install dependencies and create `.env`

```bash
cd organ-track-be
composer install
cp .env.example .env          # PowerShell: Copy-Item .env.example .env
php artisan key:generate
```

> `composer run setup` installs dependencies, copies `.env`, generates the key, runs `php artisan migrate --force`, and builds Laravel's default Vite welcome assets. Run `php artisan db:seed` afterwards if seeding a fresh DB (§4.3).

### 3.2 Environment variables

Edit `organ-track-be/.env`. Never commit secrets; `.env` is git-ignored.

| Variable | Purpose | `.env.example` default | Recommended for local dev |
|---|---|---|---|
| `APP_NAME` | App name | `Laravel` | `OrganTrack` |
| `APP_ENV` / `APP_DEBUG` | Environment & debug mode | `local` / `true` | Keep `APP_DEBUG=false` in production |
| `APP_KEY` | Encryption key (**encrypts Health Profiles!**) | empty | Generated once by `key:generate` and backed up safely |
| `APP_URL` | Used for `asset()` profile photo URLs and verification links | `http://localhost` | `http://127.0.0.1:8000` (or `http://localhost:8000`) |
| `DB_CONNECTION` / `DB_HOST` / `DB_PORT` | Database driver & server | `sqlite` | `mysql` / `127.0.0.1` / `3306` (or `3307` on XAMPP) |
| `DB_DATABASE` / `DB_USERNAME` / `DB_PASSWORD` | Schema & credentials | commented out | `organ_track` |
| `SESSION_DRIVER` | Session storage for Google OAuth | `file` | **`file`** (no `sessions` table exists) |
| `QUEUE_CONNECTION` / `CACHE_STORE` | Queue & cache backends | `database` | `database` |
| `FILESYSTEM_DISK` | Default storage disk | `local` | `local` (profile photos explicitly use `public`) |
| `MAIL_MAILER` | Verification & reset emails | `log` | `log` locally; configured `smtp` in production |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth credentials | empty | Optional (required for Google sign-in button) |
| `GOOGLE_REDIRECT_URI` | Google OAuth callback | `http://localhost:8000/auth/google/callback` | Must match Google Cloud Console exactly |
| `FRONTEND_URL` | SPA origin for CORS (`config/cors.php`) & OAuth redirects | `http://localhost:5173` | `http://localhost:5173` (no trailing slash needed) |
| `OPENROUTER_API_KEY` | OpenRouter secret key | not in example | Set manually |
| `OPENROUTER_MODEL`, `OPENROUTER_URL`, `OPENROUTER_TIMEOUT`, `OPENROUTER_CONNECT_TIMEOUT` | AI model & timeouts | optional | Defaults `google/gemma-4-26b-a4b-it:free`, `240` s, `30` s (`OPENROUTER_FALLBACK_MODEL` defaults to `openrouter/free`) |
| `OPENROUTER_TRANSLATION_MODEL` | Burmese AI translation model (`AiTranslationService`) | optional | Empty falls back to `OPENROUTER_MODEL` |
| `DB_QUEUE_RETRY_AFTER` | Seconds before retrying stalled DB queue jobs | optional (`90` in default Laravel, keep `> 280`!) | Set `300` so 240s AI calls are never double-picked |

> ⚠️ **Back up `APP_KEY` alongside database backups.** `health_profiles.sections` and `health_reports.profile_snapshot` are encrypted with `APP_KEY`. If `APP_KEY` is lost, stored profiles become unreadable (though the app skips unreadable profiles gracefully instead of crashing).

### 3.3 Google sign-in (owner setup)

1. Create an OAuth Web Client in Google Cloud Console with redirect URI `http://localhost:8000/auth/google/callback` (or HTTPS URI in production).
2. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, and `FRONTEND_URL` in `organ-track-be/.env`.
3. Keep the SPA & API on a matching host (`localhost:5173` ↔ `localhost:8000`, or HTTPS in production) so session cookies and WebCrypto (`crypto.subtle` for the PKCE/tab nonce) work cleanly.
4. Daily maintenance jobs (`sanctum:prune-expired --hours=24` and `cache:prune-expired`) are registered in `routes/console.php`; run `php artisan schedule:work` locally or configure system cron (`* * * * * ... schedule:run`) in production.

---

## 4. Database setup & seeding

### 4.1 Create the schema

```sql
CREATE DATABASE organ_track CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4.2 Run migrations

```bash
cd organ-track-be
php artisan migrate
```

All 27 migrations (through `2026_12_10_000004_add_preferences_to_users_table`) mirror the live MariaDB schema cleanly. Existing `create` migrations guard with `Schema::hasTable()`, and column additions guard with `Schema::hasColumn()`. **Never run `migrate:rollback` on a populated dev/prod database** (rolling back base migrations would drop core tables).

### 4.3 Seed reference data

```bash
php artisan db:seed                                 # OrganSeeder + QuestionSeeder + test user
php artisan db:seed --class=CheckInQuestionSeeder   # Check-in v3 bank + overlay + disables old daily items
```

- **Do not run `DatabaseSeeder` on production** because it creates a fixed test account if missing; on production run `OrganSeeder`, `QuestionSeeder`, and `CheckInQuestionSeeder` individually.
- **Never commit full database dumps** (they contain user emails, password hashes, tokens, and personal health data).

### 4.4 Storage link

```bash
php artisan storage:link
```

Links `public/storage` → `storage/app/public` for uploaded avatar images (`DELETE /api/account` also removes the caller's avatar file from this disk).

---

## 5. Running locally

You need **two** backend terminals plus the frontend terminal:

```bash
# Terminal 1 — API server
cd organ-track-be
php artisan serve                    # http://127.0.0.1:8000 (or --host=localhost --port=8000)

# Terminal 2 — Queue worker (mandatory for daily AI reflection notes)
cd organ-track-be
php artisan queue:work --timeout=300 # restart via queue:restart after backend code edits

# Terminal 3 — Frontend SPA
cd organ-track-fe
npm install
npm run dev                          # http://localhost:5173
```

---

## 6. Build and quality commands

| Command | Directory | Purpose |
|---|---|---|
| `php artisan test` | `organ-track-be` | Runs the full PHPUnit suite (`APP_URL=http://localhost php artisan test` recommended on local machines) |
| `./vendor/bin/pint --test` | `organ-track-be` | Checks PHP code formatting |
| `npm run lint` | `organ-track-fe` | Runs ESLint across all `.js` / `.jsx` files |
| `npm test` | `organ-track-fe` | Runs Node pure-logic tests (`node --test "src/components/**/*.test.js" "src/utils/*.test.js"`) |
| `npm run build` | `organ-track-fe` | Builds `dist/` with split route chunks, `.webp` assets, manifest, SW, and CSP meta tags |

See [TESTING_GUIDE.md](TESTING_GUIDE.md) for current verified pass counts and live browser QA coverage.

---

## 7. Production build & deployment checklist

*(Docker Compose + supervised `queue:work` + CI MariaDB/Playwright checks are planned in Phase 3B Steps 2–3.)*

When deploying manually today, ensure:
1. **Frontend:** Set `VITE_API_URL` at **build time** (`npm run build`), then serve `dist/` with SPA fallback (`index.html`), strict HTTPS, and security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `frame-ancestors`). Optional `VITE_ENABLE_EMERGENCY_HELP` defaults to `false` (hiding `/emergency`, ambulance CTA buttons, Call 192 shortcut, and Settings personal emergency contacts); set it to `true` at build time once the directory phone numbers are verified.
2. **Backend:** `composer install --no-dev --optimize-autoloader`, `APP_ENV=production`, `APP_DEBUG=false`, `php artisan migrate --force`, `php artisan config:cache`, `php artisan storage:link`, and configure trusted proxies if TLS terminates at a load balancer/reverse proxy.
3. **Always-on worker & cron:** Supervise `php artisan queue:work --sleep=3 --tries=3 --timeout=300` (e.g. via `supervisord`/systemd) and run `* * * * * cd /path/to/organ-track-be && php artisan schedule:run >> /dev/null 2>&1`.

---

## 8. Common setup problems

| Symptom | Cause | Fix |
|---|---|---|
| Questionnaire screens are empty | Seeders not run | Run `QuestionSeeder` and `CheckInQuestionSeeder` (§4.3) |
| Google redirect 500s about missing `sessions` table | `.env` uses `SESSION_DRIVER=database` | Change `.env` to `SESSION_DRIVER=file` |
| Google says `redirect_uri_mismatch` or expires immediately | Host mismatch (`127.0.0.1` vs `localhost`) | Align `FRONTEND_URL`, `VITE_API_URL`, and `GOOGLE_REDIRECT_URI` on the same host |
| Daily AI reflection note stays pending | Queue worker not running | Start `php artisan queue:work --timeout=300` |
| CORS blocked in browser | Origin mismatch against `FRONTEND_URL` | Match browser origin to `FRONTEND_URL` in `organ-track-be/.env` |
| Linux build fails on import that worked on Windows | File-name casing mismatch | Match import path casing to exact filename on disk |
