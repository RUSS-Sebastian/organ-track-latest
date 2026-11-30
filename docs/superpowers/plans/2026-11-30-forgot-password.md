# Forgot Password Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a user who forgot their password get a reset link by email and set a new password, in English and Burmese.

**Architecture:** Laravel's built-in password broker (`Illuminate\Support\Facades\Password`) stores hashed tokens in a new standard `password_reset_tokens` table. Two public JSON endpoints (`POST /api/forgot-password`, `POST /api/reset-password`) sit behind a thin controller and a `PasswordResetService`. The email links to a new SPA page, `/reset-password`, which posts the token and new password back.

**Tech Stack:** Laravel 12, PHPUnit, React 19, React Router 7, Tailwind 4, `node:test`.

**Spec:** No separate spec. The design below was agreed with the owner on 2026-11-30: use the standard Laravel table (owner approved the new table), and follow [PROJECT_ANALYSIS_AND_ROADMAP.md §3.3](../../PROJECT_ANALYSIS_AND_ROADMAP.md).

## Design decisions

| Topic | Decision |
|---|---|
| Token storage | New table `password_reset_tokens` (`email` string primary key, `token` string, `created_at` timestamp nullable). The migration skips itself if the table exists |
| Link lifetime | 60 minutes; broker throttle 60 s between links (`config/auth.php` defaults, unchanged) |
| Request response | Always **200** `{"message":"If an account exists for that email, we have sent instructions to reset the password."}`: unknown email, Google-only account, broker throttle and mail failure all get it |
| Google-only account (`password === null`) | No token. Send `GoogleAccountPasswordNotification` ("this account signs in with Google"). Reset never gives a Google-only account a password |
| Unverified account | Allowed. A successful reset proves the user owns the email, so it marks `email_verified_at` |
| Successful reset | Hash the new password, rotate `remember_token`, delete **all** the user's API tokens, fire `PasswordReset`. No token is issued; the SPA sends the user to `/login` |
| Invalid, expired, reused or wrong-email token | **422** `{"message":"This reset link is invalid or has expired.","code":"invalid_token"}`. The response doesn't say which |
| Password rules | Same as `ChangePasswordRequest`: min 8, confirmed, upper, lower, digit, one of `@$!%*?&`. One shared source (Task 3) |
| Email link | `{FRONTEND_URL}/reset-password?token=<token>&email=<urlencoded email>`, plus `&lang=my` when `language_preference` is `Bur` |

## Global Constraints

- PHP ^8.2, Laravel 12; no new Composer or npm packages.
- Every new UI string exists in English (`en`) and Burmese (`my`) in `organ-track-fe/src/components/auth/authText.js`.
- Frontend API calls go through `src/api/axios.js` only. No hand-added `Authorization` headers.
- Controllers stay thin: logic in `app/Services/`, validation in `app/Http/Requests/`.
- Log mail failures with the exception **class only**, never the message (it can contain addresses or credentials).
- Emails are trimmed and lower-cased before lookup, matching `AuthController::register` and `EmailVerificationService::resendByEmail`.
- UI rules from `GEMINI.md`: 48px+ tap targets, works from 360px wide, Burmese line height, respects `prefers-reduced-motion`, reuses `FormControls.jsx` and `styles.js`.
- Work on branch `feature/forgot-password` from `develop`. Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Backend test command: `cd organ-track-be && APP_URL=http://localhost php artisan test` (the local `.env` `APP_URL` breaks 4 Google tests).

## Review Focus

1. **Plus sign in the email** (`name+test@gmail.com`): the link must URL-encode it, or the reset page sends `name test@gmail.com` and fails. Test in Task 2 and Task 4.
2. **Mixed case or spaces** (`  Hla@Example.COM `) in either form must find the account. Test in Task 2 and Task 3.
3. **A second link replaces the first:** after requesting twice, only the newest token works. Test in Task 3.
4. **Reset while logged in on other devices:** every device is logged out. Test in Task 3.
5. **Second request within 60 s** (broker throttle) still returns the same 200, not an error that reveals the account exists. Test in Task 2.

---

### Task 1: Reset token table

**Files:**
- Create: `organ-track-be/database/migrations/2026_11_30_000000_create_password_reset_tokens_table.php`
- Test: `organ-track-be/tests/Feature/PasswordResetTest.php`
- Modify: `docs/DATABASE_SCHEMA.md` (table list row, marked ❌ **pending** in the live DB as for `health_profiles`; remove `password_reset_tokens` from the "There is no `sessions` or `password_reset_tokens` table" sentence)

