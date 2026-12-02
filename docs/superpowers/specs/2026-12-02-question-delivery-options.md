# Question Delivery Design Options — Round 1 Proposals

> **Status:** Round 1 options draft (2026-12-02). No app code or DB changes. The underlying question bank ([docs/research/check-in-questions.md](../../research/check-in-questions.md), `68` entries) is a **research DRAFT — not doctor-approved or native-speaker-approved**. Any implemented schedule and copy require clinician and Burmese linguist sign-off before release.

---

## 1. Shared Foundation & Hard Constraints (Never Reopened)

Every candidate option below builds over the exact same bank (`68` entries in `docs/research/check-in-questions.md`) and fixed project constraints:

1. **Population & UX:** Adults `18+` in Myanmar, Burmese-first (`Eng`/`Bur` inline, Unicode Burmese, `48px+` tap targets, `360px+` mobile screens), usable by older adults (`65+`) with basic phone skills without boredom, fatigue, or shame.
2. **Existing Health Profile (`profileSchema.js`) is never re-asked:** Pregnancy, smoking, betel, alcohol, regular medicines, diabetes diagnosis/type, birth year, gender, night shift, walking limits, height/weight/waist, and conditions are read first. Only missing or `"not sure"` fields fire one-off **`GATE-*`** entries (`GATE-PREG-01`, `GATE-TOB-01`, `GATE-BETEL-01`, `GATE-ALC-01`, `GATE-MED-01`, `GATE-DIAB-01`, `GATE-BPDEV-01`), offered as profile updates (`OQ06` `"used to"` habits and `OQ07` `"not pregnant"` are re-confirmed periodically).
3. **Emergency safety always interrupts immediately:** Any `Emergency now` trigger in `SIGN-SCREEN-01` (opts `5`, `12`, or immediate follow-ups `SIGN-STROKE-01` on `1–3`, `SIGN-BOWEL-01` on `11`, `SIGN-HEAT-01` on `26`), `SIGN-*`, `TREND-BP-01`, or `TREND-SUGAR-01` aborts normal check-in flow at once and shows the full-screen bilingual emergency card (`192 [verify locally]` or nearest hospital, do not drive yourself).
4. **Honest habit scoring (`PRODUCT_REVIEW §0 & §4.2`):** Habit scores reflect today's answers + streaks/trends over the last `30 days` (recent days weighted more), showing `"Building (N of 7 days)"` for new users. Rules decide scores and warning levels; AI writes only the friendly explanation (never diagnosis), with deterministic fallback templates.
5. **Sensitive & optional items:** `ACT-TOB-02` (vape, Myanmar ban `S051` / `OQ03`), `MOOD-PHQ-01` / `MOOD-GAD-01` (with `OQ02` helpline link on every mood result), `ACT-ALC-*`, and private `SIGN-SCREEN-01` options `30–35` (`SIGN-WOMEN-01/02`, `SIGN-BREAST-01`, `SIGN-MEN-01`, `SIGN-GENITAL-01`) always remain optional with `"Prefer not to answer"` storing nothing and showing no score/shaming text.

### Complete 68-Entry Bank Inventory by Cadence & Role

| Group | Count | Bank Entries & Cadence Hints |
|---|---|---|
| **Strict daily habits** | `7` (+`2` conditional daily) | `ACT-SLEEP-01`, `ACT-DRINK-01`, `ACT-DRINK-02`, `ACT-FOOD-01`, `ACT-FOOD-03`, `ACT-FOOD-04`, `ACT-MOVE-01`; plus `ACT-CAF-01` (daily while `ACT-SLEEP-02` flags sleep problems, else weekly), `ACT-HEAT-01` (daily on hot days/season) |
| **Daily or weekly habits** | `7` | `ACT-SLEEP-02`, `ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-SIT-01`, `ACT-TOB-01` (if smoking `"now"`), `ACT-BETEL-01` (if betel `"now"`), `ACT-HYG-01` |
| **Weekly habits** | `8` (+`1` conditional) | `ACT-MOVE-02`, `ACT-ALC-01` (if drinking `"now"`), `ACT-ALC-02` (after `ALC-01 >= 1`), `ACT-MED-01` (if regular Rx meds), `ACT-PAIN-01`, `ACT-PAIN-02`, `ACT-HYG-02` (fluoride follow-up once/rarely), `ACT-FOOD-06`, `ACT-FOOD-07`; plus `ACT-SLEEP-04` (pregnant `28+` wks) & `ACT-HEAT-02` (weekly when `HEAT-01` opt `2–4`) |
| **Monthly / Weekly-Monthly habits** | `3` | `ACT-SLEEP-03` (monthly), `ACT-TOB-02` (monthly, optional), `ACT-TOB-03` (weekly or monthly) |
| **Biweekly mood** | `2` | `MOOD-PHQ-01`, `MOOD-GAD-01` (together every `2 weeks`; fixed 2-week validated window) |
| **Warning-sign entry + triggered follow-ups** | `1` + `23` | `SIGN-SCREEN-01` (`weekly` + on-demand `"I feel unwell"`); triggers `SIGN-STROKE-01`, `SIGN-CHEST-01`, `SIGN-BREATH-01`, `SIGN-COUGH-01`, `SIGN-MOUTH-01`, `SIGN-THROAT-01`, `SIGN-BOWEL-01`, `SIGN-URINE-01`, `SIGN-LIVER-01`, `SIGN-SWELL-01`, `SIGN-SKIN-01`, `SIGN-WEIGHT-01`, `SIGN-SUGAR-01`, `SIGN-SUGAR-02`, `SIGN-FEVER-01`, `SIGN-HEAT-01`, `SIGN-FAINT-01`, `SIGN-PREG-01`, `SIGN-WOMEN-01`, `SIGN-WOMEN-02`, `SIGN-BREAST-01`, `SIGN-MEN-01`, `SIGN-GENITAL-01` (plus `SIGN-FEVER-01` daily repeat while febrile, `SIGN-PREG-01` optional weekly ≥20w, `SIGN-SUGAR-02` weekly if insulin/tablets, `SIGN-SUGAR-01` optional weekly if diabetes, `SIGN-COUGH-01`/`MOUTH-01` weekly while unresolved, `SIGN-WOMEN-02` monthly while unresolved) |
| **Trend measures** | `5` | `TREND-WEIGHT-01` (monthly; heart failure weekly opt-in), `TREND-WAIST-01` (`3 months`), `TREND-BP-01` (weekly if home cuff via `GATE-BPDEV-01`, else monthly), `TREND-SUGAR-01` (weekly if diabetes), `TREND-SUGAR-02` (`6 months` if diabetes & no profile HbA1c <6m) |
| **Profile gap gates** | `7` | `GATE-PREG-01`, `GATE-TOB-01`, `GATE-BETEL-01`, `GATE-ALC-01`, `GATE-MED-01`, `GATE-DIAB-01`, `GATE-BPDEV-01` (asked once if profile unknown; `OQ06`/`OQ07` periodic re-confirm) |

---

## 2. Option A — Fixed Daily Core + Rotating Body-Area Depth + Scheduled Anchors

*(Evolves the `PRODUCT_REVIEW §4.3` structure onto the 68-entry researched bank.)*

