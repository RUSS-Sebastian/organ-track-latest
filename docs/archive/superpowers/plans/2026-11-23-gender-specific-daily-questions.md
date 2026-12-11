# Gender-Specific Daily Questions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Men are asked only common and men's daily questions, women only common and women's, and the "I am Male" answers disappear.

**Architecture:** A new `questions.gender` column (`common`/`male`/`female`, same pattern as `organs.gender`) plus one `forGender` scope on `Question`, used by the three places that list, count or accept daily questions. The migration also updates the live rows; the seed JSON carries the same values for fresh databases. The frontend only needs two small fixes around saved drafts and the submit payload.

**Tech Stack:** Laravel 12 / PHP 8.2 (PHPUnit on in-memory SQLite, live DB is MariaDB), React 19 + Vite.

**Spec:** `docs/superpowers/specs/2026-11-23-gender-specific-daily-questions-design.md`

## Global Constraints

- Women only: questions **208, 214, 216**. Men only: question **235**. Every other question is `common` (including 215, 206, 190).
- Option ids **748, 749, 750** ("I am Male") are switched off (`is_active = 0`), never deleted.
- Result: a male user is asked **59** daily questions, a female user **61** (62 active daily questions in total).
- Schema: `questions.gender` is `enum('common','male','female') NOT NULL DEFAULT 'common'`, same values as `organs.gender`. No new tables.
- Wrong-gender, inactive-question and inactive-option answers are **skipped silently** on submit (HTTP 200), like unknown ids today.
- No new UI text; no changes to scoring, the AI prompt or the symptom questionnaires.
- Never run `php artisan migrate` or `migrate:rollback` against the live `organ_track` database as part of this plan. Tests use SQLite. The owner runs the live migration (Task 5).
- Work on branch `feat/gender-daily-questions`. Every commit message ends with a blank line and `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- `npm run lint` already fails with old errors; only make sure the files you touch gain none.

## Review Focus

1. A woman answers all 61 questions, then switches to male in Settings: the count must only include questions that apply to a man (58 answered of 59), never 61 of 59. Test in Task 2.
2. A request mixes a valid answer with the other gender's answer: the valid one is saved and sent to the AI, the other is dropped, status 200. Test in Task 3.
3. A request answers a woman's own question with the switched-off option 748: the answer is dropped. Test in Task 3.
4. The new "active options only" filter must not hide anything in symptom questionnaires (every option there is active today). Test in Task 2.
5. A leftover browser draft after a gender switch must not inflate "X of N" or get submitted. There is no frontend test runner, so this is covered by the payload being built from the loaded question list and the manual check in Task 4/5.

## File Structure

| File | Responsibility |
|---|---|
| `organ-track-be/database/migrations/2026_11_23_000000_add_gender_to_questions_table.php` (new) | Add the column; update the 4 questions and 3 options on existing databases |
| `organ-track-be/database/seeders/data/questions.json`, `question_options.json` | Same data for fresh databases |
| `organ-track-be/app/Models/Question.php` | `gender` fillable, `scopeForGender` |
| `organ-track-be/app/Http/Controllers/Api/OrganController.php` | Daily questions per gender; only active options |
| `organ-track-be/app/Http/Controllers/Api/AnswerController.php` | `check()` counts per gender |
| `organ-track-be/app/Services/DailyCheckInService.php` | `collectAnswers` skips what does not apply |
| `organ-track-fe/src/utils/draftStorage.js`, `pages/Questions.jsx`, `pages/Countdown.jsx` | Draft gender tag; submit payload from the question list |
| `organ-track-be/tests/Feature/QuestionGenderDataTest.php` (new), `GenderSpecificDailyQuestionsTest.php` (new), `AnswerEndpointsTest.php` (one assertion) | Tests |
| `docs/DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md`, `FEATURES_AND_USER_FLOWS.md`, `PROJECT_OVERVIEW.md` | Documentation |

---

### Task 1: Column, data and scope

**Files:**
- Create: `organ-track-be/database/migrations/2026_11_23_000000_add_gender_to_questions_table.php`
- Modify: `organ-track-be/database/seeders/data/questions.json`, `organ-track-be/database/seeders/data/question_options.json`, `organ-track-be/app/Models/Question.php`
- Test: `organ-track-be/tests/Feature/QuestionGenderDataTest.php`

**Interfaces:**
- Produces: `questions.gender` column; `Question::scopeForGender(Builder $query, string $gender): Builder` (keeps rows whose `gender` is `common` or equals `$gender`), used as `Question::forGender('male')` in Tasks 2 and 3.

- [ ] **Step 1: Branch and commit the spec and plan**

```bash
git switch -c feat/gender-daily-questions
git add docs/superpowers/specs/2026-11-23-gender-specific-daily-questions-design.md docs/superpowers/plans/2026-11-23-gender-specific-daily-questions.md
git commit -m "docs: design and plan for gender-specific daily questions"
```

- [ ] **Step 2: Record the baseline** — run `cd organ-track-be && php artisan test`. Note the passing test count (call it N); all must pass.

- [ ] **Step 3: Write the failing tests** in `QuestionGenderDataTest` (`RefreshDatabase`; `setUp` seeds `OrganSeeder` and `QuestionSeeder`):
  - `test_the_gender_column_defaults_to_common`: `DB::table('questions')->insertGetId([...])` a Symptom question without `gender`; reading it back gives `'common'`.
  - `test_the_seed_data_marks_the_four_gendered_daily_questions`: `Question::where('gender','female')->orderBy('id')->pluck('id')->all()` is `[208, 214, 216]`; `where('gender','male')` is `[235]`.
  - `test_the_i_am_male_options_are_switched_off`: `QuestionOption::whereIn('id',[748,749,750])->where('is_active',true)->count()` is `0` and `QuestionOption::where('is_active',false)->count()` is `3`.
  - `test_for_gender_keeps_common_and_own_gender_questions`: active Daily questions `forGender('male')` count `59`, includes id 235, excludes 208; `forGender('female')` count `61`, includes 208, excludes 235.
  - `test_running_the_migration_again_repairs_existing_rows`: set `gender='common'` on 208/214/216/235 and `is_active=1` on options 748–750, then `(require database_path('migrations/2026_11_23_000000_add_gender_to_questions_table.php'))->up();` — the values from the first two tests hold again and no exception is thrown even though the column exists.

- [ ] **Step 4: Run them, expect FAIL** — `php artisan test --filter=QuestionGenderDataTest` fails (no column / missing migration file).

- [ ] **Step 5: Write the migration.** `up()`: if `Schema::hasColumn('questions','gender')` is false, add `enum('gender', ['common','male','female'])->default('common')->after('organ_id')`; then (always) `DB::table('questions')->where('category_type','Daily')->whereIn('id',[208,214,216])->update(['gender'=>'female'])`, the same for `[235]` → `'male'`, and `DB::table('question_options')->whereIn('id',[748,749,750])->update(['is_active'=>0])`. `down()`: set those options back to `is_active = 1`, then drop the column.

- [ ] **Step 6: Add the model bits** in `Question.php`: add `'gender'` to `$fillable`; add `scopeForGender` as specified in Interfaces.

- [ ] **Step 7: Regenerate the seed JSON** with a scratch PHP script kept outside the repo (the files use CRLF line endings, 4-space indent, unescaped Unicode and `\/` slash escapes, so re-encode with `json_encode($rows, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)`, then `str_replace("\n", "\r\n", …)` and a trailing `"\r\n"`). In `questions.json` add `"gender"` right after `"organ_id"` on every question (values per Global Constraints, `"common"` otherwise). In `question_options.json` set `"is_active": 0` for ids 748, 749, 750 only.

- [ ] **Step 8: Check the JSON diff is only what you intended** — `git diff -U0 -- organ-track-be/database/seeders/data/questions.json | grep '^[+-][^+-]' | grep -v '"gender"'` prints nothing; `git diff --stat` shows `question_options.json` with exactly 3 lines changed. If other lines changed, adjust the `json_encode` flags until the diff is clean.

- [ ] **Step 9: Run tests, expect PASS** — `php artisan test`: N + 5 passing, 0 failing (the existing `test_daily_check_counts_todays_daily_answers` still passes at this point because nothing reads `gender` yet).

- [ ] **Step 10: Commit** — `git add` the migration, JSON files, `Question.php`, the test; message `feat: add questions.gender and mark the four gender-specific daily questions`.

---

### Task 2: Listing and counting per gender

**Files:**
- Modify: `organ-track-be/app/Http/Controllers/Api/OrganController.php` (`showDailyQuestions`, `showOrganQuestions` option closures), `organ-track-be/app/Http/Controllers/Api/AnswerController.php` (`check`), `organ-track-be/tests/Feature/AnswerEndpointsTest.php:129`
- Test: `organ-track-be/tests/Feature/GenderSpecificDailyQuestionsTest.php`

**Interfaces:**
- Consumes: `Question::forGender(string $gender)` from Task 1.
- Produces: `GET /api/daily-questions` returns only the user's questions and only active options; `GET /api/daily-check` keeps its JSON shape (`answered_today`, `total_daily_questions`, `today_answers_count`) but all three numbers use the user's applicable questions.

- [ ] **Step 1: Write the failing tests** in `GenderSpecificDailyQuestionsTest` (`RefreshDatabase`, seed `OrganSeeder` + `QuestionSeeder`, `Queue::fake()`, a helper `actAs(string $gender): User` using `User::factory()->create(['gender'=>…])` + `Sanctum::actingAs`, and a helper `answer(User $u, array $questionIds)` creating a `UserAnswer` with each question's first option dated `2026-11-23 09:00:00`; check with `/api/daily-check?today=2026-11-23`):
  - `test_a_male_user_gets_the_59_questions_that_apply`: 59 questions; contains 235; none of 208, 214, 216.
  - `test_a_female_user_gets_the_61_questions_that_apply`: 61 questions; contains 208, 214, 216; not 235.
  - `test_the_i_am_male_options_are_never_sent`: as female, option ids of question 208 are exactly `[646,647,648]`, of 214 `[665,666]`, of 216 `[669,670,671]`.
  - `test_symptom_questions_still_return_all_their_options`: `GET /api/organs/1` total option count equals `QuestionOption::whereIn('question_id', <that response's question ids>)->count()`.
  - `test_daily_check_total_follows_the_users_gender`: `total_daily_questions` is 59 for male, 61 for female.
  - `test_a_male_user_who_answers_all_59_is_done`: answers to all applicable ids → `answered_today` true, `today_answers_count` 59; with only 58 → false.
  - `test_a_female_user_with_59_answers_is_not_done`: `today_answers_count` 59, `answered_today` false (she has 61).
  - `test_switching_gender_after_answering_counts_only_applicable_answers`: female answers all 61, then `$user->update(['gender'=>'male'])`; check returns `total_daily_questions` 59, `today_answers_count` 58, `answered_today` false.

- [ ] **Step 2: Run, expect FAIL** — `php artisan test --filter=GenderSpecificDailyQuestionsTest` (counts are 62 / options still sent).

- [ ] **Step 3: Implement `OrganController::showDailyQuestions(Request $request)`**: build the query from `Question::where('category_type','Daily')->where('is_active',true)->forGender($request->user()->gender)`; in both this method's and `showOrganQuestions`' `options` closure add `->where('is_active', true)`. Response shape unchanged.

- [ ] **Step 4: Implement `AnswerController::check`**: get the applicable ids with the same query (`->pluck('id')`); `total_daily_questions` is their count; `today_answers_count` is the existing query plus `->whereIn('question_id', $applicableIds)`; `answered_today` stays `count >= total`.

- [ ] **Step 5: Update the existing test** `AnswerEndpointsTest::test_daily_check_counts_todays_daily_answers` (user is male): the expected `total_daily_questions` becomes `Question::where('category_type','Daily')->where('is_active',true)->forGender('male')->count()`.

- [ ] **Step 6: Run the whole suite, expect PASS** — `php artisan test`: N + 13 passing, 0 failing.

- [ ] **Step 7: Commit** — `feat: list and count daily questions per gender`.

---

### Task 3: Submit skips what does not apply

**Files:**
- Modify: `organ-track-be/app/Services/DailyCheckInService.php` (`submit` call at line 47, `collectAnswers`)
- Test: `organ-track-be/tests/Feature/GenderSpecificDailyQuestionsTest.php`

**Interfaces:**
- Consumes: `Question::forGender` (Task 1).
- Produces: `private function collectAnswers(int $userId, string $gender, array $answers, string $now): array` (same return shape `[string $formattedQA, array $answerRows]`); `submit()` passes `$user->gender`.

- [ ] **Step 1: Write the failing tests** (same file; `POST /api/submit-daily` with `timezone: 'UTC'`; read the saved text from `HealthReport::first()->job_params['formattedQA']`):
  - `test_answers_to_the_other_genders_questions_are_dropped`: male posts 174 (any option) + 208 (option 646) → status 200; `UserAnswer` rows are only for question 174; `formattedQA` contains no "front to back".
  - `test_a_womans_own_question_is_saved_and_sent`: female posts 208 with option 646 → one `UserAnswer` for 208; `formattedQA` contains "front to back".
  - `test_a_switched_off_option_is_dropped`: female posts 174 + 208 with option 748 → only 174 saved.
  - `test_an_inactive_question_is_dropped`: `Question::whereKey(175)->update(['is_active'=>false])`, post 174 + 175 → only 174 saved.

- [ ] **Step 2: Run, expect FAIL** — the wrong-gender and switched-off answers are currently saved.

- [ ] **Step 3: Implement.** In `collectAnswers`, load questions with `->where('is_active', true)->forGender($gender)` and options with `->where('is_active', true)`; entries whose question or option is not found are already skipped by the existing code. Update the docblock ("Answers whose question or option does not exist, is switched off, or does not apply to the user's gender are skipped") and the call in `submit`.

- [ ] **Step 4: Run the whole suite, expect PASS** — `php artisan test`: N + 17 passing.

- [ ] **Step 5: Commit** — `feat: skip daily answers that do not apply to the user's gender`.

---

### Task 4: Frontend drafts and submit payload

**Files:**
- Modify: `organ-track-fe/src/utils/draftStorage.js`, `organ-track-fe/src/pages/Questions.jsx` (draft save ~line 175, `findDraft` ~lines 105–124, `handleSubmit` payload ~line 266), `organ-track-fe/src/pages/Countdown.jsx` (`readTodayDraft`, line 51, and its call at line 83)

**Interfaces:**
- Produces: `export function draftMatchesGender(draft: object, gender: string): boolean` in `draftStorage.js` — true when `draft.gender` is absent (older drafts) or equals `gender`.

- [ ] **Step 1: Baseline** — in `organ-track-fe` run `npx eslint src/pages/Questions.jsx src/pages/Countdown.jsx src/utils/draftStorage.js` and note the problem count.

- [ ] **Step 2: Add `draftMatchesGender`** to `draftStorage.js`.

- [ ] **Step 3: `Questions.jsx`**: (a) the saved daily draft also stores `gender: user?.gender` (next to `userId`); (b) `findDraft` returns `null` for a daily draft when `!draftMatchesGender(parsed, user?.gender)` (add `user?.gender` to its dependency list); (c) in `handleSubmit` build `answers` from the loaded list — `questions.map((q) => ({ question_id: q.id, option_ids: answers[q.id] }))` — instead of `Object.entries(answers)`, so leftover answers for questions that are no longer asked are never sent (works for the symptom flow too: all its questions are answered by then).

- [ ] **Step 4: `Countdown.jsx`**: `readTodayDraft(userId, gender)` returns `null` when `!draftMatchesGender(parsed, gender)`; the call becomes `readTodayDraft(user?.id, user?.gender)`.

- [ ] **Step 5: Verify** — `npm run build` succeeds; the eslint command from Step 1 reports no more problems than the baseline.

- [ ] **Step 6: Commit** — `feat: ignore daily drafts from another gender and submit only the asked questions`.

---

### Task 5: Documentation, memory and owner steps

**Files:**
- Modify: `docs/DATABASE_SCHEMA.md` (§2 migration count, §4.4 `questions` table: add `gender` row; §4.5: options 748–750 are switched off; migration list), `docs/API_DOCUMENTATION.md` (`GET /daily-questions`, `GET /organs/{id}` "options are not filtered" sentence, `GET /daily-check` rule and example), `docs/FEATURES_AND_USER_FLOWS.md` (§6 business rules: per-gender question counts, new "answered today" definition, submit skips non-applicable answers; known-gap table), `docs/PROJECT_OVERVIEW.md` (§6 "Answered today" row, §1 question count)
- Create: `C:\Users\Swan Htet\.claude\projects\c--Users-Swan-Htet-Desktop-OrganTRACK\memory\project-gender-daily-questions.md`; add one line to `MEMORY.md`

- [ ] **Step 1: Update the four docs** as listed, with today's date (2026-11-23) where the docs date changes.

- [ ] **Step 2: Save the memory** (type `project`: what shipped, the 4+3 data changes, that the live migration is the owner's step and its status, the known edge: a user who switches gender after submitting sees "not done" but gets the 409 message on Start) and index it.

- [ ] **Step 3: Commit** — `docs: document gender-specific daily questions`.

- [ ] **Step 4: Hand the owner these steps (do not run them)**:
  1. Back up the `organ_track` database first (location and method are in the `project-db-source-of-truth` memory).
  2. `cd organ-track-be && php artisan migrate` (one new migration). **Never** run `migrate:rollback` on this database.
  3. Read-only check in phpMyAdmin: `SELECT gender, COUNT(*) FROM questions WHERE category_type='Daily' AND is_active=1 GROUP BY gender;` shows common 58, female 3, male 1; `SELECT id FROM question_options WHERE is_active=0;` shows 748, 749, 750.
  4. In the app: a male account's check-in lists 59 questions and a female account's 61, with no "I am Male" option; the check-in start page says the same number.

- [ ] **Step 5: Final run** — `cd organ-track-be && php artisan test` (all passing) and `cd organ-track-fe && npm run build` (succeeds).
