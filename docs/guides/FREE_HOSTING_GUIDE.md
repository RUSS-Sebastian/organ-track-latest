# Free Public Hosting Guide (Links & QR Codes)

Deploy OrganTRACK publicly for free (no credit card required) using:
- **Vercel (Free)** for the React web app (`organ-track-fe`, Branch: `develop`)
- **Railway (Free Trial / Free Plan with GitHub login, or Render Docker)** for the Laravel API & daily-note queue worker (`organ-track-be`, Branch: `develop`)
- **TiDB Cloud Starter (Free Serverless MySQL)** for the database
- **Brevo (Free, 300 emails/day over HTTPS)** for email verification & password resets *(required because free cloud hosts often block standard Gmail SMTP ports `25`, `465`, and `587`)*

---

## Important Free-Tier Limitations to Know Before Launching

1. **Cold start (~30–50 seconds):** Render sleeps free services after **15 minutes** without traffic. Before a live demo or QR-code event, open your API's `/up` URL (or your Vercel site) 1 minute earlier so the server is awake.
2. **Container storage is temporary on Render Free:** User health accounts, check-ins, and reports stay permanently in **TiDB Cloud**, while uploaded avatar photos stored on local container disk clear on server restarts.
3. **Never seed dev/demo user accounts:** `organ-track-be/docker/start.sh` automatically runs migrations and seeds **only** reference data (`OrganSeeder`, `QuestionSeeder`, `CheckInQuestionSeeder` — the 19 organs and questions). Keep real user databases clean.
4. **Emergency Help stays off by default:** Leave `VITE_ENABLE_EMERGENCY_HELP=false` until emergency/Parahita phone numbers are manually verified.

---

## Step 1 — Create Your Free Database on TiDB Cloud

1. Sign up free at **tidbcloud.com** (no credit card needed).
2. Create a **Starter (Serverless)** cluster in a nearby region (for example, Singapore).
3. Click **Connect** → copy your connection settings:
   - `DB_HOST` (your cluster host)
   - `DB_PORT` (`4000`)
   - `DB_DATABASE` (create or use a database, e.g. `organ_track`)
   - `DB_USERNAME`
   - `DB_PASSWORD`

---

## Step 2 — Set Up Free Email Sending on Brevo

1. Sign up free at **brevo.com** (no credit card needed).
2. In **Senders, Domains & IPs**, verify a Gmail address you own as your **Sender**.
3. Go to **SMTP & API → API Keys** and generate an **API Key** (`BREVO_API_KEY`).

---

## Step 3 — Generate a Production `APP_KEY`

On your PC inside `organ-track-be`, run:

```bash
php artisan key:generate --show
```

Copy the full `base64:...` string cleanly (never commit it to GitHub).

---

## Step 4 — Deploy the Backend (`organ-track-be`) on Render

1. Push your latest `develop` branch to GitHub.
2. Sign in at **render.com** and click **New → Web Service**, then connect your GitHub repository.
3. Configure:
   - **Root Directory:** `organ-track-be`
   - **Runtime:** `Docker`
   - **Instance Type:** `Free`
   - **Health Check Path:** `/up`
4. Add these **Environment Variables** on Render (leave `FRONTEND_URL` temporary for now and update it right after Step 5):

| Variable | Value |
|---|---|
| `APP_NAME` | `OrganTrack` |
| `APP_ENV` | `production` |
| `APP_DEBUG` | `false` |
| `APP_KEY` | Your `base64:...` key from Step 3 |
| `APP_URL` | `https://YOUR-RENDER-SERVICE.onrender.com` |
| `FRONTEND_URL` | `https://YOUR-VERCEL-APP.vercel.app` *(update right after Step 5)* |
| `DB_CONNECTION` | `mysql` |
| `DB_HOST` | TiDB Cloud Host |
| `DB_PORT` | `4000` |
| `DB_DATABASE` | `organ_track` *(or your TiDB database name)* |
| `DB_USERNAME` | TiDB Username |
| `DB_PASSWORD` | TiDB Password |
| `MYSQL_ATTR_SSL_CA` | `/etc/ssl/certs/ca-certificates.crt` |
| `SESSION_DRIVER` | `file` |
| `SESSION_SECURE_COOKIE` | `true` |
| `QUEUE_CONNECTION` | `database` |
| `CACHE_STORE` | `database` |
| `MAIL_MAILER` | `brevo` |
| `BREVO_API_KEY` | Your Brevo API key from Step 2 |
| `MAIL_FROM_ADDRESS` | Your verified Brevo sender Gmail |
| `MAIL_FROM_NAME` | `OrganTrack` |
| `OPENROUTER_API_KEY` | Your OpenRouter API key |

5. Deploy and verify `https://YOUR-RENDER-SERVICE.onrender.com/up` shows healthy (`HTTP 200`).

---

## Step 5 — Deploy the Website (`organ-track-fe`) on Vercel

1. Sign in at **vercel.com** with GitHub and click **Add New → Project**.
2. Import the same repository and configure:
   - **Root Directory:** `organ-track-fe`
   - **Framework Preset:** `Vite`
3. Add **Environment Variables** before clicking Deploy:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://YOUR-RENDER-SERVICE.onrender.com/api` *(no trailing slash)* |
| `VITE_ENABLE_EMERGENCY_HELP` | `false` |

4. Deploy. Vercel picks up `organ-track-fe/vercel.json` automatically so direct links and QR codes to `/Landing`, `/login`, `/track/new`, and `/caregiver/...` never return `404`.
5. Copy your live Vercel URL (`https://YOUR-VERCEL-APP.vercel.app`) and paste it into **`FRONTEND_URL`** back in Render's Environment Variables (Render will automatically restart with the exact CORS origin).

---

## Step 6 — Optional: Update Google Sign-In

If you want **"Continue with Google"** enabled online:
1. Open **Google Cloud Console → APIs & Services → Credentials**.
2. Add your live addresses to your OAuth Web Client:
   - **Authorized JavaScript origins:** `https://YOUR-VERCEL-APP.vercel.app` and `https://YOUR-RENDER-SERVICE.onrender.com`
   - **Authorized redirect URIs:** `https://YOUR-RENDER-SERVICE.onrender.com/auth/google/callback`
3. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URI=https://YOUR-RENDER-SERVICE.onrender.com/auth/google/callback` in Render's Environment Variables.

*(If you omit `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`, users can still register and log in cleanly with email & password.)*

---

## Step 7 — Live Verification & QR Code

1. Open `https://YOUR-VERCEL-APP.vercel.app` on a phone (or incognito desktop window):
   - Register a test account and confirm you receive the Brevo verification email (`Verify Email`), click it, and verify it redirects cleanly to `https://YOUR-VERCEL-APP.vercel.app/verify-email` over `https://`.
   - Submit a Daily Check-In and confirm the AI reflection note finishes automatically (confirming the container's queue worker is running).
   - Open a Caregiver share link directly in a fresh browser window to verify deep-link routing works.
2. Generate your **QR code** pointing to **`https://YOUR-VERCEL-APP.vercel.app`** (or `/Landing`).
