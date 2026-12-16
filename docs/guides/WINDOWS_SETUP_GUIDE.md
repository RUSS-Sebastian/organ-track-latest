# Windows Setup Guide (From Zero to Running)

A complete, step-by-step guide for setting up and running **OrganTRACK** on a **fresh Windows 10 / Windows 11 computer** that has **none** of the developer tools installed yet.

Also includes a quick [**After `git pull` checklist**](#after-you-git-pull-existing-setup) for teammates pulling new updates later.

---

## Before You Start: What You Will Install

Everything needed is free:
1. **Git for Windows** — downloads the code from GitHub.
2. **XAMPP for Windows** (or standalone PHP 8.2+ & MariaDB) — gives you **PHP 8.2+**, **MariaDB/MySQL** database, and **phpMyAdmin**.
3. **Composer** — installs Laravel backend packages.
4. **Node.js LTS (20.19+ or 22+)** — runs and builds the React frontend.
5. *(Optional, for AI notes & Google Sign-In)* A free **OpenRouter API key** and/or **Google Cloud OAuth credentials**.

> **PowerShell tip (Windows 10/11):** Default Windows PowerShell (`5.1`) does **not** support `&&` between commands. Run commands one line at a time, or join them with `;` instead of `&&`.

---

## Step 1 — Install Git, PHP + MariaDB (XAMPP), Composer & Node.js

### 1.1 Install Git for Windows
1. Download from [git-scm.com/download/win](https://git-scm.com/download/win).
2. Run the installer with all default settings (Next → Next → Install).

### 1.2 Install XAMPP (PHP 8.2+ & MariaDB)
1. Download **XAMPP for Windows (PHP 8.2.x)** from [apachefriends.org](https://www.apachefriends.org/).
2. Install to the default folder **`C:\xampp`** (avoid folders with spaces).
3. Open **XAMPP Control Panel** and click **Config** → **`PHP (php.ini)`** next to Apache (or open `C:\xampp\php\php.ini` in Notepad).
4. Make sure these extensions are enabled (remove any leading `;` semicolon in front of them):
   ```ini
   extension=curl
   extension=fileinfo
   extension=gd
   extension=mbstring
   extension=openssl
   extension=pdo_mysql
   extension=pdo_sqlite
   extension=sqlite3
   extension=zip
   ```
   *(Why `pdo_sqlite` and `sqlite3`? Automated tests with `php artisan test` run on an in-memory SQLite database so your real MariaDB data is never touched.)*
5. Save `php.ini`.

#### Optional fix for OpenRouter SSL on fresh Windows PHP (`cURL error 60`)
On a brand-new XAMPP Windows setup, PHP may fail HTTPS requests to OpenRouter with `SSL certificate problem: unable to get local issuer certificate`. To prevent that:
1. Download `cacert.pem` from [curl.se/ca/cacert.pem](https://curl.se/ca/cacert.pem) and save it to `C:\xampp\php\extras\ssl\cacert.pem`.
2. In `C:\xampp\php\php.ini`, set:
   ```ini
   curl.cainfo = "C:\xampp\php\extras\ssl\cacert.pem"
   openssl.cafile = "C:\xampp\php\extras\ssl\cacert.pem"
   ```

#### Add PHP to Windows `PATH`
1. Press `Win`, type **`env`**, and open **Edit the system environment variables** → **Environment Variables**.
2. Under **System variables** (or **User variables**), double-click **`Path`** → click **New** → add:
   ```
   C:\xampp\php
   ```
3. Click **OK** on all dialogs.

### 1.3 Install Composer
1. Download `Composer-Setup.exe` from [getcomposer.org/download](https://getcomposer.org/download/).
2. Run the installer. When it asks where `php.exe` is, verify it points to `C:\xampp\php\php.exe`.

### 1.4 Install Node.js LTS
1. Download the **LTS** Windows installer (`v22.x` or `v20.19+`) from [nodejs.org](https://nodejs.org/).
2. Run the installer with default settings (keep **"Add to PATH"** checked).

### 1.5 Verify all tools work
Open a **new** PowerShell window (important so it picks up the new `PATH`) and run:
```powershell
git --version
php -v
composer --version
node -v
npm -v
```
Every command should print a version number cleanly (PHP must be **8.2+**, Node **20.19+** or **22+**).

---

## Step 2 — Clone the Project from GitHub

Pick a folder where you keep projects (for example `C:\Users\<YourName>\Desktop`), open PowerShell there, and run:

```powershell
git clone https://github.com/RUSS-Sebastian/organ-track-latest.git
cd organ-track-latest
git checkout develop
```

*(Note: `develop` is the active integration branch.)*

---

## Step 3 — Start MariaDB & Create the `organ_track` Database

1. Open **XAMPP Control Panel** and click **Start** on **Apache** and **MySQL** (Wait until both turn green; MySQL usually runs on port `3306`, or `3307` if you changed it).
2. Open your browser and go to **`http://localhost/phpmyadmin`**.
3. Click **New** on the left sidebar:
   - **Database name:** `organ_track`
   - **Collation:** `utf8mb4_unicode_ci`
4. Click **Create**.

*(If phpMyAdmin fails or port `3306` is already in use, change XAMPP MySQL port to `3307` in `C:\xampp\mysql\bin\my.ini` and update `DB_PORT=3307` in Step 4.2 below.)*

---

## Step 4 — Set Up the Backend (`organ-track-be`)

In PowerShell from the repository root (`organ-track-latest`):

```powershell
cd organ-track-be
composer install
Copy-Item .env.example .env
php artisan key:generate
```

### 4.1 Edit `organ-track-be\.env` (Never Share Your Real `.env`)
`.env.example` already pre-fills all shared team settings (`mysql` on `organ_track`, `SESSION_DRIVER=file`, `QUEUE_CONNECTION=database`, `CACHE_STORE=database`, `APP_URL=http://localhost:8000`, `FRONTEND_URL=http://localhost:5173`).

> **Never share or commit your own `.env` file.** Each developer copies `.env.example` to `.env`, runs `php artisan key:generate`, and fills in **only their own personal keys/credentials**:

| Setting in `.env` | Already pre-filled? | What you should put in yours |
|---|---|---|
| `APP_KEY` | Generated | Run `php artisan key:generate` once (also encrypts Health Profiles) |
| `DB_*` (`mysql`, `organ_track`, `root`) | Yes | Keep defaults; only change `DB_PORT=3307` if your XAMPP MySQL runs on `3307` |
| `OPENROUTER_API_KEY` | Blank | Paste your own free key from [openrouter.ai/keys](https://openrouter.ai/keys) *(leave empty temporarily if you don't have one yet — non-AI features still work)* |
| `OPENROUTER_MODEL` | Yes (`google/gemma-4-26b-a4b-it:free`) | Keep default or set your preferred OpenRouter model (`OPENROUTER_FALLBACK_MODEL` defaults to `openrouter/free`) |
| `MAIL_MAILER`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS` | `smtp.gmail.com:465` template | Choose **Option A (real inbox)** or **Option B (local log file)** below |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Blank | *(Optional)* Add your own Google Cloud OAuth Web Client if testing **Continue with Google** |

#### How to set up Email Verification (`MAIL_MAILER`)
Choose **one** of these two options in `organ-track-be\.env`:

- **Option A — Send real emails to Gmail inboxes (matches production/owner setup):**
  1. Turn on **2-Step Verification** on a Gmail account, then go to Google Account → **Security** → **App passwords** and generate a 16-character App Password (for "OrganTrack Dev").
  2. Set these lines in `organ-track-be\.env` (no spaces in the 16-character App Password):
     ```env
     MAIL_MAILER=smtp
     MAIL_SCHEME=smtps
     MAIL_HOST=smtp.gmail.com
     MAIL_PORT=465
     MAIL_USERNAME=yourname@gmail.com
     MAIL_PASSWORD=your16charapppassword
     MAIL_FROM_ADDRESS="yourname@gmail.com"
     ```
- **Option B — Quick offline/local testing (no Gmail setup needed):**
  1. Change one line in `organ-track-be\.env`:
     ```env
     MAIL_MAILER=log
     ```
  2. Whenever someone registers or requests a password reset, open `organ-track-be\storage\logs\laravel.log` and copy the signed verification URL at the bottom of the file.

### 4.2 Run Migrations, Seed Reference Data & Create Storage Link

From inside `organ-track-be`:

```powershell
php artisan migrate
php artisan db:seed
```

What `php artisan db:seed` creates automatically:
- All **16 organs** (`OrganSeeder`)
- Organ symptom questions & options in English and Burmese (`QuestionSeeder`)
- Check-in v3 question bank, overlays & habit links (`CheckInQuestionSeeder`)
- A ready-to-use verified local test account:
  - Email: `test@example.com`
  - Password: `password`

*(Do **not** run `php artisan db:seed` on a live production database because of the default test account; run individual seeders there instead.)*

Now link uploaded avatar storage:
```powershell
php artisan storage:link
```

> **If `storage:link` says `"The public/storage directory already exists"` or `"permission denied"`:**
> ```powershell
> Remove-Item public\storage -Recurse -Force -ErrorAction SilentlyContinue
> php artisan storage:link
> ```
> If Windows still blocks creating symlinks, turn on **Windows Developer Mode** (`Settings → System → For developers → Developer Mode`) or run that single PowerShell window **as Administrator**.

---

## Step 5 — Set Up the Frontend (`organ-track-fe`)

Open PowerShell at the repository root (`organ-track-latest`) and run:

```powershell
cd organ-track-fe
npm install
Copy-Item .env.example .env
```

Check `organ-track-fe\.env` — it should contain:
```env
VITE_API_URL=http://localhost:8000/api
```
*(Keep `localhost` matching `GOOGLE_REDIRECT_URI` and `FRONTEND_URL` in `organ-track-be\.env`.)*

---

## Step 6 — Run the Whole App (3 PowerShell Terminals)

You need **XAMPP MySQL running**, plus **3 PowerShell terminals** open:

### Terminal 1 — Laravel API Server
```powershell
cd organ-track-latest\organ-track-be
php artisan serve --host=localhost --port=8000
```

### Terminal 2 — Queue Worker *(needed for AI daily reflection notes)*
```powershell
cd organ-track-latest\organ-track-be
php artisan queue:work --timeout=300
```
*(Whenever you pull or edit backend PHP code later, press `Ctrl+C` in Terminal 2 and run it again so the worker reloads the updated code.)*

### Terminal 3 — React Frontend
```powershell
cd organ-track-latest\organ-track-fe
npm run dev
```

Now open your browser to:
**`http://localhost:5173`**

You can:
- Log in immediately with **`test@example.com`** / **`password`**, **or**
- Register a new account (with `MAIL_MAILER=log`, open **`organ-track-be\storage\logs\laravel.log`** and scroll to the bottom to find and open the emailed verification link!).

---

## Step 7 — Run Tests & Quality Checks (Verify Everything Works)

### Backend tests (PHPUnit on SQLite `:memory:`)
```powershell
cd organ-track-latest\organ-track-be
$env:APP_URL='http://localhost'; php artisan test
```

### Frontend lint, unit tests & production build
```powershell
cd organ-track-latest\organ-track-fe
npm run lint
npm test
npm run build
```

---

## After You `git pull` (Existing Setup)

Whenever someone pushes new commits and you run `git pull`:

```powershell
# 1. Pull latest code
git pull

# 2. Update backend & apply any new migrations/question updates
cd organ-track-be
composer install
php artisan migrate
php artisan db:seed --class=CheckInQuestionSeeder   # safe to re-run whenever question bank changes
php artisan config:clear

# 3. Restart the Queue Worker terminal (Ctrl+C, then restart)
php artisan queue:work --timeout=300

# 4. Update frontend packages & restart Vite
cd ..\organ-track-fe
npm install
npm run dev
```

---

## Troubleshooting on Windows

| Problem | Cause | Fix |
|---|---|---|
| `php` or `npm` is not recognized in PowerShell | Folder missing from `PATH` or old terminal still open | Confirm `C:\xampp\php` and Node.js are in `PATH`, then open a **brand-new** PowerShell window |
| `SQLSTATE[HY000] [2002] No connection could be made` | XAMPP MySQL is stopped or uses port `3307` | Start **MySQL** in XAMPP Control Panel, or set `DB_PORT=3307` in `organ-track-be\.env` |
| `could not find driver` (`sqlite` / `mysql`) | Extension commented out in `php.ini` | Uncomment `extension=pdo_mysql`, `extension=pdo_sqlite`, `extension=sqlite3` in `C:\xampp\php\php.ini` |
| `cURL error 60: SSL certificate problem` on AI calls | Missing CA bundle in Windows PHP | Download `cacert.pem` and set `curl.cainfo` + `openssl.cafile` in `php.ini` (Step 1.2) |
| Daily check-in says *"Writing your note..."* forever | Terminal 2 (`queue:work`) is not running | Start `php artisan queue:work --timeout=300` in Terminal 2 |
| `CORS error` in browser | Browser URL doesn't match `FRONTEND_URL` | Use `http://localhost:5173` (not `127.0.0.1:5173`), matching `FRONTEND_URL` in `organ-track-be\.env` |
| Email verification or password reset email doesn't arrive | Local `MAIL_MAILER=log` writes emails to disk | Open `organ-track-be\storage\logs\laravel.log` and copy the signed URL |
| PowerShell says `"The token '&&' is not a valid statement separator"` | Windows PowerShell 5.1 syntax | Run commands on separate lines or use `;` instead of `&&` |
