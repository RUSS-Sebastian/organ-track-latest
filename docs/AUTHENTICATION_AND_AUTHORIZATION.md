# Authentication and Authorization

This document covers only mechanisms that exist in the code. OrganTRACK uses **Laravel Sanctum personal access tokens** (opaque bearer tokens). Since 2026-11-22 users can also sign in with Google (OAuth authorization-code flow through Laravel Socialite, §3a); that flow ends in the same Sanctum token. It does **not** use JWT, cookies/sessions for the API (only the Google redirect and callback use a short-lived session, §3a), or role-based access control.

---

## 1. Overview

| Concern | Implementation | Location |
|---|---|---|
| Credential storage | bcrypt hash in `users.password` (`Hash::make`); `NULL` for Google-only accounts, which carry `users.google_id` instead | `AuthController::register`, `updateProfile`, `GoogleAuthService` |
| Token type | Sanctum personal access token (`<id>|<random string>`); only a SHA-256 hash of the random part is stored | `personal_access_tokens` |
| Token issue | `AuthTokenService::issue()`: `createToken('api-token', [], now()->addDays(7))`, then keeps the 5 newest tokens | `AuthController::login`, `GoogleAuthService` |
| Token check | `auth:sanctum` middleware | `routes/api.php` (one route group) |
| Token transport | `Authorization: Bearer <token>` header | Each frontend call site |
| Client storage | `localStorage["token"]` | `Login.jsx`, `GoogleDone.jsx`, read by every page |
| Client route guard | `PrivateRoute` (token presence only) | `src/components/PrivateRoute.jsx` |
| Authorization | Ownership filters (`where('user_id', Auth::id())`) | Controllers |
| Roles / permissions | None | — |

---

## 2. Registration

1. `POST /api/register` with `name`, `email`, `password`, `password_confirmation` and `gender`.
2. The server validates (email unique, password min 8 and confirmed, gender `male`/`female`) and stores a bcrypt hash. `POST /register` is limited to 5 requests per minute per IP (429 after that).
3. Response 201 with the user. **No token is created**, so the user must log in afterwards.

There is no email verification, CAPTCHA or password-strength rule beyond the minimum length.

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
- An account with `password = NULL` (Google-only) cannot log in here: the same `401 Invalid credentials` is returned, so the response does not reveal that the account exists. `Login.jsx` shows a hint "Signed up with Google? Use the Google button."
- `POST /login` is limited to 10 requests per minute per IP (429 after that).
- Abilities are an empty array: tokens carry no scopes, and no endpoint checks abilities.
- The error message is the same for an unknown email and a wrong password.

## 3a. Google sign-in

