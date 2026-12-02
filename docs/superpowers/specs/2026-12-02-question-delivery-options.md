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

## 1B. Owner Decisions Locked In Before Round 2 Judging (2026-12-02)

These six choices were confirmed directly with the owner before Round 2 judging and apply across all candidate designs (except where an option tests a distinct UI layout within those bounds):

1. **Daily frequency & length:** **Once a day** in a single sit-down; middle-ground length (**"not too long, not too short"** — target ~`2` minutes). No split mandatory morning + evening check-ins.
2. **Warning-sign screen:** **1-tap daily question** at the end of daily habits (*"Did anything feel unusual in your body today? `[ No, I feel fine ]` / `[ Yes, check a sign ]`"*) **plus** the full guided `SIGN-SCREEN-01` picture sweep **once a week**, in addition to an anytime Home trigger.
3. **Shared phones & privacy:** Sensitive questions (vaping, alcohol, mood/private-part bleeding, sores, erection problems) stay tucked inside a closed optional card (`"🔒 Private health questions (optional — open only when alone): [ Open ] / [ Skip this ]"`); Home summaries stay neutral and never print sensitive labels out in the open; no extra PIN lock.
4. **Reminders:** **Opt-in phone notification** (with email fallback if off), stopping automatically after `3` consecutive missed days until the user returns.
5. **Pre-fill vs shortcut:** Start habit numeric steppers at yesterday's number so unchanged habits take 1 tap (`Next`), **with no `"copy-all / same as yesterday"` shortcut button**, and never pre-fill symptoms or mood.
6. **Open warning-sign follow-ups:** Follow medical cadence (`SIGN-FEVER-01` daily while febrile + post-fever; non-fever `keep watching` signs weekly/monthly) with three buttons — **`[ Still there ]`**, **`[ It went away ✓ ]`**, and **`[ Already saw a doctor ]`** — backing off after `3` unresolved non-fever checks to a gentle `"Please check with a doctor"` banner rather than daily nagging.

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

## 5. Option D — Pre-Filled Single-Screen Review Sheet (`Edit-in-Place Card List`)

