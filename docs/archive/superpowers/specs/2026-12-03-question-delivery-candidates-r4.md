# Question Delivery Design — Round 4 Finalist Candidates

> **Status:** Round 4 convergence candidates (incorporating all **11 owner decisions** and resolving Round 3 medical safety, data/scoring, elder usability, retention, engineering, cultural/privacy, and household reliability findings).
> **Question Bank Basis:** `docs/research/check-in-questions.md` (`68` entries — **DRAFT, NOT doctor-approved, NOT native-Burmese-approved**).
> **Note:** This spec describes **HOW and WHEN** questions are asked; it makes **zero app/database edits yet**. Any schema changes noted below (`user_open_signs` table + column additions on `questions` and `user_answers`) remain proposals requiring owner approval before implementation.

---

## 1. Shared Foundation Across Both Finalists (All 11 Owner Decisions + Cross-Cutting Fixes)

1. **Single Guided Home Entry + Any-Time Unwell Button (`Owner #7`):**
   - Home renders **one main Start card** (`"✅ ယနေ့ စစ်ဆေးမှု စတင်မည် (~၂ မိနစ်)"`, showing pure Burmese progress `"၇ ရက်အတွင်း ၅ ရက် စစ်ဆေးပြီး"` — zero English code-switching, zero bullet previews, zero `🔒` badge) and **one always-accessible red unwell CTA** (`"🚨 နေမကောင်းပါက ယခုချက်ချင်း စစ်ဆေးရန်"`).
   - **Step 1 Safety Gate is unbypassable:** Any due `user_open_signs` items appear first, then either the daily 1-tap safety screen (showing **4 clear symptom-group cues**: Fever/Sweats, Chest/Breathing, Pain/Swelling, Toileting/Skin/Other + `[ ဤလက္ခဏာများ မရှိပါ / နေကောင်းပါသည် ✓ ]` / `[ တစ်ခုခု ရှိသည် — စစ်မည် ]`) OR weekly `SIGN-SCREEN-01` sweep. Emergency red choices escalate immediately (`192` / seek care now).
   - **DB boundary:** Standalone Unwell checks write **only** to `ai_reports` + `user_open_signs`; daily check-in submits own `health_reports` (`UNIQUE(user_id, report_date)`), eliminating `409` races.
