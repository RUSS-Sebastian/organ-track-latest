# Authentication and Authorization

This document covers only mechanisms that exist in the code. OrganTRACK uses **Laravel Sanctum personal access tokens** (opaque bearer tokens). Since 2026-11-22 users can also sign in with Google (OAuth authorization-code flow through Laravel Socialite, §3a); that flow ends in the same Sanctum token. It does **not** use JWT, cookies/sessions for the API (only the Google redirect and callback use a short-lived session, §3a), or role-based access control.

---

## 1. Overview

| Concern | Implementation | Location |
|---|---|---|
| Credential storage | bcrypt hash in `users.password` (`Hash::make`); `NULL` for Google-only accounts, which carry `users.google_id` instead | `AuthController::register`, `updateProfile`, `GoogleAuthService` |
| Token type | Sanctum personal access token (`<id>|<random string>`); only a SHA-256 hash of the random part is stored | `personal_access_tokens` |
| Token issue | `AuthTokenService::issue()`: `createToken('api-token', [], now()->addDays(7))`, then keeps the 5 newest tokens | `AuthController::login`, `GoogleAuthService` |
| Token check | `auth:sanctum` + `verified` middleware (`POST /logout` uses `auth:sanctum` only) | `routes/api.php` |
| Token transport | `Authorization: Bearer <token>` header | Each frontend call site |
| Client storage | `localStorage["token"]` | `Login.jsx`, `GoogleDone.jsx`, read by every page |
| Client route guard | `PrivateRoute` (token presence only) | `src/components/PrivateRoute.jsx` |
| Authorization | Ownership filters (`where('user_id', Auth::id())`) | Controllers |
| Roles / permissions | None | — |

---

## 2. Registration

1. `POST /api/register` with `name`, `email`, `password`, `password_confirmation`, `gender`, and optional `language_preference` (`Eng` \| `Bur`).
2. The server trims and lower-cases `email`, validates (email unique, password min 8 and confirmed, gender `male`/`female`), stores a bcrypt hash with `email_verified_at = NULL`, and synchronously sends `VerifyEmailNotification`. `POST /register` is limited to 5 requests per minute per IP (429 after that).
3. Response 201 with `requires_verification: true`, `verification_email_sent` and the user. If sending the email fails, the account is kept, the flag is `false` and the failure is logged. **No token is created**, so the user must verify their email and log in afterwards.

There is no CAPTCHA.

### Password reset

1. `POST /api/forgot-password` (`PasswordResetService::sendLink`, throttled `password-email`) mails a link `{FRONTEND_URL}/reset-password?token=…&email=…` (plus `&lang=my` for Burmese users). The broker stores only a hash of the token in `password_reset_tokens`; the link is valid for 60 minutes and a newer request replaces the older link.
2. The response is always the same **200** message, whether or not the account exists and even if the email fails to send, so the body and status code do not reveal whether an account exists. Response time can still differ, because mail is sent synchronously (the same as the email verification resend): an unknown email returns at once, a real account waits for SMTP. A Google-only account (no password) gets an email saying it signs in with Google, and no token.
3. `POST /api/reset-password` (`PasswordResetService::reset`, throttled `password-reset`: 10/min per IP) takes `email`, `token`, `password`, `password_confirmation`, using the same strength rules as a password change (`App\Support\PasswordRules`). Any bad token, unknown email or Google-only account gives the same 422 `invalid_token`.
4. On success, in one transaction: the password is replaced, the email is marked verified if it was not (the link proves control of the address), and all Sanctum tokens are deleted so every device is logged out. The user logs in again with the new password.

## 2a. Email verification

Added 2026-11-26. `User` implements `Illuminate\Contracts\Auth\MustVerifyEmail`.

