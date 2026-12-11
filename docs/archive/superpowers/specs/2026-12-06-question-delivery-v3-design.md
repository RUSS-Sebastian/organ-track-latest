# Check-in delivery design v3

| | |
|---|---|
| Date | 2026-12-06 |
| Status | Draft for owner approval |
| Supersedes | `2026-12-03-question-delivery-design.md` (v2), which `docs/CLAUDE_FINAL_REVIEW_PLAN.md` judged REVISE |
| Question content | `docs/research/check-in-questions.md` (68 entries, not doctor-reviewed, Burmese not native-reviewed) |
| Branch | design: `design/question-delivery-v3`. Build: `feat/check-in-v3` from `develop` |

## 1. Intent

Replace the 62 old daily questions with the sourced question bank, delivered by a simple scheduler. The daily check-in must stay short, and warning signs must always be reachable without a doctor being involved in the build.

**Why this shape.** The owner has no clinician and a project show on **2026-12-17**, with a small pilot and public use later. So v3 does three things:

1. It asks only questions the bank has already sourced.
2. It never claims protection it cannot back up.
3. When unsure it sends the user to a doctor, never the other way.

## 2. Goals, non-goals, anti-goals

**Goals**
- New daily check-in built from the bank, at most 12 cards a day, with safety screens outside that count.
- A warning-signs screen that is one tap from the first screen and runs automatically at least every 7 calendar days.
- A deterministic warning level shown to the user, independent of the AI report.
- A privacy mask for shared phones.
- Everything bilingual (English/Burmese), per CLAUDE.md.

**Non-goals (deferred, not dropped; see §10)**
Caregiver mode, offline/PWA, audio clips, postpartum mode, ANC sync, "One Gentle Focus", streaks, a same-day edit flow, an in-app clinician-style triage card.

**Anti-goals (the design has failed if any of these happens)**
- The app says "no warning signs" or "all clear" from unanswered, unknown or skipped answers.
- Any tip or result advises drinking more water for a user with heart failure or kidney disease, or an unknown profile.
- A warning level is made *less* cautious than the bank states, with no doctor to check it.
- The app implies the postpartum period, fetal movement or gestational diabetes are checked.

## 3. Constraints

- Live DB `organ_track` (MariaDB, XAMPP) is the schema source of truth. Every migration must mirror live constraint names and collations (`docs/DATABASE_SCHEMA.md`). The builder checks the live collation of `user_answers` and `questions` before writing migrations.
- No tables beyond those approved here: `user_open_signs` (Phase 2) only.
- AI stays server-side via `OpenRouterClient`. Controllers stay thin; logic goes in `app/Services/`.
- Existing user data (1,398 answers, 62 old daily questions, reports) is never deleted.
- `GenerateDailyHealthReportJob` and scoring are unchanged except for how unknown answers are described (§6).
- Frontend calls go through `src/api/axios.js` only. New UI strings need both languages.

## 4. Approaches considered (scheduling)

| | Idea | Trade-off |
|---|---|---|
| **A. Due list + limit (chosen)** | Each question has a cadence in days. Each day, show the daily core, then the most overdue questions, up to a card limit. Safety screens sit outside the limit. | Simple, predictable, easy to test with a simulation. Users who check in rarely get every question less often, but each one still comes round. |
| B. Repaired v2 blocks + priority formula | Weekly blocks and a ratio formula with reserved slots. | Closest to v2, but the review showed it starves items, and it is the hardest to test before 17 Dec. |
| C. Fixed weekly calendar | Each weekday has fixed topics. | Easy to explain; a missed day loses that topic for a week. |

The owner chose A.

## 5. How a check-in works

### 5.1 Screen order

1. **Open warning check (Step 1).** Two buttons, neither pre-selected: "Nothing unusual noticed" and "Something feels off". No pre-ticked green choice. Button order does not rotate.
2. **"Something feels off"** opens `SIGN-SCREEN-01` immediately (§7). This is the same list the weekly sweep uses, so every emergency option is one tap away. No separate symptom-group mapping.
3. **Weekly sweep.** If `SIGN-SCREEN-01` was last answered 7 or more calendar days ago (or never), it is shown automatically after Step 1. It counts calendar days, not active days. It is outside the card limit and is never deferred.
4. **Habit and measure cards** from the due list (§5.2), at most 12.
5. **Submit.** Warning levels from the answers come back with the submit response (§7.3). The AI report is generated as today.

