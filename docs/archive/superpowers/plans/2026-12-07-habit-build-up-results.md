# Habit build-up results Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the AI organ score with rule-counted habit build-up per organ, plus one short AI note per check-in.

**Architecture:** A hand-written link file (`check_in_links.json`) turns the bank's organ links into data. `HabitBuildUpService` counts the user's last 30 days of `ACT-*` answers against it on each request. Two new endpoints and the submit response serve the counts. The daily job shrinks to writing a bilingual note into a new `health_reports.note` column. Home tiles, the organ page and the check-in "done" screen show the counts.

**Tech Stack:** Laravel 12 / PHP 8.2, PHPUnit on SQLite, React 19 + Vite 7 + Tailwind 4, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-07-habit-build-up-results-design.md`

## Global Constraints

- Branch `feat/habit-build-up` (from `develop`). Never merge or push without the owner.
- No new tables. One migration adds nullable JSON `health_reports.note`. Check the live collation/naming in `docs/DATABASE_SCHEMA.md` §4.8.
- Only links named in the entry's "Organ links" row of `docs/research/check-in-questions.md`. Where the bank names no amount, only options whose bank option note cites a source carry a link (owner decision A). Mixed strengths take the lower value.
- No number, grade, "Good/Moderate" or "healthy" wording per organ. Missing, skipped, "Not sure" and prefer-not answers never count either way. An organ with no countable lines says "Not enough answers yet".
- AI only through `OpenRouterClient`; prompt in `app/Prompts/`; the note never advises drinking water, never diagnoses, never contradicts a warning.
- Controllers thin; logic in `app/Services/`; every query scoped to `Auth::id()`.
- Frontend calls via `src/api/axios.js`; every new string in English and Burmese (Burmese drafts marked `needs native check` in a code comment).
- Warning banners and open signs keep first place on the done screen; results never hide them.
- Every task: `php artisan test` and/or `npm test` green. Final: `npm run build`, eslint on touched files, Chrome at 360px in English and Burmese on the throwaway DB (never the live `organ_track`).

## Review Focus

1. A brand-new user (no answers) sees "Not enough answers yet" on every organ, never "No habits to watch right now".
2. A user whose answers are all "Not sure" or skipped for 30 days gets no helping or watch counts.
3. Answers older than the window, or dated after the user's today, are ignored.
4. Another user's answers never affect counts; an organ the user does not have (Prostate for a woman) returns 404.
5. A malformed AI reply, or an English note that mentions water, ends as `note = null` with the report `completed`, and the fixed text is shown.

---

### Task 1: Link file and loader

**Files:**
- Create: `organ-track-be/database/seeders/data/check_in_links.json`
- Create: `organ-track-be/app/Services/HabitLinks.php`
- Test: `organ-track-be/tests/Feature/HabitLinksTest.php`

**Interfaces:**
- Produces: `HabitLinks::entries(): array<string, array>` (code → entry, `_omitted` key excluded), `HabitLinks::for(string $code): ?array`. Bound `scoped` in `AppServiceProvider` (like `OpenSignService`).
- Entry shape:
  ```json
  "ACT-FOOD-03": {
    "period": "day",              // "day" = asks about today/yesterday/last night; "period" = past 7 days or longer
    "rule": "majority",           // or "any" (alcohol, tobacco, betel)
    "max_age_days": 30,           // period entries only; null = no limit (the tobacco gate)
    "only_while_inactive": null,  // GATE-TOB-01 only: "ACT-TOB-01"
    "title_en": "Fried food", "title_mm": "…",
    "links": [{ "organ": "Heart", "effect": "harms", "strength": "weak",
                "options": [3, 4], "value": null, "condition": null,
                "reason_en": "…", "reason_mm": "…" }]
  }
  ```
  `value` is `{min?, max?}` for number questions (`ACT-SLEEP-01`: below 7 hours, the lower bound shared by every adult band). `condition` is `null` or `"pregnant"`. `_omitted` is a list of strings naming each left-out link and why (medicine-dependent, past kidney stones, age 65+, pregnancy week, `ACT-SLEEP-03` sign-like).

- [ ] **Step 1: Write the failing tests** in `HabitLinksTest`:
  - `test_every_code_option_and_organ_exists`: each key is a seeded question code; each option number exists for it; each `organ` is a name in `organs`; `effect` ∈ {harms, helps}; `strength` ∈ {strong, moderate, weak}; `period` ∈ {day, period}; `rule` ∈ {majority, any}.
  - `test_every_linked_organ_is_named_in_the_bank_row`: for each entry (GATE-TOB-01 checks ACT-TOB-01's row), the bank markdown's `| Organ links |` line inside that entry's section contains the organ name.
  - `test_any_rule_only_for_alcohol_tobacco_and_betel`: codes with `rule: any` ⊆ `ACT-ALC-*`, `ACT-TOB-*`, `ACT-BETEL-01`, `GATE-TOB-01`.
  - `test_sleep_apnoea_signs_are_not_linked`: no `ACT-SLEEP-03` key; `_omitted` mentions it.
  - `test_fried_food_links_only_sourced_options`: `ACT-FOOD-03` links use options `[3, 4]`.
- [ ] **Step 2: Run** `php artisan test --filter=HabitLinksTest`. Expected: FAIL (class/file missing).
- [ ] **Step 3: Write `check_in_links.json`** for the 30 `ACT-*` entries plus `GATE-TOB-01`, reading each entry's "Organ links" row and option notes in the bank. Inactive entries (`ACT-TOB-01`, `ACT-FOOD-01`, `ACT-ALC-02`, …) are included. Write `HabitLinks` (reads the file once per instance).
- [ ] **Step 4: Run** the same filter. Expected: PASS.
- [ ] **Step 5: Commit** `feat: habit link file from the bank's organ links`.