1. `VerifyEmailNotification` sends a temporary signed link (`URL::temporarySignedRoute('verification.verify', now()->addMinutes(60), ['id' => ..., 'hash' => sha1($email)])`, adding `'lang' => 'my'` when `language_preference === 'Bur'`) synchronously (not queued) so sign-ups never stall when `queue:work` is stopped.
2. Tapping the link hits `GET /auth/email/verify/{id}/{hash}` (`Auth\EmailVerificationController@verify`, throttled `verification-verify`: 15/min per IP → `/verify-email?status=failed`, preserving `&lang=my` when present).
   - Invalid or expired signature → 302 to `{FRONTEND_URL}/verify-email?status=expired` (preserving `&lang=my`).
   - Non-numeric ID, missing user, or `hash_equals` mismatch → 302 to `{FRONTEND_URL}/verify-email?status=invalid` (preserving `&lang=my`).
   - Valid → marks `email_verified_at = now()` if null (idempotent if already verified) and redirects 302 to `{FRONTEND_URL}/login?verified=1` (appending `&lang=my` for `Bur` users).
3. `POST /api/email/verification-notification` (`ResendVerificationRequest`, throttled `verification-resend`: 3/min per IP + lower-cased email and 15/min per IP) sends a fresh email only when the account exists and is unverified, always returning **200** with a generic message so account existence and verification status are not leaked. A mail failure is logged and gets the same response.
4. `GoogleAuthService` sets `email_verified_at = now()` automatically on new Google sign-ups and when linking an existing email/password account to Google.

## 3. Login and token creation

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Login.jsx
    participant API as AuthController@login
    participant DB as Database

    U->>FE: email + password
    FE->>API: POST /api/login
    API->>DB: users where email = ?
    API->>API: Hash::check(password, hash)
    alt mismatch or unknown email
        API-->>FE: 401 {"message":"Invalid credentials"}
    else ok
        API->>DB: insert personal_access_tokens (name=api-token, abilities=[], expires_at=now+7d)
        API-->>FE: {user, token}
        FE->>FE: localStorage.token = token; UserContext.setToken(token)
        FE->>API: GET /api/me (Bearer)
        FE-->>U: navigate("/")
    end
```

**Details**

- Every successful login (password or Google) creates a **new** token through `AuthTokenService::issue()`, which then deletes the user's expired tokens and keeps only the **5 newest** (`MAX_TOKENS`), so phone, laptop and tablet can stay logged in together. Changing the password revokes all of the user's other tokens (§8).
- Unverified email/password accounts receive **403** `{"message":"Please verify your email address before logging in.","code":"email_not_verified"}` **only after** `Hash::check` succeeds, so wrong passwords still return `401 Invalid credentials` without revealing whether an email is registered or unverified.
- An account with `password = NULL` (Google-only) cannot log in here: the same `401 Invalid credentials` is returned, so the response does not reveal that the account exists. `Login.jsx` shows a hint "Signed up with Google? Use the Google button."
- `POST /login` is limited to 10 requests per minute per IP (429 after that).
- Abilities are an empty array: tokens carry no scopes, and no endpoint checks abilities.
- The error message is the same for an unknown email and a wrong password.

## 3a. Google sign-in

Added 2026-11-22. Laravel Socialite in its normal session mode: the two browser-facing routes live in `routes/web.php` (they need the session that holds Google's `state`, the PKCE verifier and the browser nonce hash), the two JSON routes in `routes/api.php`. Code: `Auth\GoogleAuthController` (thin), `App\Services\GoogleAuthService`, `App\Services\AuthTokenService`, `App\Services\FrontendUrl`, `ExchangeGoogleCodeRequest`, `CompleteGoogleSignupRequest`, `src/components/auth/GoogleButton.jsx`, `src/pages/GoogleDone.jsx`.

```mermaid
sequenceDiagram
    participant U as User
    participant FE as SPA (localhost:5173)
    participant API as Laravel (localhost:8000)
    participant G as Google

    U->>FE: clicks "Continue with Google"
    FE->>FE: nonce = 32 random bytes (hex) in sessionStorage["googleNonce"]
    FE->>API: full-page GET /auth/google/redirect?lang=en|my&nonce=sha256(nonce)
    API->>API: on another host than GOOGLE_REDIRECT_URI? 302 to the same path there first
    API->>API: keep lang + nonce hash in the session; Socialite builds state + PKCE
    API->>G: 302 to Google consent (scopes: openid email profile)
    G->>U: Google login / account picker
    G->>API: 302 GET /auth/google/callback?code&state
    API->>API: Socialite checks state + PKCE, swaps code for the Google profile
    API->>API: cache {Google id, name, email, language, nonce hash} under a one-time code (120 s). No database write
    API->>FE: 302 to /auth/google/done?code=...&lang=...
    FE->>API: POST /api/auth/google/exchange {code, nonce}
    API->>API: use up the code, check sha256(nonce), then find, link or prepare the user
    alt existing or linked user
        API-->>FE: {status:"logged_in", user, token, password_removed}
        FE->>FE: save token, go to "/"
    else new user
        API-->>FE: {status:"needs_signup", signup_token, name, email}
        FE->>U: Finish sign-up page (gender + Terms)
        U->>FE: submits
        FE->>API: POST /api/auth/google/complete {signup_token, gender, agree, language}
        API-->>FE: 201 {status:"logged_in", user, token, password_removed:false}
    end
