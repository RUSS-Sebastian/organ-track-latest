# API Documentation

All endpoints were verified against `organ-track-be/routes/api.php`, the controller code, and `php artisan route:list` (41 routes on 2026-11-26).

---

## 1. Conventions

| Item | Value |
|---|---|
| Base URL (dev) | `http://localhost:8000/api` (`php artisan serve` listens on 127.0.0.1:8000; use `localhost` so Google sign-in keeps its session) |
| Format | JSON request and response bodies; `multipart/form-data` for image upload |
| Authentication | `Authorization: Bearer <token>` (Laravel Sanctum personal access token from `POST /login`) |
| Authorization model | One role. Every authenticated user has the same access; data is scoped to the caller by `user_id` |
| Pagination | Only `GET /tracks` (custom envelope) |
| Versioning | None |
| Rate limiting | None configured |

### Always send `Accept: application/json`

Laravel decides between JSON and HTML/redirect responses from the `Accept` header. Axios's default header (`application/json, text/plain, */*`) qualifies. Clients such as curl or Postman must set it explicitly. Without it:

- An unauthenticated request to a protected route returns **500** (`Route [login] not defined`) instead of 401. *(Verified with an in-process request.)*
- A validation failure returns a **302 redirect** instead of 422. *(Laravel framework behavior.)*

### Common error responses

| Status | When | Body |
|---|---|---|
| 401 | Missing, invalid or expired token on a protected route | `{"message":"Unauthenticated."}` |
| 422 | `$request->validate()` failure (most endpoints) | `{"message":"…","errors":{"field":["…"]}}` |
| 422 | Validation failure in `PUT /profile` and `POST /profile/image` | `{"error":"Validation failed","messages":{"field":["…"]}}` |
| 404 | `findOrFail` miss (`/report-status`, `/retry-report`) | `{"message":"No query results for model [App\\Models\\HealthReport] …"}` |
| 500 | Unhandled exception | Laravel error JSON; includes trace details when `APP_DEBUG=true` |

### Email fields reject control characters