2. **Same-Day Flexible `"Today + Last Night"` Window (`Owner #10 / Option 3`):**
   - Daily habits ask about **"Today + Last night's sleep"**, paired with an optional **evening default reminder (~7:30–8:30 PM)** so food/drinks are fresh in mind (no relying on yesterday's memory).
   - **Zero morning lockout:** If someone opens early (e.g., 8 AM), saving today's answers updates cleanly if they tap **`[ ယနေ့အဖြေများ ထပ်မံပြင်ဆင်မည် ]` (*"Update today's answers"*)** later the same day (`re-updating their single health_reports row before midnight`, never blocking them with a duplicate error).
3. **Open Warning-Sign Follow-Ups + Escalation Safety (`Owner #6`):**
   - Step 1 surfaces active `user_open_signs` (`SIGN-FEVER-01` daily while febrile + 3d post-fever; non-fever weekly/monthly) with `[ Still there ]`, `[ It went away ✓ ]`, `[ Already saw a doctor ]`.
   - **Duration/worsening guard:** Tapping `[ Still there ]` runs the parent `SIGN-*` mini duration/new-symptom check (`SIGN-COUGH-01 >= 2w`, `SIGN-MOUTH-01 >= 3w`, fever dengue danger signs, swelling clot flags) *before* counting toward the 3-check gentle doctor back-off.
4. **Day-1 Trio + Snapshot + Day-3 Early Pulse (`Owner #8`):**
   - **Day 1** asks the 3 clinical safety gates (`GATE-PREG-01`, `GATE-MED-01`, `GATE-DIAB-01`), **Day 2** asks `GATE-TOB-01` + `GATE-BETEL-01`, and **Day 3** asks `GATE-ALC-01` + `GATE-BPDEV-01` (always keeping Days 1–3 clear of weekly checkpoints!). Unknowns enforce conservative cautions (`"unknown"` rules); `"used to"` re-checks after `90d`.
   - **Instant Day-1 Starting Snapshot** shows immediate organ context after Day 1; **Day-3 Habit Pulse** unlocks an early 3-day direction preview after `3` active days while `"Building (N of 7 active days)"` unlocks the full rolling 30-day habit baseline at `7` active days (`>=3` informative inputs/30d per organ; otherwise explicit `"Not enough info yet"`, including for symptom-only organs such as Prostate, non-smoker Bladder, and non-pregnant/non-smoker Uterus).
5. **Intentional Smart Pre-Fill + Quick-Add Drinks (`Owner #5 + #9`):**
   - Steady daily habits (`ACT-SLEEP-01`, `ACT-TOB-01`, `ACT-BETEL-01`) pre-seed yesterday's value with a deliberate **1-tap `"[ မနေ့ကအတိုင်း (7 နာရီ) ✓ ]"` confirm button OR `+/-` adjust** (`never blind auto-confirm`).
   - Food, drinks, symptoms, mood, and `TREND-*` never pre-fill. `ACT-DRINK-02` shows yesterday's active rows **plus 3 1-tap quick-add chips (`လက်ဖက်ရည် / 3-in-1 / အချိုရည်`)** above `"+ Add another drink"`.
6. **Hardware Pragmatism & Myanmar Units (`Owner #11`):**
   - `TREND-WEIGHT-01` and `TREND-WAIST-01` default to Myanmar **`ပေါင် (lb)` / `လက်မ (in)`** (1-step default + `.1` optional toggle, optional `kg`/`cm` switch).
   - Tapping `"No BP cuff / sugar meter at home"` waits **30 days** (*"Checked at a clinic or pharmacy this month?"*) for users with known high BP or diabetes, and **90 days** for everyone else (`weight/waist` no-scale/tape pauses `90d`).
7. **Stealth Privacy, Volatile Drafts & Honest Consent (`Owner #3`):**
   - Sensitive items (`ACT-TOB-02`, `ACT-ALC-01/02`, `MOOD-PHQ-01+GAD-01` paired `14d` under plain Burmese header *"စိတ်ခံစားမှု စစ်ဆေးချက်"* + `OQ02` helpline card without clinical codes, `SIGN-SCREEN-01` opts `30–35`, `GATE-PREG-01`, `GATE-ALC-01`) sit inside a neutral in-flow optional card (`[ ဖွင့်မည် ] / [ ကျော်မည် ]`).
   - **Volatile memory protection:** Answers inside optional/private cards are **never saved to persistent `localStorage` drafts** — held in memory only and cleared immediately on `[ ကျော်မည် ]` or submit.
   - **Age-respectful `GATE-PREG-01`:** Women `50+` (or who confirm *"Past menopause / Not applicable"* once) are not re-asked `GATE-PREG-01` every `60d`.
   - **Skips (`null`):** Explicit `"I don't know"` / `"Prefer not to answer"` store `answer_status='unknown'` or `'skipped'` (`excluded from score denominators`, zero punitive re-prompts, zero multi-week suppression of critical safety screens).
8. **Older-User UX, Practical Audio & Offline Resilience (`Owner #1, #4`):**
   - One question/card per `360px` screen, `48px+` targets; `🔊` Burmese read-aloud uses small pre-recorded/cached MP3 voice clips when online/cached and hides cleanly if offline.
   - Opt-in phone notification (`"Add to Home Screen"` guidance) + email fallback, pausing after `3` consecutive missed days (`Owner #4`), with a gentle `Grace Streak` (*"၇ ရက်အတွင်း ၅ ရက်"*) instead of zero resets.
   - **Incremental DB & API Contract (For Future Spec):** Adds `user_open_signs` table + extends `questions.code` (`VARCHAR(32) UNIQUE`) and `user_answers` (`nullable option_id`, `answer_payload JSON NULL`, `answer_status ENUM('answered','unknown','skipped','no_device')`). Stateless scheduler reads versioned PHP cadence rules; `GET /api/check-in/today` pre-bundles today's questions + all `23 SIGN-*` drills; offline outbox preserves client `report_date`; `GET /daily-check` checks `health_reports` directly; rule-first `OrganScoreService` runs *before* optional `OpenRouterClient` narration (with instant template fallback).

---

## 2. Finalist 1 (`Option CF+`) — Strict-Window Balanced Micro-Checkpoint Flow

*(Builds on strict `24h` vs `7d` vs `14d/30d` window separation while splitting weekly items into **3 light rolling checkpoints** and isolating `Part C` onto light days so **zero session exceeds `≤ 12` cards (`~2–2.5 min`)** and **never clusters sensitive cards**.)*

### How it schedules & flows
- **Every Day (`Part A — Just Today & Last Night`, pure `24h`, `6–8` items + Step-1 Safety):**
  `ACT-SLEEP-01`, `ACT-DRINK-01`, `ACT-DRINK-02`, `ACT-FOOD-01`, `ACT-FOOD-03` *(sole Gall Bladder habit)*, `ACT-MOVE-01` *(≥4/7 prorated)*, conditional `"now"` `ACT-TOB-01` & `ACT-BETEL-01`, `ACT-HEAT-01` (hot days), and `ACT-HEAT-02` *(stays cleanly in `Part A` `"Today"`, capped at max 1×/week on the first hot day `ACT-HEAT-01` opts 2–4 are tapped)*.
- **Three Light Rotating `7-Day` Micro-Checkpoints (`Part B`, Burmese divider `"📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း..."`, `~3–5` cards each — starts Day 4+ after Days 1–3 Gates clear; only ONE Checkpoint can run on any given day; `≤ 12` card hard session ceiling!):**
  - **Checkpoint B1 (`Meds, Pain & Muscles`, rolling `7d` from Day 4):** `ACT-MED-01` *(if medicated)*, `ACT-PAIN-01` *(NSAIDs)*, **`ACT-PAIN-02` *(Paracetamol — ALWAYS asked independently of NSAIDs!)***, `ACT-MOVE-02` *(sole Muscles habit)*, `ACT-ALC-01` + `ACT-ALC-02` *(inside stealth card — the ONLY stealth item in B1)*, `ACT-TOB-03` *(secondhand smoke)*.
  - **Checkpoint B2 (`Weekly Body Sweep & Clinical Vitals`, rolling `7d` from Day 7):** `SIGN-SCREEN-01` *(with stealth opts `30–35`)*, `TREND-BP-01` *(`7d` home cuff / `30d` clinic HTN / `90d` healthy no-cuff)*, `TREND-SUGAR-01` + `SIGN-SUGAR-02` *(`7d` DM/GDM meter / `30d` clinic DM)*, `ACT-SLEEP-04` *(`7d` late pregnancy ≥28w)*.
  - **Checkpoint B3 (`Weekly Diet, Sleep & Hygiene Recap`, rolling `7d` from Day 5 or `+2` openings after B1):** `ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-SIT-01`, `ACT-HYG-01` *(all phrased cleanly: **"On a typical day in the past 7 days..."** to keep sourced 1-day option bands exact!)*, `ACT-FOOD-04` *(sugar context)*, `ACT-FOOD-06`, `ACT-FOOD-07`, `ACT-HYG-02` *("How many days in the past 7 days...")*, `ACT-SLEEP-02` *("How many nights in the past 7 days..." — triggers daily `ACT-CAF-01` only if `≥3` rough nights/week)*, `ACT-CAF-01` *(asked weekly if not already active daily)*. *(Note: If B3 > `5` eligible cards for a user, split cleanly or cap extras at `≤ 12` session cards, never dropping clinical B1/B2 items!)*
- **Light-Day-Only `Part C` (`"📅 ပြီးခဲ့သည့် ၂ ပတ် / ၁ လအတွင်း..."`, max `2` cards per light day):**
  - Runs **ONLY on a day when ZERO `Part B` Checkpoints (`B1`, `B2`, `B3`) and ZERO `GATE-*` cards are due** (`≤ 10–11` cards total on Part C days!).
  - **`MOOD-PHQ-01 + MOOD-GAD-01`** *(paired `≥14d` inside stealth card — never scheduled on the same day as `ACT-TOB-02`)*; monthly/quarterly/6-monthly rotation (`1` per light day until caught up): **`TREND-WEIGHT-01`**, **`TREND-WAIST-01`**, **`TREND-SUGAR-02`** *(6m DM HbA1c)*, **`ACT-SLEEP-03`** *(30d)*, **`ACT-TOB-02`** *(30d inside stealth card)*.
- **Absence & Priority Rule (`Zero Comeback Ambush`):** If a user returns after missing several days, **only 1 Checkpoint runs today** (priority order: **`B2` (`SIGN-SCREEN-01` + clinical vitals) > `B1` (`ACT-MED/PAIN-02`) > `B3`**), spacing overdue Checkpoints onto separate subsequent opens; clinical items (`SIGN-SCREEN-01`, `TREND-BP/SUGAR`, `SIGN-SUGAR-02`, `ACT-MED-01`, `ACT-PAIN-02`) are never truncated below routine lifestyle items. Stealth skips record `answer_status='skipped'` so Checkpoints never infinite-loop.

### Full `68`-Entry Coverage & Trade-Off (`CF+`)
- Covers all `68` IDs (`30 ACT-*`, `2 MOOD-*`, `24 SIGN-*`: `SIGN-SCREEN-01` + `SIGN-STROKE-01`, `SIGN-CHEST-01`, `SIGN-BREATH-01`, `SIGN-COUGH-01`, `SIGN-MOUTH-01`, `SIGN-THROAT-01`, `SIGN-BOWEL-01`, `SIGN-URINE-01`, `SIGN-LIVER-01`, `SIGN-SWELL-01`, `SIGN-SKIN-01`, `SIGN-WEIGHT-01`, `SIGN-SUGAR-01`, `SIGN-SUGAR-02`, `SIGN-FEVER-01`, `SIGN-HEAT-01`, `SIGN-FAINT-01`, `SIGN-PREG-01`, `SIGN-WOMEN-01`, `SIGN-WOMEN-02`, `SIGN-BREAST-01`, `SIGN-MEN-01`, `SIGN-GENITAL-01`; `5 TREND-*`; `7 GATE-*`: `GATE-PREG-01`, `GATE-MED-01`, `GATE-DIAB-01`, `GATE-TOB-01`, `GATE-BETEL-01`, `GATE-ALC-01`, `GATE-BPDEV-01`).
- **Pros:** Purest time windows (`no 24h vs 7d mixing`), `0` weekend spike (`≤ 12` cards max every day), clinical vitals/meds/sweeps never crowded out, zero sensitive-card clustering, crisp elder mental model.
- **Cons:** Uses 3 rolling checkpoint buckets (~3 days/week show a short `"📅 Past 7 days"` header alongside `"Today"`), and `4` weekly diet/sitting/hygiene items use *"typical day in the past 7 days"* framing.

---

## 3. Finalist 2 (`Option F++`) — Flat-Cap Daily + Single-Day Spot-Check Flow

*(Refines the flat daily approach using single-day recall without `"past 7 days"` rewording of 1-day items, inside an explicit **`≤ 2` extra-slot cap (`9–11` cards max every day)**.)*

### How it schedules & flows
- **Daily Core (`6–8` items `"Today + Last Night"`, every day):**
  `ACT-SLEEP-01`, `ACT-DRINK-01`, `ACT-DRINK-02`, `ACT-FOOD-01`, `ACT-FOOD-03` *(Gall Bladder)*, `ACT-FOOD-05` *(ngapi/salt — 6 organ links, promotes high-impact Myanmar dietary risk ahead of 0-link `FOOD-04`!)*, `ACT-MOVE-01`; plus conditional `"now"` `ACT-TOB-01` & `ACT-BETEL-01`, `ACT-HEAT-01` (hot days), and `ACT-HEAT-02` *(max 1×/week on hot day)*.
- **Strict Rolling `≤ 2` Extra Slots/Day (`Mon–Sat` + Light Days, `max 2` extras enforced with ZERO weekday overflow):**
  Instead of hard-coding 3–4 items onto fixed weekdays (which overflowed `max 2`), `CheckInScheduleService` uses an explicit **stateless staleness score** (`days_since_answered - cadence_days`, returning `<= 0` until due, **0 skipping loop** via `answer_status='skipped'`) constrained to **strictly `max 2` extra items/day** (`excluding Day 1–3 GATE-* slots`):
  - **Tier 1 (Pinned weekly clinical/safety priority — never bumped):** `ACT-MED-01` (`7d`), `ACT-PAIN-01` (`7d`), **`ACT-PAIN-02` (`7d`, independent!)**, `TREND-BP-01` (`7d/30d/90d`), `TREND-SUGAR-01` + `SIGN-SUGAR-02` (`7d/30d`), `ACT-SLEEP-04` (`7d` if `≥28w`).
  - **Tier 2 (`7d` Weekly Habits + True Single-Day Spot-Checks):**
    - Explicit `7d`-phrased bank items: `ACT-ALC-01` + `ACT-ALC-02` (`7d` stealth private), `ACT-MOVE-02` (`7d` Muscles), `ACT-FOOD-06` (`7d`), `ACT-FOOD-07` (`7d`), `ACT-TOB-03` (`7d`).
    - Pure `"Today / Last night"` single-day spot-checks *(keeps original bank thresholds intact without `"past 7 days"` distortion; clearly labelled `"Today"` / `"Last night"`)*: `ACT-FOOD-02` (`4d`), `ACT-FOOD-04` (`7d` sugar context), `ACT-SIT-01` (`5d`), `ACT-HYG-01` (`5d`), `ACT-HYG-02` (`5d`, bank `"yesterday"` item), `ACT-SLEEP-02` (`5d` -> sets `ACT-CAF-01` `3d` if rough sleep; else `ACT-CAF-01` `7d`).
  - **Tier 3 (`14d–180d` Periodic, max `1` slot/session):** `MOOD-PHQ-01 + MOOD-GAD-01` *(paired `14d`, counted cleanly inside the 2-slot cap ONLY on days without clinical/Tier-1 items)*, `TREND-WEIGHT-01` (`30d` or `7d` HF), `TREND-WAIST-01` (`90d`), `TREND-SUGAR-02` (`180d` DM), `ACT-SLEEP-03` (`30d`), `ACT-TOB-02` (`30d` stealth private — never on same day as `MOOD-*` or `ACT-ALC`).
- **Sunday / Weekly Sweep (`Rolling 7d + Auto-Roll if Sunday Missed`):**
  On Sunday (or first open after `≥7` days since last `SIGN-SCREEN-01`), Step 1 runs **`SIGN-SCREEN-01`** (`stealth opts 30–35`) alongside trimmed Daily Core (`no routine Tier 2 extras that day`), keeping weekly sweep day at `~9–11` cards total (`~2.5 min`).

### Full `68`-Entry Coverage & Trade-Off (`F++`)
- Covers all `68` entries cleanly (`30 ACT-*`, `2 MOOD-*`, `24 SIGN-*`, `5 TREND-*`, `7 GATE-*`).
- **Pros:** Strictly enforces `≤ 2` extra items every day (ultra-flat `8–10` cards Mon–Sat, `~2 min`), preserves unmodified 1-day spot-check bands (`no "past 7d" distortion on FOOD-02/SIT-01/HYG-01`), promotes daily `ACT-FOOD-05` (`6 organ links`) over 0-link `FOOD-04`, self-heals missed days across any day of the week (`even weekend drinkers`), and auto-rolls missed `SIGN-SCREEN-01`.
- **Cons:** Putting `ACT-FOOD-05` daily adds 1 card to the Daily Core (while making salt tracking daily); rolling `2`-slot extras rotate across days rather than fixed grouped `"Past 7 Days"` checkpoint headers, so `"Today"` vs `"Past 7 days"` items (`ACT-MED-01`, `ACT-MOVE-02`) share the same 2-slot tail unless micro-labelled per card (`"ပြီးခဲ့သည့် ၇ ရက်အတွင်း"` pill badge at card top!).

---

## 4. Side-by-Side Comparison (`CF+` vs `F++`)

| Dimension | Finalist 1 (`CF+`: Light-Checkpoint Window Flow) | Finalist 2 (`F++`: Flat-Cap Daily + Single-Day Spot-Check) |
|---|---|---|
| **Session ceiling** | **`≤ 12` cards max** (`6–8` normal days, `9–12` checkpoint days) | **`8–11` cards max** (`strict ≤ 2 extras/day`) |
| **Time-window clarity** | Grouped section divider (`Part A 24h` / `Part B 7d` / `Part C 14d+`) | Daily `Today` core (`incl. FOOD-05`) + per-card `7d` header pill on Tier 2 |
| **Bank threshold preservation** | Phrased *"on a typical day in the past 7 days"* for 4 `7d`-converted items | Keeps original 1-day `"Today"` thresholds intact (`no 7d conversion`) |
| **Daily vs weekly food habits** | Tight `Part A` (`6–8`: `FOOD-01/03` daily; `FOOD-04/05` weekly in B3) | Daily `ACT-FOOD-05` (`6 organ links`) in Core; `ACT-FOOD-04` (`0 links`) weekly |
| **Weekend / missed-day healing** | 1 Checkpoint/day auto-roll (`B2 > B1 > B3`), spaced on separate opens | Automatic staleness roll within strict `≤ 2` extra cap, missed `SIGN-SCREEN-01` rolls |
| **Elders 65+ predictability** | Explicit grouped checkpoint banners (`Part A`, `B`, `C` never collide) | Flatter card count every day (`~2 min` flat), slight day-to-day variety in the 2 extra slots |
