# OrganTRACK Check-In Delivery Design Specification *(v2 — Owner-Approved)*

> **Status:** **Owner-Approved (`2026-12-03`)** — ready for future implementation planning once owner-level dependencies in `§5` (doctor review, native Burmese review, `192`/helpline check, schema migration sign-off) are cleared.
> **Branch:** `design/question-delivery`
> **Date:** 2026-12-03
> **Bank Basis:** `docs/research/check-in-questions.md` (`68` entries — **DRAFT ONLY: NOT doctor-approved, NOT native-Burmese-approved**)
> **Evidence Trail:** Rounds 1–4 (`Options A–F` → `F+/BF/CF` → `CF+ vs F++`, winning `5–2` on Round 4 in `2026-12-02-question-delivery-judging.md`) **followed by Round 5 stress-testing (`2026-12-03-question-delivery-perspectives-r5.md`) across 7 brand-new perspectives** (`Young Shift Worker`, `Pregnant & Woman User`, `Township GP / Clinic Nurse`, `Family Caregiver Proxy`, `Behavioral & Health-Comm Designer`, `Adversarial QA & Chaos Tester`, `Multimorbid 30-Day Simulator`) and **15 owner decisions** (`#1–#11` Rounds 1–4 + `#12–#15` Round 5 brainstorming).
> **Scope:** Delivery workflow, safety gating, and scheduling specification (**HOW and WHEN** questions are asked). **Zero application code or database changes have been made.**

---

## 1. The Winning Design (`Option CF+ v2`) — Summary of Core Architecture

**`Option CF+ v2` (`Strict-Window Micro-Checkpoint Daily Flow`)** delivers a calm, older-friendly, single-path daily check-in (`≤ 12` cards **hard enforced** even for multimorbid users; `~2–2.5 min`) anchored by clear Burmese time-window boundaries:

1. **One Main Home Entry + Always-On Unwell Strip + 1-Tap `👁️ Privacy Mask` & `"Show at Clinic"`:**
   - Home displays **one primary check-in CTA**, an anytime **red unwell CTA** (`writes strictly to ai_reports + user_open_signs`), a **1-tap `👁️` Shared-Phone Privacy Mask** (`Owner #14`, hiding Uterus, Alcohol, Mood, and Vaping cards behind `"General Wellness"` + optional PIN on edits), and a **1-tap `"Show at Clinic (ဆရာဝန်ပြရန် အကျဉ်းချုပ်)"` 10-second bilingual SBAR card** (`active signs, 14d meds/NSAIDs/OTC say-htok, dated BP/sugar — zero AI prose, zero 0–100 organ scores`).
2. **Calm Body-Check Opener + Discreet Bleeding Cue + `"One Gentle Focus"` (`Owner #13`):**
   - Replaces the static 6-day threat wall (`hypochondria + Week-3 zombie-taps`) with `"ဒီနေ့ ခန္ဓာကိုယ် ဘယ်လိုခံစားရလဲ?"` + **1 gently rotating awareness cue** every 3–4 days (`plus discreet "Unusual bleeding / severe lower-belly pain" outside the skip box` so ectopic/pregnancy bleeding is never buried), keeping weekly `SIGN-SCREEN-01` sweeps and Home's red CTA intact.
   - Replaces 15-organ `↑/↓` overload at summary time with a user-selected **"One Gentle Focus"** weekly micro-experiment (`shifting shared family curries from blame to protective agency`) and warm **"Doctor Visit Prep"** cards.
3. **True `≤ 12`-Card Cap Even for Multimorbid Chronic Users (`Fixes R5 J6 & J7 14–28 Card Overflow`):**
   - Batches steady daily routines (`ACT-SLEEP-01` + `"now"` `ACT-TOB-01` + `"now"` `ACT-BETEL-01` + conditional `ACT-CAF-01`) into **1 deliberate `"Your Usual Routine"` quick-confirm card**; splits multi-condition `B2` into **`B2a (BP + Heart Failure Weight)`** and **`B2b (Sugar + Hypos)`**; promotes `ACT-FOOD-05` (*ngapi*/salt) daily; rotates the `5` unmodified single-day spot-checks (`1`/day in `Part A`); caps `ACT-HEAT-01 a/b` inline sub-questions (`≥1h` outdoor only, `max 2×/wk`); and schedules `Part B/C` via **deficit-ratio priority** so neither `MOOD-*` (`14d`) nor `B3` can ever starve for `2×/week` or `5/7` Grace-Streak users.
