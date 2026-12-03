# OrganTRACK Check-In Delivery Design Specification *(Final Candidate for Owner Approval)*

> **Branch:** `design/question-delivery`
> **Date:** 2026-12-03
> **Bank Basis:** `docs/research/check-in-questions.md` (`68` entries — **DRAFT ONLY: NOT doctor-approved, NOT native-Burmese-approved**)
> **Scope:** Delivery workflow and scheduling specification (**HOW and WHEN** questions are asked). **Zero application code or database changes have been made.**

---

## 1. The Winning Design: `Option CF+` *(Strict-Window Micro-Checkpoint Daily Flow)*

After four rounds of structured ideation and independent multi-persona judging (`21` fresh subagent judge reviews across Rounds 2–4), the winning design is **`Option CF+` (`Strict-Window Micro-Checkpoint Daily Flow`)**, incorporating all **11 owner interview decisions** and final Round 4 refinements:

- **One guided daily path (`~2–2.5 min`, `≤ 12` cards hard ceiling):** A single calm **"Start today's check-in"** button on Home (`no clutter`, `no 🔒 preview clue`) walks the user sequentially through **Step 1: Unbypassable Safety Check → Part A: Pure "Today + Last Night" Core (`+ 1` rotating 24h spot-check) → max `1` grouped `"Past 7 Days"` or `"Past 2 Weeks / Month"` block when due**, plus an always-visible red **"I feel unwell right now"** emergency/symptom path (`ai_reports` only).
- **Zero window confusion for 65+ elders, zero Sunday cliff, zero chronic-care starvation:** Timeframes are separated by full-width Burmese visual headers (`"Today & Last Night"` vs `"📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း..."` vs `"📅 ပြီးခဲ့သည့် ၂ ပတ် / ၁ လအတွင်း..."`), weekly questions are split into **three compact checkpoints (`B1`, `B2`, `B3`, `3–5` cards each)** that never collide on the same day and auto-roll smoothly if a day is missed, high-impact salt/ngapi (`ACT-FOOD-05`) stays daily inside `Part A`, and periodic mood/weight/waist checks (`Part C`) claim light days (and preempt routine `B3` if `≥ 21` days overdue).

---

## 2. Why It Beat the Others (Across Rounds 1–4)

| Round | Candidates Tested | Winning Family & Score (`/140`) | Why Others Lost |
|---|---|---|---|
| **Round 2** *(7 fresh judges)* | Options `A`–`F` (`2026-12-02-question-delivery-options.md`) | **Option F (`108/140`)** — #1 on 6/7 judges (`A 89`, `B 83`, `D 74`, `C 73`, `E 70`) | **A** hit a `15–22` Q Sunday wall; **B** confused elders (`2/5`) & starved Gall Bladder; **C** cluttered `360px` Home with 4 homework boxes; **D** triggered touch mis-taps & blind `[Save]` skimming; **E** hid relapses via decayed carry-forward. **Option C** won Data/Scoring (`16/20`) for pure time windows. |
| **Round 3** *(7 new fresh judges)* | `F+` vs `BF` vs `CF` (`2026-12-02-question-delivery-candidates-r3.md`) | **Option CF (`100/140`)** — #1 on 4/7 judges (`F+ 95`, `BF 90`) | Merging **C's** window headers + auto-roll with **F's** single Home CTA beat **F+** (fixed-weekday `3–4` vs `max 2` slot contradiction) & **BF** (`3`-slot queue starvation). **CF** still stacked `Part C` onto Sunday's `Checkpoint 2`. |
| **Round 4** *(7 new fresh judges)* | `CF+` vs `F++` (`2026-12-03-question-delivery-candidates-r4.md`) | **Option CF+ (`99.0/140`)** — #1 on 5/7 judges (`F++ 94.5`) | **F++**'s flat `≤2`/day tail (`12` slots/wk max vs `20–24` demand) starved `MOOD-*` / `HF TREND-WEIGHT` / `HbA1c` behind Tier-1 clinical items and mixed `"Today"` vs `"Past 7d"` pills inside the same card tail (`65+` mix-up). |

