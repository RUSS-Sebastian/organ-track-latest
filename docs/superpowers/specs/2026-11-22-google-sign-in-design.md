# Google Sign-In and Login Hardening — Design

- **Date:** 2026-11-22
- **Status:** Approved by the owner on 2026-11-22 (owner answers of 2026-11-22 included: approach A, auto-join by email with password removal, Finish sign-up page, status-only Settings, hardening included, keep newest 5 tokens)
- **Scope:** backend (`organ-track-be`), frontend (`organ-track-fe`), one database migration, Google Cloud setup

---

## 1. Why

The owner wants OrganTRACK to be secure before it goes online for real users. OrganTRACK stores health answers and AI health reports, so a stolen account exposes sensitive personal data.

Adding **"Sign in with Google"** lets people log in without creating a new password for OrganTRACK. Google handles the password, two-step verification and suspicious-login checks. The existing email/password login stays, so nobody is locked out.

Three small hardening fixes go in the same feature, because Google sign-in alone does not remove the main weakness (the login token sits in `localStorage`, where an injected script can read it).

## 2. Original state (before this change)

| Area | Today |
|---|---|
| Ways to log in | Email + password only (`POST /api/login`, `POST /api/register`) |
| Password storage | bcrypt hash in `users.password` (`NOT NULL`) |
| Email verification | None. Anyone can register any email address |
| Login token | Sanctum personal access token, 7-day expiry, returned in the JSON body |
| Token storage in the browser | `localStorage["token"]`, attached by the interceptor in `src/api/axios.js` |
| Old tokens | Every login adds a new token; old ones stay valid until they expire (7 days). Nothing deletes expired rows |
| Scheduler | `routes/console.php` schedules nothing |
| Content-Security-Policy | None. `index.html` loads Google Fonts; images come from the API's `/storage` |
| `users` table | `name`, `email` (unique), `gender` enum (`NOT NULL`, decides the gender-specific organs), `password` (`NOT NULL`), `image`, `language_preference`, timestamps. No column for an outside login provider |
| Register flow | Name, email, password ×2, gender, must tick "I agree to the Terms" (`Register.jsx`, Terms page round-trip) |
| Session/cookies for the API | Not used. `SESSION_DRIVER=file` exists but the API is token-only |

See `docs/AUTHENTICATION_AND_AUTHORIZATION.md` for the full current behaviour.

## 3. Goals, non-goals, anti-goals

**Goals**
- A "Sign in with Google" button on the Login and Register pages, next to the existing email/password form.
- First-time Google users finish sign-up on one short page: pick gender and agree to the Terms.
- A Google sign-in with an email that already has an OrganTRACK account joins that account (health history kept).
- Settings / Edit profile shows "Connected with Google".
- Hardening: limit old tokens, delete expired tokens automatically, add a Content-Security-Policy to the built site.
- Bilingual (English/Burmese) for every new piece of text.
- Works on localhost now; going live needs only settings changes (Google Console + `.env`).

**Non-goals (this version)**
- Disconnecting Google, or letting Google-only users create a password.
- Other providers (Facebook, Apple). The chosen approach makes them easy later.
- Moving the token from `localStorage` to an httpOnly cookie. That depends on the hosting choice, which is not made yet (see §10).
- Email verification for email/password sign-ups.
- Copying the Google profile photo.

**Anti-goals (would make this a failure even if it "works")**
- The Google client secret or the login token ever appearing in browser code, the address bar, logs or committed files.
- An attacker being able to log a victim into the attacker's account, or take over someone's account through the Google link.
- Existing email/password users being locked out, or losing their history.
- Older users getting stuck: unclear errors, a button they can't read, or a dead end in the Messenger in-app browser.

## 4. Approaches considered

| | A. Backend redirect (Laravel Socialite) — **chosen** | B. Google's button on the page (Google Identity Services) |
|---|---|---|
| How it works | Button → API → Google → API callback → one-time code → SPA exchanges code for token | Google's script draws the button, popup returns a signed ID token, SPA posts it to the API, API verifies it |
| Secret | Stays in the server `.env` | Not needed |
| Google script on our pages | None | Yes, on Login/Register |
| Privacy | Google sees only people who click the button | Google sees everyone who opens the login page |
| CSP | Can stay strict | Must allow Google's script and frames |
| Button design / Burmese text | Ours, fully | Google's, limited options |
| UX | Full-page redirect | Popup, page stays |
| Other providers later | Same pattern via Socialite | Start over per provider |
| Testing | Easy to mock | Harder (fake signed tokens) |