```

**Binding the code to the starting browser (login-CSRF protection).** `state` and PKCE only protect the Google → API leg. Without more, anyone who opened `/auth/google/done?code=X` (for example a link an attacker sends with *their own* code) would be logged in to the attacker's account. So:

1. `GoogleButton` creates a 32-byte random nonce (`crypto.getRandomValues`, hex; a nonce this tab already holds is reused, so a double click sends one hash), keeps it in `sessionStorage["googleNonce"]` (this tab only) and sends only its SHA-256 (`crypto.subtle.digest`) to `/auth/google/redirect`. If storage or WebCrypto is not available (private mode with blocked storage, or the page is not on `https` or `localhost`), the button shows the "didn't work" message instead of navigating.
2. `/auth/google/redirect` requires `nonce` to match `^[a-f0-9]{64}$` (otherwise `google_error=failed`) and keeps it in the session as `google_nonce`.
3. The callback takes (and clears) `google_nonce` and `google_lang` from the session and stores the nonce hash with the code. No nonce in the session → `google_error=expired`.
4. `/auth/google/done` reads `googleNonce` from `sessionStorage` and deletes it at once. Without it, the page shows "Sign-in took too long" and never calls the API. Otherwise it posts `{code, nonce}`; the server uses the code up first, then compares `hash_equals(nonce_hash, sha256(nonce))`. A wrong nonce gives 410 and the code stays used up.

**What the exchange does with the Google identity** (the callback only caches it)

1. Google's `email_verified` is not `true` → the callback already redirected with `google_error=unverified`; no code exists, nothing is matched or linked.
2. A user with this `google_id` exists → log in as that user. A changed Google email is ignored; the stored email and password are untouched.
3. Else a user with this email (compared lower-cased on both sides) exists → **link** (rule below), then log in with `password_removed: true`.
4. Else → **new user**. Nothing is written to the database. The Google id, name, lower-cased email and the language chosen on the login page (`my` becomes `Bur`) go into a signup token (15 min). The user row is created only when Finish sign-up is submitted, so `users.gender` stays `NOT NULL`. The new user gets `password = NULL` and, as `language_preference`, the `language` sent with `/complete` (the page's current language) or else the cached one.

Every login (cases 2 and 3, and `/complete`) issues its token through `AuthTokenService::issue()`, so the keep-the-5-newest rule applies to Google logins too.

**Linking rule.** Before email verification existed, someone could register `victim@gmail.com` with a password before the real owner used the app ("pre-account takeover"); today unverified email/password accounts cannot log in, and when Google joins an existing account by email, the account's **password is set to `NULL`**, **all of its tokens are deleted**, and `email_verified_at` is set if null (one transaction). Linking happens **only at `/exchange`**, after the nonce check: if the user never reaches the exchange (code expired on a slow phone, tab closed), nothing about their account has changed. The response then carries `password_removed: true`, and the SPA shows a one-time notice on Home. From then on the account signs in with Google only; the person linking has just proved they own the address. If the matching account already has a **different** `google_id`, it is never relinked: `GoogleAccountConflict` is thrown, `/exchange` answers **409** `{"message":"This email is already connected to a different Google account."}` (the SPA shows the "didn't work" message), and `/complete` answers 410.

**One-time code and signup token**

- The browser URL only ever carries a random 48-character one-time code. The real token travels in a POST response body.
- Code: cached **120 s** under `google_code:<sha256>`. Signup token: cached 15 min under `google_signup:<sha256>`. Only the hash of the secret is used as the key.
- Both are **single use, even under concurrent requests**: they are consumed with `Cache::pull` inside a `Cache::lock` (10 s). A request that cannot get the lock, or finds nothing, gets 410. The lock needs a cache store with locks (the `database` store uses the `cache_locks` table). A request rejected by validation (422, e.g. no `nonce`) does not use the code up.
- `/complete` re-checks the Google identity first, so a user who appeared in the meantime is logged in or linked instead of duplicated. If creating the row hits the unique constraint (a race), the response is 410.
- The cached entries hold Google names and emails. The `database` cache store only removes an expired row when its key is read again, so `cache:prune-expired` (in `routes/console.php`) deletes rows with `expiration < now` daily when the default store is `database`.

**Failure redirects to `/login?google_error=<reason>&lang=<en|my>`**

| Reason | Cause |
|---|---|
| `cancelled` | Google returned `error=access_denied` (user pressed Cancel) |
| `expired` | Invalid state/PKCE, or no session or no nonce in it (callback opened in another browser, session expired) |
| `unverified` | Google email not verified |
| `failed` | Missing or malformed `nonce` on the redirect, Google not configured (`GOOGLE_CLIENT_ID` or `GOOGLE_CLIENT_SECRET` empty; a warning is logged), any other Google `error` value, rate limit hit on the redirect or callback, or any other exception (the exception goes to the log, never to the user) |

The SPA only shows these four values; anything else falls back to the `failed` message. All redirects to the SPA are built from `FRONTEND_URL` with any trailing `/` removed (`FrontendUrl`).

**Callback host.** The session cookie belongs to one host. If the SPA sends the browser to `http://127.0.0.1:8000/auth/google/redirect` while `GOOGLE_REDIRECT_URI` is `http://localhost:8000/...`, the state, PKCE verifier and nonce would sit in a `127.0.0.1` session that Google's callback to `localhost` never sees. So when the request's scheme, host or port differs from the redirect URI's, `/auth/google/redirect` first answers 302 to the same path and query on the redirect URI's origin. Local defaults therefore use `localhost` everywhere (`VITE_API_URL=http://localhost:8000/api`).