### Honest Disagreement Reported (`5 vs 2` in Round 4)
- **5 Judges (`Elder`, `Medical Safety`, `Culture/Privacy`, `Data/Scoring`, `Skeptic`) picked `CF+`:** Valued explicit grouped time-window banners (`zero 24h vs 7d card whiplash`), un-throttled weekly meds/vitals groupings (`B1`/`B2`), and non-starvation of `MOOD-*` and chronic-disease checks.
- **2 Judges (`Busy Working Adult Retention` `17.5 vs 13.0`, `Lead Engineer` `17 vs 14`) picked `F++`:** Preferred `F++`'s uniform daily card count (`8–11` every day), simpler single staleness rule, and inclusion of `ACT-FOOD-05` daily (instead of `CF+`'s overloaded 10-item `B3` using *"typical day in the past 7 days"* mental math).
- **How this final spec bridges that `5 vs 2` gap:** By moving `ACT-FOOD-05` daily into `Part A` and putting the `5` unmodified single-day items (`ACT-FOOD-02`, `ACT-SIT-01`, `ACT-HYG-01`, `ACT-HYG-02`, `ACT-SLEEP-02`) into **1 rotating `"Today / Last night"` card inside `Part A`**, **`B3` shrinks from 10 items down to `3–4` items** (`eliminating CF+'s biggest retention, data, and engineering defect` while preserving grouped window clarity!).

---

## 3. Day-in-the-Life Sketches (`360px` Mobile, Burmese-First)