**Interfaces:**
- Produces: table `password_reset_tokens(email PK, token, created_at)`, the name `config('auth.passwords.users.table')` already expects.

- [ ] **Step 1: Create the branch**

Run: `git switch develop && git pull --ff-only && git switch -c feature/forgot-password`
Expected: `Switched to a new branch 'feature/forgot-password'`

- [ ] **Step 2: Write the failing test**

```php
public function test_password_reset_tokens_table_exists_with_expected_columns(): void
{
    $this->assertTrue(Schema::hasTable('password_reset_tokens'));
    $this->assertTrue(Schema::hasColumns('password_reset_tokens', ['email', 'token', 'created_at']));
}
```

- [ ] **Step 3: Run it to verify it fails**

Run: `cd organ-track-be && php artisan test --filter=test_password_reset_tokens_table_exists`
Expected: FAIL, `Failed asserting that false is true.`

- [ ] **Step 4: Write the migration**

`up()` returns early when `Schema::hasTable('password_reset_tokens')`, the same pattern and comment as `0001_01_01_000000_create_users_table.php`. Otherwise it creates the table with Laravel's standard columns: `string('email')->primary()`, `string('token')`, `timestamp('created_at')->nullable()`. `down()` uses `dropIfExists`.

- [ ] **Step 5: Run it to verify it passes**

Run: `cd organ-track-be && php artisan test --filter=test_password_reset_tokens_table_exists`
Expected: PASS

- [ ] **Step 6: Update `docs/DATABASE_SCHEMA.md` and commit**

```bash
git add organ-track-be/database/migrations/2026_11_30_000000_create_password_reset_tokens_table.php organ-track-be/tests/Feature/PasswordResetTest.php docs/DATABASE_SCHEMA.md
git commit -m "feat: add password_reset_tokens table"
```

---

### Task 2: Request a reset link

**Files:**
- Create: `organ-track-be/app/Notifications/ResetPasswordNotification.php`
- Create: `organ-track-be/app/Notifications/GoogleAccountPasswordNotification.php`
- Create: `organ-track-be/app/Services/PasswordResetService.php`
- Create: `organ-track-be/app/Http/Requests/ForgotPasswordRequest.php`
- Create: `organ-track-be/app/Http/Controllers/Auth/PasswordResetController.php`
- Modify: `organ-track-be/app/Models/User.php` (add `sendPasswordResetNotification`)
- Modify: `organ-track-be/app/Providers/AppServiceProvider.php` (limiter `password-email`)
- Modify: `organ-track-be/routes/api.php`
- Modify: `docs/API_DOCUMENTATION.md` (endpoint table row and a `### POST /forgot-password` section, in the style of `### POST /email/verification-notification`)
- Test: `organ-track-be/tests/Feature/PasswordResetTest.php`

**Interfaces:**
- Consumes: the Task 1 table.
- Produces:
  - `ResetPasswordNotification::__construct(public string $token)`, `public const EXPIRY_MINUTES = 60`, `resetUrl(object $notifiable): string`
  - `GoogleAccountPasswordNotification` (no constructor arguments)
  - `PasswordResetService::sendLink(string $email): void`
  - `PasswordResetController::sendLink(ForgotPasswordRequest $request, PasswordResetService $resets): JsonResponse`
  - Route `POST /api/forgot-password`, middleware `throttle:password-email`
  - `PasswordResetController::GENERIC_MESSAGE = 'If an account exists for that email, we have sent instructions to reset the password.'`

- [ ] **Step 1: Write the failing tests**

Add to `PasswordResetTest` (use `Notification::fake()` unless stated):