### 5.2 Due list

Each question has `cadence_days`, taken from the "Suggested cadence" field in the bank (builder reads the bank for each entry; where it is a range, use the shorter). A question is **due** when it has never been answered, or `today - last_answered >= cadence_days`. `last_answered` comes from `user_answers.answered_date` (including `unknown` answers; not `skipped`).

Selection for one session, in order, until 12 cards:

1. **Gates not yet answered**, at most 3 a day, in this order: `GATE-PREG-01` (female only), `GATE-MED-01`, `GATE-DIAB-01`, `GATE-TOB-01`, `GATE-BETEL-01`, `GATE-ALC-01`, `GATE-BPDEV-01`. A gate is re-asked every 90 days. (My call: this stops day 1 exceeding the cap: 3 gates + 7 core = 10.)
2. **Daily core**, always: `ACT-SLEEP-01`, `ACT-DRINK-01`, `ACT-DRINK-02`, `ACT-FOOD-01`, `ACT-FOOD-03`, `ACT-FOOD-05`, `ACT-MOVE-01`. (From v2 §4.3; builder confirms each is "daily" in the bank.)
3. **Reserved:** `MOOD-PHQ-01` and `MOOD-GAD-01` when due, as a pair (counts as 2 cards).
4. **Everything else that is due and eligible**, most overdue first (`days_since / cadence_days`; never-asked counts as infinitely overdue, ties broken by `priority`: clinical > habit).

**Eligibility** (`eligible_if`, declared in the seed data per question): gender (existing `gender` column); gate answers (e.g. `ACT-TOB-01` only if the smoking gate says yes; `ACT-BETEL-01` only if the betel gate says yes; `ACT-ALC-02` only after `ACT-ALC-01` shows drinking; `TREND-SUGAR-*` only if the diabetes gate says yes; `TREND-WEIGHT-01` weekly only with heart failure in the profile, else 30 days; `ACT-SLEEP-04` only if pregnant 28 weeks or more; `ACT-HEAT-01` as the bank says). The builder takes each rule from the entry's "Applies to" field.

If the 12-card limit is reached, the less-overdue items wait; nothing is deleted. Safety screens (§7) and open-sign follow-ups (Phase 2) never count toward 12 and are never dropped to make room.

**Starvation rule (acceptance test).** A 90-day simulation (§11) must show: `MOOD-*` asked within `cadence + 7` days; the sweep within 7 calendar days of any check-in after it is due; and every eligible question asked at least once per 90 days for a user checking in 2 times a week.

### 5.3 Answer types

| Bank type | Card | Stored |
|---|---|---|
| Single choice | radio buttons | one `user_answers` row with `option_id` |
| Multiple choice (tick several) | checkboxes; "none" and "clear" options exclusive as the bank says | one row per ticked option |
| Number with unit (hours, glasses, BP, weight) | numeric keypad (no steppers), pre-filled with nothing; range from the bank | `answer_value` text; `option_id` NULL |
| "Not sure" button (every card) | | row with `answer_status = 'unknown'`, no option, no value |
| "Skip" (private/optional cards only) | | no row; question stays due |

Nothing is pre-filled from yesterday. (A "same as yesterday" button turned recall into rubber-stamping in v2.)

## 6. Data model (all changes nullable-first, each with a migration mirroring the live DB)

**`questions`** (add; do not touch existing rows)
- `code` VARCHAR(32) NULL, unique. e.g. `ACT-SLEEP-01`. Old 235 rows stay NULL.
- `question_type` enum gains `'number'` (existing `'single'`, `'multiple'` stay).
- `config` JSON NULL: `{cadence_days, priority, eligible_if, unit, min, max, step, sensitive, mask_group}`.
- Old daily questions 174–235: set `is_active = 0` (not deleted; past answers point to them). The symptom questionnaire (1–173) is untouched.

