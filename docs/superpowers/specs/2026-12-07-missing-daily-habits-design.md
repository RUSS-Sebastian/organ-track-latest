# Missing Daily Habits (`Phase 2, Next Slice`): Design

> **Status:** Approved (`2026-12-07`)
> **Branch:** `feat/missing-daily-habits` (from `develop` `f44a64f`)
> **Parent specs:** `docs/superpowers/specs/2026-12-06-question-delivery-v3-design.md`, `docs/superpowers/specs/2026-12-07-habit-build-up-results-design.md`

---

## 1. Goal

Turn on the **5** currently inactive `ACT-*` lifestyle habits whose bank links and definitions are ready without needing new numeric medical rules or database schema migrations:
1. **`ACT-FOOD-01`** — Fruit & vegetables (`2` rows: Fruit portions, Vegetable portions; `daily` core)
2. **`ACT-DRINK-02`** — Drinks by type (`8` rows: Milk tea, 3-in-1, Plain tea, Plain coffee, Soda, Energy drink, Juice, Other sweet drinks; `daily` core)
3. **`ACT-TOB-01`** — Tobacco smoked in last 24h (`4` rows: Cigarettes, Cheroots, Cigars, Hand-rolled/pipes; `daily` when `GATE-TOB-01 = Now`)
4. **`ACT-ALC-02`** — Alcohol amount on heaviest drinking day (`6` rows; **inline follow-up** right after `ACT-ALC-01 >= 1` day)
5. **`ACT-HEAT-02`** — Sun protection (`8`-option multi-choice; **inline follow-up** right after `ACT-HEAT-01` options `2, 3, or 4`)

*(Note: `ACT-SLEEP-04` stays deferred until pregnancy-weeks tracking is added; numeric clinical warning rules `TREND-BP/SUGAR/ACT-PAIN-02` stay deferred to their own safety slice.)*

---

## 2. Design Decisions

### A. Multi-Row Number Input (`question_type = 'number'` + `config.number.rows = true`)
- **Zero DB migrations:** Live `questions.question_type` already accepts `'number'`, and `user_answers` already stores multiple rows per question (`option_id` + `answer_value` + `answer_status`).
- **`CheckInQuestionSeeder` & Overlay:** `ACT-FOOD-01` seeds its `2` rows (`1: Fruit portions`, `2: Vegetable portions`) from `check_in_overlay.json` custom rows; `ACT-DRINK-02`, `ACT-TOB-01`, and `ACT-ALC-02` use their already-parsed `check_in_bank.json` options (`1..8`, `1..4`, `1..6`).
- **`CheckInCardResource`:** Includes `options` on `number` cards when `config.number.rows` is `true`.

### B. Tap-Friendly Responsive Counter UI (`owner choice #1`)
- **`MultiNumberCard` (`CheckInCards.jsx`):**
  - Renders each row with a clear bilingual label, **`48px+` `−` and `+` counter buttons** starting at `0`, and a tappable/editable numeric value in the center (`0..max`) for larger counts without forcing the mobile keyboard up for `0/1/2`.
  - Respects `Privacy Mask` (`maskedTitle` hides drink/tobacco/alcohol unit/row context until revealed).
  - Keeps `"Not sure"` (`clears rows / mutually exclusive` at bottom) and `"Skip"` when `skippable = true` (`ACT-ALC-02`).
  - Verified responsive in real browser viewports from **`360px` mobile** up to **desktop widths** (zero horizontal overflow, clipped Burmese text, or unreachable buttons).

### C. Parser & Habit Build-Up Counting (`Zero False Matches on 0`)
- **All-zero honesty:** Submitting a multi-row card submits all visible rows (`{ option_id, value }` from `0` up to `max`). Every row is validated (`0 <= value <= max`, whole `step: 1`, rejects invalid input `422`) and stored (`option_id`, `answer_value`, `answer_status = 'answered'`). An explicit `"0 across all rows"` still marks the day answered without matching harm/help links.
- **`HabitBuildUpService::answers()`:** Stores `row_values[option_no] = (float) answer_value`, only adds `$option_no` to `options[]` when `$answer_value === null || (float)$answer_value > 0` (preventing `0`-cup Milk Tea from triggering `ACT-DRINK-02` options `[1, 2, 5, 6, 8]`), and sums `row_values` when matching numeric links (`ACT-FOOD-01` `fruit + veg >= 5`, `ACT-TOB-01` `sum >= 1`).
- **`HabitBuildUpService::ruledOut()` / `todayEffects()`:** Works seamlessly (`ACT-HEAT-02` already in `check_in_links.json`; `ACT-FOOD-01`, `ACT-DRINK-02`, `ACT-TOB-01` already mapped; `ACT-ALC-02` records detailed counts on `user_answers` and `qa` while `ACT-ALC-01` continues counting alcohol days in `check_in_links.json`).

### D. Inline Conditional Follow-Ups (`ACT-ALC-02` & `ACT-HEAT-02`)
- Both use `'follow_up_only' => true` in `check_in_overlay.json` (never taking up due-list slots unless triggered) plus a `'triggered_by'` rule (`ACT-ALC-01 >= 1` or `ACT-HEAT-01 in [2, 3, 4]`).
- `GET /api/check-in/today` includes eligible `follow_up_cards` matching cards scheduled today; `DailyCheckIn.jsx` dynamically inserts triggered follow-up cards immediately after the parent card is answered and skips them if the trigger condition isn't met.

### E. Scheduler Capacity Check
- Moving `ACT-FOOD-01` and `ACT-DRINK-02` into `config/check_in.php` `'core'` raises `core` from `5` to `7` (`leaving 5 due slots inside max_cards = 12`). Existing 90-day scheduler simulation tests will be re-run (and adjusted if needed) to verify `MOOD` / weekly items never starve at `2/week`, `5/7`, or `7/7`.

---

## 3. Verification Plan
- **Backend (`PHPUnit`):** `CheckInQuestionSeederTest`, `CheckInScheduleServiceTest` (`90-day` simulation with `7` core), `CheckInAnswerParser` / submit API tests (`multi-row 0 vs positive vs invalid 422 vs unknown`), `HabitBuildUpServiceTest` (`fruit+veg >= 5`, `sweet drink >0 vs 0`, `tobacco sum >= 1`, `ACT-HEAT-02`), full `php artisan test`.
- **Frontend:** `node --test` pure logic tests for `MultiNumberCard` validation/payload/triggers + `npm run build` + ESLint on touched files + **real browser responsiveness check at `360px` mobile and desktop (`>=1024px`)** in English and Burmese.
- **Docs:** Update `docs/FEATURES_AND_USER_FLOWS.md`, `docs/API_DOCUMENTATION.md`, and `docs/TESTING_GUIDE.md` after implementation.
