# Mood Screening Pair (`MOOD-PHQ-01` & `MOOD-GAD-01`): Design

> **Status:** Approved (`2026-12-08`)
> **Branch:** `feat/mood-screening` (from `develop` `5ee89fb`)
> **Parent specs:** `docs/superpowers/specs/2026-12-06-question-delivery-v3-design.md`, `docs/research/check-in-questions.md` (§MOOD-PHQ-01, §MOOD-GAD-01)

---

## 1. Goal

Activate the 2-item **PHQ-2** (`MOOD-PHQ-01`) and **GAD-2** (`MOOD-GAD-01`) mood screens every 14 days (using the paired 2-card slot already reserved in `CheckInScheduleService`) with **zero database migrations**.

## 2. Technical Design

- **Overlay & Resource (`check_in_overlay.json`, `CheckInQuestionSeeder`, `CheckInCardResource`):**
  - Activate `MOOD-PHQ-01` and `MOOD-GAD-01` (`cadence_days: 14`, `priority: clinical`, `sensitive: true`, `skippable: true`), storing the 2 validated sub-items in `config.items` (`[{ item_no: 1, text_en, text_mm }, { item_no: 2, text_en, text_mm }]`) and exposing `items` in `CheckInCardResource`.
- **Answer Storage (`CheckInAnswerParser`):**
  - Accepts `answers[].items = [{ item_no: 1, option_id }, { item_no: 2, option_id }]` for mood cards (requiring both items with valid active options of that question; otherwise `422 invalid_answer`).
  - Persists 2 rows in `user_answers` (`option_id` = selected option, `answer_value` = `"1"` or `"2"` for item number, `answer_status = 'answered'`). `"Not sure"` (`status: 'unknown'`) saves 1 `unknown` row; `"Prefer not to answer"` (`skipped`) omits the card without saving a score.
- **Scoring & Warnings (`NumericWarningService`):**
  - Computes PHQ-2 and GAD-2 total (`sum(option_no - 1)`, range `0–6`).
  - Score `>= 3` emits a non-urgent `see_soon` warning (tailoring wording when `HealthProfile` already lists depression or anxiety, never stating a diagnosis, never emitting `emergency_now`).
- **Frontend (`MoodCard`, `checkinLogic.js`, `DailyCheckIn.jsx`):**
  - Renders both numbered items with `48px+` choice buttons (`grid-cols-1 sm:grid-cols-2`), Privacy Mask hiding heading + items until tapped, `"Not sure"` + `"Prefer not to answer"` skip toggle, and a calm bilingual support note (shown even when skipped).
  - Verified responsive in real Chrome across `360x780` mobile and `1280x800` desktop in English & Burmese.