```php
public function test_forgot_password_sends_a_reset_link_with_a_uniform_response(): void
{
    $user = User::factory()->create(['email' => 'hla@example.com']);

    $this->postJson('/api/forgot-password', ['email' => '  HLA@Example.com '])
        ->assertOk()
        ->assertExactJson(['message' => PasswordResetController::GENERIC_MESSAGE]);

    Notification::assertSentTo($user, ResetPasswordNotification::class, function ($n) use ($user) {
        $url = $n->toMail($user)->actionUrl;
        $this->assertStringStartsWith(FrontendUrl::to('/reset-password?token='), $url);
        $this->assertStringContainsString('email='.urlencode('hla@example.com'), $url);
        $this->assertStringNotContainsString('lang=my', $url);
        return true;
    });
    $this->assertDatabaseHas('password_reset_tokens', ['email' => 'hla@example.com']);
}

public function test_forgot_password_link_encodes_plus_sign_and_keeps_burmese(): void
// user email 'name+test@example.com', language_preference 'Bur':
// actionUrl contains 'email=name%2Btest%40example.com' and '&lang=my'

public function test_forgot_password_for_unknown_email_sends_nothing_and_answers_the_same(): void
// 200 + exact GENERIC_MESSAGE; Notification::assertNothingSent()

public function test_forgot_password_for_google_only_account_sends_google_notice_and_no_token(): void
// User::factory()->create(['password' => null, 'google_id' => 'g-1']):
// 200 + GENERIC_MESSAGE; assertSentTo(GoogleAccountPasswordNotification);
// assertNotSentTo(ResetPasswordNotification); assertDatabaseMissing('password_reset_tokens', ['email' => ...])

public function test_second_request_within_a_minute_still_answers_the_same(): void
// two posts for the same user: both 200 + GENERIC_MESSAGE; assertSentToTimes(ResetPasswordNotification, 1)

public function test_forgot_password_keeps_the_uniform_response_when_the_email_fails(): void
// no Notification::fake(); Notification::shouldReceive('send')->once()->andThrow(new \RuntimeException('SMTP down'));
// 200 + GENERIC_MESSAGE

public function test_forgot_password_is_rate_limited_after_3_attempts_per_minute_per_email(): void
// 3 posts 200, the 4th 429

public function test_forgot_password_rejects_non_string_email_with_422(): void
// ['email' => ['x@example.com']] → 422 with validation error 'email'
```

- [ ] **Step 2: Run them to verify they fail**

Run: `cd organ-track-be && APP_URL=http://localhost php artisan test --filter=PasswordResetTest`
Expected: the new tests FAIL with 404 on `/api/forgot-password`.

- [ ] **Step 3: Write both notifications**

Same structure as `VerifyEmailNotification` (mail only, bilingual lines, same salutation). `resetUrl()` returns `FrontendUrl::to('/reset-password?'.http_build_query($params))`, with `$params = ['token' => $this->token, 'email' => $notifiable->getEmailForPasswordReset()]`, plus `'lang' => 'my'` for `Bur` users. `http_build_query` gives the `%2B` encoding the test needs.

`ResetPasswordNotification` copy:
- subject: `Reset your OrganTRACK password / သင့် OrganTRACK စကားဝှက်ကို ပြန်သတ်မှတ်ပါ`
- lines: `We received a request to reset the password for your OrganTRACK account.` / `သင့် OrganTRACK အကောင့်၏ စကားဝှက်ကို ပြန်သတ်မှတ်ရန် တောင်းဆိုချက် လက်ခံရရှိပါသည်။`
- action: `Reset Password / စကားဝှက် ပြန်သတ်မှတ်ရန်`
- lines: `This link expires in 60 minutes. / ဤလင့်ခ်သည် မိနစ် ၆၀ အတွင်း သက်တမ်းကုန်ဆုံးပါမည်။` and `If you did not ask to reset your password, you can ignore this email. Your password will not change.`

`GoogleAccountPasswordNotification` copy:
- subject: `Your OrganTRACK account uses Google / သင့် OrganTRACK အကောင့်သည် Google ဖြင့် ဝင်ပါသည်`
- lines: `Your account signs in with Google, so it has no password to reset.` / `သင့်အကောင့်သည် Google ဖြင့် ဝင်ရောက်သောကြောင့် ပြန်သတ်မှတ်ရန် စကားဝှက် မရှိပါ။`
- action: `Continue with Google / Google ဖြင့် ဆက်လုပ်ရန်`, linking to `FrontendUrl::to('/login')`
- line: `If you did not ask for this, you can ignore this email.`

The Burmese copy needs a native speaker's check before release.

- [ ] **Step 4: Add `User::sendPasswordResetNotification($token): void`**

It calls `$this->notify(new ResetPasswordNotification($token))`, next to `sendEmailVerificationNotification`.

- [ ] **Step 5: Write `PasswordResetService::sendLink(string $email): void`**