*(Adjusted for Owner Decision #5: removes the blind `"copy-all"` button while keeping Option D's distinct architecture — displaying all today's daily habits pre-set to yesterday's values on **one scrollable review card** where users scan every row visually and adjust or tap `Save`, followed by the non-pre-filled 1-tap sign check.)*

### 1. How a day looks (360px Burmese-first UI sketch)
```text
+---------------------------------------+
| မင်္ဂလာပါ ဦးမောင် — ယနေ့ စစ်ဆေးပါ   |
| (မနေ့က တန်ဖိုးများဖြင့် စထားသည် — ပြင်လိုက ပြင်ပါ)|
|                                       |
| • အိပ်ချိန်       [ - ] 7.5 h [ + ]   |
| • ရေ (ဖန်ခွက်)    [ - ]  6    [ + ]   |
| • အချိုရည် (စုစုပေါင်း)    [ ပြင်မည် > ] |
| • သစ်သီး / ဟင်းသီး  [ - ] 2 / 3 [ + ] |
| • ဆီကြော် / အချိုစာ [ 1 ကြိမ် / 1 ကြိမ် ]|
| • လမ်းလျှောက်      [ 30 မိနစ် > ]     |
|                                       |
| 🚨 ယနေ့ ပုံမှန်မဟုတ်တဲ့ လက္ခဏာ ရှိလား? |
| [ မရှိပါ ✓ ]   [ ရှိတယ် / စစ်ဆေးမည် > ] |
|                                       |
|       [ ✅ စစ်ဆေးပြီး သိမ်းဆည်းမည် ]   |
+---------------------------------------+
```
- **Stage 1 (Single Scrollable Pre-Filled Sheet):** Every core daily habit appears on one visual card pre-set to yesterday's number (`ACT-SLEEP-01`, `DRINK-01/02`, `FOOD-01/03/04`, `MOVE-01`, plus `"now"` `TOB-01/BETEL-01`). Users edit only what changed inline, then answer the **blank (never pre-filled)** daily 1-tap symptom check before saving!
- **Stage 2 (Periodic Drawer at bottom when due):** Weekly `SIGN-SCREEN-01` picture sweep, weekly `ACT-*`/`TREND-*`, closed `🔒 Private [Open / Skip]` card, and biweekly blank `MOOD-PHQ/GAD`.

### 2. Questions & minutes
- **Typical day:** **`1` scrollable habit sheet + `1` blank sign tap** (`~45–90 seconds`)!
- **Weekly sweep day:** `+1` weekly `SIGN-SCREEN-01` + due `ACT/TREND` items (`~2.5–3.5 min`).
- **Days 1–3 onboarding / post-lapse (>7d):** Starts un-filled step-by-step (`2 min`) until yesterday's baseline exists.

### 3. Coverage of all 68 entries
- **Review Sheet Pool (`10–14`):** `ACT-SLEEP-01`, `ACT-DRINK-01/02`, `ACT-FOOD-01/02/03/04/05`, `ACT-SIT-01`, `ACT-MOVE-01`, `"now"` `ACT-TOB-01/BETEL-01`, `ACT-HYG-01`, `ACT-HEAT-01`.
- **Weekly / Biweekly / Monthly Footer (`1–3` blank cards below sheet when due):** `ACT-SLEEP-02`, `ACT-CAF-01`, `ACT-FOOD-06/07`, `ACT-MOVE-02`, `ACT-ALC-01/02` (inside private card or gated), `ACT-MED-01`, `ACT-PAIN-01/02`, `ACT-HYG-02`, `ACT-TOB-02/03`, `ACT-SLEEP-03/04`, `ACT-HEAT-02`, `MOOD-PHQ-01/GAD-01`, and `TREND-WEIGHT/WAIST/BP/SUGAR-01/SUGAR-02` (never pre-filled!).
- **Safety & Gates:** Daily 1-tap sign check + weekly full `SIGN-SCREEN-01` picture sweep + `23 SIGN-*`; `7 GATE-*` asked 1–2/day on Days 1–3.

### 4. Follow-up of open warning signs
- Pinned at top **above the habit sheet** using owner-approved `Still there / Went away / Saw a doctor` buttons and bank cadence (`SIGN-FEVER-01` daily; non-fever weekly backing off after `3` cycles).

### 5. Streaks and trends
- Records all daily values reliably with fast scanning; still carries moderate **top-of-list skimming bias** on a crowded 360px single-screen list compared with one-question-per-screen steppers.

### 6. First week for a new user (Days 1–7)
- **Day 1:** Step-by-step blank core (`7`) + `2 GATE-*` + Day 1 `SIGN-SCREEN-01` (`Building 1/7`).
- **Days 2–7:** Unlocks the pre-filled review sheet on Day 2 (`with yesterday's numbers`), weekly checks on Day 7 (`Building 7/7`).

### 7. Missed days and skipped answers
- **Missed days (`1–6` days):** Uses most recent real answer within `7` days only for pre-fill hints (`>7` days missed → resets to blank so old routines aren't carried forward blindly).
- **Skipped (`"I don't know"` / `"Prefer not"`):** Row stays `"Unset"` (never pre-filled) and scores as `null`.

### 8. What it needs to build
- **Backend:** Last-answered defaults payload in `GET /api/check-in/today` + `user_open_signs` + `is_prefilled_unchanged` telemetry flag + `question_cadence_rules`.
- **Frontend:** Multi-row inline stepper sheet tuned for 360px `48px+` tap targets (`Questions.jsx` refactor).

### 9. Main risk
- **Scroll Fatigue & Skimming Past Unchanged Defaults:** Putting `8–12` dense numeric rows onto one 360px phone screen risks accidental taps while scrolling or users scrolling straight to `[ Save ]` without checking middle rows — weakening data accuracy vs 1-card-at-a-time steppers (`Options A/B`).

---

## 6. Option E — Minimalist Sparse Sampler ("Ask Little + Smart Carry-Forward")

*(Cuts daily habit load to `≤ 5` habit questions by carrying forward settled habits with decayed weight, while adding Owner Decision #2's daily 1-tap sign check + weekly picture sweep.)*

### 1. How a day looks (360px Burmese-first UI sketch)
```text
+---------------------------------------+
| ယနေ့ မြန်ဆန်စစ်ဆေးမှု (၁/၅ • ၁ မိနစ်)|
|                                       |
| 💧 ဒီနေ့ ရေ ဘယ်နှခွက် သောက်ခဲ့ပါသလဲ။ |
|      [ - ]  7 ခွက်  [ + ]             |
| (မနေ့က ၇ ခွက်မှ စထားသည်)              |
|                                       |
| 🕒 ယခင်အပတ်အတိုင်း ဆက်တွက်ထားသည်:    |
| • ဆေးလိပ် ၀ • ဆီကြော် ၀  [ ပြင်မည် ]   |
|                                       |
| 🚨 ယနေ့ ထူးခြားတဲ့ လက္ခဏာ ရှိပါသလား?  |
| [ မရှိပါ ✓ ]   [ ရှိတယ် / စစ်ဆေးမည် > ] |
+---------------------------------------+
```
- The engine asks **at most `4–5` habit questions/day** (pre-filled at yesterday's value) + the **daily 1-tap sign question** (`+ full SIGN-SCREEN-01 once a week`, private drawer closed).
- Any habit where the user logged the exact same stable tier `5+` consecutive times auto-demotes from `daily → weekly → biweekly` (`"Stable: carrying forward with decaying weight"`).

### 2. Questions & minutes
- **Weekday:** `4–5` habit questions + `1` sign tap (`~60–90 seconds`).
- **Weekly review day:** `6–9` items (`~2–2.5 min`, incl. full `SIGN-SCREEN-01` picture sweep & `TREND`).

### 3. Coverage of all 68 entries
- **Asked often (`2–4/day`):** `ACT-SLEEP-01`, `ACT-DRINK-01/02`, `ACT-FOOD-01`, `ACT-MOVE-01` (until stabilized).
- **Promoted when unstable/stale (`1–2/day`):** All remaining `25 ACT-*`, `2 MOOD-*` (paired 14d), `5 TREND-*`, `7 GATE-*` cycle slowly; shifts back to daily if changed.
- **Safety (`SIGN-*`):** Now honours Owner Decision #2 (`1-tap daily + weekly SIGN-SCREEN-01 sweep` + `TREND` cross-triggers).

### 4. Follow-up of open warning signs
- Open `"keep watching"` signs override quota at slot #1 with owner `[ Still there ] / [ It went away ✓ ] / [ Already saw a doctor ]` buttons and 3-cycle back-off.

### 5. Streaks and trends
- **Carried-forward inference scoring:** Unasked daily items decay (`weight = 0.9^(days_old)` up to cadence cap). Smooth for steady users, but dampens day-to-day responsiveness (`Today's ↑/↓`) and hides unprompted relapses (`ACT-FOOD-03`, `ACT-TOB-01`).

### 6. First week for a new user (Days 1–7)
- **Days 1–7:** Spreads core questions + `GATE-*` (`5–6/day`), Day 1/7 `SIGN-SCREEN-01` (`Building 7/7`).

### 7. Missed days and skipped answers
- Weight decay handles gaps without penalty; `"Prefer not"` / `"I don't know"` never carry forward (`null`).

### 8. What it needs to build
- **Backend:** Per-question stability/volatility state machine (`user_question_stability`), carry-forward decay algorithm in `OrganScoreService`, `user_open_signs`.
- **Frontend:** `"Carried forward from past week — edit?"` expandable chips + `Questions.jsx` refactor.

### 9. Main risk
- **Stale Carry-Forward Bias & Hidden Habit Relapse:** Carrying forward `"0 fried food"` or `"0 cigarettes"` for days after consistency breaks `"Today's ↑/↓ action"` honesty (`PRODUCT_REVIEW §0`), can leave users thinking organ scores are steady during bad weeks, and requires opaque `"Assumed"` UI explanations for older low-literacy users.

---

## 7. Option F — Two-Lane Once-a-Day Home Hub *(Own Design, Tuned to Owner #1)*

*(Replaces the multi-screen `/questions` funnel with a calm Home Hub split into two clear once-a-day lanes: Lane 1 Safety Shield + Lane 2 Once-a-Day Habit Card Stack with `max 1–2` spread weekly/monthly items.)*

### 1. How a day looks (360px Burmese-first UI sketch)
```text
Home Screen — Two Clear Lanes (Once a Day):
+---------------------------------------+
| 🛡️ ကျန်းမာရေး လက္ခဏာ စစ်ဆေးရန်      |
| ယနေ့ ပုံမှန်မဟုတ်တဲ့ လက္ခဏာ ရှိပါသလား?|
| [ မရှိပါ ✓ ]   [ 🚨 ရှိတယ် / စစ်မည် ]  |
| (တနင်္ဂနွေနေ့တိုင်း ပုံပါစာရင်း အပြည့်စစ်) |
+---------------------------------------+
| 📋 ယနေ့ တစ်နေ့တာ မေးခွန်း (၁ ကြိမ် - ၂ မိနစ်)|
|  • အခြေခံ ၇ ခု (မနေ့က တန်ဖိုးမှ စထား)  |
|  • ယနေ့ အလှည့်ကျ ၁–၂ ခု (ဥပမာ: ဆား/ထမင်း)|
|  • 🔒 ကိုယ်ရေးကိုယ်တာ (ပိတ်ထား - ရွေးချယ်ခွင့်)|
| [ ✅ ယနေ့ စစ်ဆေးမှု စတင်မည် (၈ ခု) > ] |
+---------------------------------------+
```
- **How this stays genuinely distinct:** Instead of forcing Sunday (`15–20` questions) OR hiding habits in an unpredictable black-box queue (`Option B`) OR putting 10 dense counters on 1 scroll sheet (`Option D`), Option F uses a **steady `~2`-minute daily sit-down (`8–10` cards max) + `1–2` evenly spread weekly/monthly slots per weekday**, anchored by Home's always-visible **Lane 1 Safety Shield**:
  - **Weekday & Weekend stay balanced (`~8–10` items every day):** `ACT-MED`, `ACT-PAIN`, `ACT-ALC`, `ACT-MOVE-02`, `TREND-BP`, `MOOD-PHQ+GAD` are spread evenly across days (`1–2/day` in the fixed `"Today's Extra"` slot) instead of piling up on Sunday!
  - **Sunday only adds the weekly full `SIGN-SCREEN-01` picture sweep** (keeping total Sunday time around `~2.5–3 min`, never `5+ min`!).
  - **Private card (`🔒 Open / Skip`)** appears cleanly only when an optional private item (`ACT-TOB-02`, `ACT-ALC`, private `SIGN-*`) is scheduled or opened.

### 2. Questions & minutes
- **Every weekday:** `7–9` core daily habits (pre-set to yesterday's stepper values) + `1–2` spread weekly/monthly slots + `1` blank daily sign tap = **`9–11` quick screens (`~2.0–2.5 min`)**.
- **Weekly Safety Day (Sunday):** Same short habit strip (`~6–8` items) + guided `SIGN-SCREEN-01` picture sweep (`~2.5–3.0 min` total — eliminates Sunday spike!).

### 3. Coverage of all 68 entries
- **Daily Core (`7–9`):** `ACT-SLEEP-01`, `ACT-DRINK-01/02`, `ACT-FOOD-01/03/04`, `ACT-MOVE-01`, plus `"now"` `ACT-TOB-01/BETEL-01` (`ACT-HEAT-01` hot days).
- **Evenly Spread Daily Rolling Slot (`1–2/day`, Mon–Sat):** Mon (`ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-SIT-01`), Tue (`ACT-MED-01`, `ACT-HYG-01`), Wed (`ACT-PAIN-01/02`, `ACT-SLEEP-02`), Thu (`ACT-ALC-01/02` inside private wrapper, `ACT-FOOD-06/07`), Fri (`ACT-MOVE-02`, `ACT-HYG-02`, `ACT-TOB-03`), Sat (`ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-CAF-01` or daily if sleep issues), plus periodic `TREND-WEIGHT/BP/SUGAR/WAIST`, `ACT-SLEEP-03`, `ACT-TOB-02` (closed private card), `ACT-SLEEP-04`, `ACT-HEAT-02`, and paired `MOOD-PHQ-01 + GAD-01` (`biweekly`, never split).
- **Lane 1 Safety Shield:** Daily `1-tap` safety question (`No, all fine / Check a sign`) + **Sunday guided `SIGN-SCREEN-01` picture sweep** (`with closed Private Signs toggle`) + `23 SIGN-*` follow-up screens + `24/7` on-demand entry.
- **`7 GATE-*`:** Cleared `1–2/day` in Days 1–4 before rolling habits start (`OQ06`/`OQ07` periodic re-confirm).

### 4. Follow-up of open warning signs
- Lane 1 turns into the explicit follow-up prompt (`SIGN-FEVER-01` daily while febrile + 3d; non-fever weekly/monthly) with `[ Still there ] / [ It went away ✓ ] / [ Already saw a doctor ]` and `3`-cycle gentle back-off.

### 5. Streaks and trends
- Zero Sunday bottleneck + continuous 30-day data on core daily anchors + `2–3×/week` cadence on rice/salt (`ACT-FOOD-02/05`) + predictable weekday variance (`ACT-MOVE-01` sum intact, `MOOD` strictly biweekly).

### 6. First week for a new user (Days 1–7)
- **Day 1:** Core `7` + `2` priority `GATE-*` (`PREG/MED/DIAB`) + quick `SIGN-SCREEN-01` intro (`Building: 1 of 7 days`).
- **Days 2–6:** Core + `1–2` remaining `GATE-*` or spread items (`~2 min/day`).
- **Day 7:** First Sunday `SIGN-SCREEN-01` full sweep + baseline organ scores unlocked (`Building: 7 of 7`).

### 7. Missed days and skipped answers
- **Missed days:** Never stacks backlog; missing Thursday leaves Thursday's `ACT-ALC` unasked until next cycle (or slips into tomorrow's `1–2` rolling slot only if overdue safety/trend). Reminders stop after `3` consecutive missed days (`Owner #4`).
- **Skipped (`"I don't know"` / `"Prefer not"`):** Stored explicitly (`null`); excluded from denominators (`"Not enough info yet"` if sparse); `"Prefer not"` respects full cooldown.

### 8. What it needs to build
- **Backend:** Same clean daily check-in API (`GET /api/check-in/hub` + `POST /api/check-in`) with `question_cadence_rules`, `user_question_states`, `user_open_signs`, and `last_answer_defaults` for yesterday's stepper seed (`new tables need owner approval`). Compatible with `health_reports` 1-row/day!
- **Frontend:** Persistent Lane 1 Safety Shield on `Home.jsx` + one-question-per-card flow in `Questions.jsx` with yesterday pre-fill steppers, closed `🔒 Private [Open / Skip]` wrapper, and immediate Emergency takeover.

### 9. Main risk
- **Still Requires New State Tables & Multi-Slot Scheduling Rules:** Lighter UI lift now that morning/evening split was removed (`Owner #1`), though `Home.jsx` still needs Lane 1 Safety Shield + `Questions.jsx` needs stepper/multi-select/follow-up engine + 2–3 new state tables (`needs owner approval`).

---

## 8. Updated Side-by-Side Comparison Matrix (Post-Interview)

| Dimension | A: Core + Rotating + Sunday | B: Adaptive Priority Queue | C: Validated Modules | D: Pre-Filled Single Review Sheet | E: Sparse Carry-Forward | F: Two-Lane Once-a-Day Hub *(Own)* |
|---|---|---|---|---|---|---|
| **Session cadence** | Once/day | Once/day | Daily + separate Weekly/Mood cards | Once/day | Once/day | Once/day (Lane 1 Shield + Lane 2) |
| **Weekday load** | `9–12` Q (`2–3m`) | `8` Q (`1.5–2.5m`) | `7–10` Q (`1.5–2m`) | `1` scroll sheet + `1` tap (`45–90s`) | `4–5` Q + `1` tap (`~1–1.5m`) | `9–11` Q (`2–2.5m`) |
| **Weekly peak** | `15–20+` Q (**Sunday spike**) | Flat `8` Q | `11–20` Q Weekly + `2` Mood | `~2.5–3.5m` | `~2–2.5m` | Smooth `~2.5–3m` (**spreads weekly items**) |
| **Owner Q1–Q6 fit** | Fits all 6; **heavy Sunday** | Fits all 6; less predictable | Fits Q2–Q6; fragmented modules for Q1 | Tests Q5 boundary (1-page scan risk) | Fits Q2; weaker Q1 ("too short / stale") | Tight fit to Q1–Q6 ("not too long/short") |
| **Safety (`SIGN-*` + Follow-ups)** | High (Q2 + Q6 compliant) | High (Tier 0 open-sign priority) | High if weekly opened; risk if ignored | High if row-scanned carefully | Moderate (`Q2` fixed safety, weak `TREND` link) | Highest visibility (`pinned Lane 1 Shield`) |
| **Habit data & 30d trend quality** | Very high | Moderate (competition in 3 slots) | Very high (`strict windows`) | Medium (`scroll-skim bias`) | Low–medium (`stale decay`) | Very high (`daily core + 2–3×/wk spread`) |
| **Build scope (`Laravel + React`)** | Best incremental fit | Medium (`Queue engine`) | Medium (`Multi-module tables`) | Medium (`Dense 360px sheet`) | High (`Decay + stability state`) | Medium–high (`Home Shield + spread scheduler`) |

---

## 9. Ready for Round 2 Independent Judging

All 6 owner interview constraints (`§1B`) are locked in. Next: spawn **7 independent Round 2 judge subagents** (fresh sessions that did not write Options A–F) to score every option `1–5` across criteria, name the worst failure mode, propose an improvement/hybrid, and record outputs verbatim in `docs/superpowers/specs/2026-12-02-question-delivery-judging.md`.
