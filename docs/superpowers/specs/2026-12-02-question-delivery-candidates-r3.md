# Question Delivery Design — Round 3 Synthesised Candidates

> **Status:** Round 3 synthesised candidates (incorporating all 9 owner decisions).
> **Question Bank Basis:** `docs/research/check-in-questions.md` (`68` entries — **DRAFT, NOT doctor-approved, NOT native-Burmese-approved**).
> **Purpose:** Present **3 genuinely distinct improved candidates (`F+`, `BF`, `CF`)** to 7 NEW independent fresh judges for Round 3 scoring.

---

## 1. Shared Foundation Locked In Across All 3 Candidates

Every Round 3 candidate enforces all **9 owner decisions** (`#1–#6` pre-Round 2, `#7–#9` post-Round 2) and fixes the shared structural flaws flagged by Round 2 judges:

1. **One Main Start Button + Persistent Unwell Button (`Owner #7`, fixes J1/J3/J6 bypass risk):**
   - Home renders **one calm primary CTA** (`"✅ ယနေ့ စစ်ဆေးမှု စတင်မည် (~၂ မိနစ်)"` — *no bullet list and no `🔒` preview text on Home*) and **one always-accessible red unwell button** (`"🚨 နေမကောင်းပါက ယခုစစ်မည်"`).
   - **Step 1 of the daily check-in is unbypassable Safety:** any due `user_open_signs` follow-ups come first, then either the blank 1-tap daily safety prompt (*"Anything unusual today?"* `[ No, all fine ✓ ]` / `[ Yes, check a sign ]`, paired with **2 rotating symptom cue icons** to prevent blind tapping) OR the weekly `SIGN-SCREEN-01` sweep. Only then does Step 2 begin habits.
   - **Safe DB boundary (`J6`):** The standalone red `"I feel unwell"` flow writes strictly to `ai_reports` and `user_open_signs`; only the daily habit flow writes to `health_reports` (`UNIQUE(user_id, report_date)`), preventing same-day `409 Conflict` races.
