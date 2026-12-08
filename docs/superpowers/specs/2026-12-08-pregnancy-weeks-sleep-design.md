# Pregnancy Gestational Weeks & Side-Sleep (`GATE-PREG-01B`, `ACT-SLEEP-04`, `ACT-PAIN-01` `>= 20w`): Design

> **Status:** Approved (`2026-12-08`)
> **Branch:** `feat/pregnancy-weeks-sleep`
> **Parent specs:** `docs/superpowers/specs/2026-12-06-question-delivery-v3-design.md`, `docs/superpowers/specs/2026-12-08-numeric-warning-rules-design.md`

---

## 1. Goal

Track gestational age in weeks for pregnant users with **zero database migrations**, enabling:
- Late-pregnancy side-sleeping check-in (`ACT-SLEEP-04`, from 28 known weeks) with its `Uterus` habit link and calm `watch` tip, plus an automatic side-sleep tip when gestational weeks are unknown.
- Week-aware NSAID/ibuprofen guidance (`ACT-PAIN-01`, `>= 20w` or unknown weeks `see_soon` vs `< 20w` `watch`, profile condition `watch`, and unknown pregnancy status `watch` for women).

## 2. Technical Design

### 2.1 `PregnancyWeeks` Derivation (`organ-track-be/app/Services/PregnancyWeeks.php`)
- Only meaningful when the user is currently known to be pregnant (`GATE-PREG-01` = Yes or active `HealthProfile` `sex_health.pregnant === "yes"` with non-expired `due_date`).
- Computes candidate weeks from the newest dated source (check-in answer wins on ties):
  1. **`GATE-PREG-01B`** ("How many weeks pregnant are you?", `1–42` weeks, `follow_up_only` triggered by `GATE-PREG-01` option `1`): `answered_value + intdiv(elapsed_days, 7)`.
  2. **`HealthProfile` `sex_health.due_date`**: `intdiv(280 - days_left_until_due_date, 7)`, dated by `profile.section_dates.sex_health`.
- Returns `?int` only if `0 <= weeks <= 42`; returns `null` when neither source exists, `"Not sure"` was answered, or the derived value is out of range.

### 2.2 Question Seeding & Scheduling (`check_in_overlay.json`, `CheckInQuestionSeeder`, `CheckInScheduleService`)
- **`GATE-PREG-01B`:** Defined under `GATE-PREG-01.custom_parts.B` (`cadence_days: 90`, `priority: clinical`, `gender: female`, `follow_up_only: true`, `triggered_by: { code: "GATE-PREG-01", options: [1] }`, `type: number`, `number: { unit: "weeks", min: 1, max: 42, step: 1 }`).
- **`ACT-SLEEP-04`:** Activated (`cadence_days: 7`, `priority: clinical`, `gender: female`, `eligible_if: GATE-PREG-01 option 1`, `min_pregnancy_weeks: 28`).
- `CheckInScheduleService` checks `min_pregnancy_weeks` against `facts['pregnancy_weeks']` (requiring `!== null && >= min_pregnancy_weeks`), and exposes `pregnancy_weeks` in `plan.context`. Unknown weeks never ask `ACT-SLEEP-04`.

### 2.3 Habit Links & Warning Rules (`check_in_links.json`, `HabitBuildUpService`, `NumericWarningService`)
- **`HabitBuildUpService` & `check_in_links.json`:**
  - `HabitBuildUpService::applies()` supports `condition: "pregnant_20w"` (`$pregnant && ($pregnancyWeeks === null || $pregnancyWeeks >= 20)`) and `condition: "pregnant_28w"` (`$pregnant && $pregnancyWeeks !== null && $pregnancyWeeks >= 28`).
  - `ACT-SLEEP-04` (`period: "period"`, `no_info: [3]`): option `2` (falling asleep on back) links to `Uterus` (`harms`, `moderate`, `pregnant_28w`).
  - `ACT-PAIN-01`: `value >= 1` links to `Uterus` (`harms`, `strong`, `pregnant_20w`).
- **`NumericWarningService`:**
  - `evaluateSideSleep()`: `ACT-SLEEP-04` option `2` (`901`) or `3` (`902`) emits a calm `watch` tip (safe side-sleeping from 28 weeks; turn onto side if waking on back).
  - `evaluateNsaid()` (`ACT-PAIN-01` `value > 0`):
    - `pregnancyStatus === "yes"` and (`weeks === null || weeks >= 20`): `see_soon` (`901`) — avoid ibuprofen-type painkillers from 20 weeks / unknown weeks; paracetamol is usually best; low-dose aspirin only if advised by a health worker.
    - `pregnancyStatus === "yes"` and `weeks < 20`: `watch` (`902`) — avoid ibuprofen unless advised by doctor/pharmacist.
    - `pregnancyStatus === "unknown"` (women without a "No" gate/profile answer): `watch` (`904`) — if pregnant, consult a health worker first.
    - Profile risk conditions (`gastritis_ulcer`, `heart_attack`, `heart_failure`, `irregular_heartbeat`, `high_bp`, `stroke`, `fatty_liver`, `cirrhosis`, `hepatitis_b`, `hepatitis_c`, `kidney_disease`, `bleeding`, `asthma`): `watch` (`903`).

### 2.4 Frontend (`organ-track-fe`)
- `checkinV3Text.js`: adds `unitText.weeks` (`weeks` / `ပတ်`) and `ciText.pregnancySideSleepTip` (bilingual, marked `// needs native check`).
- `CheckInCards.jsx`:
  - `PregnancyNotice({ lang, showSideSleepTip = false })` renders `ciText.pregnancySideSleepTip` as a block `<span className="mt-2 block font-medium">` inside the amber `role="note"` box when `showSideSleepTip` is true.
  - `NumberCard` renders `<PregnancyNotice lang={lang} showSideSleepTip />` above `SideButtons` when `card.code === "GATE-PREG-01B"` and `entry?.unknown` is true, showing the calm side-sleep tip immediately upon tapping `"Not sure"`.
- `DailyCheckIn.jsx`: computes effective `pregnancyWeeks` from today's `GATE-PREG-01B` entry (yielding `null` on `"Not sure"` or `Number(canonicalValue)` when valid, otherwise falling back to `plan?.context?.pregnancy_weeks ?? null`) and passes `showSideSleepTip={pregnant && pregnancyWeeks === null}` to `PregnancyNotice` on both `already` and `done` phases.

### 2.5 Database
- **Zero database migrations.** Uses existing `check_in_questions.config`, `user_answers`, and `health_profiles.sections`.
