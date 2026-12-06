# Open Signs and Fever Watch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep serious warning signs open until the user says "I saw a doctor", and watch a fever daily while it lasts and for 3 days after.

**Architecture:** A new table `user_open_signs` plus `OpenSignService` (open, due, answer). The scheduler adds the two fever cards first and a `follow_ups` list; `DailyCheckInService::submit` opens signs from the warnings and applies follow-up answers inside the same transaction. The page shows a "signs" step before the opener.

**Tech Stack:** Laravel 12 (PHPUnit, SQLite in tests, MariaDB live), React 19 + Vite, `node --test` for pure logic.

**Spec:** `docs/superpowers/specs/2026-12-06-open-signs-fever-watch-design.md` (parent: `2026-12-06-question-delivery-v3-design.md`).

## Global Constraints

- Live DB is the schema source of truth: the migration skips an existing table, sets `utf8mb4` / `utf8mb4_unicode_ci` only on MySQL/MariaDB, and names the FK and index (pattern: `2026_11_24_000000_create_health_profiles_table.php`).
- Protected data is scoped with the signed-in user's id; no role checks exist.
- Never make a bank warning level less cautious; never show an all-clear from empty or "Not sure" answers.
- The AI never advises extra water; the bank's fever tip cards are not built.
- Services in `app/Services/`, controllers thin; all UI strings bilingual (`en` and `mm`) in `checkinV3Text.js`; frontend calls only through `src/api/axios.js`.
- Levels never reach the client before submit (`CheckInCardResource` and `follow_ups` carry none).
- Every task ends with its tests green; commits end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Browser check on a throwaway MariaDB (port 3399, `walk` database), never the live `organ_track`.

## Review Focus

1. "It went away" on a serious sign must keep it open; only "I saw a doctor" closes it (Task 4).
2. A follow-up id that belongs to another user, or a bad answer value, or a non-array `follow_ups`, must be ignored without an error (Task 6).
3. Ticking "a fever" twice, or on two days, must not create duplicate open rows; after the fever is resolved a new tick opens a new one (Task 4).
4. The fever window: asked on days +1, +2, +3 after "it has gone", not on +4, which resolves it without asking; a user who answers A only still gets B again tomorrow (Task 4, Task 6).
5. Fever cards plus 12 normal cards must not push the weekly list out, and a rejected submission (422) must leave no open sign behind (Task 5, Task 6).

---

### Task 1: Parser reads lettered two-part tables

**Files:**
- Modify: `organ-track-be/app/Console/Commands/ParseCheckInBank.php`
- Modify: `organ-track-be/database/seeders/data/check_in_bank.json` (regenerate)
- Test: `organ-track-be/tests/Feature/ParseCheckInBankTest.php`

**Interfaces:**
- Produces: an entry gets `parts: array<string, list<option>>` (key = the letter, option = same shape as `options`, `option_no` = the digits) only when it has lettered rows (`A1`, `B10`); `options` stays `[]` for such entries. Entries without lettered rows get no `parts` key.

- [ ] **Step 1: Write the failing tests** in `ParseCheckInBankTest`: `test_lettered_rows_become_parts` parses an inline entry with a part A table (`A1`, `A3`) and a part B table (`B10`) and asserts `options === []`, `array_column($e['parts']['A'], 'option_no') === [1, 3]`, `$e['parts']['B'][0]['option_no'] === 10`, `$e['parts']['B'][0]['english'] === 'Pain'`; `test_entries_without_letters_have_no_parts_key` asserts `ACT-DRINK-01` from the sample fixture has no `parts` key.
- [ ] **Step 2: Run** `php artisan test --filter=ParseCheckInBankTest`. Expected: the two new tests FAIL.
- [ ] **Step 3: Implement** in `parse()`: while an option header is set, a row matching `/^\|\s*([A-Z])(\d+)\s*\|/u` is collected into `$current['parts'][$letter][]` via `optionRow` with `'#'` set to the digits; `finish()` copies `parts` only when non-empty.
- [ ] **Step 4: Run** the filter again. Expected: PASS.
- [ ] **Step 5: Regenerate and check the diff.** Run `php artisan check-in:parse-bank`, then `git diff --stat` on the JSON. Expected: only additions of `parts` blocks, for exactly 8 entries (`SIGN-CHEST-01`, `SIGN-COUGH-01`, `SIGN-FEVER-01`, `SIGN-HEAT-01`, `SIGN-PREG-01`, `SIGN-WOMEN-02`, `TREND-BP-01`, `TREND-SUGAR-01`); `SIGN-FEVER-01` parts A has 4 and B has 11 options.
- [ ] **Step 6: Commit** `feat: parser reads lettered two-part bank tables`.

