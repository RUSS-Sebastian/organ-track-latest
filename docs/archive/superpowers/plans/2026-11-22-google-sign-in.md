# Google Sign-In and Login Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add "Continue with Google" next to email/password login, with a Finish sign-up page for new users, and harden login tokens and the built site.

**Architecture:** Laravel Socialite runs the OAuth authorization-code flow (state + PKCE) on two `web.php` routes. The callback finds, links or prepares the user and hands the SPA a 60-second one-time code; the SPA swaps it for the usual Sanctum token via `POST /api/auth/google/exchange` (or finishes sign-up via `/complete`). A shared `AuthTokenService` issues every token and keeps the newest 5 per user.

**Tech Stack:** Laravel 12 / PHP 8.2, Sanctum, `laravel/socialite`, PHPUnit (SQLite in-memory); React 19 + Vite 7, React Router 7, Tailwind 4, Axios.

**Spec:** `docs/superpowers/specs/2026-11-22-google-sign-in-design.md` (approved 2026-11-22). Read it before starting; section numbers below (§) refer to it.

## Global Constraints

- The live XAMPP DB `organ_track` (MariaDB, port 3307) is the schema source of truth. Every schema change is a migration that keeps migrations and live DB identical (constraint names, collations). Back up before migrating it.
- `users` collation is `utf8mb4_unicode_ci`; new unique index name: `users_google_id_unique`.
- Config only through `config()` (never `env()` in app code). Secrets only in `organ-track-be/.env`; `.env.example` gets empty keys. Never log or return the Google secret, tokens or one-time codes.
- Controllers stay thin: logic in `app/Services/`, input checks in `app/Http/Requests/`.
- Frontend calls go through `src/api/axios.js` only; never add `Authorization` headers by hand.
- Every new UI string exists in English and Burmese (`en` / `my` on auth pages; `Eng` / `Bur` from `user.language_preference` on logged-in pages).
- UI rules: responsive laptop → phone, light theme with medical green `#0b7a3e`, large readable text for older users, restrained motion.
- Values pinned by the spec: one-time code 60 s, single use; signup token 15 min; tokens live 7 days; keep the **5** newest tokens per user; throttle `10,1` on Google routes; scopes `openid email profile`; `sanctum:prune-expired --hours=24` daily.
- Account linking (§6.1): linking by email sets `google_id`, sets `password = NULL`, deletes **all** of that user's tokens, and reports `password_removed: true`.
- Google emails are lowercased before lookup and storage.
- Baseline: `php artisan test` → 63 passed. `npm run lint` already fails on old files; lint only the files you touch.
- Commit messages: plain imperative sentence (repo style, e.g. "Redesign the Home page"), ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Work on a new branch `feature/google-sign-in` created from `fix/quick-fixes`.

## Review Focus