**Other protections**

- `GOOGLE_CLIENT_SECRET` lives only in `organ-track-be/.env` and is read with `config('services.google')`. Scopes are `openid email profile`. The Google profile photo is not copied. Codes, nonces, tokens and the secret are never logged.
- Every auth route has its **own** rate-limit bucket, so traffic on one route cannot lock out another: `login`, `register` (5 per minute), `google-exchange` and `google-complete` (the third `throttle` argument is a prefix; an exceeded limit answers JSON 429), and the web routes `google-redirect` and `google-callback`, which are named limiters in `AppServiceProvider` whose exceeded-limit response is a 302 to `/login?google_error=failed&lang=…` instead of Laravel's HTML 429 page; 10 per minute per IP unless stated.
- `/me` returns `google_connected` and `has_password`; `google_id` is in `User::$hidden`. A Google-only user cannot set a password (`PUT /profile/password` → 422), and Edit profile hides the password section for them.
- Google refuses sign-in inside in-app browsers (embedded web views). `src/utils/inAppBrowser.js` (user agent matches `FBAN|FBAV|FB_IAB|Instagram|Messenger|Viber|Line\/|; wv\)`: Facebook, Messenger, Instagram, Viber, LINE and Android WebViews) makes the button show a warning instead of starting the flow.

## 3b. Content-Security-Policy (production build only)

`organ-track-fe/vite/cspPlugin.js` injects a `<meta http-equiv="Content-Security-Policy">` tag at build time (`apply: "build"`; `npm run dev` is unchanged):

```
default-src 'self'; script-src 'self';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' data: https://fonts.gstatic.com;
img-src 'self' data: blob: <API origin>; connect-src 'self' <API origin>;
worker-src 'self'; manifest-src 'self';
object-src 'none'; base-uri 'self'; form-action 'self'
```

