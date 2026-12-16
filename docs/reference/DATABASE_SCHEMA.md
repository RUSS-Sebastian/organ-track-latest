# Database Schema

> **Sources of truth used**
> 1. Migrations in `organ-track-be/database/migrations/`
> 2. Eloquent models in `organ-track-be/app/Models/`
> 3. The **live development database** (`organ_track` on MariaDB 10.4.32), inspected read-only with `SHOW CREATE TABLE` on 2026-11-20
>
> **The live database is the source of truth** (project owner's rule, 2026-11-20: only tables in the database are valid). Since 2026-11-20 the migrations reproduce it exactly: a fresh `php artisan migrate --seed` produced a schema identical to `organ_track` (`SHOW CREATE TABLE` diff of all 15 tables). See [§5](#5-migrations-vs-live-database).

---

## 1. Database technology

| Item | Value |
|---|---|
| Driver | `mysql` (`DB_CONNECTION=mysql` in the local `.env`) |
| Server (dev) | MariaDB 10.4.32, `127.0.0.1:3307`, database `organ_track` |
| Default when `DB_CONNECTION` is unset | `sqlite` (`config/database.php`); `.env.example` defaults to `mysql` (`organ_track`) since 2026-12-11 |
| Tests | SQLite in-memory (`phpunit.xml`) |
| Engine / charset | InnoDB, `utf8mb4` (`utf8mb4_general_ci` for `user_answers`, `health_reports`, `health_report_organs`, `organ_score_histories`; `utf8mb4_unicode_ci` for the rest). The migrations set the same collations |
| JSON columns | Stored by MariaDB as `LONGTEXT … CHECK (json_valid(...))` |
| ORM | Eloquent |

---

## 2. Table inventory

| Table | Purpose | Create migration? | In live DB? | Model | Rows (dev) |
|---|---|---|---|---|---|
| `users` | Accounts | ✅ | ✅ | `User` | 18 |
| `personal_access_tokens` | Sanctum API tokens | ✅ | ✅ | Sanctum | 12 |
| `organs` | 16 organ definitions | ✅ + `OrganSeeder` | ✅ | `Organ` | 16 |
| `questions` | Daily and symptom questions | ✅ + `QuestionSeeder` | ✅ | `Question` | 235 |
| `question_options` | Answer choices | ✅ + `QuestionSeeder` | ✅ | `QuestionOption` | 750 |
| `user_answers` | Submitted answers | ✅ | ✅ | `UserAnswer` | 1 398 |
| `ai_reports` | Symptom ("track") reports | ✅ | ✅ | `AiReport` | 7 |
| `health_reports` | One daily report per user per day | ✅ | ✅ | `HealthReport` | 18 |
| `health_report_organs` | Per-organ AI output of a daily report | ✅ | ✅ | `HealthReportOrgan` | 225 |
| `organ_score_histories` | Per-organ daily score time series | ✅ | ✅ | `OrganScoreHistory` | 1 635 |
| `health_profiles` | Optional personal health profile, one row per user (encrypted) | ✅ | ✅ | `HealthProfile` | — |
| `password_reset_tokens` | Forgot-password reset tokens, one row per email | ✅ | ✅ | — | — |
| `user_open_signs` | Serious warning signs, chronic trends, and fever watches kept open until the user saw a doctor or snoozed (30d) | ✅ | ✅ | `OpenSign` | — |
| `user_small_steps` | Active and past "One Small Step Today" habit goals and 7-day completion streaks | ✅ | ✅ | `SmallStep` | — |
| `user_caregiver_shares` | Revocable SHA-256-hashed caregiver weekly summary share links and view/expiry metadata | ✅ | ✅ | `CaregiverShare` | — |
| `jobs` | Queue | ✅ | ✅ | — | 0 |
| `failed_jobs` | Failed queue jobs | ✅ | ✅ | — | 1 |
| `cache`, `cache_locks` | Database cache store | ✅ | ✅ | — | 0 |
| `migrations` | Laravel migration log | framework | ✅ | — | 15 |
| `tracks` | Legacy symptom tracking (invalid) | ❌ removed 2026-11-20 | ❌ **absent** | — (removed) | — |
| `health_range_reports` | Date-range reports (removed 2026-12-05; future work) | ❌ | ❌ **absent** | — (removed) | — |

There is no `sessions` table (the users migration was trimmed from the Laravel default). See [SETUP_AND_DEVELOPMENT.md](../guides/SETUP_AND_DEVELOPMENT.md#8-common-setup-problems) for why this matters for `SESSION_DRIVER`.

---

## 3. Entity-relationship diagram (live schema)

```mermaid
erDiagram
    users ||--o{ personal_access_tokens : "tokenable (polymorphic)"
    users ||--o{ user_answers : answers
    users ||--o{ ai_reports : "symptom reports"
    users ||--o{ health_reports : "daily reports"
    users ||--o{ organ_score_histories : scores
    organs ||--o{ questions : "symptom questions"
    organs ||--o{ health_report_organs : "organ result"
    organs ||--o{ organ_score_histories : "organ score"
    questions ||--o{ question_options : options
    questions ||--o{ user_answers : "answered question"
    question_options ||--o{ user_answers : "chosen option"
    ai_reports ||--o{ user_answers : "answers behind a symptom report"
    health_reports ||--o{ health_report_organs : "15 organs"

    users {
        bigint id PK
        varchar name
        varchar email UK
        timestamp email_verified_at "nullable"
        varchar google_id "nullable, UK"
        enum gender "male|female"
        varchar password "nullable"
        varchar remember_token
        varchar image "nullable, legacy path on public disk"
        mediumtext avatar_data "nullable, persistent avatar data URI"
        enum language_preference "Eng|Bur, default Eng"
    }
    organs {
        bigint id PK
        varchar name
        enum gender "common|male|female"
    }
    questions {
        bigint id PK
        enum category_type "Daily|Symptom"
        bigint organ_id FK "nullable"
        text question_text_en
        text question_text_mm
        enum question_type "single|multiple"
        tinyint is_active
    }
    question_options {
        bigint id PK
        bigint question_id FK "nullable"
        text option_text_en
        text option_text_mm
        int score
        tinyint is_active
    }
    user_answers {
        bigint id PK
        bigint ai_report_id FK "nullable; NULL = daily answer"
        bigint user_id FK
        bigint question_id FK
        bigint option_id FK
        datetime answered_date
    }
    ai_reports {
        bigint id PK
        bigint user_id FK
        datetime answered_date
        json ai_response
        varchar report_name "nullable"
    }
    health_reports {
        bigint id PK
        bigint user_id FK
        date report_date
        varchar status "pending|processing|completed|failed"
        json job_params "nullable"
    }
    health_report_organs {
        bigint id PK
        bigint health_report_id FK
        bigint organ_id FK
        json ai_response
    }
    organ_score_histories {
        bigint id PK
        bigint user_id FK
        bigint organ_id FK
        date report_date
        int score
    }
    personal_access_tokens {
        bigint id PK
        varchar tokenable_type
        bigint tokenable_id
        text name
        varchar token UK "SHA-256 hash"
        text abilities
        timestamp expires_at
    }
```

`created_at` / `updated_at` exist on every application table and are omitted from the diagram.

---

## 4. Table details (live schema)

Type notation follows MariaDB. Every table has `id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY` unless noted.

### 4.1 `users`

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `name` | varchar(255) | no | | |
| `email` | varchar(255) | no | | **Unique** `users_email_unique` |
| `email_verified_at` | timestamp | yes | NULL | When the user verified their email. Added 2026-11-26 (`add_email_verified_at_to_users_table`, applied on dev DB; backfills existing users so they are not locked out). Set automatically on Google sign-up/linking |
| `google_id` | varchar(255) | yes | NULL | Google account id (`sub`); **unique** `users_google_id_unique`, collation `utf8mb4_unicode_ci`; hidden from JSON. Added 2026-11-22 (`add_google_id_to_users_table`) |
| `gender` | enum('male','female') | no | | Selects the gender-specific organ |
| `password` | varchar(255) | yes | NULL | bcrypt hash; hidden from JSON. `NULL` for accounts that sign in with Google only (nullable since 2026-11-22) |
| `remember_token` | varchar(100) | yes | NULL | Hidden from JSON |
| `image` | varchar(255) | yes | NULL | Legacy relative path on `public` disk (cleared on new uploads) |
| `avatar_data` | mediumtext | yes | NULL | Persistent resized avatar `data:image/...;base64,…` URI (hidden from raw model JSON; exposed via `User::avatarUrl()`). Added 2026-12-16 (`2026_12_16_000001_add_avatar_data_to_users_table`) |
| `language_preference` | enum('Eng','Bur') | no | `'Eng'` | Not in `User::$fillable` (set by direct assignment) |
| `day_reset_hour` | tinyint unsigned | no | `0` | Check-in day reset hour (`0–23`, e.g. `0`, `4`, `6`, `12` for night-shift workers). Added 2026-12-10 (`2026_12_10_000004_add_preferences_to_users_table`) |
| `privacy_mask_default` | tinyint(1) | no | `0` | Whether shared-phone Privacy Mask starts ON for this user across devices. Added 2026-12-10 (`2026_12_10_000004_add_preferences_to_users_table`) |
| `created_at`, `updated_at` | timestamp | yes | NULL | |

`User` implements `MustVerifyEmail` and casts `email_verified_at` to `datetime`.

### 4.2 `personal_access_tokens` (Laravel Sanctum)

Standard Sanctum table: `tokenable_type` + `tokenable_id` (index), `name`, `token` varchar(64) **unique** (SHA-256 of the secret part), `abilities`, `last_used_at`, `expires_at` (index). Matches its migration.

In the dev data, token #1 (user 1, `test@example.com`, created 2026-03-05) has `abilities = ["*"]` and **no `expires_at`**, so it never expires. Every later token has an empty ability list and a 7-day expiry.

### 4.3 `organs`

| Column | Type | Notes |
|---|---|---|
| `name` | varchar(255) | Not unique (no constraint) |
| `gender` | enum('common','male','female') | |

Seeded by `OrganSeeder` from `database/seeders/data/organs.json`, with fixed IDs:

| ID | Organ | Gender | | ID | Organ | Gender |
|---|---|---|---|---|---|---|
| 1 | Heart | common | | 11 | Skin | common |
| 2 | Brain | common | | 12 | Bladder | common |
| 3 | Lungs | common | | 13 | Blood Vessels | common |
| 4 | Liver | common | | 14 | Bone | common |
| 5 | Kidney | common | | 15 | Prostate | male |
| 6 | Stomach | common | | 16 | Uterus | female |
| 7 | Muscles | common | | 17 | Mouth & Teeth | common |
| 8 | Intestine | common | | 18 | Eyes | common |
| 9 | Gall Bladder | common | | 19 | Breasts | female |
| 10 | Pancreas | common | | | | |

> ⚠️ The backend reads these IDs from the table (`GenerateDailyHealthReportJob` matches organs by name), but the frontend still **hard-codes** them in `organ-track-fe/src/data/organ.js`, so they must not change. The seeder inserts rows with their explicit IDs and skips IDs that already exist, so running it again never duplicates or overwrites rows.

### 4.4 `questions`

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `category_type` | enum('Daily','Symptom') | no | | |
| `organ_id` | bigint unsigned | yes | | FK → `organs.id` **ON DELETE CASCADE** (live) |
| `gender` | enum('common','male','female') | no | `'common'` | Who is asked the question, same values as `organs.gender`. Daily questions 208, 214, 216 are `female`, 235 is `male`, all others `common`. Added 2026-11-23 (`add_gender_to_questions_table`); see the note below the options table |
| `question_text_en` / `question_text_mm` | text | no | | English / Burmese |
| `question_type` | enum('single','multiple','number') | no | | Old rows are all `single`. `number` (a typed number) was added by `add_check_in_columns` (2026-12-07) |
| `code` | varchar(32) | yes | | Unique (`questions_code_unique`). The check-in v3 questions carry their bank code, e.g. `ACT-SLEEP-01`; the 235 old rows stay NULL. Added 2026-12-07 |
| `config` | JSON | yes | | Check-in v3 settings: `cadence_days`, `priority`, `eligible_if`, `number {unit,min,max,step}`, `exclusive`, `private`, `sensitive`, `skippable`, `option_gender`, `option_requires`, `option_areas`. NULL on old rows |
| `is_active` | tinyint(1) | no | 1 | Inactive questions are not served |

**Check-in v3 questions (2026-12-07).** `CheckInQuestionSeeder` adds the 68 bank entries as `category_type = 'Daily'` rows with a `code` (31 active, 37 switched off until Phase 2) and switches the 62 old daily questions (IDs 174–235) off. Nothing is deleted. See `docs/archive/superpowers/specs/2026-12-06-question-delivery-v3-design.md`.

### 4.5 `question_options`

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `question_id` | bigint unsigned | yes | | FK → `questions.id` ON DELETE SET NULL |
| `option_text_en` / `option_text_mm` | text | no | | |
| `score` | int | no | | 0–3 in dev data; **not used by application logic** and not returned by the questions API |
| `is_active` | tinyint(1) | no | 1 | Inactive options are not served by the questions API or accepted on daily submit (since 2026-11-23). Options 748–750 ("I am Male") are switched off |
| `option_no` | tinyint unsigned | yes | | The option's number in the question bank (`GATE-TOB-01` option 3 = "Now"). NULL on old rows |
| `warning_level` | varchar(20) | yes | | `emergency_now`, `urgent_today`, `within_2_days`, `within_2_weeks`, `see_soon` or `watch`. Used only by the warning-signs question; never sent to the client before submit |
| `meaning` | text | yes | | The bank's "meaning" note. Not sent to the client |

**Gender-specific daily questions (2026-11-23).** A male user is asked 59 daily questions (`common` + `male`) and a female user 61 (`common` + `female`); the 62 active daily questions in total are unchanged. The three "I am Male" options (748, 749, 750) on questions 208, 214 and 216 were switched off, not deleted, because past answers point to them. The migration `add_gender_to_questions_table` adds the column and also updates existing rows, so it works on the hand-built dev database; `questions.json` and `question_options.json` carry the same values for fresh databases. Past answers of either gender are kept.

Questions and options are seeded by `QuestionSeeder` from `database/seeders/data/questions.json` and `question_options.json` (exported from the dev database on 2026-11-20, IDs preserved). IDs 1–173 are symptom questions and 174–235 are daily questions.

**Possible data issues (copied into the seed files unchanged, not confirmed with the owner):**
- Questions 132–139 score "Yes" as 0 and "No" as 1, the reverse of the other questions.
- Option 621 "Less than 1 hour" belongs to the hand-washing question 200 and looks misplaced.
- Question 57 has no "No" option. Question 146 scores "Occasionally" as 0.
- All daily-question options (174–235) score 0.

### 4.6 `user_answers`

| Column | Type | Null | Notes |
|---|---|---|---|
| `ai_report_id` | bigint unsigned | yes | FK → `ai_reports.id` ON DELETE CASCADE. **NULL means a daily answer**; set means a symptom answer |
| `user_id` | bigint unsigned | no | FK → `users.id` ON DELETE CASCADE |
| `question_id` | bigint unsigned | no | FK → `questions.id` ON DELETE CASCADE |
| `option_id` | bigint unsigned | **yes** | FK → `question_options.id` ON DELETE CASCADE. NULL for a number answer or "Not sure" (nullable since 2026-12-07) |
| `answer_value` | varchar(32) | yes | A typed number (`question_type = 'number'`). Added 2026-12-07 |
| `answer_status` | varchar(16) | no | `answered` (default) or `unknown` ("Not sure"). Added 2026-12-07 |
| `answered_date` | datetime | no | Computed in the client's submitted timezone |

Indexes: one per FK column. There is no uniqueness, so the same question can be answered several times per day.

### 4.7 `ai_reports` (symptom reports, called "tracks" in the UI)

| Column | Type | Null | Notes |
|---|---|---|---|
| `user_id` | bigint unsigned | no | FK `fk_ai_reports_user` → `users.id` ON DELETE CASCADE |
| `answered_date` | datetime | no | |
| `ai_response` | JSON | no | `{risk_level, possible_indicators[], immediate_recommendations[], lifestyle_adjustments[], seek_medical_help_if[]}`, or `[]` when the AI failed. Cast to `array` |
| `report_name` | varchar(255) | yes | Default set by code to `Track - {id}` |

### 4.8 `health_reports` (daily reports)

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `user_id` | bigint unsigned | no | | FK `fk_user` → `users.id` ON DELETE CASCADE ON UPDATE CASCADE |
| `report_date` | date | no | | User-local date of submission |
| `status` | varchar(255) | no | `'pending'` | `pending` → `processing` → `completed` / `failed` (added by migration `2026_07_11_060748`) |
| `job_params` | JSON | yes | | `{formattedQA, prevScores, genderOrgan}` for retries (rows saved before 2026-11-20 also contain an unused `organMap`) (added by migration `2026_07_11_080258`). Not cast; written with `json_encode` |
| `note` | JSON | yes | | `{en, mm}`: the short AI note of the daily check-in, null when none (added by migration `2026_12_09_000001`, 2026-12-07). `job_params` also holds `warning`, the most urgent warning level shown, since then |
| `created_at` / `updated_at` | timestamp | no | `current_timestamp()` | |

**Unique** `unique_user_report (user_id, report_date)`: one daily report per user per day.

In the dev data, reports 1–6 (March 2026) have organ results but status `pending`: they were created before the `status` column existed and received its default.

### 4.8a `health_profiles` (optional personal health profile)

Created by `2026_11_24_000000_create_health_profiles_table`. **Not in the live `organ_track` database yet:** the table (and `health_reports.profile_snapshot`, §4.8) appear only after the owner backs up the database and runs `php artisan migrate`. Until then the profile endpoints cannot work on the live DB. Rules: [FEATURES_AND_USER_FLOWS.md §16](FEATURES_AND_USER_FLOWS.md#16-health-profile--implemented), privacy: [AUTHENTICATION_AND_AUTHORIZATION.md §11](AUTHENTICATION_AND_AUTHORIZATION.md#11-health-profile-privacy).

| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| `id` | bigint unsigned | no | auto | |
| `user_id` | bigint unsigned | no | | FK `health_profiles_user_id_foreign` → `users.id` ON DELETE CASCADE. **Unique** `health_profiles_user_id_unique`: one row per user |
| `consent` | tinyint(1) | no | `0` | "Use my health profile for advice". Off by default |
| `consent_at` | timestamp | yes | | Set when consent is turned on, cleared when it is turned off |
| `sections` | text | yes | | **Encrypted** (`encrypted:array` cast, Laravel `APP_KEY`). Holds `{section: {…answers}}` for the nine sections `body`, `conditions`, `medicines`, `operations`, `sex_health`, `allergies`, `lifestyle`, `family`, `readings`. Not queryable in SQL |
| `section_dates` | JSON | yes | | **Plain** `{section: "YYYY-MM-DD"}`: the day each step was last saved. Dates only, no health values |
| `reminder_dismissed_at` | timestamp | yes | | When the user last dismissed the Home reminder |
| `created_at` / `updated_at` | timestamp | yes | | |

The row is created on the first save, consent change or reminder dismissal. Charset `utf8mb4_unicode_ci` on MariaDB. `sections` is a `text` column because the encrypted value is not valid JSON.

`health_reports` gets one more column from the same migration:

| Column | Type | Null | Notes |
|---|---|---|---|
| `profile_snapshot` | text | yes | **Encrypted** (`encrypted:array`): `{summary, removed}`, the profile summary text and the removed organs as they were when the daily report was submitted. `null` when there is no profile or no consent. Read by the job, never put in the queue payload or `job_params`. Wiped (set to `null`) on all of the user's reports when consent is turned off or the profile is cleared |

> The migration skips each step if the table or column already exists. `down()` drops the column and the table, so only run `migrate:rollback` for this batch deliberately.

### 4.9 `health_report_organs`

| Column | Type | Null | Notes |
|---|---|---|---|
| `health_report_id` | bigint unsigned | no | FK → `health_reports.id` ON DELETE CASCADE |
| `organ_id` | bigint unsigned | no | FK → `organs.id` (no delete action, i.e. RESTRICT) |
| `ai_response` | JSON | yes | `{name, score, summary, positive_effects[], negative_effects[], identified_conditions[], recommendations[]}`. Cast to `array` |

No unique key on `(health_report_id, organ_id)`. Since 2026-11-20 the job writes these rows with `updateOrCreate` inside a transaction, so it no longer creates duplicates.

### 4.10 `organ_score_histories`

| Column | Type | Null | Notes |
|---|---|---|---|
| `user_id` | bigint unsigned | no | FK → `users.id` ON DELETE CASCADE |
| `organ_id` | bigint unsigned | no | FK → `organs.id` (RESTRICT) |
| `report_date` | date | no | |
| `score` | int | no | 0–100 by convention (not constrained) |

**Unique** `unique_user_organ_date (user_id, organ_id, report_date)`.

This table duplicates the `score` already stored inside `health_report_organs.ai_response`, in a form that is easy to query for charts and "latest score" lookups.

In the dev data, user 2 (January–March 2026, including dates after the rows were created) and user 15 (27 July–2 August 2026, scores 80–96 without matching reports) have rows that look hand-inserted for testing *(inferred from timestamps)*. Their charts do not reflect real check-ins.

### 4.10a `user_open_signs`

Created by `2026_12_08_000001_create_user_open_signs_table` (skipped if the table exists; `utf8mb4_unicode_ci` on MySQL/MariaDB), with `snoozed_until` added by `2026_12_10_000002_add_snoozed_until_to_user_open_signs_table`. One row per open sign.

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | bigint unsigned | no | PK |
| `user_id` | bigint unsigned | no | FK `user_open_signs_user_id_foreign` → `users.id` ON DELETE CASCADE. Index `user_open_signs_user_status_index` (`user_id`, `status`) |
| `sign_code` | varchar(32) | no | `SIGN-FEVER-01`, `SIGN-SCREEN-01#<no>`, `SCV2#<CHECK_ID>`, `SYMPTOM#<qId>#<optId>`, or chronic numeric code |
| `source` | varchar(24) | no | `check_in` (default) or `symptom_check`. Prevents `reconcileSameDay()` on daily revision from deleting `/track` v2 open signs. Added `2026_12_13_000002` |
| `symptom_check_id` | bigint unsigned | yes | FK `user_open_signs_symptom_check_id_foreign` → `symptom_checks.id` ON DELETE SET NULL. Added `2026_12_13_000002` |
| `status` | varchar(16) | no | `active` (open sign), `fever_watch`, `clinic_seen` (user saw a doctor), `resolved` (fever watch over). Default `active` |
| `opened_on`, `last_asked_on`, `fever_ended_on`, `resolved_on`, `snoozed_until` | date | `opened_on` no, others yes | `fever_ended_on` is the day the fever went away; `snoozed_until` hides snoozeable chronic signs for 30 days after doctor discussion |
| `created_at`, `updated_at` | timestamp | yes | |

### 4.10b `user_small_steps`

Created by `2026_12_10_000001_create_user_small_steps_table` (`utf8mb4_unicode_ci` on MySQL/MariaDB). Tracks each user's active **"One Small Step Today"** goal and 7-day completion history.

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | bigint unsigned | no | PK |
| `user_id` | bigint unsigned | no | FK `user_small_steps_user_id_foreign` → `users.id` ON DELETE CASCADE. Index (`user_id`, `status`) |
| `habit_code` | varchar(40) | yes | Bank code (e.g. `ACT-DRINK-02`) or `null` for custom steps |
| `title_en` | varchar(120) | no | English goal text |
| `title_mm` | varchar(180) | no | Burmese goal text |
| `status` | varchar(16) | no | `active` or `archived` |
| `started_on`, `last_checked_on` | date | `started_on` no | Dates tracking creation and most recent check-off |
| `last_outcome` | varchar(16) | yes | `done` or `not_today` |
| `streak_7d` | tinyint unsigned | no | Cached count of `done` days in the last 7 days |
| `recent_outcomes` | json | yes | Map of `{ "YYYY-MM-DD": "done"|"not_today" }` (trimmed to last 14 days) |
| `created_at`, `updated_at` | timestamp | yes | |

### 4.10c `user_caregiver_shares`

Created by `2026_12_10_000003_create_user_caregiver_shares_table` (`utf8mb4_unicode_ci` on MySQL/MariaDB). Stores hashed, revocable, expiring read-only caregiver/family share links (up to 5 active links per user; raw 48-hex-char tokens are returned once at creation and never persisted).

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | bigint unsigned | no | PK |
| `user_id` | bigint unsigned | no | FK `user_caregiver_shares_user_id_foreign` → `users.id` ON DELETE CASCADE. Composite index (`user_id`, `revoked_at`) |
| `token_hash` | char(64) | no | Unique SHA-256 hex digest of the raw share token |
| `label` | varchar(60) | no | Recipient label chosen by the user (e.g. `Daughter Su`) |
| `expires_at` | timestamp | yes | Nullable expiry timestamp (default +7 / +30 / +90 days on creation) |
| `revoked_at` | timestamp | yes | Non-null once the user revokes the link |
| `last_viewed_at` | timestamp | yes | Updated each time the public `/api/caregiver/view/{token}` endpoint serves the link |
| `created_at`, `updated_at` | timestamp | yes | |

### 4.10d `symptom_checks` (Symptom Check v2)

Created by `2026_12_13_000001_create_symptom_checks_table` (`utf8mb4_unicode_ci` on MySQL/MariaDB). Stores tap-only Symptom Check v2 episodes separately from daily habit answers (`user_answers`) and archived legacy v1 organ reports (`ai_reports`).

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | bigint unsigned | no | PK |
| `user_id` | bigint unsigned | no | FK `symptom_checks_user_id_foreign` → `users.id` ON DELETE CASCADE. Composite indexes (`user_id`, `checked_date`), (`user_id`, `status`) |
| `status` | varchar(16) | no | `active` (default) or `resolved` ("I saw a doctor") |
| `urgency_level` | varchar(24) | no | `emergency_now`, `urgent_today`, `within_2_days`, `within_2_weeks`, `see_soon`, or `watch` |
| `ai_status` | varchar(16) | no | `pending` (default), `ready`, or `failed` |
| `sensitive` | tinyint(1) | no | `1` when any chosen body area, topic, or check item is marked sensitive (Privacy Shield) |
| `title_en`, `title_mm` | varchar(160) / varchar(240) | no | Human-friendly EN/MM episode title |
| `primary_areas` | json | no | Array of up to 2 body area IDs |
| `checked_date` | date | no | User-local date of check |
| `checked_at` | timestamp | no | Check timestamp |
| `answers_snapshot` | json | no | Selected area IDs, topic IDs, checklist IDs, `"Not sure"` flags, and 3-tap context (`duration`, `severity`, `trend`). Never stores `HealthProfile` snapshots |
| `triage_result` | json | no | Deterministic action level, `warnings[]`, `modifier_reasons[]`, `safety_notices[]`, `watch_for[]`, `opens_fever_watch` |
| `ai_guidance` | json | yes | Cached `{ "en": {...}, "mm": {...} }` guidance written in user's active language + optional lazy translation |
| `open_sign_ids` | json | yes | Array of linked `user_open_signs.id` values |
| `saw_doctor_at` | timestamp | yes | Set when user marks `"I saw a doctor"` |
| `created_at`, `updated_at` | timestamp | yes | |

### 4.10e `user_emergency_contacts` (Saved Personal Emergency Numbers)

Created by `2026_12_13_000003_create_user_emergency_contacts_table` (`utf8mb4_unicode_ci` on MySQL/MariaDB). Stores up to 3 user-saved trusted emergency contacts (local Parahita team, family helper, or clinic) for quick display at the top of `/emergency`.

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | bigint unsigned | no | PK |
| `user_id` | bigint unsigned | no | FK `user_emergency_contacts_user_id_foreign` → `users.id` ON DELETE CASCADE. Index (`user_id`, `id`) |
| `label` | varchar(80) | no | Contact or charity team name |
| `phone` | varchar(24) | no | Strictly ASCII digits, optional `+`, spaces, and `-` only (no `*`, `#`, `,`, `;`) |
| `category` | varchar(24) | no | `charity` (default), `family`, or `clinic` |
| `note` | varchar(120) | yes | Optional township or landmark note |
| `created_at`, `updated_at` | timestamp | yes | |

### 4.11 Infrastructure tables

| Table | Notes |
|---|---|
| `jobs` | Laravel database queue (`queue` indexed) |
| `failed_jobs` | Failed jobs (`uuid` unique) |
| `cache`, `cache_locks` | `CACHE_STORE=database` |
| `password_reset_tokens` | Used by Laravel's password broker for forgot-password. Columns `email` (PK), `token` (hashed, never the plain token), `created_at`. Rows expire after 60 minutes (`config auth.passwords.users.expire`). Created by `2026_11_30_000000_create_password_reset_tokens_table`, **not yet run on the dev DB** (owner step). Flow: [AUTHENTICATION_AND_AUTHORIZATION.md](AUTHENTICATION_AND_AUTHORIZATION.md) "Password reset" |

### 4.12 Tables referenced but missing

| Table | Referenced by | State |
|---|---|---|
| `tracks` | Nothing (since 2026-11-20) | Declared invalid by the owner. Its migration, the `Track` model, `TrackFactory` and `GET /me/organs` were removed on 2026-11-20 |
| `health_range_reports` | Nothing (since 2026-12-05) | No migration, no table; the unused model was removed with the Report Store (see [FUTURE_WORK.md](../reviews/FUTURE_WORK.md#report-store-date-range-health-analysis)) |

---

## 5. Migrations vs. live database

**Origin (confirmed by the project owner):** the development database was **created directly in XAMPP** (MariaDB) and connected to Laravel through `.env`, not built from migrations. Until 2026-11-20 the migrations could not rebuild it.

**Fixed on 2026-11-20:**

| Former gap | Fix |
|---|---|
| No create migration for `health_reports`, `health_report_organs`, `organ_score_histories` | New migrations `2026_03_05_131550/131551/131552`, with the live index and constraint names |
| `users.language_preference`, `user_answers.ai_report_id`, `ai_reports.report_name` missing | Added to the create migrations |
| `questions.organ_id` was `nullOnDelete()` | Now `cascadeOnDelete()`, as in the live DB |
| `user_answers` / `ai_reports` constraint names differed | Live names (`user_answers_ibfk_1–4`, `fk_ai_reports_user`) |
| `tracks` migration for a table that does not exist | Migration removed |
| `user_answers` migration ran before `ai_reports` | Renamed to `2026_03_05_131545`, so the `ai_report_id` FK can be created |
| No question bank in the repository | `OrganSeeder` + `QuestionSeeder` with JSON data from the dev DB |

**Verification (2026-11-20):** on a throwaway database, `php artisan migrate --seed` produced a schema identical to `organ_track` and identical `organs`, `questions` and `question_options` rows. The throwaway database was then put into the dev DB's migration state (5 migrations recorded). Running `php artisan migrate` there only recorded the other 10 and changed no table or row.

**How this works on the existing dev DB:** every `create` migration starts with `if (Schema::hasTable(...)) return;`. On `organ_track` the owner ran `php artisan migrate` on 2026-11-20. It recorded them as batch 6, and the schema and row counts were checked afterwards: unchanged. ⚠️ `php artisan migrate:rollback` after that would roll back that batch and **drop the real tables**.

**Remaining differences (code, not schema):**

| Object | Issue |
|---|---|
| `AiReport` `organ_name` | `submitAndGenerateReport` passes `organ_name`, but it is neither fillable nor a column, so it is silently discarded |
| `HealthReport` casts | No casts; `report_date` is a string in PHP |
| Tests | `phpunit.xml` uses SQLite. `migrate --seed` succeeds on in-memory SQLite (checked 2026-11-20), but SQLite does not enforce every MariaDB behaviour (e.g. enum values, JSON `CHECK`) |

---

## 6. Important business relationships

- **Daily vs. symptom answers** share `user_answers` and are told apart only by `ai_report_id IS NULL`.
- **One daily report per day** is checked in `submitDaily` (409) and backed by the unique key on `health_reports`.
- **Organ scores** exist twice: inside `health_report_organs.ai_response.score` (shown on Home and organ detail) and in `organ_score_histories.score` (used for charts, the fallback score and the AI's "previous scores"). Both are written by the same job, so they stay consistent unless a partial failure occurs.
- **Deleting a user** cascades to answers, AI reports, health reports (and their organ rows), score histories and the health profile. Sanctum tokens are polymorphic and have **no FK**, so they are not deleted automatically.
- **Deleting a symptom report** (`DELETE /api/tracks/{id}`) cascades to its `user_answers`.

---

## 7. Migration history and conventions

| Migration | Batch (dev) | Purpose |
|---|---|---|
| `0001_01_01_000000_create_users_table` | 6 | `users` (trimmed Laravel default, with `language_preference`) |
| `2026_02_01_132941_create_personal_access_tokens_table` | 6 | Sanctum |
| `2026_02_15_103645_create_organs_table` | 6 | `organs` |
| `2026_03_02_033902_create_questions_table` | 6 | `questions` |
| `2026_03_02_033912_create_question_options_table` | 6 | `question_options` |
| `2026_03_05_131540_create_ai_reports_table` | 6 | `ai_reports` |
| `2026_03_05_131545_create_user_answers_table` | 6 | `user_answers` (renamed from `…131529` so it runs after `ai_reports`) |
| `2026_03_05_131550_create_health_reports_table` | 6 | `health_reports` (base columns) |
| `2026_03_05_131551_create_health_report_organs_table` | 6 | `health_report_organs` |
| `2026_03_05_131552_create_organ_score_histories_table` | 6 | `organ_score_histories` |
| `2026_07_11_060748_add_status_to_health_reports_table` | 1 | `health_reports.status` |
| `2026_07_11_062257_create_jobs_table` | 2 | Queue table |
| `2026_07_11_080258_add_job_params_to_health_reports_table` | 3 | `health_reports.job_params` |
| `2026_07_11_101438_create_cache_table` | 4 | Cache tables |
| `2026_07_29_082754_create_failed_jobs_table` | 5 | Failed jobs |
| `2026_11_23_000000_add_gender_to_questions_table` | applied on dev DB | `questions.gender`; marks questions 208, 214, 216 (female) and 235 (male); switches off options 748–750 |
| `2026_11_24_000000_create_health_profiles_table` | applied on dev DB | `health_profiles` table and `health_reports.profile_snapshot` |
| `2026_11_26_000000_add_email_verified_at_to_users_table` | applied on dev DB | `users.email_verified_at` + backfills existing rows with `now()` |
| `2026_11_30_000000_create_password_reset_tokens_table` | applied on dev DB | `password_reset_tokens` table (`email` PK, hashed `token`, `created_at`) |
| `2026_12_07_000001_add_check_in_columns` | applied on dev DB | Check-in v3 columns (`questions.code`, `cadence_days`, `config`, `user_answers.answer_status`, etc.) |
| `2026_12_08_000001_create_user_open_signs_table` | applied on dev DB | `user_open_signs` |
| `2026_12_09_000001_add_note_to_health_reports` | applied on dev DB | `health_reports.note` |
| `2026_12_10_000001_create_user_small_steps_table` | applied on dev DB | `user_small_steps` |
| `2026_12_10_000002_add_snoozed_until_to_user_open_signs_table` | applied on dev DB | `user_open_signs.snoozed_until` |
| `2026_12_10_000003_create_user_caregiver_shares_table` | applied on dev DB (2026-12-10) | `user_caregiver_shares` (Caregiver / Family Helper Mode links) |
| `2026_12_10_000004_add_preferences_to_users_table` | applied on dev DB (2026-12-10) | `users.day_reset_hour`, `users.privacy_mask_default` (cross-device preference sync) |
| `2026_12_13_000001_create_symptom_checks_table` | applied on dev DB (2026-12-13) | `symptom_checks` (Symptom Check v2 episodes, deterministic triage, cached AI guidance) |
| `2026_12_13_000002_add_source_to_user_open_signs_table` | applied on dev DB (2026-12-13) | `user_open_signs.source`, `symptom_check_id` (isolates `/track` v2 signs from daily revision cleanup) |
| `2026_12_13_000003_create_user_emergency_contacts_table` | applied on dev DB (2026-12-13) | `user_emergency_contacts` (up to 3 user-saved emergency/charity phone numbers) |
| `2026_12_16_000001_add_avatar_data_to_users_table` | new migration (2026-12-16) | `users.avatar_data` (`MEDIUMTEXT`, persistent resized avatar data URI) |

**Conventions observed**

- Standard Laravel timestamped file names and anonymous migration classes.
- Foreign keys use `foreignId()->constrained()`, or explicit names where the live DB has hand-made names (`fk_user`, `user_answers_ibfk_1`, …).
- `create` migrations for tables that already exist in the dev DB skip themselves with `Schema::hasTable()`.
- Bilingual text uses paired `_en` / `_mm` columns.
- Enumerations use `enum` columns rather than lookup tables.
- **New schema changes must be made through migrations**, not by editing the database in phpMyAdmin, so the migrations stay identical to the live DB.