**`question_options`** (add, nullable): `warning_level` VARCHAR(20) NULL, `meaning` text NULL: the bank's "Meaning" column. Existing rows unaffected.

**`user_answers`**
- `option_id` becomes NULL-able (FK and cascade unchanged).
- `answer_value` VARCHAR(32) NULL.
- `answer_status` VARCHAR(16) NOT NULL DEFAULT `'answered'` (`answered`, `unknown`).
- No unique key is added (live table has none). This is a deliberate limit: one row per ticked option.

**`health_reports`**: no change. The daily report stays once per user per day (409 on a second submit, as today). Same-day editing is Phase 2.

**`user_open_signs`** (Phase 2, owner-approved): `user_id` FK cascade, `sign_code` VARCHAR(32), `status` (`active`, `fever_watch`, `clinic_seen`, `resolved`), `opened_on`, `last_asked_on`, `fever_ended_on` NULL, `resolved_on` NULL, timestamps. Collation matches its neighbours.

**Seeding.** A script parses the bank's entry tables into `organ-track-be/database/seeders/data/check_in_questions.json`. The JSON is committed and reviewed by hand; the seeder reads the JSON, never the markdown. The seeder is idempotent (upsert by `code`). It carries both languages for every question and option, including the Burmese the bank already has. The five missing Burmese urgency-level phrases are drafted by the builder (a translation task, not a medical one) and flagged `needs native check` in the JSON.

**Organ links.** The bank's organ links are not scored by rule in v3. They stay in the JSON for a later use. Scoring stays AI-driven as today.

## 7. Warning signs

### 7.1 `SIGN-SCREEN-01` and the level of each option

Phase 1 seeds `SIGN-SCREEN-01` with all 37 options, each with its `warning_level` from the bank's own wording: `emergency_now`, `urgent_today`, `within_2_days`, `within_2_weeks`, `see_soon`, `watch`. Options 30–36 (the private panel) can be skipped as a group, as the bank says.

Screen layout: the 37 options split into body-area groups over several screens (my call; the review flagged one long list at 360px). Emergency groups come first. "None of these" gets a neutral tick, not a "healthy" green, and the text never says "no warning signs", only "none of these noticed".

### 7.2 Level rules (no doctor)

- The bank's levels are copied as written. **Nothing is made less cautious.**
- Two cautious changes from the review's P1-13 are adopted because they only raise urgency: a severe low-sugar answer (`SIGN-SUGAR-02` option 5) becomes `urgent_today`, and the bank's rule that a reading above target plus nausea is "emergency now" is kept as written.
- Six levels need Burmese: drafted once, as fixed phrases.
- The "emergency now" message (do not drive yourself) is kept as the bank has it.

### 7.3 What the user sees

The submit response includes `warnings: [{code, level, text_en, text_mm}]`, ordered most urgent first. The result screen shows a warning banner above the AI report whenever any level is `urgent_today` or higher, and the report cannot reorder or hide it. Lower levels are listed under it. Unknown or skipped sweep answers never produce "none noticed".

### 7.4 Pregnancy

If the user says they are pregnant: `SIGN-PREG-01` becomes due every 7 days, and the sweep's pregnancy option remains in the daily "something feels off" path. A fixed notice is shown on that card and on the result: "This app only checks for pre-eclampsia danger signs. It cannot check bleeding, fetal movement, diabetes or the weeks after birth. See your midwife or doctor for those." If the pregnancy gate indicates a recent birth or ended pregnancy, the user sees: "This app can't check after-birth health. Please see a doctor or midwife if you have bleeding, fever or pain." No postpartum questions are scheduled.

## 8. Privacy mask

One button on Home and on the check-in. It is a client-side flag in `localStorage` (wrapped in try/catch, off if unavailable). It exists to stop shoulder-surfing on a shared phone; it is **not** security, and the UI says so.

