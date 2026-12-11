# Remaining 22 `SIGN-*` Follow-Up Drills: Design

> **Status:** Approved (`2026-12-08`)
> **Branch:** `feat/sign-followup-drills`
> **Parent specs:** `docs/superpowers/specs/2026-12-06-question-delivery-v3-design.md`, `docs/superpowers/specs/2026-12-06-open-signs-fever-watch-design.md`

---

## 1. Goal

Activate all remaining **22** warning-sign follow-up drills (`SIGN-*`) triggered from `SIGN-SCREEN-01` in `check_in_overlay.json` with **zero database migrations**, delivering targeted `A`/`B` and single-card drills immediately after the sweep in both normal check-in submission and same-day `"Check warning signs"` recheck mode.

## 2. Technical Design

### 2.1 Question Seeding & Overlay (`check_in_overlay.json`, `CheckInQuestionSeeder`)
- Activates all remaining 22 `SIGN-*` entries as `follow_up_only: true` (`17` single-card drills + `5` two-part `A`/`B` drills = `27` active `follow_up_only` cards from those 22 drills, alongside the existing `SIGN-FEVER-01A` / `SIGN-FEVER-01B` pair):
  - **Single-card drills (17):** `SIGN-STROKE-01`, `SIGN-BREATH-01`, `SIGN-MOUTH-01`, `SIGN-THROAT-01`, `SIGN-BOWEL-01`, `SIGN-URINE-01`, `SIGN-LIVER-01`, `SIGN-SWELL-01`, `SIGN-SKIN-01`, `SIGN-WEIGHT-01`, `SIGN-SUGAR-01`, `SIGN-SUGAR-02`, `SIGN-FAINT-01`, plus the 4 sensitive/private single-card drills (`SIGN-WOMEN-01`, `SIGN-BREAST-01`, `SIGN-MEN-01`, `SIGN-GENITAL-01`).
  - **Two-part `A`/`B` drills (5 pairs = 10 cards):** `SIGN-CHEST-01A`/`B`, `SIGN-COUGH-01A`/`B`, `SIGN-HEAT-01A`/`B`, `SIGN-PREG-01A`/`B`, and `SIGN-WOMEN-02A`/`B`.
- Supports `no_store` options (e.g. `"Prefer not to answer"` on `SIGN-PREG-01A`, `SIGN-WOMEN-01`, `SIGN-WOMEN-02A`, `SIGN-BREAST-01`, `SIGN-MEN-01`, `SIGN-GENITAL-01`), `sensitive: true` + `skippable: true` flags on intimate drills, `option_gender` filtering (`SIGN-URINE-01`, `SIGN-SWELL-01`, `SIGN-GENITAL-01`), and `option_levels` matching the question bank.
- **Zero database migrations:** Uses existing `questions.config` JSON and `question_options.warning_level`.

### 2.2 Scheduling & Recheck Reachability (`CheckInScheduleService`, `CheckInController`)
- **`CheckInScheduleService::collectFollowUpCards`:**
  - Seeds `$sweep->code` (`SIGN-SCREEN-01`) into `$reachable` so multi-hop closure collects all `SIGN-*` drills reachable from today's sweep (including `A` -> `B` chains) while keeping them outside the 12-card daily cap.
  - Supports `triggered_by.or_pregnant_parent` on `SIGN-PREG-01B` (`{ code: "SIGN-SCREEN-01", options: [29] }`) when `$facts['pregnant']` is `true`, while `SIGN-PREG-01A` carries `exclude_if_pregnant: true` so known-pregnant users jump straight to `SIGN-PREG-01B`.
  - Exposes `context.pregnant` (and clinical context flags) in `CheckInPlan`.
- **`CheckInController::today`:**
  - When `already_submitted` is `true`, preserves `SIGN-*` cards in `follow_up_cards` (filtered by `str_starts_with($q->code, 'SIGN-')`) and `context: ['pregnant' => $plan->pregnant]` so same-day `"Check warning signs"` recheck mode can still expand and evaluate drills via `POST /api/check-in/warnings` without saving new `user_answers` rows.

### 2.3 Frontend Drill Flow (`checkinLogic.js`, `DailyCheckIn.jsx`)
- **`checkinLogic.js`:**
  - `activeCardsWithFollowUps` adds `or_pregnant_parent` handling when `context?.pregnant` is `true` and the parent card (`SIGN-SCREEN-01`) is neither `unknown` nor `skipped` and includes a matching option (`29`).
  - Exports `sweepFollowUpCards(sweep, followUpCards, entries, context)` returning `activeCardsWithFollowUps([sweep], followUpCards, entries, context).slice(1)` so sweep-triggered single drills and `A` -> `B` chains are extracted cleanly.
  - `buildPayload` continues to omit cards with `{ skipped: true }` (via `isAnswered(...) === false`) while sending selected `no_store` options normally as choice `option_ids` for backend warning/trigger evaluation.
- **`DailyCheckIn.jsx`:**
  - Computes `sweepDrills = sweepFollowUpCards(sweep, plan?.follow_up_cards ?? [], entries, context)` and `dailyCards = recheck ? [] : activeCardsWithFollowUps(...)`, merging them as `[...sweepDrills, ...dailyCards.filter(...)]` so triggered `SIGN-*` drills run immediately after `SweepFlow` in both normal check-in and `recheck` mode.
  - `afterSweep` enters `"cards"` whenever `cards.length > 0`, otherwise calls `checkOnly()` in `recheck` mode or `submit()` in normal mode.
  - `next` calls `checkOnly()` on the last card when `recheck` is `true`, and `checkOnly` sends `buildPayload([sweep, ...sweepDrills], entries, "UTC")` to `POST /api/check-in/warnings`.
  - Pressing Back on the first card (`safeIndex === 0`) returns to `"sweep"` when `recheck || sweepDrills.length > 0` (and `"step1"` otherwise).
  - Sensitive drills (`SIGN-WOMEN-01`, `SIGN-WOMEN-02A`/`B`, `SIGN-BREAST-01`, `SIGN-MEN-01`, `SIGN-GENITAL-01`) inherit `ChoiceCard`'s Privacy Mask (`maskedTitle`) and `"Skip"` support.