### Task 2: HabitBuildUpService

**Files:**
- Create: `organ-track-be/app/Services/HabitBuildUpService.php`
- Test: `organ-track-be/tests/Feature/HabitBuildUpServiceTest.php`

**Interfaces:**
- Consumes: `HabitLinks` (Task 1); `HealthProfileService::removedScoredOrgans(?HealthProfile, string $gender)` wrapped in try/catch exactly like `OrganScoreController::removedOrgans` (the profile table may be missing).
- Produces:
  - `summaries(User $user, string $today): list<array{organ_id:int, name:string, removed:bool, watch:int, helping:int, enough:bool}>` — the user's organs (14 common + the gender organ by the same rule `DailyCheckInService` uses for `genderOrgan`), in `organs.id` order.
  - `detail(User $user, int $organId, string $today): ?array{organ_id, name, removed, watch: list<Line>, helping: list<Line>, weak: list<Line>, not_enough: list<array{code, title_en, title_mm}>}` — `null` when the organ is not the user's.
  - `todayEffects(User $user, string $date): list<array{code, title_en, title_mm, effect, organs: list<string>}>`.
  - `Line = {code, title_en, title_mm, effect, strength, reason_en, reason_mm, period, days?:int, answered?:int, answer_en?:string, answer_mm?:string, answered_on?:string}`.

Rules (spec §8): window = the 30 days ending `$today`; only `user_answers` rows with `ai_report_id` null, `answer_status = 'answered'`, `answered_date` within the window and ≤ `$today`; inactive questions skipped, except `GATE-TOB-01` while `ACT-TOB-01` is inactive. Day entries: hit days = answered days whose chosen options (or value) match the link; counts when `rule=majority` and answered ≥ 3 and hits·2 > answered, or `rule=any` and hits ≥ 1 (a harmful answer is never hidden by the minimum). Not enough = answered < 3 and not counting. Period entries: the latest answer within `max_age_days` (default `max(cadence_days, 30)`) decides; none = not enough. `condition: pregnant` links apply only when the latest `GATE-PREG-01` answer includes option 1. Tile `watch`/`helping` count distinct codes with counting strong/moderate lines; weak counting lines go to `weak`. `enough` = at least one linked code for the organ is not "not enough". Sort lines strong before moderate, then by hits descending.