### Screen 1 — Home Hub (`Once a Day + Anytime Unwell`)
```text
+-----------------------------------------------+
| 🌿 မင်္ဂလာပါ ဦးမောင်                        |
|                                               |
| 📋 ယနေ့ ကျန်းမာရေး စစ်ဆေးမှု                  |
| ၇ ရက်အတွင်း ၅ ရက် စစ်ဆေးပြီး • ခန့်မှန်း ~၂ မိနစ်|
| [   ✅ ယနေ့ စစ်ဆေးမှု စတင်မည်  >   ]         |
|  (မနက်စောစော ဖြေထားလျှင် ညနေ ထပ်ပြင်နိုင်သည်) |
+-----------------------------------------------+
| 🚨 နေမကောင်းပါက ယခုချက်ချင်း စစ်ဆေးရန်  >   |
+-----------------------------------------------+
```
*(After finishing today's check-in, the primary CTA changes cleanly to `[ ✏️ ယနေ့အဖြေများ ထပ်မံပြင်ဆင်မည် ]` — `"Update today's answers"` — allowing morning visitors to update food/drinks later the same evening.)*

### Screen 2 — Step 1 Unbypassable Safety Check (or Sensitive Open-Sign Gate)
```text
+-----------------------------------------------+
| အဆင့် ၁ • ယနေ့ လက္ခဏာ စစ်ဆေးခြင်း   [ 🔊 ]  |
|                                               |
| ယနေ့ ပုံမှန်မဟုတ်သော လက္ခဏာ ရှိပါသလား?       |
| 🌡️ ဖျား/ချွေး   🫁 ရင်ဘတ်/အသက်ရှူ            |
| 🧠 ခေါင်းမူး/အားနည်း/မူးလဲ  🩹 ရောင်ရမ်း/ဆီး/သကြား|
|                                               |
| [ ဒီလက္ခဏာတွေ ဒီနေ့ တစ်ခုမှ မရှိပါ ✓ ]         |
| [ 🚨 တစ်ခုခု ရှိသည် — စစ်ဆေးမည်  > ]          |
+-----------------------------------------------+
```
*(If an active `user_open_signs` item is due, it appears cleanly before habits. If that open sign is sensitive — e.g. `SIGN-GENITAL-01`, `SIGN-PREG-01`, `SIGN-WOMEN-01/02`, `SIGN-MEN-01`, `SIGN-BREAST-01` — it waits behind a neutral gate `[ ကျန်းမာရေး နောက်ဆက်တွဲ မေးခွန်း ၁ ခု: ဖွင့်မည် / ကျော်မည် ]` for shared-phone privacy.)*

### Screen 3 — Daily Core + Intentional Pre-Fill (`Part A`) & Quick-Add Drinks
```text
Steady habit (only SLEEP-01, TOB-01, BETEL-01):
+-----------------------------------------------+
| 🕒 ယနေ့နှင့် မနေ့ည (Part A)     [ 🔊 ]       |
| မနေ့ညက ဘယ်နှနာရီ အိပ်ခဲ့ပါသလဲ?              |
|     [  -  ]    7 နာရီ    [  +  ]               |
| [  ✓ မနေ့ကအတိုင်း (7 နာရီ) အတည်ပြုမည်  ]      |
| [ မသေချာပါ ]                                  |
+-----------------------------------------------+

Drinks quick-tap (no 8-row wall):
+-----------------------------------------------+
| 🕒 ယနေ့ သောက်ခဲ့သော အချို/ကဖင်း (Part A)[🔊]|
| မနေ့ကအမျိုးအစား: • လက်ဖက်ရည် [ 0 | 1 | 2+ ]  |
| အမြန်ထည့်ရန်: [+ 3-in-1] [+ အချိုရည်] [+ စွမ်းအင်]|
| [ ဒီနေ့ တစ်ခုမှ မသောက်ပါ ✓ ]   [ + အခြား ]    |
+-----------------------------------------------+
```

### Screen 4 — Grouped Weekly / Stealth Cards (`Part B / Part C`)
```text
Section Transition Banner (only when B1/B2/B3 or Part C due):
+-----------------------------------------------+
| 📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း စစ်ဆေးချက်        |
| (ဆေးသောက်မှန်မှုနှင့် လှုပ်ရှားမှု — ၄ ခုသာ)    |
| [           ရှေ့ဆက်မည်  >           ]        |
+-----------------------------------------------+
Followed later by Stealth Private Gate (when ACT-ALC/MOOD/TOB-02/SIGN 30-35 due):
+-----------------------------------------------+
| ကိုယ်ရေးကိုယ်တာ ကျန်းမာရေး မေးခွန်းအချို့       |
| တစ်ယောက်တည်းရှိချိန်မှသာ ဖွင့်ပါ။              |
| (ကျော်သွားလျှင်လည်း ရမှတ်ကို မထိခိုက်ပါ)      |
| [ ဖွင့်မည် ]                [ ကျော်မည် ]        |
+-----------------------------------------------+
```

### Screen 5 — Feedback Loop Across Weeks
- **Day 1:** Immediate **Day-1 Starting Snapshot** (*what today's meals, drinks, sleep, and medical profile mean for your organs*) + `"Building: 1 of 7 active days"`.
- **Day 3:** **Early 3-Day Habit Pulse** (*early direction across core habits while 30-day rolling baseline completes at Day 7*).
- **Day 7:** Unlocks full **Rolling 30-Day Habit Baseline** (`with Today's ↑/↓ deltas` and honest `"Not enough info yet"` on symptom-only or low-data organs).
- **Days 14 / 21 / 30:** Brief Burmese consistency micro-win cards (*e.g., `"၁၄ ရက်အတွင်း အငန်လျှော့စားနိုင်ခဲ့သော ရက် ၁၀ ရက်"`*) to sustain motivation after Week-1 novelty.

---

## 4. Complete Question Schedule Rules (`All 68 Entries`)

*(Hard invariant: **`≤ 12` cards total per daily session** under normal/recovery conditions; clinical safety items are NEVER truncated behind lifestyle items.)*

### 4.1 Step 1 — Unbypassable Safety Check (`24 SIGN-*` Entries)
1. **Open Warning Signs Due Today (`user_open_signs`):**
   - `SIGN-FEVER-01`: Daily while febrile + **3 consecutive days after fever resolves** (`severe dengue defervescence watch`).
   - Mild non-fever `keep watching` signs: Bank weekly (`SIGN-COUGH-01`, `SIGN-MOUTH-01`, `SIGN-PREG-01` ≥20w, `SIGN-BREAST-01`, etc.) or monthly (`SIGN-WOMEN-02`), with **`SIGN-URINE-01` checked at 48h** if mild UTI/burning didn't improve.
   - Action buttons (`plain Burmese`): **`[ ရှိနေသေးသည် ]` (`Still there`)**, **`[ ပျောက်သွားပြီ ✓ ]` (`It went away`)**, **`[ ဆရာဝန်နှင့် ပြပြီးပြီ ]` (`Already saw a doctor`)**.
   - **Safety guards:**
     - Tapping `[ ရှိနေသေးသည် ]` first runs the parent `SIGN-*` duration/new-worsening check (e.g., cough ≥2w, mouth ulcer ≥3w, fever dengue flags, swelling clot flags) *before* advancing the 3-check backoff counter.
     - The `3-check gentle doctor back-off` applies **only** to mild `keep watching` signs (`never suppresses urgent/within-2-weeks red flags`).
     - Tapping `[ ပျောက်သွားပြီ ✓ ]` does **NOT** silently close transient urgent signs (`SIGN-STROKE-01` TIA, `SIGN-CHEST-01` A2 resolved chest pain, `SIGN-WOMEN-01` opt 1 single postmenopausal bleed) without displaying `"Still see a doctor promptly to check what caused this"`.
     - Tapping `[ ဆရာဝန်နှင့် ပြပြီးပြီ ]` pauses active follow-up for that episode while leaving future weekly `SIGN-SCREEN-01` sweeps active.
2. **Daily 1-Tap Safety Gate vs Weekly Body Sweep:**
   - **6 days/week:** Daily 4-cue symptom screen (*Fever/Sweats, Heart/Breathing, Head/Stroke/Fainting/Sugar, Swelling/Toileting/Skin/Preg*). Choosing `[ ရှိသည် ]` opens `SIGN-SCREEN-01` + matched `SIGN-*` drills.
   - **Once per `≥7` active days (anchored Sunday, or Step 1 auto-roll via `B2`):** Full **`SIGN-SCREEN-01`** checklist (`private opts 30–35 inside stealth card`) → triggers any needed drill from the `23` follow-ups (`SIGN-STROKE-01`, `SIGN-CHEST-01`, `SIGN-BREATH-01`, `SIGN-COUGH-01`, `SIGN-MOUTH-01`, `SIGN-THROAT-01`, `SIGN-BOWEL-01`, `SIGN-URINE-01`, `SIGN-LIVER-01`, `SIGN-SWELL-01`, `SIGN-SKIN-01`, `SIGN-WEIGHT-01`, `SIGN-SUGAR-01`, `SIGN-SUGAR-02`, `SIGN-FEVER-01`, `SIGN-HEAT-01`, `SIGN-FAINT-01`, `SIGN-PREG-01`, `SIGN-WOMEN-01`, `SIGN-WOMEN-02`, `SIGN-BREAST-01`, `SIGN-MEN-01`, `SIGN-GENITAL-01`).
3. **Standalone Anytime Emergency Strip:** Home's red `"🚨 I feel unwell right now"` button launches `SIGN-SCREEN-01` → `SIGN-*` drills immediately at any hour, saving **only** to `ai_reports` + `user_open_signs`.

### 4.2 `Part A` — Pure `"Today + Last Night"` Daily Core (`7–10` Cards/Day)
- **Daily Core (`7` universal items + conditional `3`):**
  - `ACT-SLEEP-01` *(last night, steady pre-fill)*
  - `ACT-DRINK-01` *(water today, quick-tap)*
  - `ACT-DRINK-02` *(sugary/caffeinated today, collapsed yesterday rows + 3 quick-add chips)*
  - `ACT-FOOD-01` *(fruit & veg today, quick-tap)*
  - `ACT-FOOD-03` *(deep-fried/oily today, quick-tap — sole Gall Bladder habit)*
  - **`ACT-FOOD-05`** *(salty/ngapi/fermented meals today, quick-tap — `6` organ links & sole 18–64 Bone habit)*
  - `ACT-MOVE-01` *(active minutes today, quick-tap; weekly target prorated only if `≥4/7` answered)*
  - *Conditional daily:* `"now"` `ACT-TOB-01` & `ACT-BETEL-01` *(steady pre-fill)*; `ACT-HEAT-01` *(when outdoor/hot)* → triggers `ACT-HEAT-02` *(sole Skin habit; **max 1×/week** inside `Part A` `"Today"` on first hot opt 2–4 day)*; daily `ACT-CAF-01` *(when recent `ACT-SLEEP-02` indicates trouble sleeping)*.
- **Daily `1`-Item Rotating `"Today / Last Night"` Spot-Check (`round-robin` `5`-day cycle inside `Part A`, keeps bank 1-day thresholds 100% unmodified!):**
  - Rotates cleanly `1` card per active check-in across: **`ACT-FOOD-02`** *(rice/starches today)* → **`ACT-SIT-01`** *(sitting hours today)* → **`ACT-HYG-01`** *(soap handwashing today)* → **`ACT-HYG-02`** *(toothbrushing yesterday)* → **`ACT-SLEEP-02`** *(sleep symptoms last night — sets daily `ACT-CAF-01` if poor sleep reported)*.

### 4.3 `Part B` — Three Compact `7-Day` Micro-Checkpoints (`"📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း..."`, `Max 1/Day`)
- **Rule:** Maximum **`1`** Checkpoint per check-in day (`after Day-1–3 Gates clear`, except high-risk Day 2/3 entry below); **`≤ 12` total session cards enforced** by prioritizing safety items and capping any excess onto a separate light day.
  - **Checkpoint B1 (`Meds, Pain & Muscles`, `7d`, `~3–6` cards):** `ACT-MED-01` *(if `GATE-MED-01=yes`)*, `ACT-PAIN-01` *(NSAIDs)*, **`ACT-PAIN-02`** *(Paracetamol — **un-gated, always independent of NSAIDs**; both `PAIN-01` & `PAIN-02` protected from truncation)*, `ACT-MOVE-02` *(strength, sole Muscles habit)*, `ACT-TOB-03` *(smoke exposure)*, `ACT-ALC-01` + `ACT-ALC-02` *(inside stealth private card — the only stealth block in B1)*.
  - **Checkpoint B2 (`Weekly Sweep, Vitals & Special Risks`, `7d`, `~2–5` cards):** `SIGN-SCREEN-01` *(in Step 1)*, `TREND-BP-01` *(`7d` home cuff or pregnancy / `30d` diagnosed HTN clinic check / `90d` otherwise)*, `TREND-SUGAR-01` + `SIGN-SUGAR-02` *(`7d` home meter / `30d` diagnosed DM clinic check)*, `ACT-SLEEP-04` *(`7d` side-sleeping if pregnant `≥28w`)*, **`TREND-WEIGHT-01` (`7d` if Heart Failure)**. *(New diagnosed HTN/DM/Pregnancy ≥28w/HF users run a short Day 2 `B2-lite` vitals baseline instead of waiting until Day 7!)*
  - **Checkpoint B3 (`Weekly Lifestyle`, `7d`, strictly `3–4` cards max):** `ACT-FOOD-06` *(processed/packaged meats)*, `ACT-FOOD-07` *(meat/fish/bean/dairy variety)*, `ACT-FOOD-04` *(sweet food context, `0` organ links)*, `ACT-CAF-01` *(only if not already asked daily via `ACT-SLEEP-02`)*.

### 4.4 `Part C` — Biweekly & Monthly Periodic Checks (`"📅 ပြီးခဲ့သည့် ၂ ပတ် / ၁ လအတွင်း..."`, `Max 2` Items on Light Days)
- Runs **only on days with ZERO `Part B` Checkpoints and ZERO `GATE-*` due**. If `MOOD-*` or overdue `Part C` reaches **`≥ 21` days** since last ask/skip, it claims a light session ahead of `B3` (`never starved behind Part B`).
- **Biweekly (`≥ 14d`):** `MOOD-PHQ-01` + `MOOD-GAD-01` *(strictly paired inside stealth private card under *"စိတ်ခံစားမှု စစ်ဆေးချက်"* + neutral `OQ02` helpline card)*.
- **Monthly / Quarterly / 6-Monthly (`max 1–2/session`, NEVER clustering `MOOD-*` with `ACT-TOB-02`):**
  - `TREND-WEIGHT-01` (`30d` non-HF, `lb`/`kg`, `1` step + `.1` toggle; `"No scale"` pauses `90d` non-HF)
  - `TREND-WAIST-01` (`90d`, `in`/`cm`, `1` step + `.1` toggle; `"No tape"` pauses `90d`)
  - `TREND-SUGAR-02` (`180d` HbA1c if diabetic)
  - `ACT-SLEEP-03` (`30d` snoring/apnoea)
  - `ACT-TOB-02` (`30d` vaping/smokeless inside stealth private card per `OQ03`)

### 4.5 Once / Gating (`7 GATE-*` Items)
- **Day 1 (`Clinical Safety Trio`):** `GATE-PREG-01` *(women 18–54; women `50–54` confirm menopause once before stopping; women `55+` skipped unless opened manually; `60d` confirm for `<50` per `OQ07`, wrapped in stealth card)*, `GATE-MED-01`, `GATE-DIAB-01`.
- **Day 2:** `GATE-TOB-01`, `GATE-BETEL-01` (+ `B2-lite` vitals baseline if pregnant ≥28w, HF, or diagnosed DM/HTN).
- **Day 3:** `GATE-ALC-01` *(stealth card)*, `GATE-BPDEV-01` (`TREND-WEIGHT-01` / `TREND-WAIST-01` initial baseline waits until first light Day 8–10 `Part C` if skipped earlier).
- Until answered, conservative `"unknown"` defaults apply; `"used to"` flags (`TOB`/`BETEL`/`ALC`) re-check gently at **`90d`** (`OQ06`).

### 4.6 Week 1, Missed Days, Same-Day Edits, Reminders & Skips
- **Week 1 (`Days 1–7`):** Day 1 = Step 1 + Safety Trio + `Part A` → **Day-1 Starting Snapshot**; Day 2 = `GATE-TOB/BETEL` + `Part A` (+ `B2-lite` if high risk); Day 3 = `GATE-ALC/BPDEV` + `Part A` → **Day-3 Habit Pulse**; Day 4 = `B1` (`Meds/Pain/Muscles`); Days 5–6 = `B3` (`Weekly Diet`) + light `Part A`; Day 7 = first `B2` (`SIGN-SCREEN-01` sweep + vitals) → **Rolling 30-Day Baseline Unlocked**.
- **Missed Days:** **Never stack backlog.** Returning after an absence runs Step 1 + `Part A` + at most **one** overdue Checkpoint in priority order **`B2 > B1 > Part C (if ≥21d overdue) > B3`**, spacing remaining checkpoints across separate subsequent opens. `Grace Streak` shows `"၇ ရက်အတွင်း X ရက် စစ်ဆေးပြီး"`.
- **Same-Day Edits (`Owner #10`):** Re-opening today after a morning submit locks Home's edit flow to **today's exact `question_ids`** (`zero rotation drift`), upserts today's `user_answers` atomically, recomputes `health_reports` / `organ_score_histories` **idempotently for `(user_id, report_date)`** (`comparing against yesterday's baseline, never applying ±2 twice`), and does **not** double-increment Checkpoint counters or open-sign backoff counts.
- **Skips (`null`):** `"I don't know"`, `"Prefer not to answer"`, and `"No machine at home"` record `answer_status` (`unknown`, `skipped`, `no_device`) with `option_id = null`, excluded cleanly from denominators (`<3` informative inputs/30d → `"Not enough info yet"`, also explicit for symptom-only organs: Prostate, non-smoker Bladder, non-pregnant/non-smoker Uterus, and Liver where `ACT-DRINK-02` alone is weighted weak). Non-nagging cooldown follows normal cadence (`zero skip loops`).
- **Reminders:** Opt-in PWA notification (`evening ~7:30–8:30 PM`, `"Add to Home Screen"` guidance) + email fallback, auto-pausing after `3` consecutive missed days (`Owner #4`), with honest acknowledgment that Xiaomi/Oppo/Vivo battery savers limit browser push.

---

## 5. What Stays the Owner's Decision (Requires Sign-Off Before Building)

1. **Clinical Approval (`Mandatory Before Launch`):** Clinician review of all **18 `"needs a doctor's check"` entries** (`OQ01–OQ51`) and **all 24 `SIGN-*` warning signs & triage levels**.
2. **Native Burmese Copy & Audio Voiceovers:** Native Myanmar speaker review of all **68 question texts**, button labels (moving all English placeholders in this spec into natural Burmese), and recording the core `🔊` audio clips (`~15–20` small cached clips).
3. **Emergency Number & Helpline Verification:** Local verification of **`192`** ambulance availability nationwide (`especially outside Yangon`) and confirmation of **Jue Jue's Safe Space** (or a non-VPN-blocked local telephone/Telegram alternative) for `OQ02` mood support.
4. **Licensing (`WHO AUDIT-C`):** Confirm whether OrganTRACK operates commercially (requires WHO permission for `ACT-ALC-01`/`ACT-ALC-02` items).
5. **Database Schema Approval (`Design Only Today`):** Explicitly approve the future migration adding `user_open_signs` (`1` new table), `questions.code` (`VARCHAR(32) UNIQUE`), and `user_answers` extensions (`nullable option_id`, `answer_payload JSON NULL`, `answer_status ENUM('answered','unknown','skipped','no_device')`, composite schedule index).
6. **Post-Submit Shared-Phone Privacy Policy & Reminder Channels:** Decide whether organ result summaries on shared phones also need an optional subtle `"Hide alcohol / mood / pregnancy cards on Home"` toggle (beyond volatile form drafts), and whether to invest later in Viber/Telegram reminder bots beyond PWA + email.

---

## 6. Risks Judges Raised & How They Are Handled

| Risk Raised in Judging Rounds 2–4 | How This Spec Mitigates It | Status |
|---|---|---|
| **Two-box Home bypass & Sunday 18–22 Q cliff** (`J1, J3, J6`) | Single `"Start"` CTA with unbypassable Step-1 safety; `Part B` split into `3–5` item checkpoints (`≤ 12` cards max). | Mitigated in design |
| **`B3` 10-card overflow + `"typical day"` math + `ACT-FOOD-05` dilution** (`J1–J7`) | Moved `ACT-FOOD-05` daily to `Part A`; moved `5` unmodified single-day items to a `1`/day rotating `Part A` card (`zero "typical day" guessing`; `B3` now `3–4` items). | Mitigated in design |
| **`Part C` starvation & Day-7 `B2` lag for high-risk users** (`J2, J3, J5, J6, J7`) | Overdue `Part C (≥21d)` preempts `B3`; diagnosed HTN/DM/Preg ≥28w/HF start vitals on **Day 2 (`B2-lite`)** and weekly HF weight sits in `B2`. | Mitigated in design |
| **`ACT-PAIN-02` gated behind NSAIDs (`F+` flaw)** (`J3`) | `ACT-PAIN-01` & `ACT-PAIN-02` are strictly independent and both shielded from cap truncation. | Mitigated in design |
| **8 AM morning `"Today"` false-zero lockout** (`J7, J6`) | Same-day `"Update today's answers"` flow (`locked question_ids`, idempotent daily score recompute, `ai_reports` isolated from `health_reports`). | Mitigated in design |
| **Shared-phone `localStorage` & Step-1 open-sign leaks** (`J4, J6`) | Sensitive answers stay volatile in memory only (never `localStorage`/outbox disk); sensitive `user_open_signs` gated on Step 1; `user_id`-scoped storage wiped on logout. | Mitigated in design *(post-submit toggle left to owner §5 #6)* |
| **Step-1 zombie-taps & `[ It went away ✓ ]` closing TIAs/bleeds** (`J3, J7`) | Step-1 lists 4 comprehensive symptom groups (incl. Stroke/Sugar/Pre-eclampsia); `[ Still there ]` re-checks parent duration/flags; `[ It went away ✓ ]` still warns on transient urgent alarms. | Mitigated in design |
| **PWA Web Push killed on Myanmar Android OEMs & unverified Burmese/helplines** (`J4, J7`) | Rule-first template fallback on 3G timeouts; `~15–20` core cached `🔊` clips (`1–2 MB` budget); OEM limits & unapproved bank/helplines flagged in §5. | Flagged honestly as owner items (§5) |

---

## 7. What the Build Would Need *(Reference Only — Do Not Build Yet)*

1. **Database Migrations (`Requires Owner §5 #5`):**
   - Create `user_open_signs` (`user_id`, `question_code`, `status` active/resolved/doctor_reviewed/backed_off, `follow_up_count`, `next_due_date`, `last_escalation_level`, timestamps).
   - Add `questions.code` (`VARCHAR(32) UNIQUE`, preserving existing `235` rows) and extend `user_answers` (`option_id` nullable, `answer_payload JSON NULL`, `answer_status ENUM('answered','unknown','skipped','no_device')`, matching live MariaDB collations `utf8mb4_general_ci` vs `utf8mb4_unicode_ci` and composite index `(user_id, ai_report_id, answered_date, question_id)`).
2. **Backend (`Laravel 12` Services & Endpoints):**
   - Versioned `config/check_in_schedule.php` + pure stateless `CheckInScheduleService` (`Part A` + rotating spot-check + `B1/B2/B3` + `Part C` + `GATE-*` + `30d/90d` snooze rules + same-day `question_ids` lock).
   - `GET /api/check-in/today` returning today's curated cards, yesterday's steady pre-fill seeds (`SLEEP-01/TOB-01/BETEL-01`), yesterday's active drinks (`ACT-DRINK-02`), due `user_open_signs`, and bundled `23 SIGN-*` conditional definitions.
   - Update `GET /daily-check` to inspect `health_reports` existence (replacing `>= 59/61` count); allow same-day `PUT/POST` upsert on `health_reports` + `user_answers`; make `OrganScoreService` & `GenerateDailyHealthReportJob` deterministic rule-first and idempotent per `(user_id, report_date)` before optional `OpenRouterClient` narration with template fallback.
3. **Frontend (`React 19 + Vite`):**
   - Refactor `Home.jsx` into single Start CTA + `Grace Streak` + `Update today's answers` + persistent red Unwell strip.
   - Refactor `Questions.jsx` for Step-1 safety cues/open-sign actions, Burmese `Part A/B/C` dividers, deliberate `[ Same as yesterday ✓ ]` pre-fill steppers, `ACT-DRINK-02` collapsed quick-add chips, `lb`/`in` primary units, stealth volatile-memory cards, `user_id`-scoped outbox, Day-1 Snapshot / Day-3 Pulse / Day-14+ micro-wins, and pre-cached core `🔊` audio controls.
   - Comprehensive `PHPUnit` (`Carbon::setTestNow` multi-day simulations across Days 1–90, missed-day recovery, same-day idempotency, skip handling) + `node --test` UI/outbox suite.