2. **Day-1 Safety Basics + Day-1 Starting Snapshot (`Owner #8`, fixes J2/J3/J7):**
   - **Day 1** always asks the 3 essential safety gates (`GATE-PREG-01` for women, `GATE-MED-01`, `GATE-DIAB-01`, plus `GATE-TOB-01`/`GATE-BETEL-01` on Day 2, `GATE-ALC-01`/`GATE-BPDEV-01` on Day 3; `90d` `"used to"` re-check per `OQ06`, `60d` `"not pregnant"` confirm per `OQ07`). Until a gate is answered or resolved, conservative `"unknown"` cautions apply.
   - Immediately after finishing **Day 1**, the user receives a **Day-1 Starting Snapshot** (*plain Burmese summary of what today's food, drink, sleep, and medical profile already mean for their organs*), while the 7-day trend bar cleanly shows `"Building (1 of 7 active days)"` until Day 7 (`>= 7` active days required for rolling 30-day organ habit trend baseline).
3. **Smart Pre-Fill & Collapsed Drinks (`Owner #5 + #9`, fixes J2/J5/J7 autopilot & 8-row fatigue):**
   - **Only steady daily habits** (`ACT-SLEEP-01`, `ACT-TOB-01`, `ACT-BETEL-01`) pre-fill yesterday's stepper (`"Next"` confirms viewed card; unvisited cards never count as confirmed).
   - **Food, drinks, symptoms, mood, and `TREND-*` never pre-fill:** `ACT-FOOD-01`, `ACT-FOOD-03`, `ACT-FOOD-04`, `ACT-DRINK-01` use quick 1-tap choices; **`ACT-DRINK-02` displays only yesterday's active drink rows + `"+ Add another drink"`** (`"None today"` 1-tap button at top) instead of 8 empty steppers every day.
4. **Open Warning-Sign Follow-Ups (`Owner #2 + #6`):**
   - Urgent red answers (`SIGN-STROKE-01`, `SIGN-CHEST-01`, `SIGN-BREATH-01`, severe `SIGN-PREG-01` / `SIGN-SUGAR-02` / crisis `TREND-BP-01`, etc.) trigger an immediate full-screen emergency screen (192 / seek care now).
   - `keep watching` open signs (`SIGN-FEVER-01` daily while febrile + 3d post-fever; non-fever signs weekly/monthly) surface at Step 1 with **`[ Still there ]`**, **`[ It went away ✓ ]`**, and **`[ Already saw a doctor ]`**, backing off after `3` unresolved non-fever checks to a calm doctor-visit reminder.
5. **Burmese First, Older-User UX, Stealth Privacy & Low-Data Resilience (`Owner #3`, fixes J1/J4):**
   - One card per screen, `48px+` tap targets, `360px` safe layout, Burmese audio read-aloud button (`🔊`) on every card, explicit `"I don't know / Prefer not to answer"` (`null`, excluded from denominators, `"Not enough info yet"` when `<3` informative inputs in 30d).
   - **Stealth in-flow private card (`J4`):** Zero `🔒` badge on Home. Inside the active flow, sensitive items (`ACT-TOB-02`, `ACT-ALC-01/02`, `MOOD-PHQ-01+GAD-01` with plain Burmese header *"စိတ်ခံစားမှု စစ်ဆေးချက်"* + `OQ02` helpline card without clinical codes, and `SIGN-SCREEN-01` opts `30–35`) sit inside a neutral optional card (`[ ဖွင့်မည် ]` / `[ ကျော်မည် ]`). Never apply multi-week cooldowns to skipped safety options (`J3`).
   - **Hardware pragmatism (`J7`):** `TREND-WEIGHT-01` / `TREND-WAIST-01` default to `1 kg` / `1 cm` steps (optional `.1` toggle); tapping `"No cuff / scale / meter at home"` pauses home measurement reminders for `90 days` (`"Checked at a clinic recently?"`).
   - **Stateless schedule + offline single bundle (`J4` + `J6`):** `GET /api/check-in/today` delivers today's `7–12` questions + seeds in **one compact JSON payload**, saves per-card drafts locally in `localStorage`, and queues failed submits with a polite offline banner. Backend adds **only one new table (`user_open_signs`)** — cadence rules live in versioned PHP config synced with `QuestionSeeder`, and `OrganScoreService` computes deterministic rule scores *before* passing small summary deltas to `OpenRouterClient` (with template fallback on timeout/429).
   - **Reminders (`Owner #4`, fixes J7):** Opt-in phone notification (`"Add to Home Screen"` PWA prompt) + email fallback, automatically pausing after `3` consecutive missed days (`grace streak` counts active days/week rather than harsh zero resets).

---

## 2. Candidate 1 (`Option F+`) — Guided Balanced Daily Flow

*(Combines a single guided check-in hub with fixed Mon–Sat spread extras, stateless clinical overdue promotion, and aligned non-daily windows.)*

### How it schedules & flows
```text
Home Screen (360px):
+-----------------------------------------------+
| 🌿 မင်္ဂလာပါ ဦးမောင် — ယနေ့ စစ်ဆေးမှု       |
| 🕒 ခန့်မှန်းချိန် ~၂ မိနစ် (၁၀ ခု)          |
| [   ✅ ယနေ့ စစ်ဆေးမှု စတင်မည်  >   ]         |
|  * မနေ့က ခြေလှမ်းမှန်: ၅/၇ ရက် Active        |
+-----------------------------------------------+
| 🚨 နေမကောင်းပါက ယခုချက်ချင်း စစ်ဆေးရန်  >   |
+-----------------------------------------------+

Active Flow (~2–2.5m weekday, ~2.5–3m Sunday):
Step 1: Due Open Signs (if any) -> Daily 1-tap Safety Check (or Sunday SIGN-SCREEN-01)
Step 2: Core Daily Habits (5 quick-tap + 1–3 pre-filled steady habits)
Step 3: 1–2 Balanced Extra Slots (Mon–Sat spread + automatic safety promotion)
Step 4: Instant Day-1 Snapshot / Today's ↑↓ Organ Deltas + Grace Streak
```

### Question Allocation (`All 68 Entries`)
- **Daily Step 1 (`Safety`, `1+` screens):** `SIGN-FEVER-01` / active `user_open_signs` → 1-tap daily screen (Sunday expands to full `SIGN-SCREEN-01` grouped body check with stealth Private opt `30–35` card) → `23 SIGN-*` conditional follow-up drills (`SIGN-STROKE-01`, `SIGN-CHEST-01`, `SIGN-BREATH-01`, `SIGN-COUGH-01`, `SIGN-MOUTH-01`, `SIGN-THROAT-01`, `SIGN-BOWEL-01`, `SIGN-URINE-01`, `SIGN-LIVER-01`, `SIGN-SWELL-01`, `SIGN-SKIN-01`, `SIGN-WEIGHT-01`, `SIGN-SUGAR-01`, `SIGN-SUGAR-02`, `SIGN-FEVER-01`, `SIGN-HEAT-01`, `SIGN-FAINT-01`, `SIGN-PREG-01`, `SIGN-WOMEN-01`, `SIGN-WOMEN-02`, `SIGN-BREAST-01`, `SIGN-MEN-01`, `SIGN-GENITAL-01`).
- **Daily Core Habits (`7–9` screens):** `ACT-SLEEP-01` *(steady pre-fill)*, `ACT-DRINK-01` *(quick-tap)*, `ACT-DRINK-02` *(collapsed yesterday's drinks + `+ Add`)*, `ACT-FOOD-01` *(quick-tap)*, `ACT-FOOD-03` *(quick-tap, sole Gall Bladder habit)*, `ACT-FOOD-04` *(quick-tap, sugar context)*, `ACT-MOVE-01` *(quick-tap + inline `ACT-MOVE` follow-up; weekly sum prorated only when `≥4/7` days answered)*; plus `"now"` `ACT-TOB-01` & `ACT-BETEL-01` *(steady pre-fill)* and hot-weather `ACT-HEAT-01`.
- **Evenly Spread Rolling Slots (`1–2/day` Mon–Sat, `"past 7 days"` window phrasing for weekly frequency items):**
  - *Mon:* `ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-SIT-01`
  - *Tue:* `ACT-MED-01`, `ACT-HYG-01`
  - *Wed:* `ACT-PAIN-01`, `ACT-PAIN-02` *(if took painkillers)*, `ACT-SLEEP-02` *(→ bumps `ACT-CAF-01` daily while sleep issues persist)*
  - *Thu:* `ACT-ALC-01` + `ACT-ALC-02` *(inside stealth private step)*, `ACT-FOOD-06`, `ACT-FOOD-07`
  - *Fri:* `ACT-MOVE-02`, `ACT-HYG-02`, `ACT-TOB-03`
  - *Sat:* `ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-CAF-01` *(monthly/periodic slot shares `TREND-*` below)*
  - *Periodic (slots into lighter weekday/1st-week cap max `2` extras/day):* `TREND-BP-01` *(home machine weekly / no-machine 90d clinic prompt)*, `TREND-SUGAR-01` + `SIGN-SUGAR-02` *(diabetic/gestational weekly)*, `TREND-WEIGHT-01` *(monthly 1st-week or HF weekly)*, `TREND-WAIST-01` *(quarterly)*, `TREND-SUGAR-02` *(6-monthly HbA1c if diabetic)*, `ACT-SLEEP-03` *(monthly)*, `ACT-SLEEP-04` *(monthly/risk)*, `ACT-HEAT-02` *(after `ACT-HEAT-01` opts 2–4)*, `ACT-TOB-02` *(monthly inside stealth private step)*, `MOOD-PHQ-01` + `MOOD-GAD-01` *(paired biweekly, never split)*.
- **Once / Profile Gates (`7`):** `GATE-PREG-01`, `GATE-MED-01`, `GATE-DIAB-01` on Day 1; `GATE-TOB-01`, `GATE-BETEL-01` on Day 2; `GATE-ALC-01`, `GATE-BPDEV-01` on Day 3.
- **Overdue Clinical Self-Healing (J3 Fix):** If the user missed Tue (`ACT-MED-01`), Wed (`ACT-PAIN-02`), or a `TREND-BP-01`/`TREND-SUGAR-01`/`SIGN-SUGAR-02` day, the stateless rule promotes that missed safety item ahead of routine food/hygiene extras in the very next session (`max 2` extras preserved).

### Main Trade-Off
- **Pros:** Calm, predictable rhythm every day (`~2–3 min`, flat weekend load), simplest stateless Mon–Sat mental model, `user_open_signs` is the only new DB table, instant Day-1 payoff.
- **Cons:** Fixed Mon/Thu mapping means e.g. `ACT-ALC` lands primarily mid-week unless promoted after missed days, and `ACT-FOOD-05` / `ACT-FOOD-02` run 2×/week (`past 7d` or recent-days wording).

---

## 3. Candidate 2 (`Option BF`) — Adaptive Self-Healing 9-Card Cap Flow

*(Merges **Option B's** dynamic missed-day resilience & strict flat cap with **Candidate F+'s** single Home button, Step-1 safety flow, smart quick-taps, and stateless `user_open_signs`-only architecture.)*

### How it schedules & flows
- Identical Home screen (`1` Start CTA + `1` Red Unwell button), Step-1 unbypassable Safety check, stealth Private card, Day-1 safety trio + Snapshot, and smart food/drink UX as Candidate 1 — **zero queue state tables**!
- **Key Difference:** Instead of tying weekly items to fixed weekdays (e.g., always Tue = `ACT-MED-01`, Thu = `ACT-ALC`), `CheckInScheduleService` scores every due non-core item **statelessly at request time** from `(today_local - last_answered_local_date) / cadence_days`:
  - **Strict `9`-card daily cap** (`~1.5–2 min` *even on Sundays*, except when user opens optional `SIGN-SCREEN-01` / `SIGN-*` drills!).
  - **Pinned Sacred Daily Core (`5` items + `1` Safety tap = `6` fixed items):** `ACT-SLEEP-01`, `ACT-DRINK-01/02`, `ACT-FOOD-01`, `ACT-FOOD-03` *(pinned so Gall Bladder never starves!)*, `ACT-MOVE-01`.
  - **Dynamic Self-Healing Slots (`3` slots/day Mon–Sat):** Pulls the top `3` highest `due_ratio` items (`×1.5` weight for `ACT-MED-01`, `ACT-PAIN-02`, `TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02`, `GATE-*`; `0` weight penalty on skips -> normal cadence only, never 30d safety suppression!) across **all `ACT-*`, `TREND-*`, paired `MOOD-*`** (`ACT-FOOD-04/05/02/06/07`, `ACT-TOB-01/02/03`, `ACT-BETEL-01`, `ACT-ALC-01/02`, `ACT-SIT-01`, `ACT-HYG-01/02`, `ACT-MOVE-02`, `ACT-SLEEP-02/03/04`, `ACT-CAF-01`, `ACT-HEAT-01/02`, `ACT-PAIN-01`).
  - **Sunday:** Runs Sacred Core (`5`) + weekly `SIGN-SCREEN-01` sweep (`+` overdue safety item if missed!).
- **Home Privacy Fix (J4):** Shows **NO** `"Picked because you take BP medicine"` tags on Home — simply shows progress (`"၃ ခု ထပ်မံ စစ်ဆေးပါမည်"` / *"+ 3 check-in items due"*).

### Question Allocation (`All 68 Entries`)
- All `68` entries remain covered cleanly (`5` Sacred Core + Step-1 `24 SIGN-*` + `7 GATE-*` Days 1–3 + all remaining `25 ACT-*`, `5 TREND-*`, paired `2 MOOD-*` rotating through the `3` stateless priority slots).
- Any `"today"`-worded bank item placed in the rotating 3-slot pool uses `"past 7 days"` wording when triggered weekly/3-day (`ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-SIT-01`, `ACT-HYG-01`).

### Main Trade-Off
- **Pros:** Strongest bounce-back after erratic attendance (`3–5` missed days never misses a specific weekday topic), evenly samples weekends & weekdays (`ACT-ALC` isn't permanently Thursday), and enforces the tightest weekday cap (`≤9` cards).
- **Cons:** Moving `ACT-FOOD-04` and daily `"now"` `ACT-TOB-01/BETEL-01` into the 3-slot rotating pool reduces daily frequency for smokers/betel users (`3–4×/week` instead of `7×/week`), and less predictable order for `65+` elders who prefer knowing each weekday's rhythm.

---

## 4. Candidate 3 (`Option CF`) — Strict-Window Guided Daily Flow

*(Merges **Option C's** #1 psychometric/scoring integrity [`16/20` on Data Judge] with **Candidate F+'s** single calm Start button and eliminates Option C's cluttered 4-box Home UI & Monday/Sunday collisions.)*

### How it schedules & flows
- Identical Home screen (`1` Start CTA + `1` Red Unwell button), Step-1 unbypassable Safety check, stealth Private card, Day-1 safety trio + Snapshot, smart food/drink UX, and stateless `user_open_signs`-only architecture.
- **Key Difference:** Refuses to blend `"Today & last night"` (`24h`) habits with `"Over the past 7 days"` (`7d`) habits inside a single daily mixed pool. Instead, it separates windows cleanly inside the **same single guided session**:
  - **Every Day (`Part A — Just Today & Last Night`, pure `24h` window, `7–9` items, `~1.5–2 min`):**
    `ACT-SLEEP-01`, `ACT-DRINK-01/02`, `ACT-FOOD-01/03/04`, `ACT-MOVE-01` *(≥4/7 days prorated)*, conditional `"now"` `ACT-TOB-01/BETEL-01`, `ACT-HEAT-01` (hot days), plus `ACT-CAF-01` if sleep issues.
  - **Two Pure `7-Day` Window Checkpoints (`Part B` appended seamlessly with a clear Burmese section divider `"📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း..."` — *"Looking back over the past 7 days"* — rotating onto the next opened day if missed!):**
    - **Checkpoint 1 (`Mid-Week Health Check`, every `7d` from ~Day 3/Wed, `+4–5` cards, `~2.5–3 min` total):** `ACT-MED-01`, `ACT-PAIN-01/02`, `ACT-ALC-01/02` *(stealth private)*, `ACT-FOOD-05` (`7d` phrasing), `ACT-SIT-01` (`7d` phrasing), `ACT-HYG-01` (`7d` phrasing).
    - **Checkpoint 2 (`Weekly Body & Care Sweep`, every `7d` from ~Day 7/Sun, `+4–6` items, `~3 min` total):** `SIGN-SCREEN-01` *(with stealth Private opts `30–35`)*, `ACT-MOVE-02`, `ACT-FOOD-02/06/07`, `ACT-HYG-02`, `ACT-TOB-03`, `ACT-SLEEP-02`, plus applicable `TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02`.
  - **Biweekly & Monthly Window Header (`Part C — "Past 2 Weeks / Month"` divider appended cleanly to Checkpoint 1 or 2 when `≥14d/30d` elapsed):** `MOOD-PHQ-01 + MOOD-GAD-01` *(strictly paired at `≥14d`)*, `ACT-SLEEP-03/04`, `ACT-HEAT-02`, `ACT-TOB-02` *(stealth private)*, `TREND-WEIGHT-01`, `TREND-WAIST-01`, `TREND-SUGAR-02` *(capped so any session stays `≤ 14` items / `≤ 3.5 min`)*.
- **Days 1–3 Gates (`7`):** `GATE-PREG-01`, `GATE-MED-01`, `GATE-DIAB-01` on Day 1; `GATE-TOB-01/BETEL-01` Day 2; `GATE-ALC-01/BPDEV-01` Day 3.

### Question Allocation (`All 68 Entries`)
- Covers all `68` entries (`24 SIGN-*`, `30 ACT-*`, `2 MOOD-*`, `5 TREND-*`, `7 GATE-*`) with **zero window mixing** and **zero separate Home cards**. Missed Checkpoints auto-roll cleanly to the very next app open (never skipping a full week, never dumping both Checkpoints on the same day).

### Main Trade-Off
- **Pros:** Highest scoring/scientific validity (`24h` vs `7d` vs `14d` vs `30d+` never confused by elders or formulas), prevents missing weekly items even if a user skips Wednesday or Sunday (next-open auto-roll), keeps single-session UX (`no 4-box Home guilt`), `5` days/week are ultra-short (`~1.5–2 min`).
- **Cons:** `2` days/week (Checkpoint days) run slightly longer (`11–14` items / `~2.5–3.5 min`) with an extra section divider screen compared to Candidate 1's flatter ~2–2.5 min Mon–Sun rhythm.

---

## 5. Side-by-Side Comparison of Round 3 Candidates

| Dimension | Candidate 1 (`F+`: Balanced Daily Flow) | Candidate 2 (`BF`: Adaptive 9-Card Flow) | Candidate 3 (`CF`: Strict-Window Guided Flow) |
|---|---|---|---|
| **Home screen & safety step** | 1 Start CTA + Red Unwell; unbypassable Step 1 Safety | Identical | Identical |
| **DB tables added** | `user_open_signs` only (stateless PHP rules) | `user_open_signs` only (stateless PHP rules) | `user_open_signs` only (stateless PHP rules) |
| **Items / day (weekday / peak)** | `9–11` Q (`~2–2.5m`) / Sunday `~2.5–3m` | Strict `≤ 9` Q (`~1.5–2m`) / Sunday `~2.5m` | `7–9` Q (`~1.5–2m`) / Checkpoint day `11–14` (`~3m`) |
| **Daily habit continuity** | Highest (`7–9` daily incl. Food 04 & `"now"` Tob/Betel) | Moderate (`5` daily; Food 04 & `"now"` Tob/Betel rotate) | Highest (`7–9` pure `24h` daily anchors) |
| **Time-window clarity (`24h` vs `7d`)** | High (uses `7d` wording on rotating weekly habits) | Moderate (rolling interval mix requires `7d` rewording) | **Purest** (visual `"Past 7 Days"` / `"Past 2 Weeks"` dividers) |
| **Missed-day recovery** | Auto-promotes overdue critical safety items (`max 2` extras) | Auto-rotates top `3` overdue items across all 7 days | Next-open auto-roll for missed Checkpoint 1 or 2 |
| **Predictability for 65+ elders** | High (steady 2–2.5 min every day) | Lower (shifting 3 rotating items daily) | High (`2` clear `"Past 7 Days"` recap days + short daily core) |

---

## 6. Verification Checklist (`All 68 Entries Mapped`)
All `68` IDs in `docs/research/check-in-questions.md` (`30 ACT-*`, `2 MOOD-*`, `24 SIGN-*`, `5 TREND-*`, `7 GATE-*`) are mapped in every one of Candidates 1 (`F+`), 2 (`BF`), and 3 (`CF`), pending clinician (`18` entries + all `SIGN-*`) and native Burmese (`68` entries) review.