1. Normalise with `Str::lower(trim($email))` and look up the user with `whereRaw('LOWER(email) = ?')`, as `resendByEmail` does. No user → return.
2. `password === null` → notify `GoogleAccountPasswordNotification` and return.
3. Otherwise call `Password::sendResetLink(['email' => $user->email])` and ignore the status, so `RESET_THROTTLED` stays silent.
4. Wrap steps 2–3 in `try/catch (\Throwable)`. Log `Log::error('Password reset email failed', ['user_id' => ..., 'exception' => $e::class])`.

- [ ] **Step 6: Add the request, controller, limiter and route**

- `ForgotPasswordRequest::rules()`: `['email' => ['required', 'string', 'email']]`
- The controller calls the service and returns `response()->json(['message' => self::GENERIC_MESSAGE])`.
- The limiter `password-email` is a copy of `verification-resend`: `[Limit::perMinute(3)->by(ip|email), Limit::perMinute(15)->by(ip)]`.
- Add the route under the existing public auth routes in `routes/api.php`.

- [ ] **Step 7: Run the tests to verify they pass**

Run: `cd organ-track-be && APP_URL=http://localhost php artisan test --filter=PasswordResetTest`
Expected: all PASS

- [ ] **Step 8: Update `docs/API_DOCUMENTATION.md` and commit**

```bash
git add organ-track-be/app organ-track-be/routes/api.php organ-track-be/tests/Feature/PasswordResetTest.php docs/API_DOCUMENTATION.md
git commit -m "feat: send password reset links by email"
```

---

### Task 3: Reset the password

**Files:**
- Create: `organ-track-be/app/Support/PasswordRules.php`
- Create: `organ-track-be/app/Http/Requests/ResetPasswordRequest.php`
- Modify: `organ-track-be/app/Http/Requests/ChangePasswordRequest.php` (use `PasswordRules`)
- Modify: `organ-track-be/app/Services/PasswordResetService.php`
- Modify: `organ-track-be/app/Http/Controllers/Auth/PasswordResetController.php`
- Modify: `organ-track-be/app/Providers/AppServiceProvider.php` (limiter `password-reset`)
- Modify: `organ-track-be/routes/api.php`
- Modify: `docs/API_DOCUMENTATION.md`, `docs/AUTHENTICATION_AND_AUTHORIZATION.md` (new "Password reset" subsection after registration)
- Test: `organ-track-be/tests/Feature/PasswordResetTest.php`

**Interfaces:**
- Consumes: `PasswordResetService` from Task 2.
- Produces:
  - `PasswordRules::strong(): array`: `['required', 'string', 'min:8', 'confirmed', 'regex:/[A-Z]/', 'regex:/[a-z]/', 'regex:/\d/', 'regex:/[@$!%*?&]/']`
  - `PasswordRules::MESSAGE_REGEX = 'The password must include uppercase, lowercase, a number, and a symbol (@$!%*?&).'`
  - `PasswordResetService::reset(string $email, string $token, string $password): bool`
  - `PasswordResetController::reset(ResetPasswordRequest $request, PasswordResetService $resets): JsonResponse`
  - Route `POST /api/reset-password`, middleware `throttle:password-reset`
  - 200 `{"message":"Password reset successfully. Please log in with your new password."}`; 422 `{"message":"This reset link is invalid or has expired.","code":"invalid_token"}`

- [ ] **Step 1: Write the failing tests**

Helper in the test class: `private function tokenFor(User $user): string` returns `Password::createToken($user)`. Password used: `'NewPass1!x'`.