**Chosen: A.** It is the standard OAuth authorization-code flow recommended for web apps with a backend (RFC 9700), the normal choice in Laravel, keeps every secret on the server, and fits the design rules for older users. B's smoother popup ("One Tap") can be added on top later if wanted.

Dropped early: **Laravel Passport** (turns OrganTRACK into an OAuth *provider* for other apps — a different problem).

## 5. The flows

### 5.1 Google sign-in (existing or new user)

```mermaid
sequenceDiagram
    participant U as User
    participant FE as SPA (localhost:5173)
    participant API as Laravel (localhost:8000)
    participant G as Google

    U->>FE: clicks "Sign in with Google"
    FE->>API: full-page GET /auth/google/redirect?lang=en|my
    API->>API: Socialite builds state + PKCE, keeps them in the session cookie
    API->>G: 302 to Google consent (scopes: openid email profile)
    G->>U: Google login / account picker
    G->>API: 302 GET /auth/google/callback?code&state
    API->>API: Socialite checks state + PKCE, swaps code for Google profile
    API->>API: find or link or prepare user (§5.2)
    API->>API: store one-time code in cache (60 s, single use)
    API->>FE: 302 to /auth/google/done?code=<one-time code>
    FE->>API: POST /api/auth/google/exchange {code}
    alt existing or linked user
        API-->>FE: {status:"logged_in", user, token}
        FE->>FE: save token, go to "/"
    else new user
        API-->>FE: {status:"needs_signup", signup_token, name, email}
        FE->>U: Finish sign-up page (gender + Terms)
        U->>FE: submits
        FE->>API: POST /api/auth/google/complete {signup_token, gender, agree, language}
        API-->>FE: {status:"logged_in", user, token}
    end
```

### 5.2 What the callback does with the Google profile

1. If Google says the email is **not verified** → stop, redirect to `/login?google_error=unverified`.
2. A user with this `google_id` exists → log in as that user.
3. Else a user with this **email** exists → link: set `google_id`, set `password` to `NULL`, delete all of that user's tokens (§6.1). Log in. The `exchange` response carries `password_removed: true` so the SPA shows a one-time notice on Home: "Your account is now connected to Google. From now on, sign in with the Google button."
4. Else → **new user**: nothing is written to the database yet. The Google id, name, email and chosen language are kept in the cache for 15 minutes under a random `signup_token`. The user is created only when the Finish sign-up page is submitted. (This keeps `users.gender` `NOT NULL`.)

### 5.3 Error and edge cases

| Case | Behaviour |
|---|---|
| User presses "Cancel" at Google | Google returns `error=access_denied` → back to `/login` with a calm message: "Google sign-in was cancelled." |
| State/PKCE check fails, or the session expired | Back to `/login` with "Sign-in took too long, please try again." Nothing is logged in |
| One-time code reused, expired (>60 s) or unknown | `exchange` returns 410; SPA shows the same "try again" message |
| Finish sign-up page left open >15 min | `complete` returns 410; SPA sends them back to `/login` to start again |
| Email/password login on a Google-only account (no password) | Same `401 Invalid credentials` as today (no hint that the account exists). The login page shows a small line under the form: "Signed up with Google? Use the Google button." |
| Facebook / Messenger in-app browser | Google refuses sign-in there. The SPA detects the in-app browser (user-agent `FBAN`/`FBAV`/`Instagram`) and, instead of sending the user into the dead end, shows: "Google sign-in doesn't work inside Messenger. Open this page in Chrome or Safari, or use email and password." |
| Google account later deleted | The user can no longer log in with Google. If they had a password, it still works. (No recovery flow in this version.) |
| Too many attempts | `exchange` and `complete` are throttled (10/min per IP), like `/login` |

## 6. Security details

### 6.1 Joining an existing account (owner decision 2026-11-22: remove the password)

OrganTRACK has no email verification, so someone could register `victim@gmail.com` with a password *before* the real owner ever uses OrganTRACK. When the real owner later signs in with Google, auto-linking would give them that account, and the attacker would still know its password. This is a known attack ("pre-account takeover").

**Rule:** when Google joins an existing account, the account's **password is removed** (`NULL`) and **every existing token is deleted**. From then on the account signs in with Google only. Nobody is locked out, because the person linking has just proved they own the Gmail address. Trade-off accepted by the owner: a user who liked typing a password can't get one back in this version (Settings is status-only; "create a password" is in §10).

### 6.2 Other protections

