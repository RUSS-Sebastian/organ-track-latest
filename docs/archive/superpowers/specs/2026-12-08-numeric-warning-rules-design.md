# Numeric Clinical Warning Rules (`Phase 2, Slice 1`): Design

> **Status:** Approved (`2026-12-07`)
> **Branch:** `feat/numeric-warning-rules` (from `develop` `05a0f12`)
> **Parent specs:** `docs/superpowers/specs/2026-12-06-question-delivery-v3-design.md`, `docs/superpowers/specs/2026-12-07-habit-build-up-results-design.md`, `docs/superpowers/specs/2026-12-07-missing-daily-habits-design.md`

---

## 1. Goal

Activate the remaining **6** clinical & numeric-threshold entries in `check_in_overlay.json` with **zero database schema migrations**:
1. **`ACT-PAIN-02`** — Paracetamol on heaviest day (`option 3: >8 tablets` -> `urgent_today`, plus inline follow-up `ACT-PAIN-02B` checking dose spacing / cold-flu overlap, and profile cautions for `<50 kg`, liver/kidney disease, and regular/heavy alcohol).
2. **`TREND-WEIGHT-01`** — Weight (`kg` / `lb` unit toggle, converted cleanly to canonical `kg` on submit; Asian BMI bands when non-pregnant with `HealthProfile.height_cm`: `<16.0` `urgent_today`, `16.0–16.9` `see_soon`, `>=23.0` + high waist/comorbidities `see_soon`; `>5%` weight drop over `<=6` months `within_2_weeks`; heart-failure sudden weight-gain follow-up `TREND-WEIGHT-01B`).
3. **`TREND-WAIST-01`** — Waist (`in` / `cm` unit toggle, converted cleanly to canonical `cm` on submit; skipped during pregnancy; waist-to-height `> 0.5` or sex cut-off `watch` / `see_soon` with elevated BMI).
4. **`TREND-BP-01`** — Multi-step Blood Pressure flow (`TREND-BP-01A` setting -> `TREND-BP-01B` dual systolic `60–260` / diastolic `30–160` mmHg + optional 2nd reading averaged -> `TREND-BP-01C` 12 WHO red-flag options triggered inline at `>=180` or `>=120` [`1..11` `emergency_now`, `12` `urgent_today`] -> `TREND-BP-01D` standing dizziness triggered for `<90/60`, age `>=80`, or T2DM [`2` `see_soon`]), plus pregnancy `>=140/90` `urgent_today` and multi-day elevated BP `see_soon` rules.
5. **`TREND-SUGAR-01`** — Diabetes-eligible (`GATE-DIAB-01 = 1` or `HealthProfile` diabetes/diabetes meds) multi-step blood glucose flow (`TREND-SUGAR-01A` meter check -> `TREND-SUGAR-01B` timing -> `TREND-SUGAR-01R` reading with `mg/dL` / `mmol/L` unit toggle -> `TREND-SUGAR-01C` DKA/HHS emergency options triggered inline above timing target `>130` pre-meal / `>=180` post-meal/other), plus hypoglycaemia `<54 mg/dL` (`urgent_today`) and `<70 mg/dL` (`see_soon`).
6. **`TREND-SUGAR-02`** — Diabetes-eligible HbA1c test (`TREND-SUGAR-02` -> inline `TREND-SUGAR-02B` `%` `3.0–20.0`, `>7.0%` -> `see_soon`, `6.5–7.0%` -> `watch`, plus anaemia/kidney/liver/pregnancy caveats).

---

## 2. Key Technical Decisions

- **Parts + Custom Parts (Zero Migrations):**
  - Extend `CheckInQuestionSeeder` to iterate `custom_parts` (like `ACT-PAIN-02B`, `TREND-WEIGHT-01B`, `TREND-BP-01B`, `TREND-SUGAR-01R`, `TREND-SUGAR-02B`) alongside bank `parts`, seed per-option `min/max/step/optional` inside `custom_options` / `config.number.per_option`, and preserve `alt_units` on `config.number`.
- **Dual-Row / Pair Numeric Validation:**
  - `CheckInAnswerParser` supports `per_option` bounds and `optional: true` rows (e.g. Reading 2 in `TREND-BP-01B` can be omitted cleanly, while Reading 1 top & bottom are required, plus `diastolic < systolic` guard per reading pair).
- **Server-Side `NumericWarningService`:**
  - Evaluates numeric & cross-question rules on submitted answers using `HealthProfileService` + historical `user_answers`, returning structured `WarningFactory`-compatible warnings sorted into `warnings[]` (without triggering `OpenSignService` open-sign rows, which stay scoped to `SIGN-SCREEN-01` and `SIGN-FEVER-01`).
  - Also adjusts `CheckInScheduleService` eligibility for `HealthProfile`-known diabetes, pregnancy, age `>= 80`, heart failure, and weekly `TREND-BP-01A` cadence when `GATE-BPDEV-01 = 1`.
- **Frontend Numeric & Chained Trigger UI:**
  - `checkinLogic.js`: chained `activeCardsWithFollowUps` (supporting `options`, `min_value`, `any_row_min`, `any_row_max_lt`, `sugar_above_target`), `convertUnitValue`, and per-row pair validation (`isPairNumberCard`).
  - `CheckInCards.jsx`: `UnitNumberCard` (single typed number + `48px+` unit pill switcher) and `PairNumberCard` (1–2 blood pressure systolic/diastolic pairs starting blank instead of `0`, optional 2nd reading toggle). Both tested in real Chrome across `360px` mobile and `1280px` desktop in English & Burmese.