```php
public function test_valid_token_resets_password_logs_out_everywhere_and_verifies_email(): void
{
    $user = User::factory()->unverified()->create(['email' => 'hla@example.com', 'password' => Hash::make('OldPass1!x')]);
    $user->createToken('phone');
    $user->createToken('laptop');

    $this->postJson('/api/reset-password', [
        'email' => ' HLA@example.com ', 'token' => $this->tokenFor($user),
        'password' => 'NewPass1!x', 'password_confirmation' => 'NewPass1!x',
    ])->assertOk()->assertJson(['message' => 'Password reset successfully. Please log in with your new password.']);

    $user->refresh();
    $this->assertTrue(Hash::check('NewPass1!x', $user->password));
    $this->assertSame(0, $user->tokens()->count());
    $this->assertTrue($user->hasVerifiedEmail());
    $this->assertDatabaseMissing('password_reset_tokens', ['email' => 'hla@example.com']);
    $this->postJson('/api/login', ['email' => 'hla@example.com', 'password' => 'OldPass1!x'])->assertStatus(401);
    $this->postJson('/api/login', ['email' => 'hla@example.com', 'password' => 'NewPass1!x'])->assertOk();
}

public function test_invalid_expired_or_reused_token_is_rejected_without_changing_password(): void
// three cases, each 422 + assertJson(['code' => 'invalid_token']) and the old password still works:
// 'wrong-token'; a valid token after $this->travel(61)->minutes(); the same token posted a second time after a success

public function test_only_the_newest_link_works_after_two_requests(): void
// $first = tokenFor($user); $second = tokenFor($user); post $first → 422 invalid_token; post $second → 200

public function test_token_for_another_email_is_rejected(): void
// token for user A posted with user B's email → 422 invalid_token; B's password unchanged

public function test_reset_rejects_weak_or_unconfirmed_passwords(): void
// 'weakpass' → 422 errors.password; 'NewPass1!x' with confirmation 'NewPass1!y' → 422 errors.password

public function test_reset_is_rate_limited_after_10_attempts_per_minute(): void
// 10 posts with 'wrong-token' → 422; the 11th → 429

public function test_google_only_account_cannot_get_a_password_through_reset(): void
// User password null: post any token → 422 invalid_token; password still null
```

- [ ] **Step 2: Run them to verify they fail**

Run: `cd organ-track-be && APP_URL=http://localhost php artisan test --filter=PasswordResetTest`
Expected: the new tests FAIL with 404 on `/api/reset-password`.

- [ ] **Step 3: Add `PasswordRules` and switch `ChangePasswordRequest` to it**

`ChangePasswordRequest::rules()` becomes `[...PasswordRules::strong(), 'different:current_password']` for the `password` key, and `messages()['password.regex']` uses `PasswordRules::MESSAGE_REGEX`.

Run: `cd organ-track-be && APP_URL=http://localhost php artisan test --filter=AuthSecurityTest`
Expected: PASS (no change in behaviour)

- [ ] **Step 4: Write `ResetPasswordRequest`**

Rules: `email` `['required', 'string', 'email']`, `token` `['required', 'string']`, `password` `PasswordRules::strong()`. Messages: `password.regex` → `PasswordRules::MESSAGE_REGEX`.

- [ ] **Step 5: Write `PasswordResetService::reset(string $email, string $token, string $password): bool`**

1. Look up the user with the same normalised query as `sendLink`. If there's no user, or `password === null`, return `false` (Google-only accounts never get a password here).
2. Call `Password::reset(['email' => $user->email, 'token' => $token, 'password' => $password], $callback)` and return `status === Password::PASSWORD_RESET`.
3. The callback runs inside `DB::transaction`. It sets `password` = `Hash::make`, `remember_token` = `Str::random(60)`, calls `markEmailAsVerified()` if not verified, saves, runs `$user->tokens()->delete()`, then `event(new PasswordReset($user))`.

- [ ] **Step 6: Add the controller action, limiter and route**

- On `true`, return 200 with the success message. On `false`, return 422 with the `invalid_token` body.
- The limiter `password-reset` is `Limit::perMinute(10)->by($request->ip())`.
- Add the route next to `/forgot-password`.

- [ ] **Step 7: Run the full backend suite**

Run: `cd organ-track-be && APP_URL=http://localhost php artisan test`
Expected: all PASS (302 existing tests plus the new ones)

- [ ] **Step 8: Update the docs and commit**

```bash
git add organ-track-be/app organ-track-be/routes/api.php organ-track-be/tests/Feature/PasswordResetTest.php docs/API_DOCUMENTATION.md docs/AUTHENTICATION_AND_AUTHORIZATION.md
git commit -m "feat: reset password with an emailed token"
```

---

### Task 4: Frontend text and form logic

**Files:**
- Modify: `organ-track-fe/src/components/auth/authText.js`
- Create: `organ-track-fe/src/components/auth/resetPassword.js`
- Create: `organ-track-fe/src/components/auth/resetPassword.test.js`
- Modify: `organ-track-fe/src/components/auth/authText.test.js`

