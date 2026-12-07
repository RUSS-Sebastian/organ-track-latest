# Missing Daily Habits Implementation Plan

> **For agentic workers:** Build test-first (failing test -> minimal implementation -> green test) on branch `feat/missing-daily-habits` (`from develop f44a64f`). Commit with `"Gemini committed: ..."`.

**Goal:** Activate **`ACT-FOOD-01`**, **`ACT-DRINK-02`**, **`ACT-TOB-01`**, **`ACT-ALC-02`**, and **`ACT-HEAT-02`** using multi-row tap counters (`48px+` `− / +`) and inline conditional follow-ups, with zero DB schema changes.

**Spec:** [2026-12-07-missing-daily-habits-design.md](../specs/2026-12-07-missing-daily-habits-design.md)

---

### Task 1: Overlay, Seeder, Config & Card Resource
**Files:**
- Modify: `organ-track-be/database/seeders/data/check_in_overlay.json`, `organ-track-be/database/seeders/CheckInQuestionSeeder.php`, `organ-track-be/config/check_in.php`, `organ-track-be/app/Http/Resources/CheckInCardResource.php`
- Test: `organ-track-be/tests/Feature/CheckInSeederTest.php`

1. Write failing tests in `CheckInSeederTest` verifying `ACT-FOOD-01` (2 custom rows: Fruit, Vegetables), `ACT-DRINK-02` (8 rows), `ACT-TOB-01` (4 rows, gated on `GATE-TOB-01` opt 3), `ACT-ALC-02` (`follow_up_only`, `triggered_by` `ACT-ALC-01 >= 1`, 6 rows), `ACT-HEAT-02` (`follow_up_only`, `triggered_by` `ACT-HEAT-01 in [2, 3, 4]`, 8 options), and `CheckInCardResource` serializing `options` + `triggered_by` on `number` row cards.
2. Activate all 5 entries in `check_in_overlay.json`, teach `CheckInQuestionSeeder` to seed `custom_options` when `entry['options']` is empty and persist `triggered_by` in `config`, move `ACT-FOOD-01` and `ACT-DRINK-02` into `config/check_in.php` `'core'`, and expose `options` + `triggered_by` in `CheckInCardResource`. Run `CheckInSeederTest` to pass.

### Task 2: Scheduler Follow-Ups, Multi-Row Answer Parser & Habit Build-Up Counts
**Files:**
- Modify: `organ-track-be/app/Services/CheckInScheduleService.php`, `organ-track-be/app/Services/CheckInPlan.php`, `organ-track-be/app/Http/Controllers/Api/CheckInController.php`, `organ-track-be/app/Services/CheckInAnswerParser.php`, `organ-track-be/app/Services/HabitBuildUpService.php`
- Tests: `organ-track-be/tests/Feature/CheckInScheduleServiceTest.php`, `CheckInTodayTest.php`, `CheckInSubmitTest.php`, `HabitBuildUpServiceTest.php`, `HabitLinksTest.php`

1. Write failing tests for:
   - `CheckInScheduleServiceTest` / `CheckInTodayTest`: `follow_up_cards` returned on `GET /api/check-in/today` for due parents (`ACT-HEAT-02`, `ACT-ALC-02`), 90-day cadence simulation still covers weekly/mood items cleanly with `7` daily core cards.
   - `CheckInSubmitTest`: accepts `rows: [{option_id, value}]` (storing all rows including `'0'`, rejecting bad/negative/out-of-range row counts with `422`, `"Not sure"` clearing rows to `unknown`, formatting `qa` text).
   - `HabitBuildUpServiceTest`: `ACT-FOOD-01` (`2+3 >= 5` helps; `1+2 < 5` doesn't; `0+0` counts as answered without helping), `ACT-DRINK-02` (`0` milk tea does NOT count as sweet drink; `>=1` energy drink does), `ACT-TOB-01` (`0` across rows doesn't count; `1` cheroot sums `>=1` harms), `ACT-HEAT-02` (`majority` Skin helps).
2. Implement cleanly in `CheckInScheduleService` / `CheckInController`, `CheckInAnswerParser`, and `HabitBuildUpService`. Run tests to green.

### Task 3: Frontend `MultiNumberCard`, Inline Follow-Ups & Browser Responsiveness
**Files:**
- Modify: `organ-track-fe/src/components/checkin/checkinLogic.js`, `organ-track-fe/src/components/checkin/checkinLogic.test.js`, `organ-track-fe/src/components/checkin/checkinV3Text.js`, `organ-track-fe/src/components/checkin/CheckInCards.jsx`, `organ-track-fe/src/pages/DailyCheckIn.jsx`

1. Write failing `node --test` tests in `checkinLogic.test.js` for `stepRowCount`, `validateRowCounts`, `isAnswered` / `buildPayload` (`rows` payload + `"Not sure"` + `"Skip"`), and `activeCardsWithFollowUps` (`ACT-HEAT-02` / `ACT-ALC-02` insertion & clearing).
2. Build `MultiNumberCard` in `CheckInCards.jsx` (`48px+` `−` and `+` counter buttons starting at `0`, tappable numeric value, Privacy Mask title/row hiding, `"Not sure"` / `"Skip"`, responsive at `360px` & `1280px+`), wire `activeCardsWithFollowUps` in `DailyCheckIn.jsx`, and verify `node --test`, `npm run build`, ESLint on touched files, **plus real Chrome browser verification at `360px` mobile and desktop in English and Burmese**.

### Task 4: Docs & Final Review
- Update `docs/FEATURES_AND_USER_FLOWS.md`, `docs/API_DOCUMENTATION.md`, and `docs/TESTING_GUIDE.md`, re-run `php artisan test`, `node --test`, `npm run build`, and ESLint, and inspect final `git diff`.