- `script-src 'self'` only: injected inline or third-party scripts do not run. `worker-src 'self'` and `manifest-src 'self'` (added Phase 2A) allow only same-origin PWA manifest and Service Worker (`public/sw.js`). Font Awesome was removed in Phase 2A.
- `<API origin>` is the origin of `VITE_API_URL` **at build time**. When it is unset or empty the build uses `http://localhost:8000` (the same `||` fallback as `src/api/axios.js`), so **production builds must set `VITE_API_URL`**, or the built site cannot reach its API.
- `frame-ancestors` cannot be set in a meta tag. Once hosting is chosen, send it as an HTTP header from the host (it needs a host header).
- The full-page redirect to the API's `/auth/google/redirect` is a navigation, not a `connect-src` request, so the policy does not affect it.

## 4. Token validation

- All protected routes are inside `Route::middleware(['auth:sanctum', 'verified'])->group(...)` in `routes/api.php`, except `POST /logout` which uses `auth:sanctum` alone so any token can revoke itself.
- Sanctum finds the token by ID, compares the hash, and rejects it if `expires_at` has passed.
- `config/sanctum.php`: `expiration => null` (no global expiry), so **the per-token 7-day `expires_at` is the only expiry**. A token without `expires_at` never expires. In the dev DB, token #1 (`test@example.com`, created 2026-03-05, probably before the 7-day expiry was added *(inferred)*) is such a token, with abilities `["*"]`. `guard => ['web']` is listed, but the SPA sends no session cookies, so bearer-token authentication is what actually applies.
- `last_used_at` is updated by Sanctum on use.
- Expired tokens are deleted on each login (§3) and by a daily `sanctum:prune-expired --hours=24` schedule in `routes/console.php`. Locally the schedule only runs while `php artisan schedule:work` runs; in production the server's cron must call `schedule:run` (see [SETUP_AND_DEVELOPMENT.md](../guides/SETUP_AND_DEVELOPMENT.md)).

## 5. Token storage and transmission (frontend)

| Aspect | Behavior |
|---|---|
| Storage | `localStorage["token"]` (persists across tabs and restarts) |
| Attaching the token | A request interceptor in `src/api/axios.js` adds `Authorization: Bearer <token>` to every call (since 2026-11-20; before, each call site set it by hand) |
| `withCredentials` | `true` on the Axios instance (cookies are allowed but not used for auth) |
| Session restore | `UserProvider` calls `GET /api/me` on load and whenever the token or `refreshKey` changes |
| Expired or invalid token | Any 401 response (except from credential endpoints `/login`, `/register`, `/auth/google/exchange`, `/auth/google/complete`) makes the response interceptor run `clearUserClientData()` (removing `token`, `privacyMask`, `sessionStorage["privacyMaskHydratedFor"]`, and all `draft_*`/`checkin-v3-draft-*` keys) and load `/login` |

## 6. Protected routes

### Server