1. **React StrictMode runs effects twice in dev** (`src/main.jsx` uses `<StrictMode>`): `/auth/google/done` must call `exchange` only once, or the second call gets 410 and shows an error after a successful login. → Task 6 Step 3 (ref guard) + Step 5 manual check.
2. **Email case:** Google may return `Aye@Gmail.com` for a user stored as `aye@gmail.com` (MariaDB matches case-insensitively, SQLite tests don't). → Task 3 test `test_link_matches_email_case_insensitively`.
3. **Callback without a session** (opened in another browser, session expired, bookmarked URL) must redirect with `google_error=expired`, never a 500. → Task 3 test `test_callback_without_session_state_redirects_expired`.
4. **Google email changed** for an already-linked `google_id`: log in by `google_id`, don't touch the stored email or password. → Task 3 test `test_known_google_id_logs_in_even_if_email_changed`.
5. **Double submit of Finish sign-up:** a second `complete` with the same token returns 410 and creates no second user. → Task 4 test `test_complete_cannot_be_used_twice`.

---

## File map

| File | Responsibility |
|---|---|
| `organ-track-be/database/migrations/2026_11_22_000000_add_google_id_to_users_table.php` | Add `google_id`, make `password` nullable |
| `organ-track-be/app/Services/AuthTokenService.php` | Issue a 7-day token, prune to newest 5, drop expired |
| `organ-track-be/app/Services/GoogleAuthService.php` | Find/link/prepare user, one-time codes, signup tokens |
| `organ-track-be/app/Http/Controllers/Auth/GoogleAuthController.php` | `redirect`, `callback`, `exchange`, `complete` (thin) |
| `organ-track-be/app/Http/Requests/CompleteGoogleSignupRequest.php` | Validate Finish sign-up |
| `organ-track-be/tests/Feature/AuthTokenTest.php`, `GoogleAuthTest.php`, `GoogleSignupTest.php` | Tests |
| `organ-track-fe/src/utils/completeLogin.js` | Save token + pending-report check, shared by Login and Google |
| `organ-track-fe/src/utils/inAppBrowser.js` | Detect Messenger/Facebook/Instagram in-app browsers |
| `organ-track-fe/src/components/auth/GoogleButton.jsx` | Our "Continue with Google" button / in-app warning |
| `organ-track-fe/src/pages/GoogleDone.jsx` | Code exchange + Finish sign-up form |
| `organ-track-fe/vite/cspPlugin.js` | Build-only CSP meta tag |

---

### Task 1: Database — `google_id` column and nullable password

**Files:**
- Create: `organ-track-be/database/migrations/2026_11_22_000000_add_google_id_to_users_table.php`
- Modify: `organ-track-be/app/Models/User.php` (`$hidden`, `$fillable`)
- Test: `organ-track-be/tests/Feature/GoogleAuthTest.php` (create; later tasks add to it)

**Interfaces:**
- Produces: `users.google_id` (`?string`, unique), `users.password` nullable; `User::$fillable` gains `google_id`; `User::$hidden` gains `google_id`.

- [ ] **Step 1: Create branch** — `git checkout -b feature/google-sign-in`

- [ ] **Step 2: Write the failing tests** in `GoogleAuthTest.php` (class uses `RefreshDatabase`):

```php
public function test_users_can_have_a_google_id_and_no_password(): void
{
    $user = User::factory()->create(['google_id' => 'g-1', 'password' => null]);
    $this->assertNull($user->fresh()->password);
    $this->assertSame('g-1', $user->fresh()->google_id);
}

public function test_google_id_is_unique(): void
{
    User::factory()->create(['google_id' => 'g-1']);
    $this->expectException(\Illuminate\Database\QueryException::class);
    User::factory()->create(['google_id' => 'g-1']);
}

public function test_google_id_is_hidden_from_json(): void
{
    $user = User::factory()->create(['google_id' => 'g-1']);
    $this->assertArrayNotHasKey('google_id', $user->toArray());
}
```

- [ ] **Step 3: Run** `php artisan test --filter=GoogleAuthTest` → FAIL (no `google_id` column).

- [ ] **Step 4: Write the migration.** `up()`: `$table->string('google_id')->nullable()->after('email')->unique('users_google_id_unique')`; `$table->string('password')->nullable()->change()`. Set `->collation('utf8mb4_unicode_ci')` on both columns **only when** `Schema::getConnection()->getDriverName()` is `mysql` or `mariadb` (SQLite rejects that collation). `down()`: drop the unique index and column, make `password` NOT NULL again (comment: only safe while no Google-only users exist).

- [ ] **Step 5: Update `User`**: add `google_id` to `$fillable` and `$hidden`.

- [ ] **Step 6: Run** `php artisan test` → 66 passed.

- [ ] **Step 7: Back up and migrate the live DB.**
  `C:/xampp/mysql/bin/mysqldump.exe -h127.0.0.1 -P3307 -uroot --single-transaction organ_track > "C:/Users/Swan Htet/Desktop/OrganTRACK-db-backups/organ_track_before_google_2026-11-22.sql"` (never inside the repo), then `php artisan migrate`.
  Verify: `SHOW CREATE TABLE users` shows `google_id varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL`, `password varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL`, `UNIQUE KEY users_google_id_unique`. User 20 still present.

- [ ] **Step 8: Commit** — "Add google_id to users and allow accounts without a password"

---

### Task 2: Token rule, password-less accounts, `/me` flags, pruning schedule

**Files:**
- Create: `organ-track-be/app/Services/AuthTokenService.php`
- Modify: `app/Http/Controllers/Api/AuthController.php` (`login`, `updateProfile`), `app/Http/Controllers/Api/MeController.php` (`me`), `routes/console.php`
- Test: `organ-track-be/tests/Feature/AuthTokenTest.php`

**Interfaces:**
- Produces: `AuthTokenService::issue(User $user): string` (plain-text token, name `api-token`, expires `now()->addDays(7)`); constants `MAX_TOKENS = 5`, `LIFETIME_DAYS = 7`. `/api/me` adds `google_connected: bool`, `has_password: bool`.

- [ ] **Step 1: Write the failing tests** in `AuthTokenTest.php`:

```php
public function test_a_sixth_login_deletes_the_oldest_token(): void
{
    $user = User::factory()->create();
    $tokens = collect(range(1, 6))->map(fn () =>
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])->json('token'));
    $this->assertSame(5, $user->tokens()->count());
    $this->assertFalse($user->tokens()->whereKey((int) explode('|', $tokens[0])[0])->exists());
}

public function test_login_deletes_the_users_expired_tokens(): void
{
    $user = User::factory()->create();
    $user->createToken('api-token', [], now()->subDay());
    $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])->assertOk();
    $this->assertSame(0, $user->tokens()->where('expires_at', '<', now())->count());
}

public function test_other_users_tokens_are_untouched(): void { /* 6 logins of A; B's 2 tokens remain */ }

public function test_password_login_fails_for_an_account_without_password(): void
{
    $user = User::factory()->create(['password' => null, 'google_id' => 'g-1']);
    $this->postJson('/api/login', ['email' => $user->email, 'password' => 'anything'])
        ->assertStatus(401)->assertJson(['message' => 'Invalid credentials']);
}

public function test_google_only_user_cannot_set_a_password_in_profile(): void
{
    $user = User::factory()->create(['password' => null, 'google_id' => 'g-1']);
    $this->actingAs($user)->putJson('/api/profile', ['password' => 'NewPass1!', 'password_confirmation' => 'NewPass1!'])
        ->assertStatus(422)->assertJsonPath('messages.password.0', 'This account signs in with Google.');
    $this->assertNull($user->fresh()->password);
}

public function test_me_reports_google_and_password_flags(): void
{
    $google = User::factory()->create(['password' => null, 'google_id' => 'g-1']);
    $this->actingAs($google)->getJson('/api/me')
        ->assertJson(['google_connected' => true, 'has_password' => false])->assertJsonMissingPath('google_id');
    $plain = User::factory()->create();
    $this->actingAs($plain)->getJson('/api/me')->assertJson(['google_connected' => false, 'has_password' => true]);
}

public function test_expired_tokens_are_pruned_daily(): void
{
    $this->artisan('schedule:list')->expectsOutputToContain('sanctum:prune-expired --hours=24')->assertSuccessful();
}
```

- [ ] **Step 2: Run** `php artisan test --filter=AuthTokenTest` → FAIL.

- [ ] **Step 3: Implement `AuthTokenService::issue(User $user): string`** — create the token, delete the user's tokens with `expires_at < now()`, then delete the user's tokens whose id is not among the newest `MAX_TOKENS` by id.

- [ ] **Step 4: Wire it in.** `AuthController::login`: reject when `! $user || $user->password === null || ! Hash::check(...)`; issue via `AuthTokenService` (inject in the method signature). `updateProfile`: when `password` is filled and `$user->password === null`, return 422 `{"error":"Validation failed","messages":{"password":["This account signs in with Google."]}}` (same shape as the existing handler). `MeController::me`: add `google_connected => $user->google_id !== null`, `has_password => $user->password !== null`. `routes/console.php`: `Schedule::command('sanctum:prune-expired --hours=24')->daily();`

- [ ] **Step 5: Run** `php artisan test` → all pass (existing `AuthSecurityTest` included).

- [ ] **Step 6: Commit** — "Keep the five newest login tokens and prune expired ones daily"

---

### Task 3: Socialite redirect and callback

**Files:**
- Create: `app/Services/GoogleAuthService.php`, `app/Http/Controllers/Auth/GoogleAuthController.php`
- Modify: `composer.json`/`composer.lock` (via composer), `config/services.php`, `config/app.php`, `routes/web.php`, `.env.example`
- Test: `tests/Feature/GoogleAuthTest.php`

**Interfaces:**
- Consumes: Task 1 columns.
- Produces:
  - `config('services.google')` = `client_id` ← `GOOGLE_CLIENT_ID`, `client_secret` ← `GOOGLE_CLIENT_SECRET`, `redirect` ← `GOOGLE_REDIRECT_URI` (default `http://localhost:8000/auth/google/callback`); `config('app.frontend_url')` ← `FRONTEND_URL` (default `http://localhost:5173`).
  - Routes (web group, `throttle:10,1`): `GET /auth/google/redirect` → `GoogleAuthController@redirect`; `GET /auth/google/callback` → `@callback`.
  - `GoogleAuthService::createLoginCode(\Laravel\Socialite\Contracts\User $googleUser, string $language): ?string` — `null` when Google's raw `email_verified` is not true. Otherwise resolves the user (§5.2: by `google_id`; else by lowercased email → link per §6.1; else nothing written) and stores a cache entry `google_code:{sha256(code)}` for 60 s holding `['user_id' => int, 'password_removed' => bool]` or `['signup' => ['google_id','name','email','language']]`. Code = `Str::random(48)`.
  - Redirect targets (all carry `&lang=en|my`): success `{frontend_url}/auth/google/done?code=…`; failures `{frontend_url}/login?google_error=cancelled|expired|unverified|failed`.
  - Session key `google_lang` holds `Eng`/`Bur` between redirect and callback (`?lang=my` → `Bur`, anything else → `Eng`).

- [ ] **Step 1: Install** — `composer require laravel/socialite`. Add the config entries above and empty `GOOGLE_CLIENT_ID=`, `GOOGLE_CLIENT_SECRET=`, `GOOGLE_REDIRECT_URI=http://localhost:8000/auth/google/callback`, `FRONTEND_URL=http://localhost:5173` to `.env.example`.

- [ ] **Step 2: Write the failing tests** (mock Socialite as `Socialite::shouldReceive('driver')->with('google')->andReturn($provider)` where `$provider` is a Mockery mock of `Laravel\Socialite\Two\GoogleProvider` with `enablePKCE()`/`scopes()` returning itself and `user()` returning `(new \Laravel\Socialite\Two\User)->setRaw(['email_verified' => true])->map(['id' => 'g-123', 'name' => 'Aye Aye', 'email' => 'aye@gmail.com'])`; a helper `codeFrom($response): string` parses `code` from the `Location` header):

```php
public function test_redirect_sends_the_user_to_google_with_state_and_pkce(): void
{   // real provider, fake config
    config(['services.google' => ['client_id' => 'cid', 'client_secret' => 'sec', 'redirect' => 'http://localhost/auth/google/callback']]);
    $res = $this->get('/auth/google/redirect?lang=my');
    $location = $res->headers->get('Location');
    $this->assertStringStartsWith('https://accounts.google.com/', $location);
    $this->assertStringContainsString('state=', $location);
    $this->assertStringContainsString('code_challenge=', $location);
    $this->assertStringContainsString('openid', urldecode($location));
    $this->assertSame('Bur', session('google_lang'));
}

public function test_cancel_at_google_redirects_cancelled(): void
{   // GET /auth/google/callback?error=access_denied
    // assertRedirect(frontend . '/login?google_error=cancelled&lang=en'); Socialite user() never called
}

public function test_bad_state_redirects_expired(): void
{   // real provider, withSession(['state' => 'good']) → ?state=bad&code=x → google_error=expired
}

public function test_callback_without_session_state_redirects_expired(): void
{   // real provider, no session → ?state=x&code=y → google_error=expired, status 302 (not 500)
}

public function test_unverified_google_email_redirects_unverified(): void
{   // raw email_verified false → google_error=unverified; no user, no cache code
}

public function test_new_google_user_gets_a_code_and_no_database_row(): void
{   // callback → Location starts with frontend . '/auth/google/done?code='; User::count() unchanged
}

public function test_known_google_id_logs_in_even_if_email_changed(): void
{   // existing user google_id g-123, email old@gmail.com, password null; Google returns new@gmail.com
    // code payload has that user_id; email stays old@gmail.com
}

public function test_existing_email_is_linked_password_removed_tokens_deleted(): void
{   // user aye@gmail.com with password + 2 tokens → google_id 'g-123', password null, tokens 0,
    // cached payload password_removed true
}

public function test_link_matches_email_case_insensitively(): void
{   // user aye@gmail.com; Google returns 'Aye@Gmail.com' → linked, no duplicate user
}
```

- [ ] **Step 3: Run** `php artisan test --filter=GoogleAuthTest` → new tests FAIL.

- [ ] **Step 4: Implement the service and controller.** `redirect`: store `google_lang`, return `Socialite::driver('google')->enablePKCE()->scopes(['openid','email','profile'])->redirect()`. `callback`: `error` query param → cancelled; `Socialite::driver('google')->enablePKCE()->user()` inside try — `InvalidStateException` → expired, any other `Throwable` → `report()` it and redirect `failed`; service `null` → unverified; else success redirect. Linking runs in a DB transaction. Map `lang` for the redirect from `google_lang` (`Bur` → `my`, else `en`).

- [ ] **Step 5: Run** `php artisan test` → all pass.

- [ ] **Step 6: Commit** — "Add Google redirect and callback with Socialite"

---

### Task 4: Code exchange and Finish sign-up endpoints

**Files:**
- Create: `app/Http/Requests/CompleteGoogleSignupRequest.php`
- Modify: `app/Services/GoogleAuthService.php`, `app/Http/Controllers/Auth/GoogleAuthController.php`, `routes/api.php`
- Test: `tests/Feature/GoogleSignupTest.php`

**Interfaces:**
- Consumes: `GoogleAuthService::createLoginCode()` cache payloads (Task 3); `AuthTokenService::issue()` (Task 2).
- Produces:
  - `POST /api/auth/google/exchange` `{code}` (public, `throttle:10,1`) → 200 `{status:"logged_in", user, token, password_removed}` or 200 `{status:"needs_signup", signup_token, name, email}`; unknown/expired/used → 410 `{message:"Sign-in expired. Please try again."}`; missing code → 422.
  - `POST /api/auth/google/complete` `{signup_token, gender: male|female, agree: accepted}` → 201 `{status:"logged_in", user, token, password_removed:false}`; expired/used token → 410 same message.
  - `GoogleAuthService::exchange(string $code): ?array`, `GoogleAuthService::completeSignup(string $signupToken, string $gender): ?array` (`null` → 410). Signup tokens: `Str::random(48)`, cache key `google_signup:{sha256}`, 15 min. Codes and signup tokens are read with `Cache::pull` (single use).
  - `completeSignup` re-checks by `google_id` / lowercased email: if a matching user appeared meanwhile, link it (same rule as Task 3) instead of creating a duplicate. New users get `language_preference` from the cached `language`.

- [ ] **Step 1: Write the failing tests** (seed codes through the real callback with the Task 3 Socialite mock, or call `createLoginCode` directly):

```php
public function test_exchange_logs_in_an_existing_user(): void
{   // status logged_in, token works on GET /api/me, password_removed false
}

public function test_exchange_reports_password_removed_after_linking(): void { /* password_removed true */ }

public function test_exchange_returns_needs_signup_for_new_user(): void
{   // status needs_signup, name 'Aye Aye', email 'aye@gmail.com', signup_token string; no user created
}

public function test_code_is_single_use(): void { /* second exchange → 410 */ }

public function test_code_expires_after_60_seconds(): void { /* $this->travel(61)->seconds() → 410 */ }

public function test_unknown_code_returns_410(): void {}

public function test_complete_creates_user_with_gender_language_and_token(): void
{   // lang=my path → user language_preference 'Bur', gender 'female', password null, google_id 'g-123', 201
}

public function test_complete_requires_gender_and_agreement(): void
{   // missing gender → 422 'gender'; agree false → 422 'agree'; token still usable afterwards
}

public function test_complete_cannot_be_used_twice(): void { /* second call 410, User count +1 only */ }

public function test_signup_token_expires_after_15_minutes(): void { /* travel(16)->minutes() → 410 */ }

public function test_exchange_and_complete_are_rate_limited(): void { /* 11th exchange in a minute → 429 */ }
```

- [ ] **Step 2: Run** `php artisan test --filter=GoogleSignupTest` → FAIL.

- [ ] **Step 3: Implement** the two service methods, the Form Request (`signup_token` required string, `gender` required `in:male,female`, `agree` `accepted`), the two controller actions and routes (outside the `auth:sanctum` group). A failed validation must not consume the signup token (validate before `Cache::pull`).

- [ ] **Step 4: Run** `php artisan test` → all pass.

- [ ] **Step 5: Commit** — "Add Google code exchange and Finish sign-up endpoints"

---

### Task 5: Frontend — Google button on Login and Register

**Files:**
- Create: `src/utils/completeLogin.js`, `src/utils/inAppBrowser.js`, `src/components/auth/GoogleButton.jsx`
- Modify: `src/api/axios.js`, `src/components/auth/authText.js`, `src/pages/Login.jsx`, `src/pages/Register.jsx`

**Interfaces:**
- Consumes: Task 3 routes and `google_error` values.
- Produces:
  - `export const API_ORIGIN` in `src/api/axios.js` = the axios `baseURL` with a trailing `/api` removed.
  - `CREDENTIAL_ENDPOINTS` gains `"/auth/google/exchange"`, `"/auth/google/complete"`.
  - `completeLogin(token: string, setToken: (t) => void): Promise<void>` — the token-save + `pendingReportId` check currently inline in `Login.jsx` `handleSubmit`; `Login.jsx` switches to it.
  - `isInAppBrowser(ua = navigator.userAgent): boolean` — true for `/FBAN|FBAV|FB_IAB|Instagram|Messenger/`.
  - `<GoogleButton lang="en|my" />` — full-width link to `${API_ORIGIN}/auth/google/redirect?lang=${lang}`, white background, 1px border, official multicolour Google "G" SVG inline, label from `googleText.button`; renders `FormAlert` with `googleText.inAppBrowser` instead of the link when `isInAppBrowser()`.
  - `export const googleText` in `authText.js` with `en`/`my` for: `button` ("Continue with Google"), `or` ("or"), `cancelled`, `expired`, `unverified`, `failed`, `inAppBrowser`, `googleHint` ("Signed up with Google? Use the Google button."), plus every Task 6 string. Burmese copy is written in the same plain register as the existing `common` strings.

- [ ] **Step 1: Implement** the utils, button, strings and `axios.js` changes.

- [ ] **Step 2: Login and Register.** Put `<GoogleButton>` above the form with a labelled "or" divider. Login: show `googleText[google_error]` from the query string in the existing `FormAlert` (unknown values → `failed`); show `googleText.googleHint` as a small line under the submit button. Register: button and divider only.

- [ ] **Step 3: Verify** — `npx eslint src/utils/completeLogin.js src/utils/inAppBrowser.js src/components/auth/GoogleButton.jsx src/api/axios.js src/components/auth/authText.js src/pages/Login.jsx src/pages/Register.jsx` → no new errors; `npm run build` → succeeds. Run the dev server, open `/login` and `/register` at 1280 px and 375 px in both languages: button readable, no horizontal scroll; `/login?google_error=cancelled` shows the message; normal email/password login still works.

- [ ] **Step 4: Commit** — "Add the Continue with Google button to Login and Register"

---

### Task 6: Frontend — `/auth/google/done` page and Home notice

**Files:**
- Create: `src/pages/GoogleDone.jsx`
- Modify: `src/App.jsx` (public route), `src/pages/Home.jsx` (notice + strings)

**Interfaces:**
- Consumes: Task 4 endpoints; `completeLogin`, `googleText`, `AuthLayout`, `FormAlert`, `initialAuthLang` (Task 5 / existing).
- Produces: route `/auth/google/done` (outside `Layout`, no `PrivateRoute`). After login it calls `navigate("/", { state: { googleLinked: true } })` when `password_removed` is true, else `navigate("/")`.

- [ ] **Step 1: States.** `loading` (spinner, "Signing you in…") → `signup` or `error`. `error` shows `googleText.expired` (410), `network`, or `failed`, with a button back to `/login?lang=…`.

- [ ] **Step 2: Finish sign-up form** inside `AuthLayout`: name and email from the response, shown read-only; gender choice using the same control and labels as `Register.jsx` (extract it to `src/components/auth/GenderChoice.jsx` if it is inline there, and use it in both); "I agree to the Terms" checkbox whose Terms link opens `/terms` in a new tab (`target="_blank" rel="noopener"`) so the form keeps its state; submit disabled while sending; field errors from 422; 410 → error state.

- [ ] **Step 3: Exchange once.** The effect that posts `exchange` is guarded by a `useRef` flag so StrictMode's second run does nothing (Review Focus 1). After reading `code`, replace the URL with `/auth/google/done` (`navigate(..., { replace: true })`) so the code doesn't stay in history.

- [ ] **Step 4: Home notice.** When `location.state?.googleLinked`, show a success `FormAlert` at the top of Home: "Your account is now connected to Google. From now on, sign in with the Google button." (and Burmese), dismissible, then clear the state with `navigate(".", { replace: true, state: null })`.

- [ ] **Step 5: Verify** — eslint on the changed files, `npm run build`. In dev (StrictMode on), with the backend running and a code created through the real flow or tinker, `/auth/google/done?code=…` logs in without showing an error, and the Network tab shows exactly one `exchange` request. Reload the page afterwards → expired message, not a crash. Check 375 px and both languages.

- [ ] **Step 6: Commit** — "Add the Google sign-in finish page"

---

### Task 7: Frontend — "Connected with Google" in Edit profile and Settings

**Files:**
- Modify: `src/pages/EditProfile.jsx`, `src/pages/Settings.jsx`, `src/components/settings/profileText.js`, `src/components/settings/settingsText.js`

**Interfaces:**
- Consumes: `user.google_connected`, `user.has_password` from `/me` (Task 2).

- [ ] **Step 1:** EditProfile: when `user.google_connected`, show a badge (Google "G" + "Connected with Google") in the profile card; when `!user.has_password`, don't render the password section at all and never send `password` fields. Settings: same badge next to the email (around line 101). Strings in both language files, `Eng`/`Bur`.

- [ ] **Step 2: Verify** — eslint on the changed files, `npm run build`. With a Google-only test user: no password section, badge visible; with Baby (password user): page unchanged.

- [ ] **Step 3: Commit** — "Show the Google connection in Edit profile and Settings"

---

### Task 8: Content-Security-Policy for the production build

**Files:**
- Create: `organ-track-fe/vite/cspPlugin.js`
- Modify: `organ-track-fe/vite.config.js`

**Interfaces:**
- Produces: `cspPlugin(apiOrigin: string)` — Vite plugin with `apply: "build"` whose `transformIndexHtml` inserts `<meta http-equiv="Content-Security-Policy" content="…">` as the first child of `<head>`. `vite.config.js` becomes `defineConfig(({ mode }) => …)`, reads `VITE_API_URL` with `loadEnv(mode, process.cwd(), "")` (default `http://127.0.0.1:8000/api`) and passes `new URL(url).origin`.

Policy (one deliberate change from the spec draft: `style-src` needs `'unsafe-inline'` because Font Awesome, `react-spinners` and `ReportInput.jsx` inject `<style>` tags at runtime; scripts stay strict, which is what protects the token):

```
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: {apiOrigin}; connect-src 'self' {apiOrigin}; object-src 'none'; base-uri 'self'; form-action 'self'
```

- [ ] **Step 1: Implement** the plugin and config change.

- [ ] **Step 2: Verify the build** — `npm run build`; `grep -c "Content-Security-Policy" dist/index.html` → `1`; `npm run dev` then view source of `/` → no CSP meta.

- [ ] **Step 3: Verify in the browser** — stop the dev server, `npx vite preview --port 5173` (CORS only allows 5173). Log in (email/password), open Home, Check-in, an organ page with a chart, the symptom checker and result, Settings, Edit profile with photo, and click "Continue with Google" (a link, so `form-action` doesn't apply). The console shows **no** CSP violation messages. If one appears, add the narrowest source that fixes it and note it in the commit message.

- [ ] **Step 4: Commit** — "Add a Content-Security-Policy to the production build"

---

### Task 9: Documentation, Google setup and end-to-end check

**Files:**
- Modify: `docs/AUTHENTICATION_AND_AUTHORIZATION.md`, `docs/API_DOCUMENTATION.md`, `docs/DATABASE_SCHEMA.md`, `docs/SETUP_AND_DEVELOPMENT.md`, `docs/FEATURES_AND_USER_FLOWS.md`, `docs/TESTING_GUIDE.md`, `CLAUDE.md`

- [ ] **Step 1: Docs.** Auth doc: Google flow (sequence diagram from spec §5.1), linking rule, token rule, CSP, updated security table. API doc: the four routes with bodies and status codes from Tasks 3–4, `/me` flags, `updateProfile` 422 case. Schema doc §4.1: `google_id`, nullable `password`. Setup doc: new env vars, Google Cloud steps (spec §7.4), `php artisan schedule:work` locally / cron in production, `vite preview --port 5173` for CSP checks. Features doc: Google sign-in flow and edge cases (spec §5.3). Testing doc: new test files and count. `CLAUDE.md`: add `GoogleAuthService`, `AuthTokenService` to the services list and the Google routes note.

- [ ] **Step 2: Owner does the Google Cloud setup** (spec §7.4) and fills `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` in `organ-track-be/.env` personally. Confirm with `php artisan tinker --execute="echo config('services.google.client_id') ? 'set' : 'missing';"` → `set` (never print the value).

- [ ] **Step 3: End-to-end on localhost** with the owner's Google test account: new user → Finish sign-up → Home; log out → Google again → straight to Home; cancel at Google → message on Login; Baby's password login still works; in both languages and at 375 px. Messenger in-app check: open `/login` with a user-agent containing `FBAV` (DevTools device toolbar → custom UA) → warning instead of button.

- [ ] **Step 4: Final checks** — `php artisan test` → all pass (63 + new); `npm run build` → succeeds.

- [ ] **Step 5: Commit** — "Document Google sign-in and login hardening"