- **State + PKCE:** handled by Socialite's normal (session-based) mode on two `web.php` routes, so a forged callback is rejected. The session cookie is on the API's own domain and is only used during the redirect.
- **One-time code, not the token, in the URL:** the code is random (40+ chars), stored hashed in the cache, single-use (`Cache::pull`), valid 60 s. The real token only travels in a POST response body.
- **Google client secret:** only in `organ-track-be/.env`, read through `config('services.google')`. Never in the SPA, never logged.
- **Scopes:** `openid email profile` only.
- **Rate limits:** `throttle:10,1` on the redirect, exchange and complete routes.
- **No new public data:** `/me` gains `google_connected` (bool) and `has_password` (bool); `google_id` is hidden from JSON.

### 6.3 Hardening included in this feature

1. **Old tokens on login** (owner decision 2026-11-22: keep the newest 5) — after every successful login (password or Google), the user keeps their **5 most recent tokens** including the new one; older tokens and any expired ones are deleted. Phone, laptop and tablet stay logged in together; tokens no longer pile up. Shared helper in the service layer so both login paths use the same rule.
2. **Delete expired tokens automatically** — schedule `sanctum:prune-expired --hours=24` daily in `routes/console.php`. Locally it only runs while `php artisan schedule:work` is running; in production it needs the server's cron (documented in `SETUP_AND_DEVELOPMENT.md`).
3. **Content-Security-Policy** — added to the **production build only** as a `<meta>` tag (Vite dev needs inline styles for hot reload, so dev is unchanged). Draft policy:
   ```
   default-src 'self';
   script-src 'self';
   style-src 'self' https://fonts.googleapis.com;
   font-src 'self' https://fonts.gstatic.com;
   img-src 'self' data: blob: <API origin>;
   connect-src 'self' <API origin>;
   object-src 'none'; base-uri 'self'; form-action 'self'
   ```
   `<API origin>` comes from `VITE_API_URL` at build time. `frame-ancestors` cannot be set in a meta tag; it goes on the host as a header once hosting is chosen.

## 7. Changes by area

### 7.1 Database (one migration, applied to the live `organ_track` DB)

| Change | Detail |
|---|---|
| Add `users.google_id` | `varchar(255) NULL`, after `email`, unique index named `users_google_id_unique`, collation `utf8mb4_unicode_ci` (same as `users`) |
| `users.password` | becomes `NULL`-able (Google-only users have none) |

The existing `create_users_table` migration is left alone. The change is a new dated migration (`2026_11_22_…_add_google_id_to_users_table.php`) with a working `down()`, so migrations keep matching the live DB. `docs/DATABASE_SCHEMA.md` §4.1 is updated.

The SPA builds the redirect link from `VITE_API_URL` by removing the trailing `/api` (the Google routes live in `web.php`, outside `/api`).

### 7.2 Backend

| Item | Change |
|---|---|
| Dependency | `composer require laravel/socialite` |
| Config | `config/services.php` → `google` entry (`client_id`, `client_secret`, `redirect`) from `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`; plus `FRONTEND_URL` for redirects back to the SPA. All added to `.env.example` with empty values |
| Routes `web.php` | `GET /auth/google/redirect`, `GET /auth/google/callback` |
| Routes `api.php` (public, throttled) | `POST /auth/google/exchange`, `POST /auth/google/complete` |
| Controller | `GoogleAuthController` — thin, delegates to the service |
| Service | `App\Services\GoogleAuthService` — find/link/prepare user, one-time codes, signup tokens, token issue |
| Form Request | `CompleteGoogleSignupRequest` (`signup_token`, `gender` in male/female, `agree` accepted, `language` Eng/Bur) |
| `User` model | `google_id` in `$hidden`; password cast unchanged |
| `AuthController::login` | Treat `password = null` as invalid credentials; apply the token rule from §6.3.1 |
| `AuthController::updateProfile` | Reject a password change with 422 when the user has no password (status-only Settings) |
| `MeController::me` | Add `google_connected`, `has_password` |
| Scheduler | `routes/console.php`: daily `sanctum:prune-expired --hours=24` |

### 7.3 Frontend