- Cards with `config.sensitive = true` (`ACT-ALC-*`, `MOOD-*`, `ACT-TOB-*`, `ACT-BETEL-*`, `SIGN-WOMEN-*`, `SIGN-MEN-01`, `SIGN-BREAST-01`, `SIGN-GENITAL-01`, and the private panel of the sweep) show a neutral heading, "General wellness question", and reveal the real text on tap.
- Results and Home show neutral labels for the same items.
- **Urgent results are never hidden.** At `urgent_today` or higher the banner shows "Needs attention, tap to read". The helpline/emergency text on the card is never masked.
- No PIN in v3.

## 9. Existing-app fixes included

1. `DailyCheckInService::collectAnswers` currently keeps only `option_ids[0]` (line 162); it must store every ticked option. Done first, with its own test.
2. 18+ rule in `SaveHealthProfileSectionRequest` (`birth_year`): reject years that make the user under 18. The bank is for adults only.

## 10. Phasing and what is left

**Phase 1: target Dec 16 (show on Dec 17).** Fixes (§9). Migrations. Bank parser, JSON and seeder. `CheckInScheduleService`. `GET /api/check-in/today`. Updated `POST /api/submit-daily` (multi-select, number, unknown, `warnings`). Frontend: Step 1 opener, card types, sweep screens, warning banner, privacy mask. Old daily questions switched off. Tests (§11). Docs updated.

**Phase 1 cut line if time runs short, in this order:** (1) the number keypad cards fall back to banded choices where the bank gives bands; (2) the Burmese urgency phrases are shown in English only for the five missing levels, marked in the UI; (3) the sweep drills stay as the options' own levels without follow-up drill screens.

**Phase 2 (after the show):** the 23 conditional drills as follow-up screens; `user_open_signs` with "Still there / It went away / I saw a doctor"; serious signs stay open until "I saw a doctor"; fever danger-sign questions daily while febrile and for 3 calendar days after (the 3 is the design's own cautious choice, labelled as such; the bank says "a few days"); the show-at-clinic card; the night-shift day clock; same-day edit with a revision flow.

**Not planned:** caregiver mode, offline/PWA, audio, ANC sync, postpartum mode, One Gentle Focus, streaks. They return only as new designs, and the new organs (mouth, breast, blood and others) are an open decision.

**Left to the builder:** the exact `cadence_days` and `eligible_if` per entry from the bank; the screen-group split of the 37 sweep options; exact Burmese phrasing of the new UI strings (flag `needs native check`); keypad ranges per number question from the bank.

## 11. Tests (required before merge)

- **Scheduler simulation (PHPUnit):** 90 days at 7/week, 5/week and 2/week for a user with diabetes and high blood pressure. Assert: ≤12 habit cards a day; sweep within 7 calendar days of a check-in once due; `MOOD-*` within `cadence + 7`; every eligible question asked at least once in 90 days at 2/week.
- **Submit:** multi-select stores every option; a number answer stores `answer_value`; an `unknown` answer stores no option and is described to the AI as "Not sure", never as a normal answer; duplicate submit still returns 409.
- **Warnings:** each sweep option's level equals the seed JSON; a banner is returned for `urgent_today` and above; no response says "no warning signs" for empty or unknown answers.
- **Migrations:** run on a copy of the live MariaDB (not SQLite alone) and check collation and FK names.
- **Frontend:** `npm run build` passes; lint adds no new errors; manual run at 360px width in both languages.
- **Docs:** update `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md`, `FEATURES_AND_USER_FLOWS.md` and the Progress file.

## 12. Calls I made that the owner may overrule

1. 12-card cap with 3 gates a day and a reserved slot for the mood pair.
2. "Something feels off" opens the full `SIGN-SCREEN-01`, not a custom shorter list.
3. Number answers stored as text in a new `answer_value` column rather than banded options.
4. No same-day edit in Phase 1 (v1 behaviour kept: one report a day).
5. Vaping (`ACT-TOB-02`) is asked as a normal optional, skippable question, stored on the server, with no privacy promise (v2's browser-only plan is dropped).
6. The fever 3-day watch and its Burmese urgency phrases are drafted by me, not a clinician, and labelled so.