Added 2026-11-22. Laravel Socialite in its normal session mode: the two browser-facing routes live in `routes/web.php` (they need the session that holds Google's `state` and PKCE verifier), the two JSON routes in `routes/api.php`. Code: `Auth\GoogleAuthController` (thin), `App\Services\GoogleAuthService`, `App\Services\AuthTokenService`, `CompleteGoogleSignupRequest`.

```mermaid
sequenceDiagram
    participant U as User
    participant FE as SPA (localhost:5173)
    participant API as Laravel (localhost:8000)
    participant G as Google

    U->>FE: clicks "Continue with Google"
    FE->>API: full-page GET /auth/google/redirect?lang=en|my
    API->>API: Socialite builds state + PKCE, keeps them in the session
    API->>G: 302 to Google consent (scopes: openid email profile)
    G->>U: Google login / account picker
    G->>API: 302 GET /auth/google/callback?code&state
    API->>API: Socialite checks state + PKCE, swaps code for the Google profile
    API->>API: find, link or prepare user
    API->>API: store one-time code in cache (60 s, single use)
    API->>FE: 302 to /auth/google/done?code=...&lang=...
    FE->>API: POST /api/auth/google/exchange {code}
    alt existing or linked user
        API-->>FE: {status:"logged_in", user, token, password_removed}
        FE->>FE: save token, go to "/"
    else new user
        API-->>FE: {status:"needs_signup", signup_token, name, email}
        FE->>U: Finish sign-up page (gender + Terms)
        U->>FE: submits
        FE->>API: POST /api/auth/google/complete {signup_token, gender, agree}
        API-->>FE: 201 {status:"logged_in", user, token, password_removed:false}
    end
```

**What the callback does with the Google profile**

1. Google's `email_verified` is not `true` → `/login?google_error=unverified`.
2. A user with this `google_id` exists → log in as that user. A changed Google email is ignored; the stored email and password are untouched.
3. Else a user with this email (compared lower-cased on both sides) exists → **link** (rule below).
4. Else → **new user**. Nothing is written to the database. The Google id, name, lower-cased email and the language chosen on the login page (the `lang` query parameter is kept in the session; `my` becomes `Bur`) are cached. The user row is created only when Finish sign-up is submitted, so `users.gender` stays `NOT NULL`. The new user gets `password = NULL` and that language as `language_preference`.

**Linking rule.** OrganTRACK has no email verification, so someone could register `victim@gmail.com` with a password before the real owner uses the app ("pre-account takeover"). When Google joins an existing account by email, the account's **password is set to `NULL`** and **all of its tokens are deleted** (one transaction). The response then carries `password_removed: true`, and the SPA shows a one-time notice on Home. From then on the account signs in with Google only; the person linking has just proved they own the address. If the matching account already has a **different** `google_id`, it is never relinked: `GoogleAccountConflict` is thrown, the callback redirects with `google_error=failed`, and `/complete` answers 410.

**One-time code and signup token**

- The browser URL only ever carries a random 48-character one-time code. The real token travels in a POST response body.
- Code: cached 60 s under `google_code:<sha256>`. Signup token: cached 15 min under `google_signup:<sha256>`. Only the hash of the secret is used as the key.
- Both are **single use, even under concurrent requests**: they are consumed with `Cache::pull` inside a `Cache::lock` (10 s). A request that cannot get the lock, or finds nothing, gets 410. The lock needs a cache store with locks (the `database` store uses the `cache_locks` table).
- `/complete` re-checks the Google identity first, so a user who appeared in the meantime is logged in or linked instead of duplicated. If creating the row hits the unique constraint (a race), the response is 410.

**Failure redirects to `/login?google_error=<reason>&lang=<en|my>`**

| Reason | Cause |
|---|---|
| `cancelled` | Google returned `error` (user pressed Cancel) |
| `expired` | Invalid state/PKCE, or no session (callback opened in another browser, session expired) |
| `unverified` | Google email not verified |
| `failed` | Account conflict or any other exception (the exception goes to the log, never to the user) |

The SPA only shows these four values; anything else falls back to the `failed` message.

**Other protections**

- `GOOGLE_CLIENT_SECRET` lives only in `organ-track-be/.env` and is read with `config('services.google')`. Scopes are `openid email profile`. The Google profile photo is not copied.
- Every auth route has its **own** rate-limit bucket (the third `throttle` argument is a prefix), so traffic on one route cannot lock out another: `google-redirect` and `google-callback` (web), `login`, `register` (5 per minute), `google-exchange` and `google-complete`; 10 per minute per IP unless stated.
- `/me` returns `google_connected` and `has_password`; `google_id` is in `User::$hidden`. A Google-only user cannot set a password (`PUT /profile` with `password` → 422), and Edit profile hides the password section for them.
- Google refuses sign-in inside Facebook/Messenger/Instagram in-app browsers. `src/utils/inAppBrowser.js` (user agent matches `FBAN|FBAV|FB_IAB|Instagram|Messenger`) makes the button show a warning instead of starting the flow.

## 3b. Content-Security-Policy (production build only)

`organ-track-fe/vite/cspPlugin.js` injects a `<meta http-equiv="Content-Security-Policy">` tag at build time (`apply: "build"`; `npm run dev` is unchanged):

```
default-src 'self'; script-src 'self';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' data: https://fonts.gstatic.com;
img-src 'self' data: blob: <API origin>; connect-src 'self' <API origin>;
object-src 'none'; base-uri 'self'; form-action 'self'
```

- `script-src 'self'` only: injected inline or third-party scripts do not run. `style-src` needs `'unsafe-inline'` because Font Awesome, react-spinners and `ReportInput.jsx` inject `<style>` tags at runtime.
- `<API origin>` is the origin of `VITE_API_URL` **at build time**. When it is unset the build uses `http://127.0.0.1:8000`, so **production builds must set `VITE_API_URL`**, or the built site cannot reach its API.
- `frame-ancestors` cannot be set in a meta tag. Once hosting is chosen, send it as an HTTP header from the host (it needs a host header).
- The full-page redirect to the API's `/auth/google/redirect` is a navigation, not a `connect-src` request, so the policy does not affect it.

## 4. Token validation

- All protected routes are inside `Route::middleware('auth:sanctum')->group(...)` in `routes/api.php`.
- Sanctum finds the token by ID, compares the hash, and rejects it if `expires_at` has passed.
- `config/sanctum.php`: `expiration => null` (no global expiry), so **the per-token 7-day `expires_at` is the only expiry**. A token without `expires_at` never expires. In the dev DB, token #1 (`test@example.com`, created 2026-03-05, probably before the 7-day expiry was added *(inferred)*) is such a token, with abilities `["*"]`. `guard => ['web']` is listed, but the SPA sends no session cookies, so bearer-token authentication is what actually applies.
- `last_used_at` is updated by Sanctum on use.
- Expired tokens are deleted on each login (§3) and by a daily `sanctum:prune-expired --hours=24` schedule in `routes/console.php`. Locally the schedule only runs while `php artisan schedule:work` runs; in production the server's cron must call `schedule:run` (see [SETUP_AND_DEVELOPMENT.md](SETUP_AND_DEVELOPMENT.md)).

## 5. Token storage and transmission (frontend)

| Aspect | Behavior |
|---|---|
| Storage | `localStorage["token"]` (persists across tabs and restarts) |
| Attaching the token | A request interceptor in `src/api/axios.js` adds `Authorization: Bearer <token>` to every call (since 2026-11-20; before, each call site set it by hand) |
| `withCredentials` | `true` on the Axios instance (cookies are allowed but not used for auth) |
| Session restore | `UserProvider` calls `GET /api/me` on load and whenever the token or `refreshKey` changes |
| Expired or invalid token | Any 401 response (except from `/login` and `/register`, where 401 means wrong credentials) makes the response interceptor remove `token` and `pendingReportId` and load `/login` |

## 6. Protected routes

### Server

| Public | Protected (`auth:sanctum`) |
|---|---|
| `POST /register`, `POST /login`, `POST /auth/google/exchange`, `POST /auth/google/complete`, `GET /test`; web routes `GET /auth/google/redirect`, `GET /auth/google/callback` | Everything else under `/api` (23 routes); see [API_DOCUMENTATION.md](API_DOCUMENTATION.md#2-endpoint-index) |

### Client

Public SPA routes include `/auth/google/done` (`pages/GoogleDone.jsx`: exchanges the code once, guarded against React StrictMode's double effect, then logs in or shows Finish sign-up). `PrivateRoute` wraps every route inside `Layout` (`/`, `/checkin`, `/track`, `/questions/:organId`, `/trackResult/:reportId`, `/each-organ/:organId`, `/settings`, `/EditProfile`, `/report`, `/ReportInput`, `/report-details`, `/thanks/...`). With no token it shows an alert ("You are not logged in…") and redirects to `/login`. It does **not** validate the token.

## 7. Authorization (ownership)

There are no roles, policies or gates. Each controller restricts data to the authenticated user:

| Resource | Check |
|---|---|
| `health_reports` (status, retry) | `HealthReport::where('user_id', Auth::id())->findOrFail($id)` → 404 for other users' reports |
| `ai_reports` (view, rename, delete, list) | `where('user_id', $userId)` → 404 `Report/Track not found` |
| Organ reports, charts, dashboard, daily check | Queries filtered by `user_id` |
| Profile | Always `$request->user()` |

**Shared, non-user data:** `organs`, `questions` and `question_options` are readable by any authenticated user. There is no endpoint that writes to them.

## 8. Logout and expiration

| Event | Server | Client |
|---|---|---|
| Logout (`POST /logout`) | Deletes **only the current** token | Removes `token` and `pendingReportId` from `localStorage`, then navigates to `/login`. Skipped if the API call fails |
| Token reaches 7 days | Sanctum rejects with 401 | No automatic handling (see §5) |
| Password change (`PUT /profile` with `password`) | All of the user's **other** tokens are deleted; the token that made the request stays valid | Other devices get 401 and are sent to `/login` |

## 9. CORS

`config/cors.php` allows paths `api/*` and `sanctum/csrf-cookie` from origin `http://localhost:5173` only, with any method and header, `supports_credentials: true`. `HandleCors` is prepended to the global middleware in `bootstrap/app.php`. A production frontend origin must be added here.

## 10. Security considerations

| # | Observation | Risk | Location |
|---|---|---|---|
| 1 | Token in `localStorage` | Readable by any script on the page (XSS exposure). Reduced, not removed, by the production CSP (§3b); an httpOnly cookie needs the site and API on one domain | `Login.jsx`, `GoogleDone.jsx` |
| 2 | ✅ Resolved 2026-11-20: the public `POST /api/test-register` echo endpoint was removed | — | `routes/api.php` |
| 3 | ✅ Resolved 2026-11-20: `/login` is throttled to 10 and `/register` to 5 requests per minute per IP | — | `routes/api.php` |
| 4 | ✅ Resolved 2026-11-22: a password change revokes all other tokens, a login keeps only the 5 newest and deletes expired ones, and expired tokens are pruned daily | A token stolen earlier can still live up to 7 days while it is among the 5 newest | `AuthTokenService`, `routes/console.php` |
| 5 | `APP_DEBUG=true` locally; some handlers return `$e->getMessage()` | Internal details leak if debug mode or these handlers reach production | `.env`, `AuthController` |
| 6 | Missing JSON `Accept` header on unauthenticated requests → 500 instead of 401 | Confusing errors for non-browser clients | Laravel default `Authenticate` redirect to an undefined `login` route |
| 7 | Health data and AI prompts are sent to a third-party AI provider (OpenRouter) | Privacy/consent implications for health information | `AiReportService`, `SymptomReportService`, `HealthAnalysisController` |
| 8 | ✅ Resolved 2026-11-20: the key is read with `config('services.openrouter.api_key')` | — | `OpenRouterClient` |
| 9 | ✅ Resolved 2026-11-20: minimum 8 characters at registration and on profile update (matching the frontend forms) | — | `AuthController` |
| 10 | Dev token #1 has no expiry and abilities `["*"]` | Valid forever if leaked; delete the row | `personal_access_tokens` (dev data) |
| 11 | Full DB exports contain real users' emails, password hashes, token hashes and health answers (also inside `failed_jobs.payload`) | Personal-data leak if committed or shared | Share only schema + reference data |
| 12 | Google sign-in links to an existing account by email, and there is no email verification | Pre-account takeover; mitigated by removing the password and all tokens on linking (§3a) | `GoogleAuthService` |
| 13 | Production CSP allows `style-src 'unsafe-inline'` | Injected styles are allowed; scripts are not | `vite/cspPlugin.js` |

> **Needs clarification:** whether there are privacy, consent or data-retention requirements for health data, and whether an admin role is planned.