| Item | Change |
|---|---|
| `components/auth/GoogleButton.jsx` | Our own button (white, Google "G" mark, large text), bilingual label "Continue with Google" / Burmese; full-page link to `${API origin}/auth/google/redirect?lang=…`; in-app-browser warning instead of the link when detected |
| `Login.jsx`, `Register.jsx` | Button above the form with an "or" divider; show `google_error` messages; hint line for Google-only accounts |
| New page `/auth/google/done` | Public route. Reads `code`, calls `exchange`, then logs in (same steps as `Login.jsx`, incl. `pendingReportId`) or shows Finish sign-up |
| Finish sign-up (same page, second state) | Shows name/email from Google (read-only), gender choice, "I agree to the Terms" with the existing Terms link, submit → `complete` |
| `authText.js` | All new strings in English and Burmese |
| `api/axios.js` | Add the two Google endpoints to `CREDENTIAL_ENDPOINTS` so a 401/410 there doesn't trigger the global redirect |
| Edit profile / Settings | "Connected with Google" badge when `google_connected`; hide password fields when `has_password` is false |
| Build | Vite plugin (build only) that inserts the CSP meta tag |

### 7.4 Google Cloud (owner does this after approval)

1. Create a project in Google Cloud Console.
2. OAuth consent screen: External, Testing mode, app name "OrganTrack", add your own Gmail as a test user.
3. Credentials → OAuth client ID → Web application. Authorized redirect URI: `http://localhost:8000/auth/google/callback`.
4. Put the client ID and secret in `organ-track-be/.env` yourself (never paste the secret in chat or commit it).
5. When going live: add the HTTPS redirect URI, update `.env`, publish the consent screen.

### 7.5 Documentation

Update `AUTHENTICATION_AND_AUTHORIZATION.md`, `API_DOCUMENTATION.md`, `DATABASE_SCHEMA.md`, `SETUP_AND_DEVELOPMENT.md` (new env vars, scheduler), `FEATURES_AND_USER_FLOWS.md`, `TESTING_GUIDE.md`.

## 8. Impact

| Who / what | Impact |
|---|---|
| Existing email/password users | No change unless they choose Google. Login now keeps only their 5 newest logins (§6.3.1). If they sign in with Google using the same email, their password is removed and they use Google from then on (§6.1) |
| User Baby (`baby@gmail.com`) | Keeps the account and password. If `baby@gmail.com` is a real Google account and someone signs in with it, the account joins Google and its password is removed |
| New users | Can sign up in two steps (Google + gender/Terms) instead of five fields |
| Database | Two column changes on `users`; no data is lost; `down()` reverses it (only safe while no Google-only users exist) |
| Running locally | One more optional process for pruning: `php artisan schedule:work` |
| Deployment | Needs `GOOGLE_*` and `FRONTEND_URL` env vars, the HTTPS redirect URI in Google, and cron for the scheduler |
| Privacy | Google learns that a person uses OrganTRACK only when they click the button. No health data goes to Google |
| Security | Fewer passwords to steal or guess; forged logins blocked by state + PKCE; tokens no longer pile up; CSP makes injected scripts much harder to run |

## 9. Testing

Feature tests (Laravel, Socialite mocked):
- redirect sends to Google with state; callback with bad state → `/login?google_error=…`
- new user → `needs_signup`, no DB row until `complete`; `complete` validates gender/agree and creates user + token
- existing `google_id` → logged in; matching email → linked, password set to `NULL`, all old tokens deleted, `password_removed: true` in the response
- unverified Google email rejected
- one-time code: single use, expires, unknown → 410
- password login with `password = null` → 401; profile password change for Google-only user → 422
- token rule: a 6th login deletes the oldest token; expired tokens deleted on login; same rule for Google and password login
- `/me` returns the two new flags
- `google_id` never appears in JSON

Manual: real Google test account on localhost, cancel at Google, Messenger in-app browser message, both languages, phone width, production build loads with CSP and no console violations.

All 43 existing tests must still pass.

## 10. Later (not in this feature)

- Move the token to an httpOnly cookie (Sanctum SPA mode) once hosting puts the site and API on one domain (e.g. `organtrack.com` + `api.organtrack.com`).
- Connect/disconnect Google and "create a password" in Settings.
- Email verification for email/password sign-ups (closes §6.1 fully).
- Google One Tap on top of this flow.

## 11. Decisions made by Claude (owner may override)

- New Google users are kept in the cache until Finish sign-up, so `gender` stays `NOT NULL`.
- Socialite runs in its normal session mode on `web.php` routes (built-in state check) rather than stateless mode.
- One-time code lives 60 s; signup token 15 min.
- Google profile photo is not copied.
- Email/password failure for Google-only accounts keeps the generic message (no account-exists leak) plus a static hint.
- CSP only in the production build, as a meta tag.
- In-app browser detection shows a message instead of starting a Google flow that would fail.
- Language chosen on the login page becomes the new user's `language_preference`.
