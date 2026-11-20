# Authentication and Authorization

This document covers only mechanisms that exist in the code. OrganTRACK uses **Laravel Sanctum personal access tokens** (opaque bearer tokens). It does **not** use JWT, OAuth, cookies/sessions for the API, or role-based access control.

---

## 1. Overview

| Concern | Implementation | Location |
|---|---|---|
| Credential storage | bcrypt hash in `users.password` (`Hash::make`) | `AuthController::register`, `updateProfile` |
| Token type | Sanctum personal access token (`<id>|<random string>`); only a SHA-256 hash of the random part is stored | `personal_access_tokens` |
| Token issue | `$user->createToken('api-token', [], now()->addDays(7))` | `AuthController::login` |
| Token check | `auth:sanctum` middleware | `routes/api.php` (one route group) |
| Token transport | `Authorization: Bearer <token>` header | Each frontend call site |
| Client storage | `localStorage["token"]` | `Login.jsx`, read by every page |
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

- Every successful login creates a **new** token. Old tokens are not revoked on login, so a user can have many active tokens (12 rows exist in the development DB). Changing the password revokes all of the user's other tokens (§8).
- `POST /login` is limited to 10 requests per minute per IP (429 after that).
- Abilities are an empty array: tokens carry no scopes, and no endpoint checks abilities.
- The error message is the same for an unknown email and a wrong password.

## 4. Token validation

- All protected routes are inside `Route::middleware('auth:sanctum')->group(...)` in `routes/api.php`.
- Sanctum finds the token by ID, compares the hash, and rejects it if `expires_at` has passed.
- `config/sanctum.php`: `expiration => null` (no global expiry), so **the per-token 7-day `expires_at` is the only expiry**. A token without `expires_at` never expires. In the dev DB, token #1 (`test@example.com`, created 2026-03-05, probably before the 7-day expiry was added *(inferred)*) is such a token, with abilities `["*"]`. `guard => ['web']` is listed, but the SPA sends no session cookies, so bearer-token authentication is what actually applies.
- `last_used_at` is updated by Sanctum on use.
- Expired tokens are not pruned automatically (no `sanctum:prune-expired` schedule is configured).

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
| `POST /register`, `POST /login`, `GET /test` | Everything else under `/api` (23 routes); see [API_DOCUMENTATION.md](API_DOCUMENTATION.md#2-endpoint-index) |

### Client

`PrivateRoute` wraps every route inside `Layout` (`/`, `/checkin`, `/track`, `/questions/:organId`, `/trackResult/:reportId`, `/each-organ/:organId`, `/settings`, `/EditProfile`, `/report`, `/ReportInput`, `/report-details`, `/thanks/...`). With no token it shows an alert ("You are not logged in…") and redirects to `/login`. It does **not** validate the token.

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
| 1 | Token in `localStorage` | Readable by any script on the page (XSS exposure) | `Login.jsx` |
| 2 | ✅ Resolved 2026-11-20: the public `POST /api/test-register` echo endpoint was removed | — | `routes/api.php` |
| 3 | ✅ Resolved 2026-11-20: `/login` is throttled to 10 and `/register` to 5 requests per minute per IP | — | `routes/api.php` |
| 4 | Partly resolved 2026-11-20: a password change revokes all other tokens. Old login tokens still accumulate until they expire | Tokens stolen before a login stay valid up to 7 days | `AuthController` |
| 5 | `APP_DEBUG=true` locally; some handlers return `$e->getMessage()` | Internal details leak if debug mode or these handlers reach production | `.env`, `AuthController` |
| 6 | Missing JSON `Accept` header on unauthenticated requests → 500 instead of 401 | Confusing errors for non-browser clients | Laravel default `Authenticate` redirect to an undefined `login` route |
| 7 | Health data and AI prompts are sent to a third-party AI provider (OpenRouter) | Privacy/consent implications for health information | `AiReportService`, `SymptomReportService`, `HealthAnalysisController` |
| 8 | ✅ Resolved 2026-11-20: the key is read with `config('services.openrouter.api_key')` | — | `OpenRouterClient` |
| 9 | ✅ Resolved 2026-11-20: minimum 8 characters at registration and on profile update (matching the frontend forms) | — | `AuthController` |
| 10 | Dev token #1 has no expiry and abilities `["*"]` | Valid forever if leaked; delete the row | `personal_access_tokens` (dev data) |
| 11 | Full DB exports contain real users' emails, password hashes, token hashes and health answers (also inside `failed_jobs.payload`) | Personal-data leak if committed or shared | Share only schema + reference data |

> **Needs clarification:** whether there are privacy, consent or data-retention requirements for health data, and whether an admin role is planned.