### 1. How a day looks (360px Burmese-first UI sketch)
```text
+---------------------------------------+
| နေ့စဉ် စစ်ဆေးမှု (၁/၁၀)    [========] |
|                                       |
| 🕒 ခန့်မှန်းချိန် — ၂ မိနစ်             |
|                                       |
| [မေးခွန်းကတ် - ၁ မျက်နှာ ၁ မေးခွန်း]  |
| မနေ့ညက ဘယ်နှနာရီ အိပ်ခဲ့ပါသလဲ။      |
|                                       |
|      [  -  ]   7.5 နာရီ   [  +  ]     |
|                                       |
|         [   မသေချာပါ   ]             |
|                                       |
| [ နောက်သို့ ]        [ ရှေ့ဆက်မည် > ] |
+---------------------------------------+
Bottom Sticky Strip (always visible on Home):
+---------------------------------------+
| 🚨 နေမကောင်းသလို ခံစားရပါသလား? ->   |
+---------------------------------------+
```
- **Monday–Saturday (Weekday Flow):** User taps `"Start today's check-in"` from Home → answers a predictable `7–10` question core (strict daily items + any `"now"` tobacco/betel item) + `2` rotating `"daily-or-weekly"` / `"monthly"` depth questions drawn by weekday topic (Mon: Sleep/Sit; Tue: Rice/Salt; Wed: Smoking/Smoke/Vape; Thu: Hygiene/Noodles/Meat; Fri: Strength/Exercise/Heat; Sat: Rice/Salt/Wash).
- **Sunday (or user's chosen Weekly Anchor Day):** Daily core trims slightly to fit the weekly bundle: `SIGN-SCREEN-01` (collapsible Private Signs drawer closed until tapped), active weekly `ACT-*` items (`ACT-ALC-01/02`, `ACT-MED-01`, `ACT-PAIN-01/02`, `ACT-HYG-02`), applicable weekly `TREND-*` (`TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02`, `ACT-SLEEP-04`), and on Week 2/4 Sunday adds `MOOD-PHQ-01` + `MOOD-GAD-01`.
- **Emergency Shortcut:** Tapping Home's persistent red banner `"I feel unwell"` opens `SIGN-SCREEN-01` immediately any day without touching habit check-ins.

### 2. Questions & minutes
- **Weekday:** `9–12` items (`~2.0–3.0 min`), depending on `smoke=now` / `betel=now` / hot weather.
- **Weekly Anchor Day (Sunday):** `14–19` items (`~4.0–5.5 min`), or `+2–4 min` if biweekly mood + `TREND-BP/SUGAR` or a symptom branch opens.
- **Follow-ups triggered:** `+1–3` focused cards inline when `ACT-FOOD-02`, `ACT-MOVE-01 (>=10m)`, `ACT-BETEL-01 (>=1)`, `ACT-ALC-01 (>=1)`, `ACT-MED-01 (missed)`, `ACT-PAIN-02 (took)`, or `SIGN-SCREEN-01` is ticked.

### 3. Coverage of all 68 entries
- **Daily (`7–10`):** `ACT-SLEEP-01`, `ACT-DRINK-01`, `ACT-DRINK-02`, `ACT-FOOD-01`, `ACT-FOOD-03`, `ACT-FOOD-04`, `ACT-MOVE-01`; conditional `ACT-TOB-01`, `ACT-BETEL-01` (if `"now"` in profile, asked 3x/wk on Tue/Thu/Sat if user prefers lighter daily or daily if selected; default daily in core for heaviest risk factors), `ACT-HEAT-01` (seasonal/hot days).
- **Mon–Sat Rotating Depth (`2/day` from the remaining `ACT-*` pool):** covers `ACT-SLEEP-02`, `ACT-CAF-01` (bumps to daily if `SLEEP-02` active), `ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-FOOD-06`, `ACT-FOOD-07`, `ACT-SIT-01`, `ACT-HYG-01`, `ACT-HYG-02`, `ACT-MOVE-02`, `ACT-TOB-03`, `ACT-HEAT-02` (after `HEAT-01` opt 2–4), plus monthly slots on 1st week (`ACT-SLEEP-03`, `ACT-TOB-02`).
- **Weekly Anchor (Sunday):** `SIGN-SCREEN-01` → any of the `23 SIGN-*` follow-ups; `ACT-ALC-01/+02`; `ACT-MED-01`; `ACT-PAIN-01/+02`; conditional `ACT-SLEEP-04`, `SIGN-SUGAR-02`, `TREND-SUGAR-01`, `TREND-BP-01` (home machine weekly / no-machine 1st Sunday monthly).
- **Biweekly (2nd/4th Sunday):** `MOOD-PHQ-01` + `MOOD-GAD-01`.
- **1st-of-month / Quarterly / 6-month:** `TREND-WEIGHT-01` (1st Sunday monthly, or weekly in Heart Failure), `TREND-WAIST-01` (quarterly), `TREND-SUGAR-02` (every 6 months if diabetes & no recent profile HbA1c).
- **Once (`GATE-*`):** Triggered immediately on the first session that needs an unknown profile fact (`Day 1–3` staggered), then suppressed once answered (with `OQ06` 90-day `"used to"` re-check & `OQ07` 60-day `"not pregnant"` confirm).

### 4. Follow-up of open warning signs
- **Active Follow-Up Banner:** Any `keep watching` or duration-counting sign (`SIGN-FEVER-01` daily + 3 days post-fever; `SIGN-COUGH-01` <2 weeks weekly; `SIGN-MOUTH-01` ulcer <3 weeks weekly; `SIGN-WOMEN-02` monthly; `SIGN-LIVER-01` dark pee/pale poo next day; `SIGN-BREAST-01` isolated pain next week; `SIGN-PREG-01` weekly from 20w) is pinned **at step 1 before habit questions** on its next due day (`"Yesterday you had a fever — how is it now?"`) until resolved (`None of these`), marked `"doctor saw me"`, or escalated.

### 5. Streaks and trends
- `7` daily anchors supply continuous 30-day rolling series (`ACT-SLEEP-01`, `ACT-DRINK-01/02`, `ACT-FOOD-01/03/04`, `ACT-MOVE-01`), supporting `Building N of 7 days`, `Today's ↑/↓ effect`, and `30-day weighted score`.
- `ACT-MOVE-01` weekly sum reaches true 7-day totals cleanly; rotating items accumulate `4–12` data points per 30 days (`"daily or weekly"` items appear ~2–3×/week).

### 6. First week for a new user (Days 1–7)
- **Day 1:** Daily core (`7`) + max `2` high-priority `GATE-*` cards (`GATE-MED-01`, `GATE-DIAB-01` or `GATE-PREG-01` if profile empty) + quick `1-tap` intro to Home's `"I feel unwell"` button. Progress card: `"Building: Day 1 of 7"`.
- **Days 2–4:** Daily core + remaining missing `GATE-*` (capped at `2/day` so Day 1 never feels like an intake interrogation) + rotating slots introduce Food/Activity items.
- **Days 5–6:** Daily core + first `TREND-WEIGHT-01` / `TREND-BP-01` (if profile empty).
- **Day 7 (First Weekly Review):** First full `SIGN-SCREEN-01` + weekly painkiller/alcohol/medicine sweep → unlocks baseline organ habit scores after Day 7!

### 7. Missed days and skipped answers
- **Missed days:** Missing Tuesday skips Tuesday's rotating topic without stacking a huge backlog ("Catch-up debt") next time; next session simply shows today's core + `max 1` overdue rotating/trend card. Scoring denominator counts *answered days in the 30-day window* (`>= 7` active days required to leave `"Building"`), never treating missed days as zero/bad.
- **Skipped (`"I don't know"`, `"I don't remember"`, `"Prefer not to answer"`):** Stored explicitly as `skipped / unknown` (`score = null`), excluded from positive/negative averages, and triggers `"Not enough info yet"` if an organ has `<3` informative inputs in 30 days. Never guesses or imputes zero.

### 8. What it needs to build
- **Backend:** New `question_cadence_rules` & `user_open_signs` tables (needs owner approval per DB rule), plus replacing `QuestionSeeder` active 62 daily rows with 68 structured questions supporting `number`, `multi_stepper`, `multiple`, `single`, and `follow_up_parent_id`; new endpoint `GET /api/check-in/today` returning today's curated list instead of static gender list.
- **Frontend:** Refactor `Questions.jsx` to render steppers (`+/-`), grouped multi-select (`SIGN-SCREEN-01` collapsible Private panel), inline conditional follow-ups, immediate emergency interrupt modal, and Home `"I feel unwell"` button.

### 9. Main risk
- **Sunday Spike + Missed Weekends:** Putting `SIGN-SCREEN-01`, `ACT-ALC`, `ACT-MED`, `ACT-PAIN`, `TREND-*`, and biweekly `MOOD-*` all on a single Weekly Anchor day creates a long `15–22` question Sunday bottleneck; users who skip Sundays miss safety screens and `TREND` entries for weeks.

---

## 3. Option B — Personal Adaptive Queue Engine

*(No fixed weekday themes; a deterministic priority scheduler picks each person's best `8` items per session.)*

### 1. How a day looks (360px Burmese-first UI sketch)
```text
+---------------------------------------+
| သင့်အတွက် ယနေ့ မေးခွန်းများ (၈ ခု)    |
| [●][●][○][○][○][○][○][○]              |
|                                       |
| 📌 ဆရာဝန်သတိပေးချက် (စောင့်ကြည့်ဆဲ)  |
| ချောင်းဆိုးတာ ဘယ်လောက် ကြာပြီလဲ။     |
| ( ) ၂ ပတ် မပြည့်သေးပါ                |
| ( ) ၂ ပတ် ဒါမှမဟုတ် အဲဒီထက် ပိုကြာပြီ |
|                                       |
| [   ရှေ့ဆက်မည် (၁/၈) >   ]            |
+---------------------------------------+
After check-in -> Home shows why each was picked:
"Today focused on Heart & Kidney because you take BP medicine."
```
- Opening Home shows **1 personalized session card**: `"Today's check-in (~2 min, tailored for you)"`.
- A deterministic **Priority Queue Builder** ranks all eligible questions from the `68`-item pool using `priority = severity_override + condition_weight * overdue_ratio`, capped strictly at **8 top-level items per day** (never > 8 top-level questions, excluding short inline follow-ups).

### 2. Questions & minutes
- **Every day:** Fixed cap of **`8` top-level items** (`~1.5–2.5 min`), plus any triggered follow-up (`+1–2` cards, max ~`3 min`).
- **Worst case (user ticks multiple signs in `SIGN-SCREEN-01`):** Habit queue immediately defers (`"Paused while we check your symptoms"`) so user only answers the safety path (`1–5 min`).

### 3. Coverage of all 68 entries
Every eligible entry has a target cadence (`1d`, `3d`, `7d`, `14d`, `30d`, `90d`, `180d`) and a `due_ratio = days_since_answered / target_cadence`:
- **Tier 0 (Interrupts, always slot 1):** Open `"keep watching"` signs due today (`SIGN-FEVER-01`, `SIGN-LIVER-01`, `SIGN-COUGH-01`, etc.) and un-confirmed safety `GATE-*` (`GATE-PREG-01` if woman & unknown, `GATE-DIAB-01` if unknown).
- **Tier 1 (High-risk daily anchors):** Only **5** fixed daily anchors always appear (`ACT-SLEEP-01`, `ACT-DRINK-01`, `ACT-DRINK-02` combined drinks, `ACT-FOOD-01`, `ACT-MOVE-01`).
- **Tier 2 (`3` adaptive rotating slots/day):** Filled by highest weighted `due_ratio`:
  - Risk-weighted boost (`×1.5` frequency): diabetes → `SIGN-SUGAR-01`, `SIGN-SUGAR-02`, `TREND-SUGAR-01`, `ACT-FOOD-02`, `ACT-HYG-02`; high BP → `ACT-FOOD-05`, `TREND-BP-01`, `ACT-MED-01`; smoker/betel → `ACT-TOB-01`, `ACT-BETEL-01`, `SIGN-MOUTH-01` mirror reminder; pregnant ≥20w → `ACT-SLEEP-04`, `SIGN-PREG-01`; hot weather (`seasonal flag` / last `HEAT-01 >= opt 2`) → `ACT-HEAT-01`.
  - Baseline weekly/monthly items (`SIGN-SCREEN-01` every 7d, `MOOD-PHQ-01`+`GAD-01` paired together on same day every 14d, `ACT-ALC`, `ACT-PAIN`, `ACT-SLEEP-03`, `ACT-TOB-02`, `TREND-WEIGHT`, `TREND-WAIST`, `TREND-SUGAR-02`) naturally climb to top of Tier 2 as their `due_ratio >= 1.0`!

### 4. Follow-up of open warning signs
- Handled seamlessly by **Tier 0**: when `SIGN-FEVER-01` logs `"fever <7 days, no danger signs"`, scheduler creates an `open_sign` state with `next_due = +1 day`; tomorrow's session places `SIGN-FEVER-01` at position #1 ahead of sleep/food. For `SIGN-COUGH-01` (<2w) or `SIGN-MOUTH-01` (<3w), `next_due = +7 days`. An emergency answer halts the queue immediately.

### 5. Streaks and trends
- `5` universal daily anchors (`SLEEP-01`, `DRINK-01/02`, `FOOD-01`, `MOVE-01`) maintain unbroken daily 30-day trend series for everyone.
- Lower-frequency / risk-weighted items (`ACT-FOOD-03`, `ACT-FOOD-04`, `ACT-FOOD-05`, `ACT-TOB-01`) land every `2–4` days (enough for 7–15 points per 30 days), EXCEPT low-risk habits for low-risk profiles (e.g., non-diabetic non-hypertensive user only sees `ACT-FOOD-06` weekly).

### 6. First week for a new user (Days 1–7)
- **Days 1–2:** Tier 2 auto-fills with `GATE-*` items (`2–3/day`) + `SIGN-SCREEN-01` (once on Day 1 or 2 to establish safety baseline) alongside the 5 daily anchors (`8` total).
- **Days 3–6:** Adapts immediately as profile/gate answers arrive (`smoke=now` immediately injects `ACT-TOB-01`; `pregnant` unlocks `ACT-SLEEP-04` at ≥28w).
- **Day 7:** First `7` days of daily anchors complete `"Building (7/7)"` and reveal initial organ scores.

### 7. Missed days and skipped answers
- **Missed days:** Because Tier 2 picks top `3` by `due_ratio`, missing `4` days does NOT dump `4 days × N` questions on return! Only the `3` most overdue items + today's `5` anchors (`= 8`) appear; remaining overdue items smooth out over the next `2–3` check-ins.
- **Skipped (`"I don't know"` / `"Prefer not"`):** Sets `last_answered_at` with shorter cooldown (`+3d` for `"I don't know"`, full cadence `+14d`/`30d` for `"Prefer not to answer"` so the app respects privacy choices instead of nagging tomorrow), while scoring ignores skipped answers (`null`).

### 8. What it needs to build
- **Backend:** Deterministic `CheckInQueueService` + `user_question_states` table (`user_id`, `question_id`, `last_answered_at`, `last_skipped_at`, `next_due_at`, `cadence_days`) + `user_open_signs` table (needs owner approval). Reuses existing `health_profiles` + `organ_score_histories`.
- **Frontend:** Same `Questions.jsx` upgrades as Option A (`steppers`, `multi_select`, inline follow-ups, emergency interrupt) + subtle `"Picked for your profile"` context tags (never exposing sensitive/embarrassing tags on shared screens).

### 9. Main risk
- **Inconsistent Organ Coverage & `"Black Box"` Feeling for Users:** Because `ACT-FOOD-03` (fried food) and `ACT-FOOD-04` (sweet food) compete in a 3-slot adaptive pool instead of running daily, some organs (e.g., `Gall Bladder`, `Heart`, `Stomach`) get sparser observations (`3–4` days/month instead of `25–30`), and older users may find changing question mixes each day less predictable than a fixed routine. Also, `due_ratio` tuning adds backend queue complexity and bug surface (stale locks or starving low-priority items).

---

## 4. Option C — Validated Instruments & Psychometric-Window Backbone

*(Organizes delivery strictly around clean, unbroken measurement windows: 24-hour Daily Pulse, 7-day Weekly Review, 14-day Mood Pair, Monthly/Quarterly Check-ups.)*

### 1. How a day looks (360px Burmese-first UI sketch)
```text
Home Screen — Assessment Cards:
+---------------------------------------+
| ✅ ယနေ့ နေ့စဉ်မှတ်တမ်း (၂ မိနစ်)       |
|    မေးခွန်း ၈ ခု — [ စတင်မည် ]         |
+---------------------------------------+
| 📋 အပတ်စဉ် ကျန်းမာရေးစစ်ဆေးချက်        |
|    (တနင်္ဂနွေနေ့တိုင်း — မေးခွန်း ၁၀ ခု)  |
|    [ ပြီးပါပြီ ✓ ]  သို့မဟုတ် [ စစ်မည် ] |
+---------------------------------------+
| 🧠 စိတ်ကျန်းမာရေး မေးခွန်း (၂ ပတ်တစ်ကြိမ်)|
|    PHQ-2 + GAD-2 — နောက် ၆ ရက်နေမှ    |
+---------------------------------------+
| 🚨 လက္ခဏာတစ်ခုခု ရှိနေရင် အချိန်မရွေး နှိပ်ပါ |
+---------------------------------------+
```
- Keeps daily, 7-day, 14-day, monthly, and 6-month questionnaires as **distinct named assessments** on Home so every question's exact researched time window (`"today"`, `"last night"`, `"past 7 days"`, `"over the last 2 weeks"`, `"in the past month"`) is honoured without distortion.
- Users never mix `"past 2 weeks"` mood questions or `"past 6 months"` HbA1c questions into a `"Daily habits"` stream.

### 2. Questions & minutes
- **Daily Pulse (every day):** `7–9` items (`~1.5–2 min`): `ACT-SLEEP-01`, `ACT-DRINK-01`, `ACT-DRINK-02`, `ACT-FOOD-01`, `ACT-FOOD-03`, `ACT-FOOD-04`, `ACT-MOVE-01`, plus `"now"` `ACT-TOB-01` / `ACT-BETEL-01` and seasonal `ACT-HEAT-01`.
- **Weekly 7-Day Review (once every 7 days):** `11–16` items (`~3–4.5 min`): `SIGN-SCREEN-01` + 7-day questions (`ACT-SLEEP-02`, `ACT-CAF-01` or `ACT-CAF-01` moves to daily if sleep issues, `ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-FOOD-06`, `ACT-FOOD-07`, `ACT-SIT-01`, `ACT-MOVE-02`, `ACT-HYG-01`, `ACT-HYG-02`, `ACT-ALC-01/02`, `ACT-MED-01`, `ACT-PAIN-01/02`, `ACT-TOB-03`, `ACT-HEAT-02`, `ACT-SLEEP-04`, `TREND-BP-01` if cuff, `TREND-SUGAR-01`, `SIGN-SUGAR-02`).
- **Biweekly Mood Module (every 14 days):** Exact standalone `MOOD-PHQ-01` (`2` items) + `MOOD-GAD-01` (`2` items) (`~1 min`) + always-shown `OQ02` helpline card.
- **Monthly / Quarterly Check-up Card (1st/90d/180d):** `ACT-SLEEP-03`, `ACT-TOB-02`, `TREND-WEIGHT-01`, `TREND-BP-01` (no home cuff), `TREND-WAIST-01`, `TREND-SUGAR-02` (`~1.5–2 min`).

### 3. Coverage of all 68 entries
- **Daily (`7–10`):** Strict daily `"today/last night/24h"` metrics (`ACT-SLEEP-01`, `ACT-DRINK-01/02`, `ACT-FOOD-01/03/04`, `ACT-MOVE-01`, `ACT-TOB-01` if now, `ACT-BETEL-01` if now, `ACT-HEAT-01` hot days).
- **Weekly Module (`11–20` conditional):** All `"past 7 days"` & `"weekly"` items (`SIGN-SCREEN-01`, `ACT-SLEEP-02`, `ACT-CAF-01`, `ACT-FOOD-02/05/06/07`, `ACT-SIT-01`, `ACT-MOVE-02`, `ACT-ALC-01/02`, `ACT-MED-01`, `ACT-PAIN-01/02`, `ACT-HYG-01/02`, `ACT-TOB-03`, `ACT-HEAT-02`, `ACT-SLEEP-04`, `TREND-BP-01` [home cuff], `TREND-SUGAR-01`, `SIGN-SUGAR-02`).
- **Biweekly Module (`2`):** `MOOD-PHQ-01` + `MOOD-GAD-01` kept intact with zero interference (`spec §6.2`).
- **Monthly / 3m / 6m Check-up (`5`):** `ACT-SLEEP-03`, `ACT-TOB-02`, `TREND-WEIGHT-01`, `TREND-BP-01` (clinic), `TREND-WAIST-01`, `TREND-SUGAR-02`.
- **Once (`7 GATE-*`):** Shown as a brief `"Before we start this section"` prerequisite inside whichever module first needs the unknown fact (e.g., `GATE-DIAB-01` before Weekly Sugar; `GATE-ALC-01` before Weekly Alcohol; `GATE-PREG-01` before Daily/Weekly checks).
- **Triggered (`23 SIGN-*`):** Only after `SIGN-SCREEN-01` or on-demand `"I feel unwell"`.

### 4. Follow-up of open warning signs
- Open `"keep watching"` signs appear as their own urgent **Open Follow-ups Banner** above all modules (`SIGN-FEVER-01` asks daily until fever ends + few days; weekly follow-ups prompt automatically 7 days later regardless of whether user opens Weekly Review).

### 5. Streaks and trends
- Cleanest data quality in the bank: daily steppers give clean 30-day curves; 7-day items are never double-counted or mismatched across arbitrary days; PHQ-2/GAD-2 scores strictly span non-overlapping 14-day windows (`alpha` integrity preserved); `TREND-*` charts map cleanly to weekly/monthly/quarterly cadence.

### 6. First week for a new user (Days 1–7)
- **Day 1:** Daily Pulse (`7`) + `GATE-PREG/MED/DIAB` if empty + introductory Weekly Safety card (`SIGN-SCREEN-01` once on Day 1 so red flags are screened immediately upon signup!).
- **Days 2–6:** Fast 90-second Daily Pulse only (builds `Building: N of 7` momentum cleanly).
- **Day 7:** First Weekly 7-Day Review + first Monthly Weight baseline if profile missing → completes Day 7 `"Building"` phase cleanly.

### 7. Missed days and skipped answers
- **Missed Weekly Review:** Stays available on Home as `"Due"` until completed (resets 7-day cycle from completion day so it never expires uncollected).
- **Missed Daily Pulse:** Doesn't block Weekly/Mood modules; missed days simply leave gaps in the 30-day window. Skips (`Prefer not` / `I don't know`) store `null` cleanly within the module.

### 8. What it needs to build
- **Backend:** Modular `assessment_schedules` / `check_in_sessions` (distinguishing `daily_pulse`, `weekly_review`, `biweekly_mood`, `monthly_trends`, `sign_check`), removing `health_reports` 1-row-per-day constraint on *non-daily* assessments or storing module submissions separately while recalculating organ scores (needs new DB table/migration approval).
- **Frontend:** Home turns into a clean multi-card Assessment Hub rather than one single `Countdown` button; shared question renderer supports all 5 modules.

### 9. Main risk
- **Fragmentation & Weekly Drop-Off:** Busy/older users who barely build a daily check-in habit often ignore separate `"Weekly"`, `"Mood"`, and `"Monthly"` cards (classic notification/backlog fatigue), leaving the Weekly 7-Day Review overloaded (`15–20` items) and skipped — which delays `SIGN-SCREEN-01` and `ACT-MED/PAIN/ALC` data!

---

## 5. Option D — "Same as My Usual Day" Confirmation + Change-First Flow

*(Optimized for older users and daily consistency: confirm your stable routine in 1 tap, edit only what differed today.)*

### 1. How a day looks (360px Burmese-first UI sketch)
```text
+---------------------------------------+
| မင်္ဂလာပါ ဦးမောင် — ယနေ့ ဘယ်လိုနေလဲ?  |
|                                       |
| 📋 သင့်ပုံမှန် တစ်နေ့တာ (အခြေခံ)       |
| • အိပ်ချိန်: ၇.၅ နာရီ    • ရေ: ၆ ခွက်   |
| • အချိုရည်: ၁ ခွက်      • အသီးအရွက်: ၃|
| • ဆီကြော်: ၁ ကြိမ်      • လမ်းလျှောက်: ၃၀မိနစ်|
| • ဆေးလိပ်: ၀             • ကွမ်း: ၄ ယာ  |
|                                       |
| [ ✅ ဒီနေ့ ပုံမှန်အတိုင်းပါပဲ (၁ ချက်နှိပ်) ]|
|                                       |
| [ ✏️ ဒီနေ့ ပြောင်းလဲတာ ရှိတယ် ]       |
+---------------------------------------+
Always shown right below before saving:
+---------------------------------------+
| 🚨 ယနေ့ ပုံမှန်မဟုတ်တဲ့ လက္ခဏာ ရှိလား? |
| [ မရှိပါ ✓ ]   [ ရှိတယ် / စစ်ဆေးမည် > ] |
+---------------------------------------+
```
- **Stage 1 (Confirmation Card):** Shows the user's personalized `"Usual Day"` baseline card (computed as rolling median/mode from the last 7 days, or initialized on Days 1–3). Most days, older/busy users tap `[ ✅ Same as usual today ]` + `[ All fine (no new symptoms) ]` → **done in 2 taps (< 20 seconds)!**
- **Stage 2 (Exception Editor, only if `"Something changed"` tapped):** Shows tappable visual habit chips (*Sleep, Water, Sweet Drinks, Fruit/Veg, Fried, Sweet Food, Activity, Tobacco/Betel*). Tapping `[Betel]` opens just `ACT-BETEL-01` instead of all 10 questions.
- **Periodic Check-up Prompts (`≤ 2` extra cards appended only when due):** Weekly (`ACT-ALC`, `ACT-MED`, `ACT-PAIN`, `ACT-MOVE-02`, `TREND-BP/SUGAR`), Biweekly (`MOOD-PHQ/GAD`), Monthly (`ACT-SLEEP-03`, `TREND-WEIGHT`, `ACT-TOB-02`).

### 2. Questions & minutes
- **Typical day (no change):** **`2` taps** (`Same as usual` + `No new warning signs` check, `~15–30 seconds`)!
- **Day with changes + 1–2 weekly items:** **`3–6` screens** (`~1–2 min`).
- **Full Onboarding (Days 1–3) / Re-calibration day (every 14 days forced full-confirm):** `10–12` items (`~2.5–3 min`) so baseline cannot silently drift out of date.

### 3. Coverage of all 68 entries
- **Baseline-Confirmed Daily Pool (`10–14`):** `ACT-SLEEP-01`, `ACT-DRINK-01`, `ACT-DRINK-02`, `ACT-FOOD-01`, `ACT-FOOD-02`, `ACT-FOOD-03`, `ACT-FOOD-04`, `ACT-FOOD-05`, `ACT-SIT-01`, `ACT-MOVE-01`, plus `"now"` `ACT-TOB-01`, `ACT-BETEL-01`, `ACT-HYG-01`, `ACT-HEAT-01`. Every 14 days (or when user edits), fields are reviewed one-by-one to prevent stale routines.
- **Rotating / Weekly / Biweekly / Monthly Append Pool (`2` due cards max appended after `"Same as usual"`):** `ACT-SLEEP-02`, `ACT-CAF-01`, `ACT-FOOD-06/07`, `ACT-MOVE-02`, `ACT-ALC-01/02`, `ACT-MED-01`, `ACT-PAIN-01/02`, `ACT-HYG-02`, `ACT-TOB-02/03`, `ACT-SLEEP-03/04`, `ACT-HEAT-02`, `MOOD-PHQ-01/GAD-01` (always presented together, never `"same as usual"`!), and `TREND-WEIGHT-01 / WAIST-01 / BP-01 / SUGAR-01 / SUGAR-02` (never `"same as usual"` — always fresh readings or `"not measured"`).
- **Safety Anchor (never skipped by `"Same as usual"`):** Explicit bottom card `"Any unusual signs today?"` → opens `SIGN-SCREEN-01` (`weekly` full checklist prompt even on `"All fine"`, plus anytime tap!).
- **`GATE-*`:** Collected once during Days 1–3 before building the Usual Day card.

### 4. Follow-up of open warning signs
- If an open `"keep watching"` sign exists (`SIGN-FEVER-01`, `SIGN-COUGH-01`, etc.), the `"Same as usual"` shortcut is **replaced by the open-sign question card first**, forcing explicit confirmation whether the fever/cough/ulcer resolved or worsened before normal habits appear.

### 5. Streaks and trends
- Produces clean 30/30 daily records **without daily questionnaire fatigue**, making streaks easy for consistent users. However, day-to-day variance may look artificially flat if users routinely tap `"Same as usual"` on days when they actually drank 2 extra beers or skipped walking!

### 6. First week for a new user (Days 1–7)
- **Days 1–3:** `"Same as usual"` is **disabled** while building the user's real baseline (`9–12` full questions/day + missing `GATE-*` + Day 1 `SIGN-SCREEN-01`).
- **Day 4:** App summarizes Days 1–3 averages into `"Your Usual Day"` and unlocks the 1-tap confirmation flow!
- **Day 7:** Completes `"Building (7/7)"` + first weekly medicines/painkillers/alcohol/signs review.

### 7. Missed days and skipped answers
- **Missed days (`1–3` days missed):** `"Same as usual"` stays ready on return for *today only* (missed past days remain `unanswered`, never back-filled as `"usual"`!).
- **Long lapse (`7+` days missed):** `"Same as usual"` auto-pauses for 1 re-baseline check (`"Welcome back — has your daily routine changed?"`) before re-enabling 1-tap confirm.
- **Skipped (`"I don't know"` / `"Prefer not"`):** Never stored into `"Your Usual Day"` defaults; sensitive/optional items (`ACT-TOB-02`, `ACT-ALC-*`, `MOOD-*`, private `SIGN-*`) are **never** included inside the `"Same as usual"` shortcut!

### 8. What it needs to build
- **Backend:** `user_habit_baselines` table or JSON column + baseline-snapshot materializer writing standard `user_answers` rows (flagged `is_baseline_confirm = true` so scoring/analysts can audit rubber-stamping!) + `user_open_signs` + `audit` prompt every 14 days.
- **Frontend:** Custom `"Usual Day Confirm"` visual summary component + category-chip exception drawer in `Questions.jsx`.

### 9. Main risk
- **Rubber-Stamping & Hidden Variance ("Button-Mashing" Bias):** Busy or older users quickly learn that tapping `[ Same as usual ]` finishes in 5 seconds, causing real habit relapses (e.g., extra sweets, missed walk, extra cigarettes) to go unrecorded — flattening `Today's ↑/↓` feedback and fooling the 30-day score into stagnant false confidence. Also **medical liability** if anyone thought `"All fine"` symptoms could be `"same as yesterday"`. (Mitigated above by keeping `SIGN-*`, `MOOD-*`, `TREND-*` outside `"Same as usual"`, though habit rubber-stamping remains strong.)

---

## 6. Option E — Minimalist Sparse Sampler ("Ask Little + Smart Carry-Forward")

*(Cuts daily load to the bare minimum `≤ 5` questions by dropping settled habits from daily asking and smoothing scores using decayed history.)*

### 1. How a day looks (360px Burmese-first UI sketch)
```text
+---------------------------------------+
| ယနေ့ မြန်ဆန်စစ်ဆေးမှု (၁/၄ • ၄၅ စက္ကန့်)|
|                                       |
| 💧 ဒီနေ့ ရေ ဘယ်နှခွက် သောက်ခဲ့ပါသလဲ။ |
|      [ - ]  7 ခွက်  [ + ]             |
|                                       |
| 🕒 ယခင်အပတ်အတိုင်း ဆက်တွက်ထားသည်:    |
| • ဆေးလိပ် မသောက် • ဆီကြော် ၀ ကြိမ်  |
|   (ပြောင်းလဲလျှင် နှိပ်ပြီး ပြင်ပါ)       |
|                                       |
|          [ ရှေ့ဆက်မည် > ]             |
+---------------------------------------+
Home Bottom Strip:
[ 🏥 နေမကောင်း/လက္ခဏာ စစ်မည် ] (Anytime)
```
- The engine asks **at most `4–5` questions/day**: ONLY volatile daily behaviors (`SLEEP-01`, `DRINK-01/02`, `MOVE-01`) + `1–2` rotating slots drawn from unsettled/stale behaviors.
- Any habit where the user logged the exact same healthy/stable tier `5+` consecutive times auto-demotes from `daily → weekly → biweekly` (`"Stable: carrying forward with decaying weight"`).
- `SIGN-SCREEN-01` runs as a **light monthly pulse + anytime `"Report a symptom"` button** (plus auto-trigger if `TREND-WEIGHT-01` drops > 5% or `TREND-BP-01` spikes).

### 2. Questions & minutes
- **Weekday:** `4–5` questions (`~45–90 seconds`).
- **Once-a-week refresh:** `6–8` items (`~1.5–2 min`) covering `TREND` / `WEEKLY` checks.

### 3. Coverage of all 68 entries
- **Asked often (`2–3/day`):** `ACT-SLEEP-01`, `ACT-DRINK-01`, `ACT-DRINK-02`, `ACT-FOOD-01`, `ACT-MOVE-01` (only rotated or suppressed once consistent!).
- **Promoted only when unstable or stale (`1–2/day`):** All remaining `25 ACT-*`, `2 MOOD-*`, `5 TREND-*`, `7 GATE-*` take turns slowly at `7d–90d` intervals; a habit shifts back to daily only if the user reports a change (`"Tap to update"`).
- **Warning signs (`SIGN-SCREEN-01` + `23 SIGN-*`):** Primarily pull-based (`"I have a symptom"` button on Home) + monthly prompt, EXCEPT `TREND` cross-triggers (`WEIGHT-01` drop -> `SIGN-WEIGHT-01`, `BP-01` crisis -> `SIGN-PREG/CHEST`, `SUGAR-01` low -> `SIGN-SUGAR-02`).

### 4. Follow-up of open warning signs
- Open `"keep watching"` signs override the 4-question quota at slot #1 until closed, as in Option B. However, because `SIGN-SCREEN-01` runs infrequently unless tapped, new insidious signs (`blood in poo`, `unexplained lump`, `painless testicle change`, `yellow eyes`) wait much longer to be discovered!

### 5. Streaks and trends
- **Carried-forward inference scoring:** On days an item isn't asked, scoring carries forward the prior answer with exponential weight decay (e.g., weight `0.9^(days_old)` up to cadence cap), showing `"Estimated from 4 days ago"`.
- Good for sparse user effort, but weakens `"Today's ↑/↓ action"` feedback (`PRODUCT_REVIEW §0`: users want to see how *today's* actions move each organ!) and hides sudden habit bursts (`ACT-FOOD-03`, `ACT-TOB-01`).

### 6. First week for a new user (Days 1–7)
- **Days 1–7:** Spreads core questions and `GATE-*` cleanly (`5/day`), reaching 1 observation on major daily habits by Day 3 and minimal coverage across primary organs by Day 7 (`Building: N of 7`).

### 7. Missed days and skipped answers
- **Missed days:** Weight decay handles gaps gracefully with zero penalty (`carry-forward stops decaying into missingness beyond cadence × 1.5`, falling back to `"Not enough info"`).
- **Skipped (`"Prefer not"` / `"I don't know"`):** Never inferred or carried forward — stored as `null` gap.

### 8. What it needs to build
- **Backend:** Complex per-question stability/volatility state machine (`user_question_stability`), carry-forward decay algorithm in `OrganScoreService`, provenance UI distinguishing *measured today* vs *carried forward*.
- **Frontend:** Inline `"Assumed from past week — edit?"` tray inside `Questions.jsx` + prominent Home symptom button.

### 9. Main risk
- **Medical Safety & Stale/False Confidence Risk (CRITICAL):** Deferring `SIGN-SCREEN-01` mostly to monthly or self-initiated button relies on Myanmar adults *recognizing* silent/painless early alarm signs (`mouth patch`, `blood in urine once`, `postmenopausal spotting`, `painless lump`) on their own — contradicting `PROJECT_OVERVIEW §2` (*"people don't know small signs matter"*). Also carrying forward stale `"no fried food / no smoking"` assumptions gives falsely smooth organ scores when real relapse happens.

---

## 7. Option F — Two-Lane Home Hub: Bite-Sized Day Cards + Anytime Red Safety Shield *(Own Design)*

*(Moves away from a single daily questionnaire form altogether: breaks habits into time-of-day micro-cards directly matching human memory, paired with a separate persistent Clinical/Safety lane.)*

### 1. How a day looks (360px Burmese-first UI sketch)
```text
Home Screen — Two Clear Lanes:
+---------------------------------------+
| 🛡️ ကျန်းမာရေး လက္ခဏာ စစ်ဆေးရန် (အရေးပေါ်)|
| နေမကောင်းတာ၊ နာတာ၊ ထူးခြားတာ ရှိပါသလား? |
| [ 🚨 ရှိတယ် — အခု စစ်မည် ]  [ အားလုံးကောင်း✓]|
+---------------------------------------+
| ☀️ မနက်ပိုင်း (အိပ်စက်မှု - ၂၀ စက္ကန့်)   |
|  • မနေ့ညက ဘယ်နှနာရီ အိပ်လဲ? [ - 7.0 + ] |
|  • အိပ်ရာပြဿနာ ရှိလား?     [ ဖြေမည် > ] |
+---------------------------------------+
| 🌇 ညနေပိုင်း နေ့စဉ်အလေ့အကျင့် (၁.၅ မိနစ်)|
|  • ရေ & အချိုရည်  • အစားအစာ • လှုပ်ရှားမှု |
|  • ဆေးလိပ်/ကွမ်း (သောက်/စားသူသာ)      |
| [ ညနေပိုင်း ၆ ခု ဖြေမည် > ]            |
+---------------------------------------+
| 📅 ယခုအပတ် အလှည့်ကျ (၁ ခုသာ ကျန်)     |
|  • သွေးပေါင်ချိန် မှတ်တမ်း (အပတ်စဉ်) >  |
+---------------------------------------+
```
- **Why this is genuinely different:** Every other option (`A–E`) treats check-in as *one chronological quiz session*. Option F separates:
  1. **Lane 1 — Persistent Red Safety Shield (Always pinned on Home):** Once per week resets to `"Any unusual signs this past week?"` (`[ Check signs -> SIGN-SCREEN-01 ]` / `[ None of these ]`), AND stays tappable **24/7** whenever the user feels unwell or notices a sign — completely independent of habit check-ins! Any active `"keep watching"` sign (`SIGN-FEVER-01`, `SIGN-COUGH-01`, etc.) locks Lane 1 at top until resolved.
  2. **Lane 2 — Time-Matched Habit Micro-Cards:**
     - **Morning Strip (`1–2` cards, ~20 sec):** Asks `ACT-SLEEP-01` (+ `ACT-SLEEP-02`/`ACT-CAF-01` when due) right on Home while last night's sleep is fresh!
     - **Evening / Anytime Strip (`5–7` quick steppers/chips, ~90 sec):** `ACT-DRINK-01`, `ACT-DRINK-02`, `ACT-FOOD-01`, `ACT-FOOD-03`, `ACT-FOOD-04`, `ACT-MOVE-01` (+ `"now"` `ACT-TOB-01`, `ACT-BETEL-01`; `ACT-HEAT-01` hot days). Shows live organ `+ / -` instant preview right on completion!
     - **Rolling Weekly/Monthly/Biweekly Strip (`1–2` cards max shown/day):** Instead of a giant Sunday dump (Option A/C), spreads all non-daily items across available days (`max 1–2 extra cards waiting at a time`: e.g., Mon `ACT-FOOD-05/02`, Tue `ACT-MED-01`, Wed `ACT-PAIN-01/02`, Thu `ACT-ALC`, Fri `ACT-HYG-02/MOVE-02`, Sat `ACT-SIT-01/FOOD-06/07`, plus `MOOD` pair every 14 days & `TREND-*` when due). User can knock them off in 20 seconds anytime during the week!

### 2. Questions & minutes
- **Total per day:** `7–10` habit interactions split naturally (`20 sec` morning + `90 sec` evening, OR `2.0 min` if done all at once in the evening) + `1–2` light rolling/weekly card (`~20 sec`) + optional weekly `1-tap` safety confirmation.
- **Perceived effort:** Dramatically lower because users **never face a 15-question wall** — answering just the Morning Sleep card still counts as partial daily progress and gives brain/sleep feedback immediately!

### 3. Coverage of all 68 entries
- **Morning Card (`1–3`):** `ACT-SLEEP-01` (daily), `ACT-SLEEP-02` (`2×/wk` or daily while issues), `ACT-CAF-01` (daily while `SLEEP-02` issues, else weekly).
- **Evening Card (`6–9`):** `ACT-DRINK-01`, `ACT-DRINK-02`, `ACT-FOOD-01`, `ACT-FOOD-03`, `ACT-FOOD-04`, `ACT-MOVE-01`, plus conditional `"now"` `ACT-TOB-01`, `ACT-BETEL-01`, `ACT-HEAT-01` (hot days).
- **Due-Soon Weekly/Biweekly/Monthly Card Queue (`max 1–2/day` ready on Home):** Paces `ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-SIT-01`, `ACT-HYG-01` (each `2–3×/wk`), `ACT-FOOD-06/07`, `ACT-MOVE-02`, `ACT-ALC-01/02`, `ACT-MED-01`, `ACT-PAIN-01/02`, `ACT-HYG-02`, `ACT-TOB-03`, `ACT-SLEEP-04` (weekly), `ACT-HEAT-02` (after `HEAT-01`), `ACT-SLEEP-03`, `ACT-TOB-02` (monthly), `MOOD-PHQ-01` + `MOOD-GAD-01` (paired biweekly), `TREND-WEIGHT-01 / WAIST-01 / BP-01 / SUGAR-01 / SUGAR-02` (at exact bank cadences), and `GATE-*` (`1/day` until cleared).
- **Lane 1 Safety Shield:** `SIGN-SCREEN-01` (weekly prompt + 24/7 on-demand) + all `23 SIGN-*` triggered follow-ups.

### 4. Follow-up of open warning signs
- **Pinned Above Habits:** Any `"keep watching"` or post-fever `SIGN-*` state transforms Lane 1 into an amber/red action card (*"Day 2 Fever Check — tap to update"*, `"Week 2 Mouth Check"`), staying pinned on Home at every visit until resolved. Emergency rules trigger full-screen takeover instantly.

### 5. Streaks and trends
- Supports **granular per-domain completion** (`"Answered Sleep + Food today!"`) alongside full-day streaks (`>= 5` core domains answered today). Still delivers full 30-day weighted habit scores without losing `Today's ↑/↓` action feedback!
- `ACT-FOOD-02` (rice) and `ACT-FOOD-05` (ngapi/salt) scheduled cleanly `3×/week` in the rolling slot keep Pancreas/Blood Vessels/Heart scores well-supplied without lengthening the daily evening card.

### 6. First week for a new user (Days 1–7)
- **Day 1:** Only `Morning/Evening` daily basics + `Lane 1` quick `SIGN-SCREEN-01` check + `1` `GATE-*` card (`Building: 1 of 7 days`). Zero overwhelming setup wall.
- **Days 2–6:** Each day clears `1–2` remaining `GATE-*` questions (`MED`, `DIAB`, `TOB`, `BETEL`, `ALC`, `PREG`, `BPDEV`) naturally inside the 20-sec Rolling strip while building `7/7` daily streak!
- **Day 7:** First weekly items (`PAIN`, `ALC`, `TREND-BP` if cuff) wrap up → full 15-organ baseline activates cleanly with high completion rates!

### 7. Missed days and skipped answers
- **Partial days work:** If a busy user answers *only* Sleep in the morning and Drinks at lunch, those real answers still update Sleep/Kidney/Pancreas signals (`no all-or-nothing drop`!). Missed days never create backlog; due weekly/monthly cards stay in the single `Rolling` slot until done.
- **Skipped (`"I don't know"` / `"Prefer not"`):** Handled per card cleanly; `"Prefer not"` records refusal cooldown without punishing organ score (`null`, excluded from denominator).

### 8. What it needs to build
- **Backend:** Most flexible architecture on backend: `check_in_cards` / `user_question_states` + `user_open_signs` + allowing multiple partial same-day submissions to merge cleanly into one daily `health_reports` / `organ_score_histories` recalculation (`UNIQUE(user_id, report_date)` upsert-compatible with live MariaDB schema!). Still requires new state tables (`owner approval`) + migrating `Questions` to slot-based API endpoints (`GET /api/check-in/hub`, `POST /api/check-in/submit-card`).
- **Frontend:** Largest shift from current sequential `Questions.jsx` -> `Home.jsx` gains interactive Lane 1 Shield + inline Morning/Evening/Rolling micro-cards (still reusing shared stepper/choice subcomponents!).

### 9. Main risk
- **Build Scope & Partial-Day Data Complexity:** Replacing `Countdown -> Questions.jsx` with a live multi-card Home Hub requires redesigning `Home.jsx` and making `DailyCheckInService` handle partial/incremental updates within a day (e.g., user answers Sleep at 8 AM, Food at 8 PM — deciding when AI narrative runs so free-tier OpenRouter quota isn't called 3 times a day!). Also low-literacy older users accustomed to `"Start -> Finish"` linear wizards might confuse multiple Home cards unless guided clearly with one obvious `"Next card"` CTA.

---

## 8. Side-by-Side Comparison Matrix

| Dimension | A: Core + Rotating + Sunday | B: Adaptive Priority Queue | C: Validated Modules | D: "Same as Usual" Shortcut | E: Sparse Carry-Forward | F: Two-Lane Home Hub *(Own)* |
|---|---|---|---|---|---|---|
| **Weekday load** | `9–12` Q (`2–3m`) | `8` Q (`1.5–2.5m`) | `7–10` Q (`1.5–2m`) | `2` taps (`15–30s`) / edit `1–2m` | `4–5` Q (`<90s`) | `7–10` micro-cards split AM/PM (`~2m`) |
| **Weekly peak** | `14–19+` Q (`4–5.5m` Sun) | Flat `8` Q every day | `11–20` Q Weekly + `2` Mood | `3–6` Q (`1–2m`) | `6–8` Q (`1.5–2m`) | Smooth `~2–2.5m` (spreads weekly `1–2/day`) |
| **Older user friendliness** | Good predictability; heavy Sunday | Unpredictable daily mix | Clear, but multiple cards to remember | **Easiest tap effort** (`Risk: rubber-stamp`) | Shortest, but confusing `"assumed"` UI | Zero form fatigue; needs clear linear `"Next"` CTA |
| **Safety (`SIGN-*` speed)** | Weekly + Anytime button | High (open signs Tier 0 + 7d sweep) | Weekly card + Anytime button | **Every day** quick sign check + Weekly sweep | **Weakest** (monthly/pull-based) | **24/7 Red Shield** + weekly reset + pinned follow-ups |
| **Psychometric integrity (`MOOD`, `ACT-7d`)** | Clean Sunday batches | Respects 14d pairing via scheduler | **Strictest** (`exact windows kept intact`) | Clean (excluded from shortcut) | Risk of drifting windows | Respects exact windows in Rolling slot |
| **Habit score & 30d trend quality** | Very high (`7` daily + `2–3×/wk` salt/rice) | Moderate (`3` shared adaptive slots tighten) | High (`7–10` daily + exact weekly) | Medium (**high risk of flat rubber-stamped data**) | Low–medium (`imputed decay hides bursts`) | High (`full core + partial-day resilience`) |
| **Engineering fit (`Laravel + React`)** | Best incremental fit on `Questions.jsx` | Medium (`Queue engine` + 2 tables) | Medium (`Multi-session modules`) | Medium (`Baselines` + exception UI) | High (`Stability state + decay math`) | Highest rework (`Home Hub + partial-day score trigger`) |

---

## 9. Questions to Clarify With the Owner Before Judging (B1 Interview)

Per `GRILL THE OWNER`: ask **one question at a time** in plain words, saying why we ask, and adjust these Round 1 options before launching the 7 fresh Round 2 judges:
1. Daily `SIGN-SCREEN-01` (`every day` quick tap vs `weekly + "I feel unwell" button`) — *asked first*.
2. Daily time/question comfort limit for an older user on a cheap phone (`90s / 5Q` vs `2–3m / 8–10Q`).
3. Time of day / partial completion (`once at end of day` vs `morning + evening bite-sized cards`).
4. Shared-phone privacy (`household phones in Myanmar`: lock/PIN/hide private signs vs normal login).
5. Reminders (`push/PWA`, `email`, or `none / pull-only`).
6. `"Same as usual"` / all-fine tapping tolerance vs real daily re-entry.
7. Missed days & open `"keep watching"` persistence (`how many days before pausing/backing off?`).