- [ ] **Step 1: Write the failing tests:**
  - `test_new_user_has_no_counts_and_not_enough_everywhere` (every summary `enough=false, watch=0, helping=0`).
  - `test_majority_needs_more_than_half_of_at_least_three_days` (2/4 fried-food hits → not counted; 3/4 → counted on Heart's watch… use a strong/moderate organ from the file).
  - `test_any_rule_counts_a_single_drinking_answer`.
  - `test_unknown_and_skipped_answers_never_count`.
  - `test_answers_outside_the_window_or_after_today_are_ignored`.
  - `test_period_question_uses_the_latest_answer`.
  - `test_weak_lines_are_listed_but_not_counted_on_the_tile`.
  - `test_pregnancy_links_only_for_pregnant_users`.
  - `test_tobacco_gate_counts_while_the_cigarette_question_is_off`.
  - `test_removed_organ_is_marked_removed`.
  - `test_other_users_answers_do_not_count`.
  - `test_detail_returns_null_for_an_organ_the_user_does_not_have`.
  - `test_today_effects_list_todays_links_only`.
- [ ] **Step 2: Run** `php artisan test --filter=HabitBuildUpServiceTest`. Expected: FAIL.
- [ ] **Step 3: Implement** `HabitBuildUpService` with one query per call for the window's answers (join `questions.code`, `question_options.option_no`, option texts).
- [ ] **Step 4: Run** the filter. Expected: PASS.
- [ ] **Step 5: Commit** `feat: habit build-up counting service`.

### Task 3: API

**Files:**
- Create: `organ-track-be/app/Http/Controllers/Api/BuildUpController.php`
- Modify: `organ-track-be/routes/api.php` (inside the `auth:sanctum` + `verified` group)
- Modify: `organ-track-be/app/Services/CheckInSubmission.php`, `app/Services/DailyCheckInService.php`, `app/Http/Controllers/Api/AnswerController.php` (submit response)
- Test: `organ-track-be/tests/Feature/BuildUpApiTest.php`

**Interfaces:**
- Consumes: Task 2's three methods.
- Produces: `GET /api/organs/build-up` → `{date, organs: summaries}`; `GET /api/organs/{organId}/build-up` → `detail` or 404; `POST /api/submit-daily` adds `today_effects`. `CheckInSubmission` gains `public readonly array $todayEffects = []`. `$today` for the GETs = the `today` query param when within ±1 day of the server date in the request timezone, else the server date (same tolerance `DailyCheckInService::closeToToday` uses).
- Route `organs/build-up` is registered before `organs/{id}`.

- [ ] **Step 1: Failing tests:** `test_build_up_lists_the_users_organs`, `test_detail_404_for_organ_not_owned`, `test_unauthenticated_gets_401`, `test_submit_returns_today_effects`, `test_build_up_ignores_other_users`.
- [ ] **Step 2: Run** `php artisan test --filter=BuildUpApiTest`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the filter plus `CheckInSubmitTest|DailySubmissionTest`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: build-up endpoints and today's effects on submit`.

### Task 4: The AI note

**Files:**
- Create: `organ-track-be/database/migrations/2026_12_09_000001_add_note_to_health_reports.php`
- Create: `organ-track-be/app/Prompts/DailyNotePrompt.php`
- Modify: `app/Models/HealthReport.php` (fillable + `note` cast `array`), `app/Services/AiReportService.php` (add `generateDailyNote(string $prompt): ?array`), `app/Jobs/GenerateDailyHealthReportJob.php`, `app/Services/DailyCheckInService.php` (`job_params.warning` = highest warning level or null), `app/Http/Resources/HealthReportStatusResource.php` (adds `note`)
- Delete: `app/Prompts/DailyHealthReportPrompt.php`, `tests/Feature/DailyHealthReportPromptTest.php`
- Test: `tests/Feature/GenerateDailyHealthReportJobTest.php` (rewrite), `tests/Feature/DailyNotePromptTest.php`

**Interfaces:**
- `DailyNotePrompt::build(array $todayEffects, array $summaries, ?string $warningLevel, ?string $profileSummary, array $removedOrgans): string`.
- Job constructor unchanged (queued and retried jobs still deserialize). `handle(AiReportService, HabitBuildUpService)` builds the prompt from the report's user and `report_date`, calls `generateDailyNote`, accepts only `{en: string, mm: string}` each 1–600 chars, drops the note (null) when `en` matches `/\bwater\b/i`, writes `note` and `status = completed`. It writes no `health_report_organs` or `organ_score_histories` rows. Invalid JSON throws (retry). `failed()` sets `status = completed`, `note = null`.
- Migration: skips if the column exists; `json()->nullable()->after('profile_snapshot')`.

- [ ] **Step 1: Failing tests:** prompt contains the forbidden rules (no diagnosis, no number/grade, never healthy/fine, never contradict a warning, never advise water, only habits in the input) and only the given habits; job writes `note` and no score rows; malformed reply then `failed()` → `completed` with null note; water note → null; report-status includes `note`; migration test that the column exists.
- [ ] **Step 2: Run** `php artisan test --filter="GenerateDailyHealthReportJobTest|DailyNotePromptTest"`. Expected: FAIL.
- [ ] **Step 3: Implement.** Remove tests and code that only served the old score prompt; keep `LatestOrganStatusTest`, `OrganReportTest`, `OrganChartTest` (old endpoints stay).
- [ ] **Step 4: Run** the full `php artisan test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: short bilingual AI note replaces the organ score report`.

### Task 5: Frontend logic

**Files:**
- Create: `organ-track-fe/src/components/organ/buildUpLogic.js`, `buildUpLogic.test.js`
- Modify: `organ-track-fe/package.json` (`"test": "node --test src/components/checkin/ src/components/organ/"`)

**Interfaces:**
- `tileText(summary, lang): string` — "Removed (operation)" / "Not enough answers yet" / "No habits to watch right now · N helping" / "N habits to watch · N helping" (singular/plural; Burmese).
- `lineCountText(line, lang): string` — day: "14 of the 20 days you answered"; period: "<answer text> (answered 2 Dec)".
- `fallbackNote(lang): string` — "Thanks for checking in. Your habit counts are below." / Burmese.

- [ ] **Step 1: Failing tests** for each branch above, including that no output contains "healthy", "good" or a digit followed by "%".
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(fe): build-up text helpers`.

### Task 6: Screens

**Files:**
- Modify: `organ-track-fe/src/pages/DailyCheckIn.jsx` (done phase), `src/pages/Home.jsx` (organ grid), `src/pages/EachOrgan.jsx` (page body), `src/components/organ/organText.js` (strings)

**Interfaces:**
- Consumes: Task 3 endpoints, Task 4 `note`, Task 5 helpers.
- Done phase order: `WarningBanner` → existing sweep note → `PregnancyNotice` → today's note (poll `/report-status/{id}` every 3 s, up to 60 s; placeholder while waiting; `fallbackNote` on null/timeout) → "Today your answers touched" (↓/↑, organs, habit) → buttons "See your organs" (`/`) and "Go home".
- Home: tiles from `GET /organs/build-up`; neutral tile, small marker only when `watch > 0`; no score ring or status colours.
- EachOrgan: `GET /organs/{id}/build-up`; sections "Habits to watch", "Helping", "Weak evidence", "Not enough answers yet", footer "This shows your habits, not a medical test of your organ."; score ring, status pill, AI summary, translate button and chart removed from this page.

- [ ] **Step 1:** Implement the three screens.
- [ ] **Step 2: Run** `npm test`, `npm run build`, `npx eslint` on touched files. Expected: pass, no new lint errors.
- [ ] **Step 3: Browser check** on the throwaway DB at 360px, English and Burmese: new user (all "Not enough answers yet"), a user with 5 days of answers (watch and helping counts, organ page lines), the done screen with a warning (banner first, then note fallback while the queue is `database`), no horizontal overflow.
- [ ] **Step 4: Commit** `feat(fe): habit build-up on home, organ page and check-in result`.

### Task 7: Landing previews and docs

**Files:**
- Modify: `organ-track-fe/src/components/landing/Results.jsx`, `DashboardPreview.jsx`, `content.js`
- Modify: `docs/API_DOCUMENTATION.md`, `docs/FEATURES_AND_USER_FLOWS.md`, `docs/DATABASE_SCHEMA.md` (`health_reports.note`), `docs/ARCHITECTURE.md`, `CLAUDE.md` (services list adds `HabitLinks`, `HabitBuildUpService`), `docs/superpowers/specs/question-delivery-progress.md`

- [ ] **Step 1:** Landing previews show tile text ("2 habits to watch · 1 helping") in both languages instead of scores.
- [ ] **Step 2: Run** `npm run build`, eslint on touched files, Chrome check of the landing page at 360px (en + mm).
- [ ] **Step 3:** Update the docs.
- [ ] **Step 4: Run** `php artisan test` and `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `docs: habit build-up results`.