4. **Inclusive Lived Journeys (`Caregiver Assisted Mode`, `Pregnant → 6-Week Postpartum`, `Night-Shift Clock`, `Zero-Server Vape Check` — `Owner #12, #14, #15`):**
   - **Assisted Mode (`ကူညီဖြေဆိုခြင်း`):** Multi-profile switching without outbox wipes, `"I wasn't with them today"` (`unobserved`) tag, `ဆေးထုပ်` / `တိုင်းရင်းဆေး` OTC prompts, 10s **Private Audio Pass-Phone Card**, and top-of-Home `3-line Clinic / Watch / One Habit` triage card.
   - **Pregnancy → 6-Week Postpartum / Loss:** Post-birth transition protecting 6-week postpartum pre-eclampsia/bleed/breastfeeding, gentle loss pause, midwife ANC-synced BP checks, and flagged fetal movement/GDM bank gaps.
   - **Young Adult / Shift Worker:** Optional custom day-boundary clock (`no midnight shift splits`), `"last main sleep"` phrasing, `"Same as usual workday"` clone shortcut, dull neutral privacy covers (`no "Personal secrets" label`), `<30 KB` offline schedule pack, and **100% browser-local `ACT-TOB-02` vaping feedback (`never saved to server`)**.

---

## 2. Why It Won & Honest Disagreements Resolved