**Interfaces:**
- Consumes: the API contracts from Tasks 2–3.
- Produces:
  - `forgotText` keys: `pageTitle, title, subtitle, submit, sending, sent, cooldown, secondsShort, backToLogin, asideTitle, asidePoints` (`asidePoints` is an array of `{en, my}`, like `verifyText`)
  - `resetText` keys: `pageTitle, title, subtitle, newPassword, confirmPassword, submit, submitting, invalidTitle, invalidMessage, requestNewLink, mismatch, passwordWeak, passwordRequired, confirmRequired, asideTitle, asidePoints`
  - `loginText` new keys: `forgotLink` ("Forgot password?" / "စကားဝှက် မေ့နေပါသလား?"), `passwordReset` ("Your password has been reset. Please log in with your new password." / "သင့်စကားဝှက်ကို ပြန်သတ်မှတ်ပြီးပါပြီ။ စကားဝှက်အသစ်ဖြင့် အကောင့်ဝင်ပါ။")
  - `readResetLink(search: string): { token: string, email: string }` (missing values become `""`)
  - `validateResetForm({ password, confirm }): Record<string, string>` (keys from `resetText`)
  - `mapResetApiError(err): { fields: Record<string, string>, bannerKey: string }`

- [ ] **Step 1: Write the failing tests**

```js
// resetPassword.test.js
test("readResetLink decodes a plus sign in the email", () => {
  assert.deepEqual(readResetLink("?token=abc&email=name%2Btest%40example.com&lang=my"),
    { token: "abc", email: "name+test@example.com" });
  assert.deepEqual(readResetLink(""), { token: "", email: "" });
});

test("validateResetForm uses the shared password rules", () => {
  assert.deepEqual(validateResetForm({ password: "", confirm: "" }),
    { password: "passwordRequired", confirm: "confirmRequired" });
  assert.deepEqual(validateResetForm({ password: "weakpass", confirm: "weakpass" }), { password: "passwordWeak" });
  assert.deepEqual(validateResetForm({ password: "NewPass1!x", confirm: "NewPass1!y" }), { confirm: "mismatch" });
  assert.deepEqual(validateResetForm({ password: "NewPass1!x", confirm: "NewPass1!x" }), {});
});

test("mapResetApiError maps server answers to banner keys", () => {
  const res = (status, data = {}) => ({ response: { status, data } });
  assert.deepEqual(mapResetApiError(res(422, { code: "invalid_token" })), { fields: {}, bannerKey: "invalidLink" });
  assert.deepEqual(mapResetApiError(res(422, { errors: { password: ["x"] } })), { fields: { password: "passwordWeak" }, bannerKey: "checkFields" });
  assert.deepEqual(mapResetApiError(res(429)), { fields: {}, bannerKey: "tooMany" });
  assert.deepEqual(mapResetApiError({}), { fields: {}, bannerKey: "network" });
  assert.deepEqual(mapResetApiError(res(500)), { fields: {}, bannerKey: "somethingWrong" });
});
```

In `authText.test.js`, add a test that every listed key of `forgotText` and `resetText`, plus `loginText.forgotLink` and `loginText.passwordReset`, has non-empty `en` and `my`. Follow the existing verification-strings test.

- [ ] **Step 2: Run them to verify they fail**

Run: `cd organ-track-fe && node --test src/components/auth/resetPassword.test.js src/components/auth/authText.test.js`
Expected: FAIL, cannot find `./resetPassword.js` and missing keys.

- [ ] **Step 3: Implement**

- `validateResetForm` uses `PASSWORD_RULES` from `authText.js`.
- `bannerKey` values `tooMany`, `network`, `somethingWrong` and `checkFields` already exist in `common` or `registerText`. Check which object holds each, and add only the missing ones (`invalidLink`) to `resetText`.
- `readResetLink` uses `URLSearchParams`, which decodes `%2B` to `+`.

- [ ] **Step 4: Run them to verify they pass**

Run: `cd organ-track-fe && node --test src/components/auth/resetPassword.test.js src/components/auth/authText.test.js`
Expected: all pass

- [ ] **Step 5: Commit**

```bash
git add organ-track-fe/src/components/auth
git commit -m "feat: bilingual text and form logic for password reset"
```

---

### Task 5: Forgot and reset pages

**Files:**
- Create: `organ-track-fe/src/components/auth/PasswordChecklist.jsx` (moved out of `Register.jsx`)
- Modify: `organ-track-fe/src/pages/Register.jsx` (use `PasswordChecklist`)
- Create: `organ-track-fe/src/pages/ForgotPassword.jsx`
- Create: `organ-track-fe/src/pages/ResetPassword.jsx`
- Modify: `organ-track-fe/src/App.jsx` (public routes `/forgot-password`, `/reset-password`, next to `/verify-email`)
- Modify: `organ-track-fe/src/pages/Login.jsx`
- Modify: `docs/FEATURES_AND_USER_FLOWS.md` (new "Password reset" flow), `docs/PROJECT_OVERVIEW.md` (remove "Password reset" from "Not implemented"; add to the feature summary)