### Task 2: Seed the two fever questions

**Files:**
- Modify: `organ-track-be/database/seeders/CheckInQuestionSeeder.php`
- Modify: `organ-track-be/database/seeders/data/check_in_overlay.json`
- Test: `organ-track-be/tests/Feature/CheckInSeederTest.php`

**Interfaces:**
- Consumes: Task 1 `parts`.
- Produces: questions `SIGN-FEVER-01A` (`single`, 4 options) and `SIGN-FEVER-01B` (`multiple`, 11 options), active, `config.follow_up_only = true`, `config.exclusive = [11]` on B. The seeder creates a part's question only when the overlay has a key `<code><letter>`; overlay keys `text_en`, `text_mm`, `type` override the entry's text and answer type; `follow_up_only` is a new allowed config key.

- [ ] **Step 1: Write failing tests** in `CheckInSeederTest`: update `test_seed_creates_every_bank_entry_by_code` to expect 70 coded questions; add `test_fever_parts_are_seeded`: A is `single` with 4 options, its `text_en` starts with "Do you still have the fever", levels `[1 => 'watch', 2 => 'urgent_today', 3 => 'watch', 4 => 'watch']`; B is `multiple` with 11 options, `config['exclusive'] === [11]`, options 1 to 8 are `emergency_now`, 9 is `see_soon`, 10 is `urgent_today`, 11 has no level; both have `config['follow_up_only'] === true` and `is_active`; the parent `SIGN-FEVER-01` stays inactive with 0 options.
- [ ] **Step 2: Run** `php artisan test --filter=CheckInSeederTest`. Expected: FAIL.
- [ ] **Step 3: Implement** the seeder: extract the option loop into `seedOptions(Question $question, array $options, array $levels)`; after the parent entry, loop `$entry['parts'] ?? []`, skip letters without an overlay key, and upsert the part question with code `$code.$letter`. Add overlay entries `SIGN-FEVER-01A` and `SIGN-FEVER-01B` (gender common, cadence_days 1, priority clinical, `follow_up_only` true, types, the levels above, B `exclusive` [11]). Texts: A English "Do you still have the fever, and for how long?", Burmese "အခုထိ ဖျားနေတုန်းလား၊ ဘယ်လောက် ကြာပြီလဲ။"; B English "Do you have any of these now, or since the fever went down? Tick all that apply.", Burmese "အခု ဒါမှမဟုတ် အဖျား ကျသွားပြီးနောက်ပိုင်း အောက်ပါ လက္ခဏာတွေထဲက ဘာတွေ ရှိပါသလဲ။ ရှိတာ အားလုံးကို ရွေးပါ။" (both marked `needs native check` in a `note`).
- [ ] **Step 4: Run** the seeder tests plus `php artisan test --filter=CheckInScheduleServiceTest`. Expected: PASS (the scheduler test may fail on the fever codes entering the due list; that is fixed in Task 5, so note it in the ledger if it fails here).
- [ ] **Step 5: Commit** `feat: seed the fever follow-up questions`.

### Task 3: Table, model, config

**Files:**
- Create: `organ-track-be/database/migrations/2026_12_08_000001_create_user_open_signs_table.php`
- Create: `organ-track-be/app/Models/OpenSign.php`
- Modify: `organ-track-be/config/check_in.php`
- Test: `organ-track-be/tests/Feature/OpenSignSchemaTest.php`

**Interfaces:**
- Produces: model `App\Models\OpenSign` (table `user_open_signs`, fillable all columns, `user()` relation, date casts for the four date columns) with constants `STATUS_ACTIVE='active'`, `STATUS_FEVER_WATCH='fever_watch'`, `STATUS_CLINIC_SEEN='clinic_seen'`, `STATUS_RESOLVED='resolved'` and `scopeOpen($q)` (status in active, fever_watch). Config `check_in.open_signs` = `['fever_option' => 25, 'fever_code' => 'SIGN-FEVER-01', 'fever_questions' => ['SIGN-FEVER-01A', 'SIGN-FEVER-01B'], 'fever_days_after' => 3, 'serious_levels' => ['emergency_now', 'urgent_today']]`; the weekly list is identified by the existing `check_in.sweep_code`.