- **Rounds 2–4 Winner Trajectory:** Round 2 **Option F** (`108/140`, #1 on 6/7 judges) merged with **Option C's** strict recall-window purity (`#1` on Data `16/20`) → Round 3 **`Option CF`** (`100/140`, #1 on 4/7) → Round 4 **`Option CF+`** (`99.0/140`, #1 on **5/7** judges: Elder `16`, Safety `13`, Culture/Privacy `16`, Data `15`, Skeptic `12`) beating **`Option F++`** (`94.5/140`, #1 on Working Adult `17.5` and Lead Engineer `17`).
- **Honest Disagreement (`5 vs 2` in Round 4) + Round 5 Stress Test:** Two Round 4 judges favored `F++` for flat weekday card counts and simpler config; then **Round 5 (`7` new perspectives)** exposed real `CF+` bugs (`14–28` card overflow on multimorbid smokers, `≤2×/wk` `Part C/B3` starvation, missing dengue `defervescence_watch`, midnight/upsert/async job races, solo-user assumptions breaking for caregivers/shift workers/postpartum mothers, and clinic `[Already saw a doctor]` loopholes). **`v2` fixes every structural flaw mathematically while preserving `CF+`'s superior window clarity and clinical grouping.**

---

## 3. Day-in-the-Life Sketches (`360px` Burmese-First UI)

### Screen 1 — Home Hub (`Single CTA + Privacy Mask + Clinic SBAR + Caregiver Triage`)
```text
+-----------------------------------------------+
| 🌿 မင်္ဂလာပါ ဦးမောင်        [ 👁️ ဖုံးမည် ]    |
|   (or 👩 မေမေ့အတွက် ကူညီဖြေဆိုနေသည် - ၇၄ နှစ်)|
|                                               |
| [🚨 1 | 🟡 0 | 🟢 ဒီနေ့: ရေ ၁ ခွက်ပိုသောက်ပါ]  |
|                                               |
| 📋 ယနေ့ စစ်ဆေးမှု (~၂ မိနစ် • ၇-၁၀ ခု)       |
| ၇ ရက်အတွင်း ၅ ရက် စစ်ဆေးပြီး                  |
| [   ✅ ယနေ့ စစ်ဆေးမှု စတင်မည်  >   ]         |
|  (မနက်ဖြေထားလျှင် ညနေ ထပ်ပြင်နိုင်သည်)        |
+-----------------------------------------------+
| [ 🚨 နေမကောင်းပါက စစ်မည် ] [ 🩺 ဆရာဝန်ပြရန် ] |
+-----------------------------------------------+
```

### Screen 2 — Warm Step-1 Body Opener (`Breaks Daily Zombie-Tap & Anxiety`)
```text
+-----------------------------------------------+
| အဆင့် ၁ • ယနေ့ ခန္ဓာကိုယ် အခြေအနေ   [ 🔊 ]   |
|                                               |
| ဒီနေ့ ခန္ဓာကိုယ် ဘယ်လိုခံစားရလဲ?             |
| (ဥပမာ - ယနေ့ ခြေထောက်/မျက်နှာ ရောင်တာရှိလား?)|
|                                               |
| [ 😊 ပုံမှန်အတိုင်း သက်တောင့်သက်သာ ရှိပါတယ် ✓ ]|
| [ ⚠️ တစ်ခုခု ပုံမှန်မဟုတ်သလို ခံစားရသည် > ]  |
|  (သွေးဆင်းခြင်း/ဗိုက်နာ/ရင်ဘတ်နာ/မူးလဲ/ဖျား)  |
+-----------------------------------------------+
```
*(Prompt cue rotates calmly every 3–4 days. Choosing *"Something feels off"* opens the 4 symptom groups including discreet `"🩸 ပုံမှန်မဟုတ်သော သွေးဆင်းခြင်း / ဗိုက်အောက်ပိုင်း ပြင်းထန်စွာနာခြင်း"` + `SIGN-*` drills. Sensitive active `user_open_signs` in Assisted/Shared phones show a 10s Audio Pass-Phone card `[ 🔊 ကိုယ်တိုင် နားထောင်နှိပ်ရန် ]` rather than forcing skip.)*

### Screen 3 — Batched Routine Card (`Keeps Multimorbid Users ≤ 12 Cards`) & Collapsed Drinks
```text
Steady Routine Batch Card (1 card replaces 3-4 separate screens):
+-----------------------------------------------+
| 🕒 နောက်ဆုံး အိပ်ချိန်နှင့် ပုံမှန်အလေ့အထ  [🔊]|
| • အိပ်ချိန်: 7 နာရီ   • ဆေးလိပ်: 2 လိပ်      |
| • ကွမ်းယာ: 3 ယာ (ဆေးရွက်ကြီးပါ)             |
| [ ✓ အားလုံး မနေ့ကအတိုင်း မှန်ကန်ပါသည် ]        |
| [ ✏️ တစ်ခုခု ပြင်ဆင်မည် ]   [ 👀 မသိ/အတူမရှိ]|
+-----------------------------------------------+

Weekly Checkpoint Banner + Boring Dull Cover (no "Secret!" badge):
+-----------------------------------------------+
| 📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း — ဆေးနှင့် လှုပ်ရှားမှု |
| (ပြီးခဲ့သည့် ၇ ရက်ကိုသာ ပြန်စဉ်းစားပါ — ၄ ခုသာ) |
+-----------------------------------------------+
Optional Private Sub-Card:
| အပတ်စဉ် ကျန်းမာရေး မေးခွန်းအချို့ (ရွေးချယ်ခွင့်) |
| (ဘေးလူမမြင်စေချင်ပါက ကျော်သွားနိုင်ပါသည်)     |
| [ ဖွင့်မည် ]   [ 🔊 ကိုယ်တိုင်နားထောင် ]  [ ကျော်မည် ] |
+-----------------------------------------------+
```

### Screen 4 — Feedback Ladder (`Actionable Without Overload`)
- **Day 1:** Immediate **Day-1 Starting Snapshot** (`"Building: 1 of 7 active days"`).
- **Day 3:** **Early 3-Day Habit Pulse**.
- **Day 7:** Full **Rolling 30-Day Habit Baseline** + user picks **1 weekly `"One Gentle Focus"`** (`e.g. extra water after salty family curry`).
- **Days 14 / 21 / 30:** Habit-focus micro-wins + calm **Doctor Visit Prep Card** (`1 sentence summary + when to go urgently vs clinic`) whenever red flags advise seeing a clinician.

---

## 4. Complete Question Schedule Rules (`All 68 Entries`, `Strict ≤ 12 Cards Verified`)

### 4.1 Hard Card-Budget Allocator (`Mathematical ≤ 12-Card Invariant`)
- **Hard Session Cap (`12` parent cards max per session):**
  - `Step 1` (`1` base warm gate + `0–2` open-sign follow-ups) + `Part A` (`6–8` cards max via batched steady card) + **at most `1` checkpoint (`Part B` or `Part C`, `2–5` cards)** = **`8–12` cards total (`~2–2.5 min`), even for smokers with diabetes, hypertension, heart failure, and hot outdoor work!**
  - **Inline Sub-Question Caps:**
    - `ACT-HEAT-01` inline hydration/urine follow-ups fire **only for `≥ 1h` outdoor heat (`opt 3–4`) AND `max 2×/week`**.
    - `ACT-HEAT-02` replaces today's rotating `Part A` spot-check on hot opt 2–4 days (`max 1×/week`, zero `+1` bloat!).
    - `ACT-FOOD-02` (rice type) & `ACT-HYG-02` (fluoride) details store as **90-day profile preferences** after first ask rather than repeating inline every time.
  - **Safety Deferral Rule:** If active `Step 1` symptom drills consume `> 4` cards (`leaving < 8` slots), **auto-defer `Part B/C` intact (`never split B1/B2 mid-checkpoint`)**.

### 4.2 Step 1 — Safety, `user_open_signs` & Follow-Up Rules (`24 SIGN-*` Entries)
- **Explicit `user_open_signs` State Machine:** `status ∈ {'active', 'defervescence_watch', 'clinic_safety_net', 'resolved', 'backed_off'}` with `episode_id`, `defervescence_days_done (0..3)`, `last_action_date`, and `previous_snapshot JSON`.
  - **`SIGN-FEVER-01` dengue rule:** Tapping *"Fever broke / went away"* transitions **`active → defervescence_watch`** for `3` consecutive daily checks (`days_done = 0..3`, checking afebrile dengue warning signs) before `resolved`.
  - **Split `[ Already saw a doctor ]` (`R5 J3`):**
    1. **`[ Examined at clinic / hospital ]` (`clinic_safety_net`):** Pauses daily nagging *until* a scheduled safety-net check (`48h` fever/UTI, `14d` cough/bleed: *"Did this clear as expected?"*); preserves `SIGN-FEVER-01` dengue watch if within 3d post-fever!
    2. **`[ Bought medicine at pharmacy / drug shop only ]`:** Keeps `user_open_signs` **active** and displays a short NSAID/`ဆေးထုပ်` caution.
  - **Expanded `[ It went away ✓ ]` Transient Guard (`Never Silent-Close`):** Applies to `SIGN-STROKE-01` (TIA), `SIGN-CHEST-01` (`A2` resolved pain), `SIGN-WOMEN-01` (`opt 1` postmenopausal bleed), **plus** painless gross haematuria (`SIGN-URINE-01` opt 1), dark/bloody stool (`SIGN-BOWEL-01` opts 1–2), haemoptysis (`SIGN-COUGH-01` B1), fainting/syncope (`SIGN-FAINT-01`), and hypos (`SIGN-SUGAR-02`) — keeping follow-up/prep advice visible until clinic confirmation.
  - **`[ Still there ]` Guard & 3-Check Backoff:** Re-runs the parent `SIGN-*` duration/new-symptom check (`≥2w` cough, `≥3w` ulcer, etc.) *before* advancing backoff; backoff applies **strictly to mild `keep watching` items** (`never urgent / 2-week cancer signs`); `SIGN-URINE-01` includes 48h non-improvement check.
- **Weekly `SIGN-SCREEN-01` Sweep + `23` Conditional Drills:** Runs in Step 1 once per `≥7` active days (via `B2` / rolling weekly anchor, zero Monday/Sunday duplicate double-fires). Neutral `"Unusual bleeding / severe lower-belly pain"` (`opt 30`) sits **outside** the optional skip gate in plain neutral wording; STI/genital/sexual signs (`opts 31–35` -> `SIGN-GENITAL-01`, `SIGN-WOMEN-01/02`, `SIGN-MEN-01`, `SIGN-BREAST-01`) use the stealth/audio-pass option. Covers all `24 SIGN-*`: `SIGN-SCREEN-01`, `SIGN-STROKE-01`, `SIGN-CHEST-01`, `SIGN-BREATH-01`, `SIGN-COUGH-01`, `SIGN-MOUTH-01`, `SIGN-THROAT-01`, `SIGN-BOWEL-01`, `SIGN-URINE-01`, `SIGN-LIVER-01`, `SIGN-SWELL-01`, `SIGN-SKIN-01`, `SIGN-WEIGHT-01`, `SIGN-SUGAR-01`, `SIGN-SUGAR-02`, `SIGN-FEVER-01`, `SIGN-HEAT-01`, `SIGN-FAINT-01`, `SIGN-PREG-01`, `SIGN-WOMEN-01`, `SIGN-WOMEN-02`, `SIGN-BREAST-01`, `SIGN-MEN-01`, `SIGN-GENITAL-01`.

### 4.3 `Part A` — `"Today / Current Waking Shift + Last Main Sleep"` (`6–8` Cards Max/Day)
- **Personal Shift Clock (`Owner #15`):** Default `"Today + Last night"` (`midnight/02:00 grace`); optional shift-worker setting picks a custom waking reset (`e.g. 09:00 AM`) and renders *"Last main sleep"* (`"နောက်ဆုံး အိပ်စက်ချိန်"`). `"Update today's answers"` (`re-editable until end of personal day`) dynamically unlocks dependent follow-ups (`HEAT-01 -> HEAT-02`, etc.) if changed.
- **Universal Daily Core (`5–6` cards — `ACT-FOOD-05` promoted daily!):**
  1. **`Routine Batch Card` (`1` card):** Combines `ACT-SLEEP-01` + conditional `"now"` `ACT-TOB-01` & `ACT-BETEL-01` (`incl. tobacco-in-quid`) + conditional `ACT-CAF-01` (`auto-expires cleanly back to weekly B4 after 3 stable nights!`).
  2. `ACT-DRINK-01` *(water)*
  3. `ACT-DRINK-02` *(collapsed yesterday's drinks + 3 quick-add chips)*
  4. `ACT-FOOD-01` + `ACT-FOOD-03` *(paired 1-screen Veg & Fried quick-tap — keeps Gall Bladder daily without adding a card)*
  5. `ACT-FOOD-05` *(salty/ngapi — `6` organ links, sole 18–64 Bone habit)*
  6. `ACT-MOVE-01` *(active minutes; weekly total prorated if `≥4/7` days answered)*
  - *Conditional daily:* `ACT-HEAT-01` *(hot workdays)*. *(Max universal + Step 1 = `7–8` cards, leaving `4–5` slots cleanly inside `≤ 12`!)*
- **Daily `1`-Card Rotating Unmodified Spot-Check (`round-robin` `5`-day cycle, OR replaced by `ACT-HEAT-02` max 1×/week on hot days):**
  `ACT-FOOD-02` *(rice)* → `ACT-SIT-01` *(sitting)* → `ACT-HYG-01` *(handwash)* → `ACT-HYG-02` *(toothbrushing)* → `ACT-SLEEP-02` *(sleep symptoms)*. *(Optional `"Workday Baseline Clone"` chip available for fixed-schedule shift workers.)*

### 4.4 `Part B` & `Part C` — Deficit-Age Priority Scheduler (`Zero Starvation Even at 2×/Week`)
- **Single Fair Priority Formula (`staleness_ratio = days_since_answered / target_cadence_days + clinical_boost`):**
  - Clinical blocks (`B1`, `B2a`, `B2b`) get `+1.0` clinical boost, **while `Part C` (`≥14d` `MOOD-*` / `30d+` vitals) and `B3`/`B4` accumulate unbounded `staleness_ratio` (`e.g. 21/7 = 3.0 > 7/7 + 1.0 = 2.0`)**, mathematically guaranteeing **0 starvation** for `2×/week` or `5/7` users! Max **`1`** block (`2–4` cards max, keeping `Step 1 + Part A + Checkpoint ≤ 12`) per day (`"📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း..."` or `"📅 ပြီးခဲ့သည့် ၂ ပတ် / ၁ လအတွင်း..."`).
- **`Part B` Micro-Checkpoints (`7d`, strictly `2–4` cards each — zero `> 12` session overflow):**
  - **`B1` (`Meds & Painkillers`, `2–3` cards max):** `ACT-MED-01` *(incl. herbal `တိုင်းရင်းဆေး` check)*, `ACT-PAIN-01` *(NSAIDs + mixed `ဆေးထုပ်` check)*, **`ACT-PAIN-02`** *(Paracetamol — independent, protected alongside `PAIN-01`)*.
  - **`B2a` (`Weekly Sweep, BP, HF Weight & Pregnancy`, `2–3` cards):** `SIGN-SCREEN-01` *(replaces Step 1 daily opener cleanly on Day 7/rolling 7d)*, `TREND-BP-01` *(`7d` cuff / midwife ANC-visit date / `30d` pharmacy check for HTN or age `40+` / `90d` young healthy; `Part D` dizziness strictly `30d` gated!)*, `TREND-WEIGHT-01` *(`7d` if Heart Failure; `lb`/`kg`, `"No scale"` prompt monthly HF symptom check)*, `ACT-SLEEP-04` *(`7d` side-sleep if pregnant `≥28w`)*.
  - **`B2b` (`Diabetes Sugar & Hypos`, `2` cards — merges into `B2` if single-condition, splits on separate day if DM + HTN/HF):** `TREND-SUGAR-01` *(`7d` home meter / `30d` DM clinic check)*, `SIGN-SUGAR-02` *(`7d` hypos)*.
  - **`B3` (`Muscles, Smoke Exposure & Alcohol`, `3` cards):** `ACT-MOVE-02` *(Muscles)*, `ACT-TOB-03`, `ACT-ALC-01` + `ACT-ALC-02` *(dull optional cover + audio pass-phone option; inline `ALC-02` only if drank)*.
  - **`B4` (`Weekly Diet Variety & Caffeine`, `3–4` cards max):** `ACT-FOOD-06`, `ACT-FOOD-07`, `ACT-FOOD-04` *(sugar context, `0` organ links, today/recent check)*, `ACT-CAF-01` *(weekly unless active inside Routine Batch)*.
- **`Part C` (`14d–180d`, max `2` items/session, `never shares day with B1`):**
  - `MOOD-PHQ-01` + `MOOD-GAD-01` (`14d` paired stealth/audio-pass + `OQ02` helpline; preempts `B3/B4` by Day 16).
  - `TREND-WEIGHT-01` (`30d` non-HF, `lb`/`kg`), `TREND-WAIST-01` (`90d`, `in`/`cm`), `TREND-SUGAR-02` (`180d` DM HbA1c, + Day 8–10 initial check if missing in profile!), `ACT-SLEEP-03` (`30d`), and **`ACT-TOB-02`** (`30d` vaping — **evaluated 100% locally in-browser on a separate day from `MOOD-*`; never sent to backend server!**).

### 4.5 `GATE-*`, Pregnancy → Postpartum Journey, Week 1 & Technical Contracts
- **Days 1–3 (`GATE-*` Trio + Stagger):** Day 1 = `GATE-PREG-01` + `GATE-MED-01` + `GATE-DIAB-01` (`Day-1 Snapshot`); Day 2 = `GATE-TOB-01` + `GATE-BETEL-01` (`+ B2a` only Day 2/3 after gates); Day 3 = `GATE-ALC-01` + `GATE-BPDEV-01` (`Day-3 Pulse`). Days 4–7 run `B1`, `B3/B4`, and Day-7 `B2a/b` (`Rolling Baseline`).
- **Age-Respectful `GATE-PREG-01` & 6-Week Postpartum Journey (`Owner #14`):** `GATE-PREG-01` supports **`[ Pregnant (Weeks) ] → [ Baby Arrived! (6-Week Postpartum Care) ] → [ Pregnancy Ended / Pause ]`**, ending `ACT-SLEEP-04` cleanly at birth while keeping 6-week postpartum pre-eclampsia/bleed/breastfeeding guards (`SIGN-PREG-01`, `SIGN-BREAST-01`, `ACT-DRINK-01`). Women `50–54` confirm menopause once; `55+` skipped cleanly; abstainers get warm `90d` milestone checks (`OQ06`).
- **Offline, Outbox, Midnight & Async Idempotency (`Fixes R5 J6`):**
  - Client sends `client_date` (`session_opened_date` in local `UTC+6:30` / shift rollover with `2h` midnight grace), `expected_user_id` (`server returns 409 on tab account swap`), and drains FIFO offline outbox *before* fetching Day `T`.
  - `<30 KB` deterministic rule pack cached in IndexedDB enables weeks of zero-data check-ins (`ACT-TOB-02` stays strictly local); sensitive offline payloads either use a **WebCrypto session-key encrypted outbox (wiped cleanly on logout/tab-close)** or mark explicitly `answer_status = 'deferred_offline'` (`never silent skip drops!`). Multi-profile Caregiver Switcher (`Owner #12`) preserves separate encrypted outboxes safely across profiles.
  - Daily `user_answers` key on `UNIQUE (health_report_id, question_id)`; `health_reports.revision` increments on same-day edit; `GenerateDailyHealthReportJob` checks `$jobRevision === $report->revision` before writing `organ_score_histories`, preventing stale 8 AM jobs from clobbering 8 PM updates.

---

## 5. What Stays the Owner's Decision & Verification Checklist

1. **Clinician Review (`18` `OQ*` items + All `24 SIGN-*` + Round 5 Clinical Flags):** Review draft questions & triage rules **plus** the clinical gaps caught in Round 5: adding **`≥28w` reduced fetal movement**, **24–28w gestational diabetes (`GDM`)**, **first-trimester vomiting calibration (`SIGN-PREG-01 B7`)**, **`SIGN-FEVER-01 B6/B7`** (`tired/thirsty`), **`TREND-BP-01 C7`** (`anxiety pre-rest`), **acute watery diarrhoea / TB-contact gaps**, and `ဆေးထုပ်` / `တိုင်းရင်းဆေး` Burmese medication examples.
2. **Native Burmese Review & Core Audio (`68` entries + UI strings):** Native speaker check of all Burmese questions (`incl. "last main sleep"`, caregiver headers, and clinic SBAR labels) + recording `~15–20` compact offline-cached audio clips (`incl. 10s private pass-phone prompts`).
3. **Emergency & Helpline Verification:** Local verification of **`192`** nationwide and reachable Myanmar helpline for `OQ02` (`without VPN blockage`).
4. **Commercial Licensing (`WHO AUDIT-C`):** Confirm commercial vs non-commercial status for `ACT-ALC-01/02`.
5. **Database Schema Sign-Off (`Design Spec Only Now`):** Future migration approval for `user_open_signs` (`with defervescence_watch + episode snapshot`), `questions.code` (`VARCHAR(32) UNIQUE`), `user_answers` (`health_report_id` FK, `nullable option_id`, `answer_payload JSON`, `answer_status ENUM('answered','unknown','skipped','no_device','unobserved','deferred_offline')`, `UNIQUE (health_report_id, question_id)`), and `health_reports.revision`.
6. **Reminder Transport (`PWA + Email` vs Local Bot):** Whether to add optional Viber/Telegram reminder channels later given Xiaomi/Oppo/Vivo background push limits.

---

## 6. Risks Judges Raised Across Rounds 2–5 & Mitigations Built In

| Key Judge Risk (`Rounds 2–5`) | Resolution in `v2` Spec |
|---|---|
| Two-box bypass, Sunday `18–22` Q cliff & `CF+` `14–28` Q chronic overflow | Single CTA + batched Routine Card + `ACT-HEAT-01` sub-cap + chronic `B2a/B2b` split keeps `≤ 12` cards (`§4.1`, `§4.3–4.4`). |
| `≤ 2×/week` starvation of `B3` / `MOOD-*` / `HbA1c` | Unbounded deficit-ratio scheduling (`clinical boost +1.0` + `16d MOOD` / `21d Part C` preemption) + Day 8–10 `HbA1c` trigger (`§4.4`). |
| `SIGN-FEVER-01` `3d` dengue watch killed by `[ It went away ✓ ]` | Explicit `defervescence_watch` state (`days_done 0..3`) + episode snapshots (`§4.2`). |
| `[Already saw a doctor]` = pharmacy injection; unguarded haematuria/melena | Split `Clinic/Hospital` vs `Pharmacy/Shop`; expanded transient guard to haematuria/melena/haemoptysis/syncope/hypos (`§4.2`). |
| Ectopic bleeding trapped in `[Skip]`; postpartum protection loss | Neutral bleeding cue moved outside `[Skip]`; `Pregnancy → 6-Week Postpartum / Loss` state + ANC visit sync (`§4.2`, `§4.5`). |
| Caregiver proxy awkwardness, logout outbox wipe & 5-min clinic unreadability | Caregiver Assisted Mode (`unobserved` tap, 10s Audio Pass-Phone, isolated outboxes) + **10s Show-at-Clinic SBAR card** (`§1`, `§3`, `§4.5`). |
| Night-shift midnight splits, dorm labels & Feb 2026 vaping ban risk | Optional Shift Clock cutoff + `"Last main sleep"` + dull cover + **100% browser-local `ACT-TOB-02`** + `<30 KB` schedule pack (`§4.3–4.5`). |
| Step-1 daily threat anxiety + Week-3 blind tapping + 15-organ paralysis | Warm `"How does your body feel today?"` + rotating cue + **`One Gentle Focus`** + Calm Doctor Visit Prep (`§3`, `§4.2`). |
| Same-day edit overwrites, 2-tab poisoning & MariaDB index mismatch | Client `session_opened_date` + `expected_user_id` 409 + `health_report_id` unique upsert + `revision`-checked async job (`§4.5`, `§7`). |

---

## 7. What the Build Would Need *(Reference Only — Do Not Build Yet)*

1. **Database Migrations (`Requires Owner §5 #5`):** `user_open_signs` (+ `user_open_sign_events` or `previous_snapshot JSON`); `questions.code` (`preserving 235 existing rows`); `user_answers` (`health_report_id` FK, nullable `option_id`, `answer_payload`, `answer_status`, composite unique `(health_report_id, question_id)`); `health_reports` (`revision` + optional caregiver/dependent profile relationship & shift/privacy preferences). Matching MariaDB collations (`utf8mb4_general_ci` vs `utf8mb4_unicode_ci`) verified against MySQL/MariaDB in addition to SQLite tests.
2. **Backend (`Laravel 12`):** `config/check_in_schedule.php` + stateless deficit-priority `CheckInScheduleService` (supporting Shift Clock, Chronic `B2a/B2b` split, Pregnancy/Postpartum states, `ANC` / `30d` / `90d` pauses, `≤ 12` card cap allocator); `GET /api/check-in/today` (FIFO outbox-safe, pre-bundling `23 SIGN-*` drills + `<30 KB` client schedule snapshot); transactional idempotent upsert + `revision`-guarded `OrganScoreService` / `GenerateDailyHealthReportJob` (`rule-first + template fallback`); Clinic SBAR summary endpoint.
3. **Frontend (`React 19 + Vite`):** `Home.jsx` (`1` CTA, `Grace Streak`, Caregiver Profile Switcher, `👁️ Privacy Mask`, `3-line Triage Card`, `Show at Clinic` SBAR modal, anytime Unwell CTA); `Questions.jsx` (Warm Step-1 opener + rotating cue, Routine Batch confirm, Collapsed `ACT-DRINK-02` chips, `lb`/`in` primary units, `10s` Private Audio Pass-Phone, browser-local `ACT-TOB-02` module, `expected_user_id` tab lock, WebCrypto-encrypted or deferred-honest outbox, `One Gentle Focus`, pre-cached core audio).
4. **Verification Suite (`Before Any Release`):** Multi-day `PHPUnit` property tests across `Days 1–90` (`confirming ≤ 12 cards on multimorbid smokers, 0 Part C starvation on 2×/wk users, dengue defervescence transitions, midnight & 2-tab collision rejection, revision-safe job idempotency`) + `node --test` offline/outbox/caregiver UI suites + mobile `360px` & screen-reader verification.