| Public | Protected (`auth:sanctum` + `verified`) |
|---|---|
| `POST /register`, `POST /login`, `POST /email/verification-notification`, `POST /auth/google/exchange`, `POST /auth/google/complete`, `GET /test`; web routes `GET /auth/email/verify/{id}/{hash}`, `GET /auth/google/redirect`, `GET /auth/google/callback` | Everything else under `/api` (`POST /logout` requires `auth:sanctum` only); see [API_DOCUMENTATION.md](API_DOCUMENTATION.md#2-endpoint-index) |

### Client

Public SPA routes include `/Landing`, `/Terms`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` (`pages/VerifyEmail.jsx`), `/auth/google/done` (`pages/GoogleDone.jsx`), and `/caregiver/:token` (`pages/CaregiverView.jsx`, public read-only weekly view returning `404` — never `401` — on invalid/revoked/expired tokens so `axios.js` never redirects to `/login`). `PrivateRoute` wraps authenticated routes (`/`, `/checkin`, `/checkin/daily`, `/clinic-summary`, `/health-profile`, `/track`, `/questions/:organId`, `/trackResult/:reportId`, `/each-organ/:organId`, `/settings`, `/EditProfile`, `/thanks/...`). With no token it redirects to `/login`. It does **not** validate the token.

## 7. Authorization (ownership)

There are no roles, policies or gates. Each controller restricts data to the authenticated user:

| Resource | Check |
|---|---|
| `health_reports` (status, retry) | `HealthReport::where('user_id', Auth::id())->findOrFail($id)` → 404 for other users' reports |
| `ai_reports` (view, rename, delete, list) | `where('user_id', $userId)` → 404 `Report/Track not found` |
| Organ reports, charts, dashboard, daily check | Queries filtered by `user_id` |
| Profile | Always `$request->user()` |
| Health profile | No id in any route; every action uses `Auth::id()` (`HealthProfileController`) |

**Shared, non-user data:** `organs`, `questions` and `question_options` are readable by any authenticated user. There is no endpoint that writes to them.

## 8. Logout and expiration

| Event | Server | Client |
|---|---|---|
| Logout (`POST /logout`) | Deletes **only the current** token | Runs `clearUserClientData()` (clears `token`, `privacyMask`, `sessionStorage["privacyMaskHydratedFor"]`, and all questionnaire drafts from `localStorage`), then navigates to `/login`. Skipped if the API call fails |
| Token reaches 7 days | Sanctum rejects with 401 | `axios.js` runs `clearUserClientData()` and sends the user to `/login` |
| Password change (`PUT /profile/password`) | Requires `current_password`, complexity rules, and `different:current_password` (rate-limited 5/min per user). All of the user's **other** tokens are deleted in a transaction; the token that made the request stays valid | Other devices get 401 and are sent to `/login` |
| Account deletion (`DELETE /account`) | Requires `current_password` (or `confirm_text: "DELETE"` for Google-only accounts), throttled `5/min`. Atomically revokes all Sanctum tokens, deletes `password_reset_tokens`, all user-owned health/check-in/symptom/step/sign/share rows, `users` row, and public avatar file (`AccountService::deleteAccount`) | Runs `clearUserClientData()`, clears auth token in memory, and redirects to `/Landing` |

## 9. CORS

`config/cors.php` allows paths `api/*` and `sanctum/csrf-cookie` from one origin, `FRONTEND_URL` without a trailing `/` (`config('app.frontend_url')`, default `http://localhost:5173`), with any method and header, `supports_credentials: true`. `HandleCors` is prepended to the global middleware in `bootstrap/app.php`. In production, setting `FRONTEND_URL` to the site's origin is enough.

## 10. Security considerations

| # | Observation | Risk | Location |
|---|---|---|---|
| 1 | Token in `localStorage` | Readable by any script on the page (XSS exposure). Reduced, not removed, by the production CSP (§3b); an httpOnly cookie needs the site and API on one domain | `Login.jsx`, `GoogleDone.jsx` |
| 2 | ✅ Resolved 2026-11-20: the public `POST /api/test-register` echo endpoint was removed | — | `routes/api.php` |
| 3 | ✅ Resolved 2026-11-20: `/login` is throttled to 10 and `/register` to 5 requests per minute per IP | — | `routes/api.php` |
| 4 | ✅ Resolved 2026-11-22: a password change revokes all other tokens, a login keeps only the 5 newest and deletes expired ones, and expired tokens are pruned daily | A token stolen earlier can still live up to 7 days while it is among the 5 newest | `AuthTokenService`, `routes/console.php` |
| 5 | `APP_DEBUG=true` locally (`AuthController` profile/image handlers updated 2026-11-26 to log and return generic 500 errors instead of `$e->getMessage()`) | Internal details leak if `APP_DEBUG=true` reaches production | `.env` |
| 6 | Missing JSON `Accept` header on unauthenticated requests → 500 instead of 401 | Confusing errors for non-browser clients | Laravel default `Authenticate` redirect to an undefined `login` route |
| 7 | Health data and AI prompts are sent to a third-party AI provider (OpenRouter) | Privacy/consent implications for health information | `AiReportService`, `SymptomReportService` |
| 8 | ✅ Resolved 2026-11-20: the key is read with `config('services.openrouter.api_key')` | — | `OpenRouterClient` |
| 9 | ✅ Resolved 2026-11-20: minimum 8 characters at registration and on profile update (matching the frontend forms) | — | `AuthController` |
| 10 | Dev token #1 has no expiry and abilities `["*"]` | Valid forever if leaked; delete the row | `personal_access_tokens` (dev data) |
| 11 | Full DB exports contain real users' emails, password hashes, token hashes and health answers (also inside `failed_jobs.payload`) | Personal-data leak if committed or shared | Share only schema + reference data |
| 12 | ✅ Resolved 2026-11-26: Email verification now blocks unverified password logins (`403`), and Google sign-in sets `email_verified_at` while removing any pre-registered password and tokens on linking (§2a, §3a) | — | `EmailVerificationService`, `GoogleAuthService` |
| 13 | Production CSP allows `style-src 'unsafe-inline'` | Injected styles are allowed; scripts are not | `vite/cspPlugin.js` |
| 14 | ✅ Resolved 2026-11-22: a Google one-time code works only in the browser tab that started sign-in (SHA-256 of a `sessionStorage` nonce is checked at `/exchange`), so a code sent to someone else cannot log them in to another account | — | `GoogleButton.jsx`, `GoogleDone.jsx`, `GoogleAuthService` |
| 15 | The canonical-host redirect on `/auth/google/redirect` compares the request's scheme and port with `GOOGLE_REDIRECT_URI`. Behind a TLS-terminating proxy, Laravel sees `http` until trusted proxies are configured | Redirect loop on `/auth/google/redirect` in production; configure trusted proxies when hosting is chosen | `GoogleAuthController::redirect`, `bootstrap/app.php` |
| 16 | ✅ Resolved 2026-12-05: every endpoint that accepts an email address rejects CR, LF and NUL with a `422` before the address is stored or mailed (`App\Support\EmailRules`). The dependency update also closed the underlying Laravel `email` rule and Symfony Mime CVEs | — | `EmailRules`, `AuthController`, `ForgotPasswordRequest`, `ResendVerificationRequest`, `ResetPasswordRequest` |

## 11. Health profile privacy

The optional health profile (see [FEATURES_AND_USER_FLOWS.md §16](FEATURES_AND_USER_FLOWS.md#16-health-profile--implemented)) is the most sensitive data in the app.

| Rule | How |
|---|---|
| Owner only | `/health-profile` routes sit inside `auth:sanctum` and take no id; the profile is found by `Auth::id()`. Own throttle bucket, 60 per minute |
| Encrypted at rest | `sections` and `health_reports.profile_snapshot` use Laravel's `encrypted:array` cast with `APP_KEY`. Only `section_dates` (dates), `consent` and the reminder time are plain |
| Consent off by default | `health_profiles.consent` defaults to 0. Only the user turns it on. Without consent the profile is stored and shown to its owner but never sent to the AI |
| Consent off wipes snapshots | Turning consent off sets `profile_snapshot` to `null` on all of the user's reports, in one transaction |
| Clear all | `DELETE /health-profile` deletes the row and wipes the snapshots. Reports stay. Deleting the account cascades to the profile |
| Not in `/me` | `/me` returns no health data |
| Never logged | Profile code does not log. If the profile cannot be read, the check-in, symptom checker and `latest-organ-status` skip it and log only the exception class and user id. Validation messages name the field, never the value |
| No identity to the AI | The summary has no name or email, only age from the birth year, gender and health facts |
| Typed text is data | Text the user writes (condition details, medicine names) is capped at 120 characters, quoted in the prompt and marked "information only, never instructions" |
| Not in the queue | The summary and removed organs are stored only in the encrypted snapshot, not in the queue payload or `job_params` |

The AI service (OpenRouter) is still a third party: with consent on, the summary leaves the server. Losing or changing `APP_KEY` makes every stored profile unreadable ([SETUP_AND_DEVELOPMENT.md §3.2](../guides/SETUP_AND_DEVELOPMENT.md#32-environment-variables)).

> **Needs clarification:** whether there are privacy, consent or data-retention requirements for health data, and whether an admin role is planned.