**Interfaces:**
- Consumes: Task 4 exports and the Task 2–3 endpoints.
- Produces: `PasswordChecklist({ password, lang, id }): JSX`, with the same markup and texts as the checklist now inline in `Register.jsx` (`registerText.rulesTitle`, `rules`, `ruleMet`, `ruleNotMet`).

- [ ] **Step 1: Extract `PasswordChecklist` and use it in `Register.jsx`**

Move the `#password-rules` block. `id` stays `password-rules` so `describedBy` keeps working.

Run: `cd organ-track-fe && npm run build`
Expected: `✓ built`. Register looks and works the same (checked in Step 6).

- [ ] **Step 2: Build `ForgotPassword.jsx`**

- Same layout and state pattern as `VerifyEmail.jsx`: `AuthLayout`, `TextField` email prefilled from `location.state?.email`, `EMAIL_PATTERN` check, and a 60 s cooldown after success.
- It calls `api.post("/forgot-password", { email })`. On 200 it shows `forgotText.sent` as a success `FormAlert` (the text is uniform and doesn't say an account exists). 429 shows `tooMany`, no response shows `network`, anything else shows `somethingWrong`.
- A "Back to log in" link passes `lang` and `email`.

- [ ] **Step 3: Build `ResetPassword.jsx`**

- It reads `readResetLink(location.search)`. If `token` or `email` is empty, it shows the invalid state: `resetText.invalidTitle`/`invalidMessage` and a link to `/forgot-password` (`requestNewLink`).
- Otherwise it shows a `PasswordField` for the new password with `PasswordChecklist`, and a `PasswordField` for the confirmation (`autoComplete="new-password"`). The email shows as read-only text.
- Submit runs `validateResetForm`, then `api.post("/reset-password", { email, token, password, password_confirmation })`.
- On 200 it calls `navigate("/login", { state: { lang, email, passwordReset: true }, replace: true })`. `replace` keeps the token out of the back button.
- On error it uses `mapResetApiError`. `invalidLink` switches to the invalid state. Typed passwords are kept on other errors.

- [ ] **Step 4: Update `Login.jsx`**

- Add a `Link` to `/forgot-password` (`loginText.forgotLink`, `state={{ lang, email: formData.email.trim() || undefined }}`), right-aligned under the password field, `min-h-12`.
- Show `<FormAlert tone="success">{t.passwordReset[lang]}</FormAlert>` when `location.state?.passwordReset`, the same way as `justRegistered`.

- [ ] **Step 5: Run the automated checks**

Run: `cd organ-track-fe && npm run build && npx eslint src/pages/ForgotPassword.jsx src/pages/ResetPassword.jsx src/pages/Login.jsx src/pages/Register.jsx src/components/auth && node --test src/components/auth/*.test.js`
Expected: `✓ built`, no ESLint output for these files, all node tests pass.

- [ ] **Step 6: Check it in the browser**

Start `php artisan serve`, `php artisan queue:work --timeout=300` and `npm run dev`. Run `php artisan migrate` once for Task 1. Then, in English and Burmese, at 375px and desktop width:
1. Register still shows the password checklist turning green.
2. Login → Forgot password? keeps the typed email → submit → success message and cooldown.
3. The email arrives (real Gmail account). Its link opens `/reset-password` in the right language.
4. A weak password shows the rules. A mismatch shows the confirm error. A valid password goes to Login with the success message. The new password logs in.
5. Opening the same link again shows the invalid state with "request a new link".
6. A Google-only account receives the "uses Google" email.

- [ ] **Step 7: Update the docs and commit**

```bash
git add organ-track-fe/src docs/FEATURES_AND_USER_FLOWS.md docs/PROJECT_OVERVIEW.md
git commit -m "feat: forgot and reset password pages"
```

- [ ] **Step 8: Final verification and handoff**

Run: `cd organ-track-be && APP_URL=http://localhost php artisan test` and `cd organ-track-fe && npm run build`
Expected: all tests pass and the build succeeds. Push `feature/forgot-password` and open a pull request into `develop`. Note in its description that the owner must run `php artisan migrate` on the live database and have the Burmese copy checked.