- [ ] **Step 1: Write the failing test** `OpenSignSchemaTest`: columns `user_id, sign_code, status, opened_on, last_asked_on, fever_ended_on, resolved_on` exist; a row created with only `user_id, sign_code, opened_on` has status `active`; deleting the user deletes the row; `OpenSign::open()` returns active and fever_watch rows only.
- [ ] **Step 2: Run** `php artisan test --filter=OpenSignSchemaTest`. Expected: FAIL.
- [ ] **Step 3: Implement** the migration (skip if the table exists; columns as in the spec; FK `user_open_signs_user_id_foreign` cascade; index `user_open_signs_user_status_index` on `user_id, status`; `down()` drops the table), the model and the config block.
- [ ] **Step 4: Run** the test. Expected: PASS.
- [ ] **Step 5: Commit** `feat: user_open_signs table and model`.

### Task 4: WarningFactory and OpenSignService

**Files:**
- Create: `organ-track-be/app/Services/WarningFactory.php`
- Create: `organ-track-be/app/Services/OpenSignService.php`
- Modify: `organ-track-be/app/Services/CheckInAnswerParser.php`, `organ-track-be/app/Services/ParsedAnswers.php`
- Test: `organ-track-be/tests/Feature/OpenSignServiceTest.php`

**Interfaces:**
- Produces `WarningFactory::make(?string $code, QuestionOption $option): array` (the array the parser builds today: `code, option_no, level, text_en, text_mm, sign_en, sign_mm`) and `WarningFactory::sort(array $warnings): array` (most urgent first). The parser calls them instead of its private copies; behaviour unchanged.
- `ParsedAnswers` gets a fourth constructor argument `public readonly array $chosen = []`: question code to list of chosen `option_no`; the parser fills it for every question with a code (empty for unknown/number answers).
- `OpenSignService`:
  - `openFromWarnings(User $user, array $warnings, string $date): void`
  - `dueFor(User $user, CarbonImmutable $today): array{fever: bool, signs: Collection<int, OpenSign>}`
  - `recordFeverAnswers(User $user, array $chosen, string $date): void` (`$chosen` = `ParsedAnswers::$chosen`)
  - `applyFollowUps(User $user, mixed $items, string $date): array` returns the still-there warnings (each `WarningFactory::make` plus `'still_there' => true`)
  - `signText(OpenSign $sign): array{en: string, mm: string, sensitive: bool}` (the sweep option's texts; `sensitive` when its number is in the sweep's `config['private']`)

Behaviour: `openFromWarnings` looks only at warnings with `code === config('check_in.sweep_code')`. Option number equal to `fever_option` opens or refreshes the single open `SIGN-FEVER-01` row (status `fever_watch`; if one is open set `fever_ended_on` null; `opened_on` and `last_asked_on` = `$date`); any other warning whose level is in `serious_levels` opens `SIGN-SCREEN-01#<option_no>` unless an open row with that code exists (`last_asked_on` = `$date`). `dueFor`: first resolves any fever row whose `fever_ended_on` + `fever_days_after` is before `$today` (status `resolved`, `resolved_on` = today); fever is due when an open fever row has `last_asked_on` before today; signs are open `active` rows with `last_asked_on` before today. `recordFeverAnswers`: if the chosen list for `SIGN-FEVER-01A` is `[3]` set `fever_ended_on` = `$date` when null; if it is `[1]`, `[2]` or `[4]` set it null; in both cases (and when only part B was answered) set `last_asked_on` = `$date` on the open fever row; no chosen entry for A or B changes nothing. `applyFollowUps`: ignore anything that is not an array of items; for each item whose id is an open `active` row of this user and whose answer is `still_there`, `went_away` or `saw_doctor`: `saw_doctor` sets `clinic_seen` and `resolved_on`; the others set `last_asked_on`; `still_there` adds the sign's warning.