Every endpoint that accepts an `email` field (`/register`, `/login`, `/email/verification-notification`, `/forgot-password`, `/reset-password`) rejects carriage return, line feed and NUL with a normal **422** (`errors.email`). This blocks header injection in the verification and reset mail. The shared rules live in `App\Support\EmailRules`; see [AUTHENTICATION_AND_AUTHORIZATION.md §10](AUTHENTICATION_AND_AUTHORIZATION.md#10-security-considerations).

---

## 2. Endpoint index

| Module | Method | Path | Auth |
|---|---|---|---|
| Auth | POST | [`/register`](#post-register) | Public |
| Auth | POST | [`/login`](#post-login) | Public |
| Auth | POST | [`/email/verification-notification`](#post-emailverification-notification) | Public |
| Auth | POST | [`/forgot-password`](#post-forgot-password) | Public |
| Auth | POST | [`/reset-password`](#post-reset-password) | Public |
| Auth | POST | [`/auth/google/exchange`](#post-authgoogleexchange) | Public |
| Auth | POST | [`/auth/google/complete`](#post-authgooglecomplete) | Public |
| Auth | POST | [`/logout`](#post-logout) | Bearer |
| User | GET | [`/me`](#get-me) | Bearer |
| User | PUT | [`/user/language`](#put-userlanguage) | Bearer |
| User | PUT | [`/user/preferences`](#put-userpreferences) | Bearer |
| Account | GET | [`/account/export`](#get-accountexport) | Bearer (`throttle:5,1,account-export`) |
| Account | DELETE | [`/account`](#delete-account) | Bearer (`throttle:5,1,account-delete`) |
| Profile | GET | [`/profile`](#get-profile) | Bearer |
| Profile | PUT | [`/profile`](#put-profile) | Bearer |
| Profile | PUT | [`/profile/password`](#put-profilepassword) | Bearer |
| Profile | POST | [`/profile/image`](#post-profileimage) | Bearer |
| Organs & questions | GET | [`/organs`](#get-organs) | Bearer |
| Organs & questions | GET | [`/organs/{id}`](#get-organsid) | Bearer |
| Organs & questions | GET | [`/daily-questions`](#get-daily-questions) | Bearer |
| Daily check-in | GET | [`/check-in/today`](#get-check-intoday) | Bearer |
| Check warning signs only | POST | [`/check-in/warnings`](#post-check-inwarnings) | Bearer |
| Daily check-in | GET | [`/daily-check`](#get-daily-check) | Bearer |
| Daily check-in | POST | [`/submit-daily`](#post-submit-daily) | Bearer |
| Daily check-in | PUT | [`/submit-daily`](#put-submit-daily) | Bearer |
| Daily check-in | GET | [`/report-status/{id}`](#get-report-statusid) | Bearer |
| Daily check-in | POST | [`/retry-report/{id}`](#post-retry-reportid) | Bearer |
| Daily check-in | GET | [`/clinic-summary`](#get-clinic-summary) | Bearer |
| Small step | GET | [`/small-step/today`](#get-small-steptoday) | Bearer |
| Small step | PUT | [`/small-step`](#put-small-step) | Bearer |
| Small step | POST | [`/small-step/check`](#post-small-stepcheck) | Bearer |
| Open signs | POST | [`/open-signs/{id}/snooze`](#post-open-signssnooze) | Bearer |
| Caregiver share | GET | [`/caregiver/shares`](#get-caregivershares) | Bearer |
| Caregiver share | POST | [`/caregiver/shares`](#post-caregivershares) | Bearer |
| Caregiver share | DELETE | [`/caregiver/shares/{id}`](#delete-caregiversharesid) | Bearer |
| Caregiver share | GET | [`/caregiver/view/{token}`](#get-caregiverviewtoken) | Public (`throttle:30,1,caregiver-view`) |
| Organ results | GET | [`/organs/build-up`](#get-organsbuild-up) | Bearer |
| Organ results | GET | [`/organs/{id}/build-up`](#get-organsidbuild-up) | Bearer |
| Symptom tracking | POST | [`/submit-and-generate-report`](#post-submit-and-generate-report) | Bearer |
| Symptom tracking | GET | [`/ai-report/{report}`](#get-ai-reportreport) | Bearer |
| Symptom tracking | GET | [`/tracks`](#get-tracks) | Bearer |
| Symptom tracking | PUT | [`/tracks/{id}`](#put-tracksid) | Bearer |
| Symptom tracking | DELETE | [`/tracks/{id}`](#delete-tracksid) | Bearer |
| Health profile | GET | [`/health-profile`](#10-health-profile) | Bearer |
| Health profile | PUT | [`/health-profile/sections/{section}`](#10-health-profile) | Bearer |
| Health profile | PUT | [`/health-profile/consent`](#10-health-profile) | Bearer |
| Health profile | DELETE | [`/health-profile`](#10-health-profile) | Bearer |
| Health profile | POST | [`/health-profile/reminder/dismiss`](#10-health-profile) | Bearer |
| Diagnostics | GET | [`/test`](#get-test) | Public |

Non-API routes: `GET /` (Laravel welcome page, `routes/web.php`), `GET /up` (health check), the email verification link `GET /auth/email/verify/{id}/{hash}` (`routes/web.php`, see [below](#email-verification-browser-route)), and the two browser redirects of Google sign-in, `GET /auth/google/redirect` and `GET /auth/google/callback` (`routes/web.php`, see [below](#google-sign-in-browser-routes)).

---

## 3. Authentication

### POST `/register`

`AuthController@register`: creates an unverified account (`email_verified_at = null`) and sends a temporary signed verification link synchronously (`VerifyEmailNotification`, valid 60 minutes). **No token is returned.**

| Body field | Rules |
|---|---|
| `name` | required, string, max 255 |
| `email` | required, email, trimmed & lower-cased, unique in `users` |
| `password` | required, string, min 8, confirmed |
| `password_confirmation` | must equal `password` |
| `gender` | required, `male` \| `female` |
| `language_preference` | optional, `Eng` \| `Bur` (default `Eng`) |

**201**
```json
{ "message": "User registered successfully. Please verify your email.",
  "requires_verification": true,
  "verification_email_sent": true,
  "user": { "id": 19, "name": "…", "email": "…", "gender": "female", "created_at": "…", "updated_at": "…" } }
```
`verification_email_sent` is `false` if the email could not be sent. The account is still created (the failure is logged), and the user can use **Resend**.

**Errors:** 422 validation (for example, email already taken); **429** after 5 attempts per minute from the same IP.

### POST `/login`

`AuthController@login`: looks up the user case-insensitively by email, verifies the password, requires a verified email, and issues a Sanctum token named `api-token` that expires in 7 days. After issuing it, the user's expired tokens are deleted and only the 5 newest tokens are kept (`AuthTokenService`).

| Body field | Rules |
|---|---|
| `email` | required, email |
| `password` | required |

**200**
```json
{ "user": { "id": 1, "name": "…", "email": "…", "email_verified_at": "…", "gender": "male", "image": "profiles/x.jpg",
            "language_preference": "Eng", "created_at": "…", "updated_at": "…" },
  "token": "12|plain-text-token",
  "has_health_profile": false }
```
`has_health_profile` lets the login page route a newly verified user (`?verified=1`) to `/health-profile` on their first login when they have not set up a health profile yet.

**Errors:** 401 `{"message":"Invalid credentials"}` (wrong password, unknown email, or Google-only account without a password); **403** `{"message":"Please verify your email address before logging in.","code":"email_not_verified"}` (only returned after the password matches); 422 validation; **429** after 10 attempts per minute from the same IP.

### POST `/email/verification-notification`

`Auth\EmailVerificationController@resend`: sends a fresh verification link if an unverified account exists for the email (`ResendVerificationRequest`). Public, throttled (`verification-resend`: 3 per minute per IP + lower-cased email, and 15 per minute per IP). Always returns **200** with the same message so account existence and verification status are not leaked, including when sending the email fails (the failure is only logged).

| Body field | Rules |
|---|---|
| `email` | required, email |

**200** `{"message":"If an unverified account exists for that email, a verification link has been sent."}` · **422** validation · **429** Too Many Requests.

### POST `/forgot-password`

`Auth\PasswordResetController@sendLink`: emails a password reset link (`ForgotPasswordRequest`, `PasswordResetService`). Public, throttled (`password-email`: 3 per minute per IP + lower-cased email, and 15 per minute per IP). The email is matched case-insensitively and trimmed. For a password account the broker stores a hashed token in `password_reset_tokens` and the link `{FRONTEND_URL}/reset-password?token=…&email=…` (plus `&lang=my` for Burmese users) is mailed; it expires after 60 minutes, and the broker's own 60 second throttle silently skips repeat requests. A Google-only account (no password) gets an email saying it signs in with Google, and no token is stored. Always returns **200** with the same message, so the body and status code do not reveal whether an account exists or its type, including when sending fails (the failure is only logged, by exception class). Response time can still differ, because mail is sent synchronously (the same as the email verification resend): an unknown email returns at once, a real account waits for SMTP.

| Body field | Rules |
|---|---|
| `email` | required, string, email |

**200** `{"message":"If an account exists for that email, we have sent instructions to reset the password."}` · **422** validation (including a non-string `email`) · **429** Too Many Requests.

### POST `/reset-password`

`Auth\PasswordResetController@reset`: sets a new password using the token from the emailed link (`ResetPasswordRequest`, `PasswordResetService::reset`). Public, throttled (`password-reset`: 10 per minute per IP). The email is matched case-insensitively and trimmed. On success the password is replaced, `remember_token` is rotated, the email is marked verified if it was not (the link proves control of the address), **all Sanctum tokens of the user are deleted** (logged out everywhere), the reset token is consumed and `Illuminate\Auth\Events\PasswordReset` fires. The user must then log in again; no token is returned. Only the newest link works. A wrong, expired (60 minutes), reused or other-account token, an unknown email and a Google-only account (no password) all give the same 422 `invalid_token`.

| Body field | Rules |
|---|---|
| `email` | required, string, email |
| `token` | required, string |
| `password` | required, string, min 8, confirmed (`password_confirmation`), with an uppercase letter, a lowercase letter, a digit and a symbol from `@$!%*?&` |

**200** `{"message":"Password reset successfully. Please log in with your new password."}` · **422** `{"message":"This reset link is invalid or has expired.","code":"invalid_token"}` or validation errors (`errors.password`) · **429** Too Many Requests.

### Email verification browser route

`GET /auth/email/verify/{id}/{hash}` (`verification.verify` in `routes/web.php`, `Auth\EmailVerificationController@verify`), throttled (`verification-verify`: 15 per minute per IP, redirecting to `{FRONTEND_URL}/verify-email?status=failed` on excess; appends `&lang=my` when `lang=my` is present).

- Checks `$request->hasValidSignature()` (missing, expired > 60 min, or tampered → 302 to `{FRONTEND_URL}/verify-email?status=expired`, preserving `&lang=my` when present).
- Checks numeric `{id}` and `hash_equals(sha1($user->getEmailForVerification()), $hash)` (mismatch or unknown user → 302 to `{FRONTEND_URL}/verify-email?status=invalid`, preserving `&lang=my` when present).
- Marks `email_verified_at = now()` if null (idempotent if already verified) and redirects 302 to `{FRONTEND_URL}/login?verified=1` (appending `&lang=my` when the user's `language_preference` is `Bur` or `lang=my` is in the URL).

### Google sign-in browser routes

`Auth\GoogleAuthController`, in `routes/web.php` (session-based Socialite; not under `/api`). Each has its own named rate limiter, 10 per minute per IP (`google-redirect`, `google-callback`, defined in `AppServiceProvider`). When it is exceeded the answer is a 302 to `{FRONTEND_URL}/login?google_error=failed&lang=<en|my>`, not an HTML 429 page. `{FRONTEND_URL}` is used without a trailing `/`.

| Route | Behaviour |
|---|---|
| `GET /auth/google/redirect?lang=en\|my&nonce=<64 hex>` | `nonce` is the SHA-256 (lower-case hex) of a random value the SPA keeps in `sessionStorage` (see [AUTHENTICATION_AND_AUTHORIZATION.md §3a](AUTHENTICATION_AND_AUTHORIZATION.md#3a-google-sign-in)). In this order: Google not configured (`GOOGLE_CLIENT_ID` or `GOOGLE_CLIENT_SECRET` empty) → warning in the log and 302 to `/login?google_error=failed`; request on another scheme/host/port than `GOOGLE_REDIRECT_URI` → 302 to the same path and query on that origin; `nonce` missing or not `^[a-f0-9]{64}$` → 302 to `/login?google_error=failed`; else stores the language and nonce in the session and redirects (302) to Google with state, PKCE and scopes `openid email profile`. Opened by a full-page navigation (`window.location.assign`), not by Axios |
| `GET /auth/google/callback?code&state` | Always answers 302 to the SPA and writes nothing to the database: success → caches the Google identity with the nonce hash under a one-time code and redirects to `{FRONTEND_URL}/auth/google/done?code=<one-time code>&lang=<en\|my>`; failure → `{FRONTEND_URL}/login?google_error=<cancelled\|expired\|unverified\|failed>&lang=<en\|my>` (`error=access_denied` → `cancelled`, any other `error` → `failed`, no nonce in the session → `expired`) |

### POST `/auth/google/exchange`

Trades the one-time code (valid 120 s, single use) for a login (`ExchangeGoogleCodeRequest`). Public, throttle `10,1` (`google-exchange`). The code is used up first; then `sha256(nonce)` must equal the hash sent to `/auth/google/redirect`. Only after that is the user found, linked by email or prepared for sign-up.

| Body field | Rules |
|---|---|
| `code` | required, string |
| `nonce` | required, string: the value kept in `sessionStorage["googleNonce"]` by the tab that started sign-in |

**200, existing or linked user**
```json
{ "status": "logged_in", "user": { "id": 1, "name": "…", "email": "…", "gender": "female", "language_preference": "Eng", "…": "…" },
  "token": "12|plain-text-token", "password_removed": false }
```
`password_removed` is `true` when this sign-in just linked Google to an existing email/password account (its password and all earlier tokens were removed, in this request). The token is issued by `AuthTokenService::issue()`, so only the 5 newest tokens are kept.

**200, new user** (nothing is stored in `users` yet)
```json
{ "status": "needs_signup", "signup_token": "…48 chars…", "name": "…", "email": "…" }
```
**Errors:** 410 `{"message":"Sign-in expired. Please try again."}` (code unknown, expired, already used, being used by a concurrent request, or a `nonce` that does not match; a wrong nonce still uses the code up); **409** `{"message":"This email is already connected to a different Google account."}` (the email's account is linked to another Google id; nothing is changed and the code is used up); 422 (no `code` or no `nonce`; the code is not used up); **429** after 10 attempts per minute.

### POST `/auth/google/complete`

Finish sign-up for a new Google user (`CompleteGoogleSignupRequest`). Public, throttle `10,1` (`google-complete`). The signup token lives 15 min and is single use. The user's language is `language` from this body when sent (the Finish sign-up page sends its current language), otherwise the one chosen on the login page.

| Body field | Rules |
|---|---|
| `signup_token` | required, string |
| `gender` | required, `male` \| `female` |
| `agree` | accepted (the Terms checkbox) |
| `language` | optional, `Eng` \| `Bur` |

**201** `{"status":"logged_in","user":{…},"token":"13|…","password_removed":false}`. The user is created with `password = NULL` and the Google id.
**Errors:** 410 same message as above (token unknown, expired or used; the email now belongs to another Google account; or a unique-constraint race); 422 validation; **429** after 10 attempts per minute. If the same Google account or email appeared meanwhile, that user is logged in (or linked) instead of creating a duplicate.

### POST `/logout`

`AuthController@logout`: deletes the token used for this request. No body.

**200** `{"message":"Logged out successfully"}` · **401** unauthenticated.

---

## 4. User and profile

### GET `/me`

`MeController@me`: the profile shape used by the SPA's `UserContext`.

**200** `{"id":1,"name":"…","email":"…","gender":"male","language_preference":"Eng","day_reset_hour":0,"privacy_mask_default":false,"image":"data:image/jpeg;base64,…","google_connected":false,"has_password":true}`. `image` returns the stored `users.avatar_data` data URI (or legacy `storage/…` URL if not re-uploaded yet), or `null` without a photo (same value as `GET /profile`). `google_connected` is true when the account has a Google id; `has_password` is false for Google-only accounts (added 2026-11-22). `day_reset_hour` and `privacy_mask_default` were added on 2026-12-10. `google_id` and `avatar_data` themselves are never returned directly on model serialization.

### PUT `/user/language`

`MeController@updateLanguage`

| Body field | Rules |
|---|---|
| `language_preference` | required, `Eng` \| `Bur` |

**200** `{"message":"Language preference updated successfully.","language_preference":"Bur"}` · **422** validation.

### PUT `/user/preferences`

`MeController@updatePreferences` (`UpdatePreferencesRequest`): updates cross-device user settings (sent fields only).

| Body field | Rules |
|---|---|
| `day_reset_hour` | sometimes, integer, `0..23` (SPA presets: `0`, `4`, `6`, `12`) |
| `privacy_mask_default` | sometimes, boolean |

**200** `{"message":"Preferences updated successfully.","day_reset_hour":4,"privacy_mask_default":true}` · **422** validation.

### GET `/account/export`

`AccountController@export` (`AccountService::exportForUser`, `throttle:5,1,account-export`): returns a downloadable JSON bundle of the caller's own data (`Content-Disposition: attachment; filename="organtrack-export-YYYY-MM-DD.json"`, `Cache-Control: no-store`).

Includes `exported_at`, `account` (`name`, `email`, `gender`, `language_preference`, `day_reset_hour`, `privacy_mask_default`, `google_connected`, `email_verified_at`, `created_at`), `health_profile` (decrypted `sections`, `section_dates`, `consent`), `daily_reports`, `daily_answers`, `symptom_reports`, `open_signs`, `small_steps`, and `caregiver_shares`. Never returns `password`, `google_id`, `remember_token`, `token_hash`, `personal_access_tokens`, or another user's records.

### DELETE `/account`

`AccountController@destroy` (`DeleteAccountRequest` + `AccountService::deleteAccount`, `throttle:5,1,account-delete`): permanently deletes the caller's account inside a database transaction (revoking all Sanctum tokens, deleting `password_reset_tokens` for the account email, deleting all user-owned health/check-in/symptom/step/sign/share rows and the `users` row, and deleting the uploaded avatar file on the `public` disk).

| Account type | Required body |
|---|---|
| Password account (`has_password: true`) | `{"current_password": "…"}` — verified via `current_password` rule (**422** if wrong) |
| Google-only account (`has_password: false`) | `{"confirm_text": "DELETE"}` — exact literal `"DELETE"` (**422** otherwise) |

**200** `{"message":"Account permanently deleted.","deleted":true}` · **422** validation · **429** Too Many Requests.

### ~~GET `/me/organs`~~ (removed 2026-11-20)

This legacy endpoint read the non-existent `tracks` table and always failed. It was removed together with the `Track` model and `TrackFactory`. Requests now return 404.

### GET `/profile`

`AuthController@profile`

**200** `{"id":1,"name":"…","email":"…","gender":"male","image":"data:image/jpeg;base64,…"}`. `image` returns `users.avatar_data` (or legacy `storage/…` URL), or `null` when unset.

### PUT `/profile`

`AuthController@updateProfile`. Only `name` and `gender` can be updated here (sent fields only).

| Body field | Rules |
|---|---|
| `name` | sometimes, string, max 255 |
| `gender` | sometimes, `male` \| `female` |
| `password` | **prohibited** (`422` pointing to `PUT /api/profile/password`) |

**200** `{"message":"Profile updated successfully","user":{…}}` · **422** `{"error":"Validation failed","messages":{…}}` · **500** `{"error":"Could not update profile."}`.

### PUT `/profile/password`

`AuthController@updatePassword` (`ChangePasswordRequest` + `PasswordService`). Rate-limited to **5 attempts per minute** per authenticated user (`throttle:change-password`).

| Body field | Rules |
|---|---|
| `current_password` | required, string, must match the user's current password hash |
| `password` | required, string, **min 8**, confirmed, different from `current_password`, must include uppercase, lowercase, number, and symbol (`@$!%*?&`) |
| `password_confirmation` | required, must match `password` |

A user without a password (Google-only) cannot set one: returns **422** `{"message":"…","errors":{"password":["This account signs in with Google."]}}`.

When the password changes, every other token of the user is deleted in the same transaction (other devices are logged out); the token used for this request stays valid.

**200** `{"message":"Password updated successfully."}` · **422** `{"message":"…","errors":{…}}` · **429** Too Many Requests.

### POST `/profile/image`

`AuthController@updateImage` (`ProfileImageService`). `multipart/form-data`.

| Field | Rules |
|---|---|
| `image` | required, image, `jpg`/`jpeg`/`png`/`gif`, max 10 240 KB |

Resizes/optimizes the image (max 256×256 px via GD when available, and resized on the client before upload) into a compact `data:image/…;base64,…` URI stored permanently in `users.avatar_data`, clearing `users.image` and deleting any previous file on the `public` disk.

**200** `{"message":"Image updated successfully","image":"data:image/jpeg;base64,…","user":{… "image":null}}`. **422** as for `PUT /profile` · **500** `{"error":"Could not update image."}`.

---

## 5. Organs and questions

### GET `/organs`

`OrganController@index`

| Query | Description |
|---|---|
| `gender` | optional; `male` / `female` adds that organ to `gender_specific` |

**200** `{"common":["Heart","Brain",…],"gender_specific":["Prostate"]}` (names only). The SPA uses static data in `src/data/organ.js` instead of this endpoint.

### GET `/organs/{id}`

`OrganController@showOrganQuestions`: active symptom questions for one organ.

| Path | Description |
|---|---|
| `id` | organ ID (1–16) |

**200**
```json
{ "organ_id": 1, "organ_name": "Heart",
  "questions": [
    { "id": 70, "organ_id": 1, "question_text_en": "…", "question_text_mm": "…", "question_type": "single",
      "options": [ { "id": 301, "question_id": 70, "option_text_en": "…", "option_text_mm": "…" } ] } ] }
```
**404** `{"message":"Organ not found"}`.

Rules: questions are filtered by `organ_id` and `is_active = true`. It does **not** filter on `category_type`. Options are filtered by `is_active = true` (since 2026-11-23), and option `score` is not returned. Questions are **not** filtered by the user's gender here (the symptom questions are all `common`); the app only offers the user's own gender organ.

### GET `/daily-questions`

`OrganController@showDailyQuestions`

**Legacy.** Since 2026-12-07 the app uses [`/check-in/today`](#get-check-intoday); this endpoint returns only the old questions without a `code`, which are all switched off after `CheckInQuestionSeeder`.

**200** `{"category_type":"Daily","questions":[{ "id", "question_text_en", "question_text_mm", "question_type", "options":[…] }]}`. Same option shape as above. Questions are filtered by `category_type = 'Daily'`, `code IS NULL`, `is_active = true` and the **user's gender** (`questions.gender` is `common` or equals `users.gender`, since 2026-11-23): 59 questions for a male user, 61 for a female user. Only active options are returned, so the old "I am Male" options never appear.

---

## 6. Daily check-in

### GET `/check-in/today`

`CheckInController@today`: today's check-in cards, built by `CheckInScheduleService` (a due list: gates, daily core, mood pair, then the most overdue questions, at most 12; spec §5.2).

| Query | Description |
|---|---|
| `today` | required, `YYYY-MM-DD` on the user's device. Missing or invalid → **400** `{"message":"A valid \"today\" date (YYYY-MM-DD) is required"}` |
| `edit` | optional (`1` or `true`). When today's report already exists and `edit=1`, returns `editing: true`, `questions` (the root cards answered today), `follow_up_cards` (eligible chained follow-ups and `SIGN-*` drills), and `saved_entries` (keyed by `question_id`) so the SPA can pre-fill same-day edits |

**200**
```json
{ "date": "2027-01-11", "already_submitted": false, "health_report_id": null, "sweep_due": true, "pregnant": false,
  "sweep": { "id": 301, "code": "SIGN-SCREEN-01", "type": "multiple", "text_en": "…", "text_mm": "…",
             "sensitive": false, "skippable": false, "number": null, "exclusive": [37], "private": [30,31,32,33,34,35,36],
             "options": [ { "id": 1, "option_no": 1, "text_en": "…", "text_mm": "…", "area": "Head and brain" } ] },
  "questions": [ { "id": 236, "code": "ACT-SLEEP-01", "type": "number", "number": { "unit": "hours", "min": 0, "max": 14, "step": 0.5 }, "triggered_by": null, "options": [] } ],
  "follow_up_cards": [ { "id": 249, "code": "ACT-HEAT-02", "type": "multiple", "triggered_by": { "code": "ACT-HEAT-01", "options": [2, 3, 4] }, "exclusive": [7, 8], "options": [ "..." ] } ],
  "context": { "heart_failure": false, "previous_weight_kg": null, "bp_standing_risk": false, "pregnancy_weeks": null, "pregnant": false } }
```
`type` is `single`, `multiple` or `number`. `sweep` (the warning-signs question) is always present; it is shown when `sweep_due` is true (last answered 7 or more calendar days ago, or never) or when the user taps "Something feels off". Options are filtered by the user's sex and earlier answers. Warning levels and the bank's meaning notes are never sent. When a report already exists for `today`, `already_submitted` is true and (unless `edit=1` is passed) `questions` is empty, while `follow_up_cards` keeps eligible `SIGN-*` drills and `context.pregnant` stays populated so `"Check warning signs"` recheck mode can run them. When `edit=1` is passed and today's report exists, `editing` is `true`, `questions` returns the answered root cards (with `sweep` included if `SIGN-SCREEN-01` was answered today), and `saved_entries` maps each `question_id` to its saved payload (`unknown`, `option_ids`, `raw` + `unit`, `rowValues`, or `items`). `report_status` is the status of today's report (`null` when there is none). Plain `number` cards have an empty `options` list (and may carry `alt_units` / `default_unit` for unit conversion), while multi-row `number` cards (`number.rows: true`, including `TREND-BP-01B` with `number.pair: true` and `number.per_option` bounds) include their row definitions in `options`. Two-item scored mood cards (`MOOD-PHQ-01` PHQ-2, `MOOD-GAD-01` GAD-2, `cadence_days: 14`, `sensitive: true`, `skippable: true`) include `items: [{ item_no, text_en, text_mm }]` alongside their 4 frequency `options` (`0–3` points each). `follow_up_cards` lists eligible chained follow-ups whose root parent card is in `questions` as well as all eligible `SIGN-*` follow-up drills triggered from `SIGN-SCREEN-01` (17 single-card + 5 `A`/`B` two-part = 27 active cards, filtered by sex/eligibility), carrying `triggered_by` rules so the SPA inserts them inline dynamically (including `GATE-PREG-01B`, a `1–42` weeks inline follow-up after `GATE-PREG-01` = Yes). `context` exposes non-sensitive clinical flags (`heart_failure`, `previous_weight_kg`, `bp_standing_risk`, `pregnancy_weeks` — `int|null`: current gestational weeks derived from the newer of `GATE-PREG-01B` + elapsed weeks or `HealthProfile` `sex_health.due_date`, or `null` when not pregnant or weeks are unknown — and `pregnant` (`bool`)) needed by inline triggers and UI guidance. The sweep's options are ordered so the body areas that hold an emergency sign come first; levels are never sent. `follow_ups` lists the open serious signs to ask about (`id`, `sign_code`, `sign_en`, `sign_mm`, `sensitive`; no warning level; empty once today's report exists). When a fever watch is due, the two fever cards (`SIGN-FEVER-01A`, `SIGN-FEVER-01B`) are the first entries of `questions` and do not count toward the 12-card cap. `pregnant` is true when the latest answer to the pregnancy question (or health profile) is "Yes"; the app then shows the notice that it only checks pre-eclampsia signs, and schedules `ACT-SLEEP-04` weekly for pregnant women at `28+` known weeks.

### POST `/check-in/warnings`

Body `{ "answers": [ { "question_id": 12, "option_ids": [301, 305] } ] }` (the same answer shape as `/submit-daily`, including optional `value`, `rows`, and `items`). In recheck mode, the SPA sends `SIGN-SCREEN-01` together with any triggered `SIGN-*` drill answers. Returns `{ "warnings": [...] }` (ticked warning-sign levels, numeric thresholds, and PHQ-2/GAD-2 mood thresholds), most urgent first, and **saves nothing** and creates no report. The "already done today" screen uses it so the warning signs stay reachable all day. 422 `{code: "invalid_answer"}` for a bad number or incomplete mood items, 422 for a missing `answers`. A "Not sure" sent together with a ticked sign still returns that sign's warning. Options the bank marks "stores nothing" (the private panel's "prefer not to answer") are ignored, here and in `/submit-daily`.

### GET `/daily-check`

`AnswerController@check`: has the user completed today's questionnaire?

| Query | Description |
|---|---|
| `today` | `YYYY-MM-DD` in the user's local date. Not validated; if omitted, the date filter receives `null` |

**200** `{"answered_today":true,"total_daily_questions":0,"today_answers_count":0}`

Rule: `answered_today` is true when the user has a health report for `today`, or when there are legacy daily questions (`code IS NULL`, active) and `today_answers_count >= total_daily_questions`. After `CheckInQuestionSeeder` no legacy question is active, so only the report counts (2026-12-07). The report check (added 2026-11-23) keeps a user "done" after switching gender mid-day. `total_daily_questions` counts the active daily questions that apply to the user's gender. `today_answers_count` counts the user's `user_answers` with `ai_report_id IS NULL` on that date **to those questions only** (since 2026-11-23), so answers to questions that do not apply, for example after a gender change, are not counted.

### POST `/submit-daily`

`AnswerController@submitDaily`: saves the answers and starts asynchronous report generation.

**Body**
```json
{ "answers": [ { "question_id": 1, "option_ids": 5 }, { "question_id": 2, "option_ids": [9] } ],
  "timezone": "Asia/Yangon" }
```

| Field | Rules (enforced in code, not by a validator) |
|---|---|
| `answers` | non-empty array, otherwise 400. Entries are skipped silently (status stays 200) when the question or option does not exist, is switched off, or the question is meant for the other gender (since 2026-11-23). Skipped answers are neither saved nor sent to the AI |
| `answers[].option_ids` | integer or array; every ticked option is saved as its own row (since 2026-12-07). An exclusive option (e.g. "None of these") keeps only itself, unless another ticked option carries a warning: then the exclusive option is dropped, so a warning sign is never hidden. An option that belongs to another question is ignored |
| `answers[].value` | single-number questions only: plain digits with an optional decimal part (no sign, no exponent, at most 12 characters), inside the question's `min`..`max` and a multiple of its `step` (whole days, half hours), else **422** |
| `answers[].rows` | multi-row number questions (`number.rows = true`) only: non-empty array of `{option_id, value}`. Saves one `user_answers` row per valid option including `'0'` (skipping empty optional rows defined in `per_option`); validates `per_option` bounds and enforces `diastolic < systolic` on `number.pair` cards (`TREND-BP-01B`), rejecting invalid/missing required rows with **422** |
| `answers[].items` | multi-item scored mood cards (`config.items` present, e.g. `MOOD-PHQ-01`, `MOOD-GAD-01`) only: array of `{item_no, option_id}` covering every item on the card. Saves one `user_answers` row per item (`option_id`, `answer_value = (string) item_no`, `answer_status = 'answered'`) and rejects partial or invalid items with **422**. Scores `>= 3/6` emit a calm, non-diagnostic `see_soon` warning (never `emergency_now`) |
| `answers[].status` | `"unknown"` for "Not sure": saved with no option, and told to the AI as missing information |
| `timezone` | optional IANA name; default `UTC`. An invalid name throws → 500 |
| `follow_ups` | optional array of `{id, answer}`, `answer` one of `still_there`, `went_away`, `saw_doctor`. Applied to the user's own open signs only; other ids, unknown answers and a non-array value are ignored. `saw_doctor` closes the sign; `still_there` adds that sign's warning (with `still_there: true`) to `warnings` |
| `today` | optional `YYYY-MM-DD`: the date the check-in was opened on the device. The report and answers are filed under it, so a check-in opened at 23:55 and sent after midnight keeps its day. Ignored when it is more than a day from the server's date in `timezone` |

**200**
```json
{ "message": "Report generation started", "health_report_id": 21, "status": "processing",
  "warnings": [ { "code": "SIGN-SCREEN-01", "option_no": 5, "level": "emergency_now", "text_en": "Call 192…", "text_mm": "…", "sign_en": "Very hard to breathe now…", "sign_mm": "…" } ] }
```
`today_effects` (since 2026-12-07) lists the habits in today's answers that are linked to organs, worked out by rules: `[{ "code": "ACT-ALC-01", "title_en": "Alcohol", "title_mm": "…", "effect": "harms", "sensitive": true, "organs": ["Liver", "Heart"] }]`.

`warnings` lists the warning-sign options the user ticked, most urgent first (`emergency_now`, `urgent_today`, `within_2_days`, `within_2_weeks`, `see_soon`, `watch`). It is `[]` when none was ticked, or the answer was "Not sure".

**Errors:** 400 `{"message":"No answers provided"}`. **422** `{"message":"…","code":"invalid_answer","question_id":236}` for a non-numeric, negative or out-of-range number; nothing is saved.

**409** if a report already exists for this user and local date (nothing is saved):
```json
{ "message": "Daily check-in already submitted for this date", "code": "already_submitted", "health_report_id": 21, "status": "pending" }
```

Side effects: inserts `user_answers` and `health_reports` (`pending`) in one transaction, then queues `GenerateDailyHealthReportJob`. A queue worker must be running.

### PUT `/submit-daily`

`AnswerController@updateDaily`: replaces today's already-submitted daily check-in answers and re-queues today's AI daily note.

**Body:** same shape as `POST /submit-daily` (`answers[]`, optional `follow_ups`, `today`, `timezone`).

**200**
```json
{ "message": "Daily check-in updated", "health_report_id": 21, "status": "processing",
  "revised": true, "warnings": [], "today_effects": [] }
```

**Errors:** `400` `{"message":"No answers provided"}`. `404` `{"message":"No daily check-in exists for today"}` when no report exists for the resolved local date (`POST /submit-daily` must be used first). `422` `{"message":"…","code":"invalid_answer","question_id":236}` validates and parses all incoming answers **before** deleting any prior rows, leaving existing answers untouched if validation fails.

Side effects: validates and parses the new payload, removes only the user's `user_answers` for `reportDate` where `ai_report_id IS NULL` (never touching separate `/symptoms` answers), inserts the replacement rows, runs open-sign/fever-watch hooks, updates the existing `HealthReport` row back to `pending` (`note = null`, `status_reason = null`, updated `job_params` & `profile_snapshot`) in one transaction, and dispatches `GenerateDailyHealthReportJob`.

### GET `/report-status/{id}`

`AnswerController@reportStatus`

| Path | Description |
|---|---|
| `id` | `health_reports.id`; must belong to the caller |

**200** `{"health_report_id":21,"status":"pending","note":null}` (also `processing`, `failed`)

**200 (completed)**
```json
{ "health_report_id": 21, "status": "completed", "organs": [],
  "note": { "en": "You were active today. That can help your heart.", "mm": "…" } }
```
`note` (since 2026-12-07) is the short AI note, or `null` when it could not be written; the app then shows a fixed text. A report whose AI call failed three times is `completed` with `note: null`. `organs` is empty for new reports; only reports made before 2026-12-07 have organ rows.
**404** if not found or owned by another user.

### POST `/retry-report/{id}`

`AnswerController@retryReport`: re-queues a failed report using the stored `job_params`.

**200** `{"message":"Retry dispatched","status":"pending"}` · **400** `{"message":"Report is not in a failed state"}` · **404** not found or not owned · **500** `{"message":"Missing job parameters for retry"}`.

### GET `/clinic-summary`

`ClinicSummaryController@show` (`ClinicSummaryService::build`): deterministic, read-only doctor handout summary over 7, 14, or 30 days. Behind `auth:sanctum` + `verified`, strictly scoped to `Auth::id()`, and makes **zero AI calls** (never returns a diagnosis).

| Query | Description |
|---|---|
| `today` | required, `YYYY-MM-DD` on the user's device. Missing or invalid → **400** `{"message":"A valid \"today\" date (YYYY-MM-DD) is required"}` |
| `edit` | optional (`1` or `true`). When today's report already exists and `edit=1`, returns `editing: true`, `questions` (the root cards answered today), `follow_up_cards` (eligible chained follow-ups and `SIGN-*` drills), and `saved_entries` (keyed by `question_id`) so the SPA can pre-fill same-day edits |
| `days` | optional (`nullable`), `7 \| 14 \| 30` (default `30`). Any other value → **422** `{"message":"The days parameter must be 7, 14, or 30","errors":{…}}` |

**200**
```json
{ "days": 30, "start_date": "2026-11-10", "end_date": "2026-12-09", "check_in_days": 18,
  "profile": { "has_profile": true, "age": 42, "gender": "female", "pregnant": false, "pregnancy_weeks": null,
               "conditions": ["High blood pressure"], "medicines": ["Blood pressure medicine"],
               "allergies": [], "removed_organs": [] },
  "open_signs": [ { "id": 4, "sign_code": "SIGN-FEVER-01", "status": "fever_watch", "opened_on": "2026-12-07",
                    "label_en": "Fever watch (active or recent fever)", "label_mm": "…", "sensitive": false } ],
  "recent_warnings": [ { "code": "TREND-BP-01D", "option_no": 2, "level": "see_soon", "text_en": "…", "text_mm": "…",
                         "sign_en": "…", "sign_mm": "…", "date": "2026-12-08", "sensitive": false } ],
  "measurements": {
    "bp": [ { "date": "2026-12-08", "systolic": 134, "diastolic": 86 } ],
    "sugar": [ { "date": "2026-12-08", "mg_dl": 112.0, "timing_en": "Fasting", "timing_mm": "…" } ],
    "hba1c": [ { "date": "2026-12-01", "percent": 6.4 } ],
    "weight": [ { "date": "2026-12-08", "kg": 68.5 } ],
    "waist": [ { "date": "2026-12-08", "cm": 84.0 } ]
  },
  "mood": [ { "code": "MOOD-PHQ-01", "label_en": "Low mood screen (PHQ-2)", "label_mm": "…",
              "date": "2026-12-05", "score": 3, "max": 6, "elevated": true, "sensitive": true } ],
  "habits": {
    "watch": [ { "code": "ACT-FOOD-05", "title_en": "Salt added at meals", "title_mm": "…",
                 "effect": "harms", "sensitive": false, "count_text_en": "5 of 5 days", "count_text_mm": "…",
                 "organs": ["Heart", "Kidney"] } ],
    "helping": []
  } }
```
- `profile` omits email and user ID; `age`, `pregnant`, `pregnancy_weeks`, `conditions`, `medicines`, `medicine_details` (`[{key, detail}]`), `allergies`, `removed_organs`, and `section_dates` (`{section: "YYYY-MM-DD"}`) are derived from `HealthProfile` and recent pregnancy gates (`GATE-PREG-01` / `GATE-PREG-01B`).
- `open_signs` lists unsnoozed `active` and `fever_watch` rows from `user_open_signs` (`sensitive: true` for private sweep options, `snoozeable: true` for chronic non-emergency numeric codes). Root also includes `snoozed_count` (`int`) and `medication_adherence` (`{taken_days, answered_days}` or `null` from `ACT-MED-01`).
- `recent_warnings` holds up to 20 deduplicated answered warning options (`code#option_no@date`) plus dynamic `NumericWarningService` warnings and Symptom Tracker `ai_reports` warnings, sorted by urgency (`level_order`), newest `date` first, and `option_no`.
- `measurements` averages same-day morning/evening `bp` pairs (`TREND-BP-01B`, up to 10), pairs `sugar` (`TREND-SUGAR-01R`) with timing (`TREND-SUGAR-01B`, up to 10), and lists recent `hba1c` (up to 5), `weight` (up to 10), and `waist` (up to 10).
- `mood` includes up to 6 completed PHQ-2 (`MOOD-PHQ-01`) and GAD-2 (`MOOD-GAD-01`) screenings (`score` out of `6`, `elevated: score >= 3`, `sensitive: true`).
- `habits` groups `watch` and `helping` items across the user's non-removed organs via `HabitBuildUpService`; daily `watch` items include `recent_7_days`, `recent_7_answered`, and `improving` (`recent_7_days === 0 && days >= 1`).

### GET `/small-step/today`

Query: `today` (optional, `YYYY-MM-DD`; 422 on invalid format). Returns `{ date, active, suggestions }`:
- `active` is `null` or `{ id, habit_code, title_en, title_mm, sensitive, started_on, last_checked_on, last_outcome, today_status, streak_7d, checked_today, needs_check }` (`needs_check` is `true` whenever `started_on <= date` and today has not been checked yet, including Day 1; `sensitive` is `true` for alcohol, tobacco, betel, or custom sensitive steps so Privacy Shield can mask them).
- `suggestions`: up to 4 bilingual steps (`{ habit_code, title_en, title_mm, sensitive }`) prioritized by the user's watched habit codes (falling back to 3 universal healthy steps).

### PUT `/small-step`

Body: `{ habit_code?: string|null, title_en: string (max 120), title_mm?: string|null (max 180), today?: "YYYY-MM-DD" }`. Archives any prior active step and sets the caller's new active step for `$today`. **200** `{"active": {…}}`.

### POST `/small-step/check`

Body: `{ status: "done"|"not_today"|"clear", date?: "YYYY-MM-DD" }`. Logs `"done"` or `"not_today"` for `$date` (or `"clear"` to undo today's entry) on the caller's active step, updates `recent_outcomes` (trims entries older than 14 days), restores `last_checked_on`/`last_outcome` if cleared, and recomputes `streak_7d` over `[date - 6 days .. date]`. **200** `{"active": {…}}` · **404** if no active step · **422** invalid status/date.

### POST `/open-signs/{id}/snooze`

Body: `{ today?: "YYYY-MM-DD" }` (clamped to within `±1` day of the server's date, otherwise falls back to server today). Snoozes a chronic non-emergency open sign (`TREND-BP-01B#904..906`, `TREND-SUGAR-01R#905..906`, `TREND-WEIGHT-01#903..904`) for 30 days (`snoozed_until = today + 30 days`). **200** `{"id": 4, "snoozed_until": "2027-03-17"}` · **404** not found/not owned/already closed · **422** acute/emergency red flags (`SIGN-SCREEN-01#`, `SIGN-FEVER-01`, `SYMPTOM#`, `#901/#902/#903` emergency, pregnancy sugar `#904/#907`, paracetamol) cannot be snoozed.

### GET `/caregiver/shares`

Query: `tz` (optional IANA timezone, fallback `Asia/Yangon`). Returns `{ shares, max_active: 5, weekly_text_en, weekly_text_mm }`:
- `shares`: caller's links ordered newest first (`id`, `label`, `created_at`, `expires_at`, `revoked_at`, `last_viewed_at`, `is_active`; `token_hash` is never returned).
- `weekly_text_en` / `weekly_text_mm`: ready-to-copy bilingual weekly summary for Viber/Messenger generated from the same privacy-safe summary rules below.

### POST `/caregiver/shares`

Body: `{ label: string (required, max 60), expires_in_days?: 7|30|90 (default 30) }`. Rejects with **422** when the caller already has `>= 5` active (unrevoked, unexpired) links. Otherwise stores `hash('sha256', $token)` and returns **201** `{ share, token, share_path: "/caregiver/{token}" }` (`token` is returned only in this response).

### DELETE `/caregiver/shares/{id}`

Owner-scoped revocation (`whereNumber('id')`). Sets `revoked_at = now()`. **200** `{"message": "Caregiver link revoked.", "revoked": true}` · **404** if missing or owned by another user.

### GET `/caregiver/view/{token}`

Public read-only endpoint (`throttle:30,1,caregiver-view`, no `auth:sanctum`). Looks up an active unrevoked/unexpired link by `hash('sha256', $token)` and updates `last_viewed_at`. Invalid, expired, and revoked tokens strictly return **404** `{"message": "This caregiver link is no longer active."}` (never `401`, so the SPA interceptor does not redirect caregivers to `/login`).

Returns **200** with a privacy-safe 7-day wellness summary:
- `label`, `display_name` (user name only — never email or `user_id`), `generated_on`, `window_days: 7`, `check_in_days` (`0..7` distinct daily check-in dates across `health_reports` and `user_answers`),
- `organs_to_watch_count`, `organs_helping_count` (non-removed organs only via `HabitBuildUpService`),
- `small_step` (`{ title_en, title_mm, streak_7d }` or `null` — omitted if `habit_code` is sensitive such as tobacco/betel/alcohol),
- `open_signs_count` (unsnoozed active open signs count only — never sign codes or symptom labels), `has_urgent_warning`, `needs_doctor_visit_note`,
- `disclaimer_en` / `disclaimer_mm` (explicitly states the summary is self-reported, not a medical diagnosis, and hides private health conditions/medicines).

---

## 7. Organ results

Since 2026-12-07 the app shows **habit build-up**, not scores. The two build-up endpoints are what Home and the organ page use; the older score endpoints below still answer from stored data but nothing in the app shows them.

Organ links, counting windows and wording come from `database/seeders/data/check_in_links.json` and are counted when the request is made (`HabitBuildUpService`). Nothing is stored. Both take `?today=YYYY-MM-DD` (the device's date), used only when within one day of the server's date.

### GET `/organs/build-up`

**200**
```json
{ "date": "2026-12-07",
  "organs": [ { "organ_id": 1, "name": "Heart", "removed": false, "watch": 3, "helping": 1, "enough": true } ],
  "open_signs": [ { "id": 4, "sign_code": "TREND-BP-01B#904", "status": "active", "opened_on": "2026-12-05", "label_en": "…", "label_mm": "…", "sensitive": false, "snoozeable": true } ],
  "measurements": { "bp": […], "sugar": […], "weight": […] } }
```
One row per organ of the user (15), plus unsnoozed active `open_signs` and 30-day `measurements` (`bp`, `sugar`, `weight`) for Home's active warning banner and sparklines. `enough: true` means `watch` can be read, including `0`: it needs a habit to watch, or every strong/moderate harm habit of the organ answered or ruled out by its gate. `enough: false` is never the same as an all-clear (`helping` may still be above 0). `removed: true` organs have no counts.

### GET `/organs/{id}/build-up`

**200**
```json
{ "organ_id": 1, "name": "Heart", "removed": false, "enough": true,
  "watch":   [ { "code": "ACT-FOOD-05", "title_en": "Salt added at meals", "title_mm": "…", "effect": "harms", "strength": "strong", "sensitive": false,
                 "reason_en": "Can raise the risk of heart disease.", "reason_mm": "…", "period": "day", "days": 5, "answered": 5 } ],
  "helping": [],
  "weak":    [],
  "not_enough": [ { "code": "ACT-SIT-01", "title_en": "Sitting 6 hours or more", "title_mm": "…", "sensitive": false } ] }
```
A line for a question about a longer period has `"period": "period"` with `answered_on` (may be null), `answer_en` and `answer_mm` instead of `days`/`answered`. Daily (`"period": "day"`) lines also include `recent_7_days`, `recent_7_answered`, and `improving` (`true` when `effect === "harms" && days >= 1 && recent_7_days === 0`). `weak` holds lines with weak evidence, which are not counted in `watch`/`helping`. **404** for an organ the user does not have.

### Legacy score/chart endpoints ~~`/latest-organ-status`, `/organ-report/{organId}`, `/organ-report-specific/{organId}`, `/organ-chart/{organId}`, `/organ-report-specific/{organId}/translate`~~ (removed 2026-12-10)

These unused v1 numeric score & chart endpoints (`OrganScoreController`, `OrganReportController`, `OrganChartController`, `OrganTrendService`, `AiTranslationController@organReport`) were retired in Phase 3A after v3 habit build-up replaced numeric scores; requests now return **404**. (`GET /report-status/{id}`, `POST /retry-report/{id}`, and `POST /ai-report/{report}/translate` remain active.)

---

## 8. Symptom tracking

### 8a. Symptom Check v2 (`/api/symptom-checks/*`)

`SymptomCheckController` (all routes inside `auth:sanctum`, `verified`, and scoped to `Auth::id()`). Replaces the legacy 173-question v1 flow for new checks via instant `<300ms` deterministic triage followed by non-blocking AI guidance (`POST …/guidance`, no `queue:work` needed).

| Method and path | Purpose | Notes |
|---|---|---|
| GET `/symptom-checks/catalog` | Guided wizard catalog | Returns 8 body areas (`quick_emergencies`), 14 everyday symptom topics + gender-filtered women's/men's health, and `context_options`, filtered by `user.gender` |
| GET `/symptom-checks` | Paginated v2 history | Newest first (`?page=&perPage=10`). Includes `status`, `urgency_level`, `sensitive`, `title_en`, `title_mm`, `checked_at`, `saw_doctor_at` |
| POST `/symptom-checks` | Submit & instant triage | Validates `area_ids` (max 2), `topic_ids`, `emergency_check_ids`, `urgent_check_ids`, `emergency_not_sure`, `urgent_not_sure`, `emergency_short_circuit`, `duration`, `severity`, `trend`, optional `checked_date`. Evaluates `SymptomTriageService`, persists `SymptomCheck`, opens `user_open_signs` (`source = 'symptom_check'`) + `SIGN-FEVER-01` watch on fever, returns **201** |
| GET `/symptom-checks/{id}` | Fetch one check | Full deterministic triage, warnings, safety notices, watch-outs, cached `ai_guidance`, and structured EN/MM `answers` breakdown (**404** if not owned) |
| POST `/symptom-checks/{id}/guidance` | Non-blocking AI guidance | Throttled `20/min`. Body `{ "lang": "en" \| "mm" }`. Reads consented `HealthProfile` live (never stored in snapshot), strips water & OTC NSAID/antibiotic/steroid/*ဆေးစပ်* advice in EN & MM, suppresses `comfort_tips` on `emergency_now`. Returns **503** (`ai_status: "failed"`) on upstream error so UI offers 1-tap Retry |
| POST `/symptom-checks/{id}/translate` | Lazy EN ↔ MM translation | Throttled `20/min`. Body `{ "target_lang": "en" \| "mm" }`. Caches translated guidance under `ai_guidance[target_lang]` |
| POST `/symptom-checks/{id}/saw-doctor` | Mark handled | Sets `symptom_checks.status = "resolved"`, stamps `saw_doctor_at`, and closes linked `user_open_signs` as `clinic_seen` |
| PUT `/symptom-checks/{id}` | Rename episode | `{ "title": "…" }` |
| DELETE `/symptom-checks/{id}` | Delete check | Unlinks `user_open_signs.symptom_check_id` and removes the row |

### 8c. Emergency Help & Saved Contacts (`/api/emergency-contacts`, `/api/emergency-directory/report`)

`EmergencyHelpController`:

| Method and path | Auth | Purpose & Validation |
|---|---|---|
| GET `/emergency-contacts` | `auth:sanctum`, `verified` | Lists the caller's saved emergency numbers (ordered by `id`) plus `max_contacts: 3` |
| POST `/emergency-contacts` | `auth:sanctum`, `verified` | Saves `{ label, phone, category (charity\|family\|clinic), note? }`. Strictly validates `phone` (`/^\+?[0-9][0-9\s\-]{2,19}$/`) to block `*`, `#`, `,`, `;`, letters, and non-ASCII digits; rejects a 4th contact with **422** |
| PUT `/emergency-contacts/{id}` | `auth:sanctum`, `verified` | Updates an owned saved contact (**404** if owned by another user) |
| DELETE `/emergency-contacts/{id}` | `auth:sanctum`, `verified` | Removes an owned saved contact (**404** if owned by another user) |
| POST `/emergency-directory/report` | Public (`throttle:10,1`) | Logs an anonymized broken-number report (`entry_id`, `reason` in `no_answer\|disconnected\|wrong_number\|other`, timestamp — no GPS or PII) and returns **200** `{"recorded": true}` |

### 8b. Legacy Symptom Tracker v1 (`/tracks`, `/ai-report/*` — Read-only Archive)

### POST `/submit-and-generate-report`

`AnswerController@submitAndGenerateReport`: saves the answers and **synchronously** generates one AI report per organ represented in the answers.

**Body:** same shape as `/submit-daily` (`answers[]`, optional `timezone`). Items may also carry `status: "unknown"` (`{ "question_id": 5, "status": "unknown" }`) when the user picks **"Not sure"**, stored with `option_id = null, answer_status = "unknown"` and passed to the AI prompt as `"Not sure"` (never treated as an all-clear).

**200**
```json
{ "report_ids": { "Heart": 12 }, "warnings": [] }
```
**400** `{"message":"No answers provided"}`.

Behavior: evaluates deterministic red-flag rules (`SymptomRedFlagRules`) before saving; strips any fluid-drinking recommendations (`AiReportService::stripWaterAdvice`); and floors `risk_level` (`High` for serious alerts, at least `Moderate` for others) so red flags are never minimized even if OpenRouter fails or under-triages. Serious symptom red flags also open `user_open_signs` (`SYMPTOM#<question_id>#<option_id>`) and appear in `GET /api/clinic-summary`. For each organ group, it calls OpenRouter synchronously (30 s timeout), creates an `ai_reports` row (`report_name = "Track - {id}"`), and links submitted answers with `ai_report_id`.

### POST `/ai-report/{report}/translate`

`AiTranslationController@symptomReport` → `AiTranslationService` (added 2026-11-22). Makes the **Burmese copy** of one symptom report's AI text (`indicators`, `immediateRecommendations`, `lifestyleAdjustments`, `seekMedical`) on the first request and saves it inside that report's `ai_response` JSON under `mm` (no schema change). Later calls return the saved copy without calling the AI. Throttled to 20 requests per minute per user. (`POST /organ-report-specific/{organId}/translate` was retired in Phase 3A.)

**200** `{"mm": {...}}` · **404** report not found or not the caller's · **422** missing/invalid `date` · **502** `{"message":"Translation is not available right now."}`. A 502 means the AI failed, or its reply was rejected: missing keys, different list sizes, or text that is not Burmese script. Nothing is saved, so the user can retry. The English text and scores are never changed. The model is `services.openrouter.translation_model` (`OPENROUTER_TRANSLATION_MODEL`, defaults to `OPENROUTER_MODEL`), with a 90 s timeout.

Both GET endpoints below include `"translations": {"mm": {...} | null}`: the saved Burmese copy in the same shape, or `null` if none has been made yet.

### GET `/ai-report/{report}`

`AnswerController@getReportById`

| Path | Description |
|---|---|
| `report` | `ai_reports.id`; must belong to the caller |

**200**
```json
{ "title": "Track - 12", "date": "2026-11-19 08:30:00", "riskLevel": "Moderate",
  "indicators": ["…"], "immediateRecommendations": ["…"], "lifestyleAdjustments": ["…"], "seekMedical": ["…"],
  "warnings": [], "translations": { "mm": null } }
```
`riskLevel` is `Good` \| `Moderate` \| `High`, or `Unknown` if the AI output is missing. **404** `{"message":"Report not found"}`.

### GET `/tracks`

`TrackController@index` → `SymptomHistoryService::page`: the caller's symptom reports, **newest first** (`answered_date` desc, then `id` desc).

| Query | Description |
|---|---|
| `page` | page number (Laravel paginator; default 1) |
| `perPage` | items per page (default 10; clamped to 1–50) |

**200**
```json
{ "data": [ { "id": 12, "report_name": "Track - 12", "answered_date": "2026-11-19 08:30:00",
              "risk_level": "Moderate", "organ_id": 6, "organ_name": "Stomach" } ],
  "pagination": { "currentPage": 1, "perPage": 10, "totalPages": 1, "totalItems": 1 } }
```
`risk_level` is the AI's `risk_level` (`Good` | `Moderate` | `High`), or `Unknown` when the AI output is missing. `organ_id`/`organ_name` come from the report's saved answers (question → organ). They are `null` if it has none.

### PUT `/tracks/{id}`

`TrackController@update`: renames a symptom report.

| Body field | Rules |
|---|---|
| `report_name` | required, string, max 255 |

**200** `{"message":"Track renamed successfully"}` · **404** `{"message":"Track not found"}` · **422** validation.

### DELETE `/tracks/{id}`

`TrackController@destroy`. Linked answers are removed by the FK cascade.

**200** `{"message":"Track deleted successfully"}` · **404** `{"message":"Track not found"}`.

---

## 9. Health analysis (removed)

`POST /health-report/generate` was removed on 2026-12-05 together with the incomplete Report Store. The rebuild plan is in [FUTURE_WORK.md](../reviews/FUTURE_WORK.md#report-store-date-range-health-analysis).

---

## 10. Health profile

`HealthProfileController`, all inside `auth:sanctum` and scoped to the caller (no id in any route). One shared throttle bucket, `throttle:60,1,health-profile` (60 requests per minute), because the form autosaves about once a second. Design: `docs/archive/superpowers/specs/2026-11-23-health-profile-design.md`; rules: [FEATURES_AND_USER_FLOWS.md §16](FEATURES_AND_USER_FLOWS.md#16-health-profile--implemented). **The table does not exist in the live DB until the owner runs the migration** ([DATABASE_SCHEMA.md §4.8a](DATABASE_SCHEMA.md#48a-health_profiles-optional-personal-health-profile)).

Every endpoint answers **200** with the same shape (even the first save that creates the row):

```json
{ "consent": false,
  "sections": { "body": { "birth_year": 1980, "height_cm": 165 }, "…": {} },
  "section_dates": { "body": "2026-11-24" },
  "completed_sections": 1,
  "reminder": "start",
  "removed_organs": ["Gall Bladder"] }
```

- With no profile, `sections` and `section_dates` are `{}`, `completed_sections` is 0 and `consent` is `false`.
- `sections` holds only the sections the user has saved; each is returned exactly as stored (empty ones as `{}`).
- `reminder` is `"start"` (nothing saved and not dismissed), `"review"` (90 days since the last save or dismissal), `"pregnancy"` (the saved due date has passed and the user did not answer `pregnant: "no"`; always shown, even after a dismissal) or `null`.
- `removed_organs`: names (as in `organs.name`) of scored organs the user says were removed (`Gall Bladder`, `Uterus` for women, `Prostate` for men).
- Never part of `/me`.

| Method and path | Body | Notes |
|---|---|---|
| GET `/health-profile` | none | The caller's profile, or the empty one |
| PUT `/health-profile/sections/{section}` | `{"data": {…}}` | `{section}` is one of `body`, `conditions`, `medicines`, `operations`, `sex_health`, `allergies`, `lifestyle`, `family`, `readings`; any other value is **404**. Replaces that section and stamps today's date in `section_dates` |
| PUT `/health-profile/consent` | `{"consent": true\|false}` | `consent` required, boolean (**422** otherwise). Turning it **off** also sets `profile_snapshot` to `null` on all of the user's reports |
| DELETE `/health-profile` | none | Deletes the row and wipes all `profile_snapshot` values; answers with the empty profile |
| POST `/health-profile/reminder/dismiss` | none | Stores the dismissal time (creates the row if needed) |

**Section validation (422)**

- `data` is required and an array (`{}` is allowed: it records "step done, nothing entered").
- **JSON numbers only** (strict): `"170"` for `height_cm` is rejected, `170` is accepted.
- **Unknown keys are rejected at every level**, so a typo or an extra field never reaches the database. `due_date` is never accepted: the server works it out from `pregnancy_weeks` (weeks given, today plus the weeks left to 40) and keeps the stored date when the same weeks are sent again.
- Ranges: `birth_year` 1900 to this year; `height_cm` 50 to 250; `weight_kg` 10 to 300; `waist_cm` 40 to 200; `pregnancy_weeks` 1 to 42; `menopause_age` 20 to 70; alcohol `days_per_week` 0 to 7; blood pressure systolic 60 to 260, diastolic 30 to 160 and lower than the systolic value; `readings.sugar.fasting_mg_dl` 20 to 900; `hba1c` 3 to 20; `readings.cholesterol.total_mg_dl` 50 to 1000 (readings are stored in mg/dL and %; the app converts mmol/L).
- Yes/no items (including `medicines.*.status` and `allergies.*.status`) accept `yes`, `no`, `not_sure`; free text is limited to 120 characters; reading dates must be `Y-m-d` and not in the future.
- The error message names the field, never the value that was sent.

## 11. Diagnostics (public)

### GET `/test`

**200** `{"message":"API is working!"}`

> The former public debug endpoint `POST /test-register`, which echoed request data back, was removed on 2026-11-20.