- [ ] **Step 1: Write failing tests** in `OpenSignServiceTest` (seeded database, helper to build a warning array): `test_serious_warning_opens_one_row` (option 14 `urgent_today` twice gives one row `SIGN-SCREEN-01#14`, status active, dates set); `test_low_levels_open_nothing` (`within_2_weeks`); `test_fever_option_opens_a_fever_watch_and_no_serious_row` (option 25 `urgent_today` gives one row `SIGN-FEVER-01` / `fever_watch`, none with `#25`); `test_ticking_fever_again_clears_the_end_and_adds_no_row`; `test_fever_after_resolution_opens_a_new_row`; `test_serious_sign_due_the_day_after_not_the_same_day`; `test_went_away_keeps_it_open_and_saw_doctor_closes_it`; `test_still_there_returns_the_signs_warning` (level `urgent_today`, `sign_en` is the option's text, `still_there` true); `test_other_users_sign_and_bad_input_are_ignored` (another user's id, answer `"maybe"`, `items = 'x'`, `items = [['id' => 'abc']]` change nothing and do not throw); `test_fever_window` (ended D with `last_asked_on` the day before each check: due on D+1, D+2, D+3; on D+4 not due and the row is `resolved`); `test_fever_answer_a3_sets_end_and_a2_clears_it`; `test_answering_only_part_b_still_marks_asked`; `test_parser_reports_chosen_option_numbers_by_code`.
- [ ] **Step 2: Run** `php artisan test --filter=OpenSignServiceTest`. Expected: FAIL (classes missing).
- [ ] **Step 3: Implement** `WarningFactory`, update parser and `ParsedAnswers`, implement `OpenSignService`.
- [ ] **Step 4: Run** `php artisan test --filter="OpenSignServiceTest|CheckInSubmitTest|DailySubmissionTest"`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: open signs service and warning factory`.

### Task 5: Scheduler and `follow_ups` in today's response

**Files:**
- Modify: `organ-track-be/app/Services/CheckInScheduleService.php`, `organ-track-be/app/Services/CheckInPlan.php`
- Modify: `organ-track-be/app/Http/Controllers/Api/CheckInController.php`
- Create: `organ-track-be/app/Http/Resources/OpenSignResource.php`
- Test: `organ-track-be/tests/Feature/CheckInScheduleServiceTest.php`, `organ-track-be/tests/Feature/CheckInTodayTest.php`

**Interfaces:**
- Consumes: `OpenSignService::dueFor`, `::signText`.
- Produces: `CheckInPlan` gets `public readonly Collection $signFollowUps` (OpenSign models) as a sixth constructor argument with default `collect()`. When fever is due, `SIGN-FEVER-01A` and `SIGN-FEVER-01B` are the first two entries of `questions`, outside the 12-card cap (`planFor` takes 12 of the normal cards, then prepends them). Questions whose `config['follow_up_only']` is true are never in the normal due list. `GET /check-in/today` adds `follow_ups: [{id, sign_code, sign_en, sign_mm, sensitive}]` (empty when `already_submitted`); the fever cards are removed from `questions` too when already submitted (existing behaviour: `questions` is empty).

- [ ] **Step 1: Write failing tests.** In `CheckInScheduleServiceTest`: `test_fever_cards_come_first_and_outside_the_cap` (open fever row with `last_asked_on` yesterday, a new user: `questions` count is 14 and the first two codes are `SIGN-FEVER-01A`, `SIGN-FEVER-01B`); `test_fever_cards_never_in_the_normal_list` (no open sign: neither code appears over 30 simulated days); `test_sign_follow_ups_listed` (an active `SIGN-SCREEN-01#14` row with `last_asked_on` yesterday gives one entry); `test_sweep_still_present_with_follow_ups`. In `CheckInTodayTest`: `test_follow_ups_have_no_levels` (the response's `follow_ups[0]` keys are exactly `id, sign_code, sign_en, sign_mm, sensitive`, and the text matches the option); `test_no_follow_ups_after_todays_report`.
- [ ] **Step 2: Run** `php artisan test --filter="CheckInScheduleServiceTest|CheckInTodayTest"`. Expected: FAIL.
- [ ] **Step 3: Implement** (inject `OpenSignService` into the scheduler; reject `follow_up_only` questions from the pool; set visible options on the fever cards like the other cards; `OpenSignResource` uses `signText`).
- [ ] **Step 4: Run** the filter plus the three 90-day simulations. Expected: PASS.
- [ ] **Step 5: Commit** `feat: follow-up cards and open signs in today's check-in`.

### Task 6: Submit opens signs and applies follow-ups

**Files:**
- Modify: `organ-track-be/app/Services/DailyCheckInService.php`, `organ-track-be/app/Http/Controllers/Api/AnswerController.php`
- Test: `organ-track-be/tests/Feature/OpenSignSubmitTest.php`

**Interfaces:**
- Consumes: `OpenSignService` (Task 4), `ParsedAnswers::$chosen`.
- Produces: `DailyCheckInService::submit(User $user, array $answers, string $timezone, ?string $today = null, mixed $followUps = []): CheckInSubmission`. Inside the existing transaction, after the answers and the report are saved: `openFromWarnings($user, $parsed->warnings, $reportDate)`, `recordFeverAnswers($user, $parsed->chosen, $reportDate)`, then `applyFollowUps($user, $followUps, $reportDate)`; the returned warnings are `WarningFactory::sort(array_merge($parsed->warnings, $stillThere))`. `AnswerController::submitDaily` passes `$request->input('follow_ups', [])`.

- [ ] **Step 1: Write failing tests** in `OpenSignSubmitTest`: `test_sweep_serious_tick_opens_a_sign` (option 14 gives an active `SIGN-SCREEN-01#14` row); `test_sweep_fever_tick_opens_fever_watch`; `test_rejected_submission_opens_nothing` (a bad number in the same request gives 422 and zero open signs); `test_saw_doctor_closes_and_other_users_sign_is_untouched`; `test_still_there_comes_back_as_a_warning` (response `warnings` contains option 14 with `still_there` true, level `urgent_today`); `test_went_away_keeps_the_sign_open`; `test_fever_answers_alone_are_accepted_and_a3_sets_the_end_date`; `test_fever_part_b_emergency_option_returns_an_emergency_warning` (B1 gives `emergency_now` first); `test_bad_follow_ups_shape_is_ignored` (`follow_ups` = `"x"` still returns 200).
- [ ] **Step 2: Run** `php artisan test --filter=OpenSignSubmitTest`. Expected: FAIL.
- [ ] **Step 3: Implement** the service and controller changes.
- [ ] **Step 4: Run** `php artisan test`. Expected: whole suite PASS.
- [ ] **Step 5: Commit** `feat: submit opens signs and records follow-up answers`.

### Task 7: Frontend follow-up step

**Files:**
- Modify: `organ-track-fe/src/components/checkin/checkinLogic.js`, `checkinLogic.test.js`, `checkinV3Text.js`, `CheckInCards.jsx`
- Modify: `organ-track-fe/src/pages/DailyCheckIn.jsx`

**Interfaces:**
- Consumes: `plan.follow_ups` (`{id, sign_en, sign_mm, sensitive}`), fever cards inside `plan.questions`.
- Produces: `export const SIGN_ANSWERS = ["still_there", "went_away", "saw_doctor"]`; `followUpPayload(entries)` returns `[{id, answer}]` from entries keyed `sign-<id>` whose `answer` is in `SIGN_ANSWERS`; `buildPayload` adds `follow_ups` only when that list is non-empty; component `SignFollowUps({signs, entries, onChange, onDone, lang, maskOn})` in `CheckInCards.jsx`; page phase `"signs"` (shown after loading when `follow_ups` is non-empty and `already_submitted` is false, before `step1`).

- [ ] **Step 1: Write failing tests** in `checkinLogic.test.js`: `followUpPayload` keeps answered sign entries only and ignores unknown answers and card entries; `buildPayload` includes `follow_ups` when present and omits the key otherwise.
- [ ] **Step 2: Run** `npm test`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement** the logic; the component (the sign's text through `pickText`, masked with `maskedTitle` when `sensitive` and the mask is on, three buttons "Still there / It went away / I saw a doctor", the note "Even if it went away, please see a doctor." under the buttons once "It went away" is chosen, a Continue button that is always enabled); the strings in `checkinV3Text.js` in English and Burmese (Burmese drafted, native check needed); the page phase and storing answers in the existing draft under `sign-<id>`.
- [ ] **Step 4: Run** `npm test`, `npx eslint` on the touched files, `npm run build`. Expected: PASS, clean.
- [ ] **Step 5: Commit** `feat(fe): follow-up step for open signs`.

### Task 8: Docs, whole-flow check, browser check

**Files:**
- Modify: `docs/DATABASE_SCHEMA.md`, `docs/API_DOCUMENTATION.md`, `docs/FEATURES_AND_USER_FLOWS.md`, `CLAUDE.md` (add `OpenSignService`, `WarningFactory` to the services list), `docs/superpowers/specs/question-delivery-progress.md`

- [ ] **Step 1: Docs.** Table `user_open_signs`; `follow_ups` in `GET /check-in/today` and in `POST /submit-daily`; the follow-up rules; the Phase 2 list in the parent progress file marks this slice done.
- [ ] **Step 2: Full suites.** `php artisan test`, `npm test`, `npm run build`. Expected: all pass.
- [ ] **Step 3: Browser check** on the throwaway database (port 3399, `walk`): tick "a fever" and chest pain on the weekly list, submit; set `last_asked_on` of both open rows to yesterday and delete today's report; reopen `/questions/daily` at 360px in English and Burmese. Expected: the "signs" step shows the chest sign with three buttons, the fever cards come first, no horizontal overflow; "Still there" brings back the urgent banner, "I saw a doctor" closes the sign (row `clinic_seen`); fever part A "it has gone" sets `fever_ended_on`.
- [ ] **Step 4: Commit** `docs: open signs and fever watch`.
