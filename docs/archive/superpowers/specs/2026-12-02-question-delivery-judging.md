# Question Delivery Design — Independent Judging Log

> **Branch:** `design/question-delivery`
> **Evaluated Options Spec:** `docs/superpowers/specs/2026-12-02-question-delivery-options.md`
> **Question Bank Basis:** `docs/research/check-in-questions.md` (DRAFT — NOT doctor-approved, NOT native-Burmese-approved)

---

## Round 2 — Judging of Options A–F (7 Independent Fresh Judges)

### Consolidated Score & Ranking Table (`/20` per judge, `/140` total)

| Rank | Option | J1 Elder (65+) | J2 Working Adult | J3 Safety | J4 Culture & Privacy | J5 Data & Scoring | J6 Engineer | J7 Skeptic | **Total (/140)** | **Avg (/20)** |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **1** | **Option F — Two-Lane Once-a-Day Home Hub** | **17** | **17** | **16** | **17** | 15 | **15** | **11** | **108** | **15.4** |
| **2** | **Option A — Fixed Daily Core + Rotating + Sunday Anchor** | 13 | 11 | 14 | 13 | 14 | **15** | 9 | **89** | **12.7** |
| **3** | **Option B — Personal Adaptive Queue** | 12 | 16 | 13 | 11 | 11 | 10 | 10 | **83** | **11.9** |
| **4** | **Option D — Pre-Filled Single-Screen Review Sheet** | 8 | 13 | 13 | 10 | 11 | 12 | 7 | **74** | **10.6** |
| **5** | **Option C — Validated Instruments Backbone** | 9 | 9 | 11 | 10 | **16** | 9 | 9 | **73** | **10.4** |
| **6** | **Option E — Minimalist Sparse Sampler** | 12 | 14 | 10 | 13 | 7 | 8 | 6 | **70** | **10.0** |

**Outcome:** Option F placed **#1 overall (`108/140`)** and ranked **#1 on 6 of 7 judges** (`#2` on Data/Scoring behind Option C by 1 point). Options C, D, and E were decisively rejected as standalone designs (`70–74/140`), while Option F still drew concrete fixable objections from every judge.

---

### Strongest Objections Across Round 2 Judges (Especially Against Front-Runner Option F & Shared Risks)

1. **Two-Lane Home Card Bypass & Completion Confusion (J1, J3, J6):** Putting Lane 1 (`Safety Shield`) and Lane 2 (`Habit Stack`) as two separate boxes on Home lets an older or tired user tap `[No, all fine ✓]` in Lane 1 and think they finished the day (skipping Lane 2), OR tap straight into Lane 2 and bypass a due post-fever/open-sign check, OR trigger a `UNIQUE(user_id, report_date)` collision if Lane 1 writes to `health_reports`.
2. **`"Building (1 of 7 days)"` Day-1 Value Shock + Week-3 Fatigue (J2, J7):** Giving no meaningful organ insight on Day 1 while users still answer `GATE-*` intake makes Week 1 feel thankless; meanwhile `ACT-DRINK-02`'s 8 empty rows + static daily core can feel repetitive by Week 3.
3. **Pre-filled Stepper Autopilot & Missing Browser Notifications (J7, J5):** Pre-filling every habit stepper (`Owner §1B #5`) risks `"Next → Next → Fine"` muscle memory unless unchanged answers are tracked cleanly or high-variance items resist autopilot; meanwhile a web SPA cannot rely reliably on Web Push in Myanmar mobile webviews/battery savers, especially with auto-stop after 3 missed days (`Owner §1B #4`).
4. **Shared-Phone Clue on Home (`🔒`) + Weekday Confounding / Missed-Safety Deferral (J3, J4, J5):** Showing a `🔒 ကိုယ်ရေးကိုယ်တာ` bullet preview on Home raises family questions (`"What's locked?"`), fixed weekdays (`Mon–Sat`) miss weekend patterns or delay missed `ACT-MED-01`/`TREND-BP-01` by a full week unless promoted, and sampling `"today"`-worded items once a week extrapolates a single day across a week.
5. **Day-1 Pregnancy/Diabetes/Medicine Gate Lag & Measurement Hardware Gaps (J3, J7):** Staggering `GATE-*` over Days 1–4 leaves Days 1–3 habit advice relying on `"unknown"` fallbacks, and forcing `0.1 kg` / `1 cm` / BP cuff entries weekly/monthly frustrates households without scales or cuffs.
6. **Over-engineered Queue Tables in Option F (J6):** `question_cadence_rules` and `user_question_states` add needless schema complexity when deterministic stateless rules + `user_open_signs` suffice.

---

### Verbatim Judge Reports — Round 2

#### Judge 1 — Older User in Myanmar (65+, Low Literacy, Basic Android)

```markdown
# Round 2 Judging — Judge 1 (Older User in Myanmar, 65+, Low Literacy, Basic Android)

## Ranking & Total Scores (/20)
1. **Option F** — **17/20** (Clarity 4, Predictability 4, Fatigue 5, Dignity 4)
2. **Option A** — **13/20** (Clarity 4, Predictability 4, Fatigue 2, Dignity 3)
3. **Option B** — **12/20** (Clarity 4, Predictability 2, Fatigue 4, Dignity 2) *(tie)*
4. **Option E** — **12/20** (Clarity 4, Predictability 2, Fatigue 4, Dignity 2) *(tie)*
5. **Option C** — **9/20** (Clarity 2, Predictability 3, Fatigue 2, Dignity 2)
6. **Option D** — **8/20** (Clarity 1, Predictability 2, Fatigue 3, Dignity 2)

---

## Independent Evaluations (Options A–F)

### Option A — Fixed Daily Core + Rotating + Sunday Anchor (**13/20**)
- **Clarity & tap ease (4/5):** One question per screen with big `+ / -` buttons and a clear red unwell strip fits my small phone well.
- **Predictability & memory (4/5):** Daily core builds a comforting routine, though Sunday mixes "today," "7 days," and "2 weeks" together.
- **Fatigue tolerance (2/5):** Weekdays (~2–3 min) are fine, but Sunday swells to 15–22+ questions (4–5.5+ min). By Day 14, I will dread Sundays.
- **Confidence & dignity (3/5):** Calm weekdays and "Not sure" help, but Sunday feels like a tiring exam.
- **Worst failure:** I skip Sundays because they take too long—leaving my weekly warning-sign screen (`SIGN-SCREEN-01`), medicines, and BP checks unrecorded for weeks.

### Option B — Personal Adaptive Queue (**12/20**)
- **Clarity & tap ease (4/5):** Clean 8-dot progress bar and one card per screen; easy for older thumbs.
- **Predictability & memory (2/5):** Rotating slots shift invisibly every day. When salt or fried food disappears for days, I lose track of what time window is being asked.
- **Fatigue tolerance (4/5):** Strictly 8 questions every day (~2 min) with no Sunday ambush—very sustainable on Day 14.
- **Confidence & dignity (2/5):** Feels like an opaque machine deciding behind my back; `"Picked for you"` profile notes can confuse or embarrass if family sees my screen.
- **Worst failure:** Shifting daily questions confuse me, I stop trusting why the app behaves differently each day, and I miss noticing daily salt or fried-food habits.

### Option C — Validated Modules (**9/20**)
- **Clarity & tap ease (2/5):** Four stacked assessment boxes crowd a 360px screen; with weak eyesight I easily tap the wrong box.
- **Predictability & memory (3/5):** Time windows stay pure inside each box, but tracking 4 separate schedules is hard on memory.
- **Fatigue tolerance (2/5):** Multiple `"Due"` cards feel like nagging homework, and the 11–20 item Weekly box gets postponed.
- **Confidence & dignity (2/5):** Lingering `"Due"` notices feel like clinic paperwork I am failing to finish.
- **Worst failure:** I only tap the top Daily box and ignore the Weekly and Mood boxes below—leaving dangerous warning signs unscreened.

### Option D — Pre-Filled Single-Screen Review Sheet (**8/20**)
- **Clarity & tap ease (1/5):** Packing 8–12 `+ / -` rows onto one scrolling 360px screen causes constant mis-taps on a cheap touchscreen.
- **Predictability & memory (2/5):** Pre-filled rows all look "already answered," while blank weekly rows at the bottom feel jarring.
- **Fatigue tolerance (3/5):** Quick (45–90s), yet scrolling and fixing accidental taps is frustrating.
- **Confidence & dignity (2/5):** Dense rows in small Burmese script make me feel clumsy and anxious about mistakes.
- **Worst failure:** Scrolling with my thumb accidentally alters a middle row or hits `[Save]` immediately—saving yesterday's wrong habits and skimming right past the daily symptom check.

### Option E — Minimalist Sparse Sampler (**12/20**)
- **Clarity & tap ease (4/5):** Only 4–5 big cards is easy to tap, though `"Carried forward"` summary chips add small clutter.
- **Predictability & memory (2/5):** Silent guessing confuses low-literacy users (*"Did I answer that today?"*), and paused questions feel unfamiliar when they return weeks later.
- **Fatigue tolerance (4/5):** Very short (~1–1.5 min), easy to open on Day 14.
- **Confidence & dignity (2/5):** Feels like the app is guessing instead of listening, breaking trust when scores contradict my real day.
- **Worst failure:** After 5 good days, it stops asking about fried food or cheroots and assumes `0`; when I relapse, my organ scores stay falsely "good" and I don't know how to tap `[Edit]`.

### Option F — Two-Lane Once-a-Day Home Hub (**17/20**)
- **Clarity & tap ease (4/5):** Two calm boxes on Home lead into one large card per screen; clean on 360px.
- **Predictability & memory (4/5):** Steady daily core (starting at yesterday's stepper) plus 1–2 spread weekly items avoids any Sunday dump.
- **Fatigue tolerance (5/5):** Smooth ~2 min on weekdays and ~2.5–3 min on Sunday—comfortable to keep opening on Day 14.
- **Confidence & dignity (4/5):** Respectful Shield framing and a closed `🔒 Private` card protect dignity on shared phones.
- **Worst failure:** I tap `[No, all fine ✓]` in Home's Lane 1 box and close the app thinking I finished today's whole check-in—never opening Lane 2—or get confused by the bullet preview lines inside Lane 2.

---

## Tailored Hybrid Improvement for Older Myanmar Users
Keep **Option F**, but fix its Home confusion by merging the two boxes into **one big Start button** (`"ယနေ့ စစ်ဆေးမှု စတင်မည် (~၂ မိနစ်)"` / *"Start today's check-in"*) plus **one persistent red unwell button** (`"🚨 နေမကောင်းပါက ယခုစစ်မည်"`):
- Move the 1-tap safety check (*"Any unusual sign today?"*) and any open sign follow-up to **Step 1 inside the single daily flow**, followed seamlessly by the daily core + 1–2 spread weekly items (or Sunday picture sweep).
- Remove Home's preview bullet list and add a **large Burmese audio read-aloud button (🔊)** on every question card so low-literacy elders can listen without squinting.
```

---

#### Judge 2 — Busy Working Adult in Myanmar (Retention)

```markdown
## Round 2 Retention Assessment — Judge 2 (Busy Working Adult in Myanmar)

**Ranking (Total /20):** **F (17/20)** > **B (16/20)** > **E (14/20)** > **D (13/20)** > **A (11/20)** > **C (9/20)**

---

### Option A — Fixed Daily Core + Rotating Depth + Sunday Anchor (**11/20**)
- **Daily friction & speed (3/5):** `9–12` weekday items (`2–3 min`) with yesterday's stepper values is doable, though `ACT-DRINK-02` (8 drink rows) + `ACT-FOOD-01` feels slightly long on an exhausting workday.
- **Streak motivation & visible payoff (4/5):** `Building N of 7`, `Today's ↑/↓`, and daily topic rotation give clear feedback and slight variety.
- **Resilience after missed days (3/5):** No catch-up backlog (`max 1` overdue item) and missed days aren't scored as zero, though missing Sunday leaves gaps.
- **Weekly/monthly stickiness (1/5):** Sunday balloons to `15–22` items (`4–5.5+ min`). Too heavy for a weekend.
- **Worst retention failure:** **The Sunday Wall.** Seeing `1/19` on Sunday evening causes tired users to abandon mid-flow, break momentum, and quit checking in on weekends.

### Option B — Personal Adaptive Queue Engine (**16/20**)
- **Daily friction & speed (4/5):** Strict `8`-question cap (`~1.5–2.5 min`) guarantees check-ins never bloat after work.
- **Streak motivation & visible payoff (4/5):** Rotating 3 adaptive slots + `"Today focused on Heart & Kidney because..."` creates fresh, personal relevance.
- **Resilience after missed days (5/5):** Best bounce-back: skipping 4 days still gives strictly `8` questions—zero backlog punishment.
- **Weekly/monthly stickiness (3/5):** `SIGN-SCREEN-01`, `MOOD`, and `TREND` surface smoothly via `due_ratio`, though sporadic users can delay weekly items, and `SIGN-SCREEN-01` (37 choices) can still spike session length.
- **Worst retention failure:** **"Black-box" monotony & weak daily cause-effect.** When `ACT-FOOD-03/04` rotate out, `Today's ↑/↓` disappears for those organs, making scores feel arbitrary.

### Option C — Validated Instruments & Psychometric-Window Backbone (**9/20**)
- **Daily friction & speed (4/5):** Daily Pulse (`7–9` items, `1.5–2 min`) is crisp.
- **Streak motivation & visible payoff (2/5):** Identical daily questions get boring fast; splitting Home into 4 cards weakens a single unified streak.
- **Resilience after missed days (2/5):** Returning after 4 missed days reveals overdue `"Due"` cards stacked on Home—looks like a chore list.
- **Weekly/monthly stickiness (1/5):** Busy users ignore standalone `Weekly (11–20 Q)`, `Mood`, and `Monthly` cards.
- **Worst retention failure:** **Homework-inbox guilt.** Ignored `"Due"` Weekly/Mood cards pile up visually on Home until users stop opening the app altogether.

### Option D — Pre-Filled Single-Screen Review Sheet (**13/20**)
- **Daily friction & speed (5/5):** Fastest daily finish (`45–90s`): scan 1 sheet, tweak changes, tap `Save`.
- **Streak motivation & visible payoff (2/5):** Feels like reviewing a repetitive spreadsheet; novelty dies by Week 2.
- **Resilience after missed days (3/5):** Quick for `1–6` missed days, but `>7` days resets to blank (`2 min`), and dense 360px rows feel cramped.
- **Weekly/monthly stickiness (3/5):** Footer items avoid separate-tab drop-off, yet extra blank cards *after* a long scroll sheet feel like an annoying `"one more thing"` tax.
- **Worst retention failure:** **Mindless `"tap Save"` autopilot.** Users skim past middle rows without editing, producing stale scores they stop trusting.

### Option E — Minimalist Sparse Sampler (**14/20**)
- **Daily friction & speed (5/5):** Ultra-light (`4–5` habits + 1 tap, `60–90s`)—easy on tired nights.
- **Streak motivation & visible payoff (2/5):** Carried-forward decay blunts `Today's ↑/↓` feedback; seeing `"Assumed from last week"` feels passive and unrewarding.
- **Resilience after missed days (4/5):** Weight decay absorbs gaps calmly without catch-up guilt.
- **Weekly/monthly stickiness (3/5):** Keeps weekly `SIGN-SCREEN-01` short (`~2–2.5 min`), but infrequent items feel disconnected.
- **Worst retention failure:** **False reassurance on relapses.** Carrying forward old `"0 fried food/cigarettes"` masks bad weeks, eroding credibility and user motivation.

### Option F — Two-Lane Once-a-Day Home Hub (**17/20**)
- **Daily friction & speed (4/5):** Steady `9–11` quick cards (`~2–2.5 min`) with yesterday's stepper seeds—predictable and never overwhelming.
- **Streak motivation & visible payoff (4/5):** Consistent core + `1–2` rotating `"Today's Extra"` slots balance `Building N of 7` continuity with light daily freshness.
- **Resilience after missed days (4/5):** Missed weekday extras drop cleanly without debt; reminders pause after 3 missed days.
- **Weekly/monthly stickiness (5/5):** Spreading `ACT-MED/PAIN/ALC`, `TREND-*`, and `MOOD` across Mon–Sat keeps Sunday at `~2.5–3 min` with `SIGN-SCREEN-01`—solves the weekend spike.
- **Worst retention failure:** **Week 3 core-habit fatigue.** Repeating all 7–9 core items (including 8-row `ACT-DRINK-02`) daily can still feel tedious after the Day-7 score unlock.

---

### One Concrete Hybrid to Maximize 30–90 Day Retention: **Option F + Option B's Priority Slot & Streak Milestones**
Keep **Option F's Two-Lane Once-a-Day Hub** (spread weekly items + `~2–3 min` cap), and upgrade it with three retention hooks:
1. **Collapse `ACT-DRINK-02` visually:** Show yesterday's active drink rows + `"+ Add another drink"` instead of 8 empty steppers every day—cuts perceived length by half without blind `"copy-all"`.
2. **Swap Option F's rigid Mon–Sat `"Extra"` table for Option B's `due_ratio` picker (`max 2/day`):** Overdue safety/trend items (`SIGN-SCREEN-01`, `TREND-BP`, `MOOD`) self-heal within 2–3 sessions if Sunday is missed.
3. **30-day "Grace Streak" + micro-payoff:** Protect streaks on up to `1–2` missed days/week (`"Active week: 5/7 days"` instead of resetting to 0) and unlock a 1-sentence Burmese `"30-day habit win"` card (`e.g., "7 days less sweet tea → Pancreas +3"`).
```

---

#### Judge 3 — Medical Safety Reviewer

```markdown
# Round 2 Medical Safety Review (Judge 3)

**Scope:** Safety audit against the 68-entry DRAFT bank (`check-in-questions.md`), fixed constraints, and §1B decisions.

## 1. Scoring Matrix (1 = unsafe, 5 = strong safety net)

| Option | Acute & Emergency Speed | Quiet / Progressive Capture | Open-Sign Follow-Up & Back-Off | GATE Fallbacks & Silent-Condition Honesty | Total (/20) | Rank |
|---|---|---|---|---|---|---|
| **F (Two-Lane Hub)** | 4 | 4 | 4 | 4 | **16/20** | **1** |
| **A (Core + Sunday)** | 3 | 3 | 4 | 4 | **14/20** | **2** |
| **B (Adaptive Queue)** | 3 | 3 | 4 | 3 | **13/20** | **3 (tie)** |
| **D (Pre-Filled Sheet)** | 3 | 3 | 4 | 3 | **13/20** | **3 (tie)** |
| **C (Validated Modules)** | 2 | 3 | 4 | 2 | **11/20** | **5** |
| **E (Sparse Carry-Forward)** | 2 | 2 | 4 | 2 | **10/20** | **6** |

## 2. Option-by-Option Evaluation & Worst Safety Failure

### Option F — Two-Lane Once-a-Day Home Hub (`16/20`)
- **Reasons:** Pinned Lane 1 Safety Shield + weekday-spread `ACT-MED-01`, `ACT-PAIN-02`, `TREND-BP-01`, and `TREND-SUGAR-01` avoids Sunday fatigue, protecting fast detection of BP crisis (`≥180/120`), DKA, hypos, paracetamol overdose (`>8×500mg`), and quiet signs (`SIGN-COUGH-01` ≥2w, `SIGN-MOUTH-01` ≥3w, `SIGN-WOMEN-01` postmenopausal bleeding, `SIGN-URINE-01` foamy/blood urine). Lane 1 runs open-sign follow-ups (`SIGN-FEVER-01` daily + post-fever; §1B #6 back-off). `GATE-*` clears Days 1–4; private card stays closed; skips store `null`. Gaps: Lane 1/2 sit as separate Home cards, and missed weekdays defer items unless promoted.
- **Worst safety failure:** A user opens Lane 2 directly, bypassing a due Lane 1 `SIGN-FEVER-01` post-fever dengue check or daily sign check, while a missed Tue/Wed delays `ACT-MED-01` (stopped TB/BP meds) or `ACT-PAIN-02`.

### Option A — Fixed Daily Core + Rotating + Sunday Anchor (`14/20`)
- **Reasons:** Persistent `"I feel unwell"` strip aids acute reporting, and open signs pin at step 1 before habits (`SIGN-FEVER-01` daily + 3d post-fever). However, piling `SIGN-SCREEN-01`, `TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02`, `ACT-MED-01`, `ACT-PAIN-01/02`, and `MOOD-*` onto Sunday (`14–22` items) drives weekend drop-off. Staggering `GATE-*` over Days 1–4 leaves early `ACT-DRINK-01/02` and `ACT-FOOD-05` reliant on strict `"unknown"` fallbacks (fluid limits, 200 mg caffeine, potassium salt caution).
- **Worst safety failure:** Sunday overload causes users to skip weekends, delaying `SIGN-SCREEN-01`, `TREND-BP-01` crisis/pre-eclampsia checks, `SIGN-SUGAR-02` nocturnal/severe hypos, and quiet cancer/TB capture for weeks.

### Option B — Personal Adaptive Priority Queue (`13/20`)
- **Reasons:** Tier 0 interrupts for open signs (`SIGN-FEVER-01` `+1d`, `SIGN-COUGH/MOUTH-01` `+7d`), `GATE-PREG-01`, and `GATE-DIAB-01`; risk-weighting boosts `SIGN-MOUTH-01` mirror prompts. However, `SIGN-SCREEN-01`, `TREND-BP-01`, `ACT-MED-01`, `ACT-PAIN-02`, and `GATE-MED-01` compete in a 3-slot Tier-2 pool (`8`-item cap), risking starvation. Giving `"Prefer not to answer"` a `+14d/+30d` cooldown silences private signs (`SIGN-WOMEN-01` ectopic/postmenopausal bleeding) after one shared-phone skip.
- **Worst safety failure:** Tier-2 queue starvation or a 14–30 day `"Prefer not"` cooldown suppresses `SIGN-SCREEN-01` or `TREND-BP-01`, missing ectopic bleeding, postmenopausal bleeding, or BP crisis.

### Option D — Pre-Filled Single-Screen Review Sheet (`13/20`)
- **Reasons:** Open signs pinned *above* the sheet protect follow-up, and symptom/mood/`TREND` cards stay un-filled. Yet `8–12` dense steppers on one 360px screen invite scroll-to-bottom skimming, and burying weekly `SIGN-SCREEN-01`, `TREND-BP-01`, `TREND-SUGAR-01`, and `ACT-PAIN-02` in a bottom `"Periodic Drawer"` weakens capture. Carrying yesterday's habits across `1–6` missed days risks stale `ACT-FOOD-05`/`ACT-TOB-01` carry-over.
- **Worst safety failure:** An older user skims straight to `[Save]`, accidentally tapping `[No, all fine ✓]` or overlooking the bottom drawer—missing `TREND-BP-01` crisis, `ACT-PAIN-02` overdose, or new alarm signs.

### Option C — Validated Instruments Backbone (`11/20`)
- **Reasons:** Strong **Open Follow-ups Banner** above modules and clean measurement windows. Clinically fragile in practice: isolating Weekly (`11–20` items), Mood, and Monthly cards on Home lets users ignore `"Due"` cards while completing Daily Pulse—missing `SIGN-SCREEN-01`, `TREND-BP-01`, `TREND-SUGAR-01`, and `TREND-WEIGHT-01` (>5% loss). Deferring `GATE-*` inside modules leaves `GATE-MED-01`/`GATE-DIAB-01` unasked if Weekly is skipped, and Home module labels leak sensitive context.
- **Worst safety failure:** A user completes Daily Pulse for weeks while ignoring the overloaded Weekly card—indefinitely missing `GATE-MED-01`/`GATE-DIAB-01`, `SIGN-SCREEN-01`, and `TREND-BP-01` until BP crisis, DKA, or cancer progresses.

### Option E — Minimalist Sparse Sampler (`10/20`)
- **Reasons:** Open signs override slot #1 safely. Otherwise unsafe: `ACT-MED-01` and `ACT-PAIN-01/02` auto-demote to weekly/biweekly after 5 stable logs, missing acute paracetamol overuse or stopped TB/BP meds. Slow `GATE-*` spread (`Days 1–7`) prolongs unconfirmed pregnancy/diabetes/fluid-limit risks. Carry-forward decay (`0.9^d`) masks relapses (`ACT-FOOD-05`, `ACT-TOB-01`, `ACT-BETEL-01`), falsely displaying steady `"Good"` scores.
- **Worst safety failure:** Auto-demotion and carry-forward decay hide stopped meds (`ACT-MED-01`) or paracetamol overdose (`ACT-PAIN-02`) while showing reassuring `"Good"` organ scores during worsening risk.

## 3. Concrete Hybrid Improvement

Use **Option F's Two-Lane Hub** hardened with three rules:
1. **Unbypassable Lane 1 Gate:** Require due `user_open_signs` (Step 1) and the blank daily 1-tap sign tap (or weekly `SIGN-SCREEN-01`) *inside* Lane 2's submit path unless already completed in Lane 1 today.
2. **Day 1 Safety-Trio Gates + Strict Unknown Fallbacks:** Ask `GATE-PREG-01` (women), `GATE-MED-01`, and `GATE-DIAB-01` on Day 1; until resolved, enforce `"unknown"` safety text (fluid limits, 200 mg caffeine, NSAID/potassium cautions).
3. **Safety-Critical Overdue Promotion (from B, zero decay):** If a weekday with `ACT-MED-01`, `ACT-PAIN-02`, `TREND-BP-01`, `TREND-SUGAR-01`, or `SIGN-SUGAR-02` is missed, auto-promote it into the next session's `1–2` extra slots ahead of non-urgent habits; never apply multi-week cooldowns to `"Prefer not to answer"`.
```

---

#### Judge 4 — Burmese Language, Culture, Shared-Phone Privacy & Connectivity

```markdown
### Round 2 Assessment — Judge 4: Burmese Language, Culture, Shared-Phone Privacy & Connectivity

**Ranking & Scores (/20):** **1. F (17)** > **2T. A (13), E (13)** > **4. B (11)** > **5T. C (10), D (10)**

| Option | Shared-Phone Privacy | Non-Shaming Burmese Tone & Clarity | Low-Connectivity & Cheap-Phone | Honest Consent (`OQ02`/`OQ03`) | Total |
|---|---|---|---|---|---|
| **A** | 3 | 4 | 3 | 3 | **13/20** |
| **B** | 2 | 3 | 3 | 3 | **11/20** |
| **C** | 1 | 3 | 2 | 4 | **10/20** |
| **D** | 2 | 2 | 3 | 3 | **10/20** |
| **E** | 3 | 3 | 4 | 3 | **13/20** |
| **F** | 4 | 5 | 4 | 4 | **17/20** |

---

#### Per-Option Evaluation & Worst Failures

- **Option A (Core + Rotating + Sunday Anchor) — 13/20**
  - *Reasons:* Respectful, clear 1-card-at-a-time Burmese (`မနေ့ညက ဘယ်နှနာရီ အိပ်ခဲ့ပါသလဲ`) leaves room for `ငပိရည်`, `ကွမ်းယာ`, `ထန်းရည်` examples and `48px+` targets. Collapsible Private Signs on Sunday helps, yet `Wed: Smoking/Smoke/Vape` and Sunday `ACT-ALC` lack an explicit closed `🔒` wrapper. A `14–22` Q Sunday stack exhausts `65+` adults and risks mid-session mobile-data drops; rushing weakens `OQ02` helpline reading.
  - **Worst failure:** **Sunday 15–22 question bottleneck on patchy mobile data & shared phones**—a mid-session drop or family handover leaves `ALC`/`MOOD`/`SIGN` exposed, while Wednesday's open `"Vape"` slot risks surfacing `ACT-TOB-02` unshielded.

- **Option B (Personal Adaptive Queue) — 11/20**
  - *Reasons:* Fixed `8`-item cap (`1.5–2.5m`) fits cheap `360px` screens, and `"Prefer not"` gets a respectful `+14d/30d` cooldown. However, Home context tags (`"Picked for your profile"` / `"because you take BP medicine"`) risk leaking sensitive reasons on shared phones, shifting daily topics feel robotic/unpredictable to older Burmese users, and server-side queue state adds fragile sync dependencies on spotty data.
  - **Worst failure:** **Shared-phone privacy leak via Home `"Why this was picked"` explanations** combined with opaque queue surprises that disorient `65+` users.

- **Option C (Validated Modules Hub) — 10/20**
  - *Reasons:* Clean standalone `OQ02` helpline delivery inside the Mood card without false reassurance, and preserves validated time windows. However, Home explicitly prints `🧠 စိတ်ကျန်းမာရေး မေးခွန်း — PHQ-2 + GAD-2` openly (high stigma on family phones + alienating clinical acronyms), clutters `360px` screens with 4 stacked cards, and splits submissions across multiple API calls.
  - **Worst failure:** **Printing `"စိတ်ကျန်းမာရေး (PHQ-2 + GAD-2)"` openly on the Home screen**, exposing mental-health tracking to any household member glancing at the phone.

- **Option D (Pre-Filled Single-Screen Review Sheet) — 10/20**
  - *Reasons:* One payload/submit (`45–90s`) is resilient on weak 3G/4G connections. Yet displaying `8–14` pre-filled rows at once exposes yesterday's habits (`TOB-01/BETEL-01`) to shoulder-surfers, drops cultural portion hints (`ငပိ`, `ထန်းရည်`) to fit `360px` screens, creates cramped tap/scroll targets for older fingers, and encourages skimming past optional consent and `OQ02` cards at the bottom.
  - **Worst failure:** **Shoulder-surfing exposure + `360px` row crowding**, forcing omission of clear Burmese food/drink examples and causing accidental taps on cheap phones.

- **Option E (Minimalist Sparse Sampler) — 13/20**
  - *Reasons:* Fastest, lightest payload (`4–5` Q, `60–90s`, max `6–9` Sunday) for cheap phones and patchy data, and `"Prefer not"` is never carried forward. Still, on-screen `"Carried forward: • ဆေးလိပ် ၀"` chips leak prior-week habits to onlookers, `"decaying carry-forward"` is hard to explain naturally in plain older-respecting Burmese, and reduced cadence delays `MOOD`/`OQ02` helpline surfacing.
  - **Worst failure:** **Confusing `"carried-forward"` habit chips on screen**, which baffle older adults and visibly display prior tobacco/habit counts to family glances.

- **Option F (Two-Lane Once-a-Day Hub) — 17/20**
  - *Reasons:* Best cultural and §1B fit: calm, polite Burmese, steady `2–3 min` load (`9–11` single cards, eliminating Sunday overload), generous `360px` space for `ငပိ`/`ကွမ်း`/`ထန်းရည်` illustrations, closed `🔒` card for `ACT-TOB-02` (`"optional"` without unsafe legal promises per `OQ03`), `ACT-ALC`, and private `SIGN` opts `30–35`, and neutral Home summaries. One flaw: showing a `"🔒 ကိုယ်ရေးကိုယ်တာ"` bullet visibly on Home still invites family curiosity (`"What is locked?"`), and offline mid-session tolerance is unstated.
  - **Worst failure:** **Visible `"🔒 ကိုယ်ရေးကိုယ်တာ"` preview bullet on the Home card**, which can raise household questions on shared phones, plus no explicit offline draft-sync for dropped connections.

---

#### Concrete Hybrid Improvement (for Myanmar Households & Connectivity)

Build on **Option F** with three targeted fixes:
1. **Stealth Private Entry (`"Quiet Optional Step"`):** Remove the `🔒 ကိုယ်ရေးကိုယ်တာ` label from Home entirely. Instead, only inside the active check-in flow, insert a neutral optional card (`"နောက်ထပ် ကျန်းမာရေး မေးခွန်းအချို့ (ရွေးချယ်ခွင့် — တစ်ယောက်တည်း ရှိချိန်မှသာ ဖွင့်ပါ)"` — `[ ဖွင့်မည် ]` / `[ ကျော်မည် ]`) whenever `ACT-TOB-02`, `ACT-ALC`, `MOOD` (+`OQ02` Jue Jue's Safe Space card), or `SIGN-SCREEN-01` opts `30–35` are due. No lock icon or sensitive topic name ever appears on Home or in summaries.
2. **Offline-First Single-Payload Fetch + Local Auto-Save:** Leverage the existing `Questions.jsx` draft auto-save so `GET /api/check-in/hub` sends today's `8–11` questions + yesterday's stepper seeds in **one small JSON bundle** at session start; store taps locally in `localStorage` per card and queue `POST /api/check-in` with a friendly Burmese `"အင်တာနက် ပြန်ရလျှင် အလိုအလျောက် ပို့ပေးပါမည်"` banner if mobile data drops.
3. **Plain Burmese Cultural Polish:** Replace any bracketed clinical tags (`PHQ-2`, `GAD-2`) in UI headers with warm plain phrasing (`"စိတ်ခံစားမှု စစ်ဆေးချက်"`) before clinician/native-speaker review.
```

---

#### Judge 5 — Data & Rule-Based Scoring Reviewer

```markdown
## Judge 5 — Data & Rule-Based Scoring Review

### 1. Option-by-Option Scoring (1–5 per criterion, /20 total)

#### **Option C — Validated Instruments & Psychometric-Window Backbone (16/20)**
- **16-organ coverage & comparability (4/5):** Daily Pulse keeps 7 anchors (incl. `ACT-FOOD-03`, the sole Gall Bladder habit) continuous; Weekly covers Kidney/Stomach/Lungs/Muscles/Bone. Weekly drop-off risks starving weekly-only organs.
- **Psychometric & window integrity (5/5):** Cleanest design. Strictly isolates `24h`, `7d`, `14d` (`PHQ-2/GAD-2`), and `30d+` windows with zero window-mixing; `ACT-MOVE-01` yields true 7-day sums.
- **Bias immunity (3/5):** No carry-forward or scroll-skim bias; mild 1-card stepper anchoring. Vulnerable to **weekly-module attrition bias** (users skip the separate Weekly card, selectively omitting `ACT-ALC`, `ACT-PAIN`, `SIGN-SCREEN-01`).
- **Clean `null`/missed-day handling (4/5):** Skips stay `null` within their module; missed Daily Pulses don't break Weekly/Mood denominators. Still needs `"Not enough info"` for habit-sparse organs (Bladder, Prostate, non-pregnant Uterus).

#### **Option F — Two-Lane Once-a-Day Home Hub (15/20)**
- **16-organ coverage & comparability (4/5):** Continuous 30d series on 7–9 daily anchors plus balanced Mon–Sat spread of weekly/trend items. However, `"daily or weekly"` items (`ACT-FOOD-05` salt, `ACT-HYG-01`) run only 1–2×/wk, leaving Kidney/Stomach/Lungs/Bone(<65) sparser than daily anchors.
- **Psychometric & window integrity (3/5):** Keeps `MOOD` paired at `14d` and `ACT-MOVE-01` daily, but samples `"today"`-worded items (`ACT-FOOD-02/05`, `ACT-SIT-01`, `ACT-HYG-01`) on fixed weekdays alongside `7d` items.
- **Bias immunity (4/5):** Eliminates Sunday spike, scroll-skimming, and carry-forward lag; 1-card flow limits inertia. Mild **fixed-weekday confounding** (e.g., `ACT-ALC` always Thu, `ACT-FOOD-05` always Mon/Sat).
- **Clean `null`/missed-day handling (4/5):** Explicit `null`, excludes skips from denominators, separates `"Building N/7"` from `"Not enough info"`, avoids backlog stacking.

#### **Option A — Fixed Daily Core + Rotating Depth + Scheduled Anchors (14/20)**
- **16-organ coverage & comparability (4/5):** Keeps all 7 daily anchors (`ACT-FOOD-03` included) + 2 rotating items/day; Sunday bundle covers Kidney/Liver/Stomach weekly items, unless weekends are missed.
- **Psychometric & window integrity (3/5):** Preserves `ACT-MOVE-01` 7d sum and paired `14d` `MOOD`, but mixes `"today"` rotating topics on fixed weekdays with `7d`/`30d` anchors in one sit-down.
- **Bias immunity (3/5):** 1-card stepper avoids carry-forward and scroll-skim, but suffers **weekend-missing selection bias** from piling `SIGN-SCREEN-01`, `ACT-ALC`, `ACT-MED`, `ACT-PAIN`, `MOOD`, and `TREND` onto Sunday.
- **Clean `null`/missed-day handling (4/5):** Explicit `score = null`, `<3` informative inputs → `"Not enough info"`, `>=7` active days to exit `"Building"`, capped catch-up prevents denominator distortion.

#### **Option B — Personal Adaptive Queue Engine (11/20)**
- **16-organ coverage & comparability (2/5):** Drops `ACT-FOOD-03` (only Gall Bladder habit) and `ACT-FOOD-04` out of Tier 1 into a 3-slot pool; `×1.5` risk boosting creates **asymmetric observation density** across profiles and starves low-risk organs (`3–4` days/mo).
- **Psychometric & window integrity (3/5):** Preserves 5 daily anchors and paired `14d` `MOOD`, but fires `"today"` items (`ACT-FOOD-03/05`) at irregular `due_ratio` intervals, distorting 7d/30d comparability.
- **Bias immunity (3/5):** Avoids carry-forward and Sunday spikes, but **risk-weighted sampling bias** over-observes flagged risks while under-detecting new ones.
- **Clean `null`/missed-day handling (3/5):** Ignores `null` and prevents backlog dumps, but `+3d` cooldown on `"I don't know"` re-consumes scarce Tier 2 slots.

#### **Option D — Pre-Filled Single-Screen Review Sheet (11/20)**
- **16-organ coverage & comparability (4/5):** Captures `10–14` daily habits + periodic footer, giving dense organ series.
- **Psychometric & window integrity (3/5):** Keeps `MOOD`/`TREND` blank in footer, but merges 10–14 items onto one rapid sheet.
- **Bias immunity (1/5):** Severe **pre-fill inertia / scroll-skim rubber-stamping**: `8–14` pre-filled rows above one `[ Save ]` button make unverified defaults indistinguishable from true stability (`is_prefilled_unchanged` cannot verify attention).
- **Clean `null`/missed-day handling (3/5):** Resets to blank after `>7d` gap and keeps skips `null`, but accidental `[ Save ]` taps risk overwriting missed/unknown days with yesterday's values.

#### **Option E — Minimalist Sparse Sampler ("Smart Carry-Forward") (7/20)**
- **16-organ coverage & comparability (2/5):** `≤5` habits/day plus demotion to weekly/biweekly yields sparse real observations across organs.
- **Psychometric & window integrity (2/5):** Uses decayed past `"today"` values (`0.9^d`) to fill unasked days, corrupting `ACT-MOVE-01` 7-day sums and mixing observed vs. synthetic data.
- **Bias immunity (1/5):** Severe **carry-forward & omitted-relapse bias**: 5 identical logs freeze `"0 fried food"` / `"0 cigarettes"` and hide relapses, breaking `"Today's ↑/↓"`.
- **Clean `null`/missed-day handling (2/5):** Doesn't carry forward `null` skips, but carried-forward days blur active answered days in 30d denominators and `"Building"`.

---

### 2. Ranking (A–F)
1. **Option C** (`16/20`)
2. **Option F** (`15/20`)
3. **Option A** (`14/20`)
4. **Option B** (`11/20`) *(ahead of D on data honesty)*
5. **Option D** (`11/20`)
6. **Option E** (`7/20`)

---

### 3. Worst Scoring / Data Bias Failure per Option
- **A:** **Sunday-missing selection bias** — skipping Sundays drops `SIGN-SCREEN-01`, `ACT-ALC`, `ACT-PAIN`, `ACT-MED`, and `TREND` together for weeks.
- **B:** **Organ starvation & unequal observation density** — demoting `ACT-FOOD-03` into 3-slot Tier 2 competition leaves Gall Bladder (and low-risk Heart/Stomach) with `3–4` points/month.
- **C:** **Weekly-module attrition bias** — users complete the 2-min Daily Pulse but ignore the separate Weekly card, leaving weekly-only organs systematically missing.
- **D:** **Rubber-stamping / scroll-skim inertia** — one-tap `[ Save ]` over `8–14` pre-filled rows fakes unchanged multi-day streaks.
- **E:** **Stale carry-forward & hidden relapse bias** — `0.9^d` decay masks bad-week relapses and falsifies `"Today's ↑/↓"`.
- **F:** **Time-window / weekday confounding** — sampling `"today"`-worded habits (`ACT-FOOD-02/05`, `ACT-SIT-01`) only on fixed weekdays (e.g., Tue/Sat) extrapolates atypical single-day snapshots across a week.

---

### 4. Concrete Hybrid Improvement
**Hybrid F+C (Two-Lane Hub + Clean Window/Denominator Rules):**
1. **Adopt Option F's single once-a-day flow**, keeping `7–9` true `"today/last night"` daily anchors (including `ACT-FOOD-03`) one-card-at-a-time, and rotating weekly `7d`-worded items evenly Mon–Sat (randomized/rolling weekday rather than fixed Mon/Thu so weekend habits aren't systematically missed).
2. **Enforce Option C's strict window integrity:** keep `"today"` items (`ACT-FOOD-05`, `ACT-HYG-01`) either daily or reworded to `"past 7 days"` if asked weekly—never extrapolate a 1-day `"today"` answer across 7 days.
3. **Explicit rule-based denominators & coverage badges:**
   - Prorate `ACT-MOVE-01` weekly minutes only when `≥4` of `7` days are answered (`sum / answered_days * 7`); otherwise mark weekly target `"In progress (need ≥4 days)"`.
   - Separate **`"Building (N of 7 active days)"`** (user-level onboarding) from **`"Not enough info (<3 informative inputs in 30d)"`** per organ—especially for habit-sparse organs (Bladder, Prostate, non-pregnant Uterus, Muscles, Skin)—and drop zero-link `ACT-FOOD-04` from organ score formulas (display as sugar-budget context only).
   - Never count pre-filled unchanged steppers as `"verified"` unless the card was actually viewed/confirmed (`next_tapped`), and keep `MOOD-PHQ-01/GAD-01` strictly paired at `≥14d` with Burmese scores flagged unvalidated until clinician/linguist review.
```

---

#### Judge 6 — Lead Software Engineer

```markdown
# Round 2 Engineering Assessment — Judge 6 (Lead Software Engineer)

> **Baseline note:** All 6 options require extending `questions`/`user_answers` beyond single-choice `option_id` (to support `number`/steppers, `multi_stepper`, `multiple`, and explicit `null` skips) and reading encrypted `health_profiles.sections` (currently pending live migration). Scores below evaluate the **incremental** architecture, schema, resilience, and delivery cost of each option.

## 1. Score Summary & Ranking

| Rank | Option | Arch Fit | Schema & State | Offline & AI Safety | Test & Delivery | **Total (/20)** |
|---:|---|---:|---:|---:|---:|---:|
| **1** | **F: Two-Lane Hub** | 4 | 3 | 4 | 4 | **15** |
| **2** | **A: Core + Rotating + Sunday** | 4 | 4 | 3 | 4 | **15** |
| **3** | **D: Pre-Filled Review Sheet** | 3 | 3 | 3 | 3 | **12** |
| **4** | **B: Adaptive Priority Queue** | 3 | 2 | 3 | 2 | **10** |
| **5** | **C: Validated Modules** | 2 | 2 | 2 | 3 | **9** |
| **6** | **E: Sparse Carry-Forward** | 2 | 1 | 3 | 2 | **8** |

*(F edges A on flat daily payload size and OpenRouter/3G resilience; A wins on minimal `Home.jsx` and DB churn.)*

---

## 2. Independent Option Assessments & Worst Traps

### Option A — Fixed Daily Core + Rotating Depth + Sunday Anchor (`15/20`)
- **Arch Fit (4/5):** Maps directly to `Questions.jsx` card flow and `health_reports` `UNIQUE(user_id, report_date)` with minimal `Home.jsx` changes.
- **Schema & State (4/5):** Needs `user_open_signs`; weekday rotation can be stateless (`dayOfWeek` + `health_profiles`), avoiding per-user queue tables.
- **Offline & AI Safety (3/5):** Weekday drafts fit `Questions.jsx` auto-save, but Sunday's 15–22+ item spike increases mid-flow drop-offs and `job_params` / OpenRouter prompt size.
- **Test & Delivery (4/5):** Easy to phase (1. input types + weekday core, 2. `user_open_signs`, 3. Sunday bundle); deterministic rotation is trivial to test in PHPUnit and `node --test`.
- **Worst trap:** **Same-day `409 Conflict` collision on `health_reports`**: if a user taps Home's `"I feel unwell"` button and later submits daily habits, `submitDaily` will collide on `UNIQUE(user_id, report_date)` unless symptom checks stay isolated on `ai_reports` / `user_open_signs`.

### Option B — Personal Adaptive Queue Engine (`10/20`)
- **Arch Fit (3/5):** Fits 1-session/day and `health_reports`, but replaces simple question fetching with a stateful `CheckInQueueService` and `"Picked for you"` UI tags.
- **Schema & State (2/5):** Adds `user_question_states` (`next_due_at`, `cadence_days`, `last_skipped_at`) + `user_open_signs`, multiplying write paths and client-timezone/midnight-boundary drift.
- **Offline & AI Safety (3/5):** Strict 8-item cap bounds OpenRouter payloads, but an offline-cached `GET /today` queue goes stale if `health_profiles` changes or an urgent sign fires.
- **Test & Delivery (2/5):** `due_ratio` interactions with profile multipliers, cooldowns, and Tier 0 interrupts create brittle PHPUnit test matrices and a big-bang scheduler release.
- **Worst trap:** **Timezone-drift double-asks & starvation**: mixing server UTC `next_due_at` timestamps with client-local `report_date` causes questions to vanish or repeat within one local day near midnight `UTC+6:30`, while high-priority items starve monthly `TREND-*` items.

### Option C — Validated Instruments Backbone (`9/20`)
- **Arch Fit (2/5):** Breaks `health_reports` `UNIQUE(user_id, report_date)` when Daily, Weekly, Mood, and Monthly modules submit independently, forcing a multi-card `Home.jsx` rewrite.
- **Schema & State (2/5):** Requires `assessment_schedules` / `check_in_sessions`, relaxing `health_reports` uniqueness, and tracking separate 7d/14d/30d/90d/180d completion states.
- **Offline & AI Safety (2/5):** Multiple modules completing on the same day can enqueue 2–4 parallel `GenerateDailyHealthReportJob` calls per user, burning OpenRouter free-tier rate limits.
- **Test & Delivery (3/5):** Modules test cleanly in isolation, but decoupling `health_reports` and `organ_score_histories` (`±2/day` clamp, same-day `updateOrCreate`) is a high-blast-radius cutover.
- **Worst trap:** **Same-day score clobbering & AI quota exhaustion**: bypassing `UNIQUE(user_id, report_date)` without refactoring `OrganScoreService` causes concurrent module jobs to overwrite `organ_score_histories` for `(user_id, organ_id, report_date)` and spike 429s.

### Option D — Pre-Filled Single-Screen Review Sheet (`12/20`)
- **Arch Fit (3/5):** Keeps `health_reports` 1/day, but forces `Questions.jsx` to maintain two distinct UI engines (scrollable multi-row sheet vs card-by-card flow for Day 1, `SIGN-*`, `TREND-*`).
- **Schema & State (3/5):** Requires `user_open_signs`, `is_prefilled_unchanged` telemetry, and a 7-day lookback query across `user_answers` (which currently lacks numeric columns/covering indexes).
- **Offline & AI Safety (3/5):** Single payload is easy to cache offline, but combining habits + periodic footer + sign branch risks partial failure unless wrapped in one atomic transaction.
- **Test & Delivery (3/5):** Maintaining parity between sheet steppers and card steppers doubles frontend QA and 360px regression surface.
- **Worst trap:** **Touch-scroll mis-taps & conflated defaults on 360px screens**: dragging past dense 48px+ numeric steppers triggers accidental increments, and saving pre-filled rows makes `"I glanced and tapped Save"` indistinguishable from active logging in `user_answers`.

### Option E — Minimalist Sparse Sampler (`8/20`)
- **Arch Fit (2/5):** Conflicts with `DailyCheckInService` and `OrganScoreService`, which expect real logged inputs rather than synthesized decayed carry-forwards.
- **Schema & State (1/5):** Highest complexity: `user_question_stability` state machine (`5+` consecutive tier tracking, demotion/promotion) + `0.9^days_old` decay + `user_open_signs`.
- **Offline & AI Safety (3/5):** Tiny payloads (4–5 items) help slow networks, but OpenRouter prompts must separate `"answered today"` vs `"decayed assumption"` or AI explanations will hallucinate advice on stale habits.
- **Test & Delivery (2/5):** Non-linear coupling between missed days, `"I don't know"` skips, and decay weights makes PHPUnit assertions fragile and blocks phased shipping.
- **Worst trap:** **Stability lock-in & silent decay desync**: missing days or skipping resets/freezes the stability state machine inconsistently, either hiding a relapsed habit (smoking/fried food) for 14 days or drifting scores downward despite clean answers.

### Option F — Two-Lane Once-a-Day Home Hub (`15/20`)
- **Arch Fit (4/5):** Fits `health_reports` 1/day and keeps `Questions.jsx` as one uniform card-by-card engine; adds a clear Lane 1 Safety Shield + Lane 2 launcher on `Home.jsx`.
- **Schema & State (3/5):** Spec proposes `question_cadence_rules`, `user_question_states`, and `user_open_signs`—more tables than needed for a fixed weekday-spread schedule.
- **Offline & AI Safety (4/5):** Eliminates Sunday spikes (steady 9–11 items/day), keeping `Questions.jsx` drafts, `job_params`, and OpenRouter token budgets small and predictable every day.
- **Test & Delivery (4/5):** Phases cleanly: (1) `Questions.jsx` input types + spread habits, (2) `Home.jsx` Safety Shield + `user_open_signs`, (3) yesterday stepper seed + opt-in reminders.
- **Worst trap:** **Lane 1 vs Lane 2 completion race**: if Lane 1 (`Check a sign`) touches `health_reports` before Lane 2 (`Daily habits`) runs, `UNIQUE(user_id, report_date)` blocks habit submission with `409` or drops localStorage drafts.

---

## 3. Concrete Improvement: Stateless-Schedule Option F Hybrid

Keep **Option F's UX** (Lane 1 Safety Shield + flat weekday-spread Lane 2), but eliminate **Option F's extra state tables** using **Option A's stateless rules**:

1. **One new table only (`user_open_signs`), zero queue-state tables:** Put the 68-item cadence/spread rules in versioned PHP config/JSON (synced with `QuestionSeeder`) instead of `question_cadence_rules` and `user_question_states`. Derive `"due today"` deterministically in a pure `CheckInScheduleService` from `(local_report_date, health_profiles, latest user_answers per question_id)`—easy to unit-test with `PHPUnit` + `node --test`.
2. **Strict table boundary:** Lane 1 sign checks write only to `ai_reports` + `user_open_signs`; Lane 2 daily habits exclusively own `health_reports` (`UNIQUE(user_id, report_date)`), preventing `409` collisions.
3. **Rule-first scoring before AI:** Compute 30-day weighted organ scores deterministically in `OrganScoreService` first, and pass only compact rule-computed deltas to `OpenRouterClient` for optional explanation (with instant template fallback on timeout/429).
```

---

#### Judge 7 — Skeptic / Devil's Advocate

```markdown
# Judge 7 — Skeptic / Devil's Advocate Assessment

## The Shared Optimistic Blind Spots (Across ALL Options)
Before comparing A–F, four systemic flaws will kill retention by Day 14 regardless of scheduler:
1. **Phantom Notifications:** OrganTRACK is a browser SPA (`organ-track-fe`), not a native app. In Myanmar, users open links inside Facebook/Messenger webviews or budget Android Chrome (aggressive battery savers). Web Push rarely works, email is ignored, and **Owner #4 stops reminders after 3 missed days**—guaranteeing silent churn by Day 10.
2. **Day-1 Value Starvation:** Users want health feedback *today*, not a `"Building (1 of 7 days)"` lockscreen after answering `GATE-*` intake questions.
3. **Zombie-Tap Conditioning:** Pre-filling steppers with yesterday's values (**Owner #5**) plus a fixed 1-tap `"[ No, I feel fine ]"` (**Owner #2**) trains 10-second blind `Next → Next → Fine` muscle memory by Day 6.
4. **Precision & Hardware Fantasy:** `ACT-FOOD-01` expects `80 g / 5 cm` portion math; `ACT-DRINK-02` has 8 drink rows; `TREND-*` assumes home scales (`0.1 kg` step), tape measures, and BP cuffs. Most Myanmar households lack these, causing `"I don't know"` fatigue and `"Not enough info yet"` organ badges.

---

## Option Scores (1 = Doomed to fail, 5 = Most resilient)

| Option | 14-Day Survival | Alert & Default Complacency | Week-1 Shock | Unseen Failure Modes | **Total (/20)** | **Rank** |
|---|---|---|---|---|---|---|
| **F: Two-Lane Hub** | 3 | 2 | 3 | 3 | **11 / 20** | **1** |
| **B: Adaptive Queue** | 3 | 3 | 2 | 2 | **10 / 20** | **2** |
| **A: Core + Rotating + Sun** | 2 | 2 | 2 | 3 | **9 / 20** | **3 (tie)** |
| **C: Validated Modules** | 2 | 3 | 2 | 2 | **9 / 20** | **3 (tie)** |
| **D: Single Review Sheet** | 2 | 1 | 2 | 2 | **7 / 20** | **5** |
| **E: Sparse Carry-Forward** | 2 | 1 | 2 | 1 | **6 / 20** | **6** |

### Criterion Notes (Blunt Reality)
- **Option F (11/20):** Best pacing—spreading weekly items kills the Sunday wall. Still suffers from `"Next"` default-tapping on static daily cores, `"Building"` Day-1 shock, and Web Push failure.
- **Option B (10/20):** Strict 8-item cap and shifting order disrupt pure zombie-tapping, but Days 1–2 feel like an erratic medical intake (`GATE-*` + `SIGN-SCREEN-01` + `"Building"`), and older users hate unpredictable screens.
- **Option A (9/20):** Predictable Mon–Sat breeds Day-5 autopilot; the `15–22` question Sunday cliff causes weekend abandonment, delaying `SIGN-SCREEN-01` safety sweeps for weeks.
- **Option C (9/20):** Cleanest research windows, but 4 separate Home cards feel like clinic homework. Users tap `Daily Pulse` and permanently ignore `Weekly` and `Mood` cards—starving safety and adherence checks.
- **Option D (7/20):** Fastest tap-out, catastrophic complacency. Pre-filled `8–12` rows on a 360px screen invite blind scroll-to-`Save` and accidental fat-finger edits by older eyes.
- **Option E (6/20):** Once habits `"stabilize"` after Day 5, silent carry-forward hides relapses (e.g., fried snacks, smoking) while opaque `"Assumed"` decay math alienates low-literacy users.

---

## How EVERY Option Fails in the Real World
- **Option A:** User hits the 18-question Sunday wall on Day 7, closes the tab, and misses `SIGN-SCREEN-01` and `ACT-MED-01` for a month.
- **Option B:** Rotating slots starve Heart/Gall Bladder data while unintuitive queue shifts confuse a 65-year-old user, leaving organs stuck on `"Not enough info"`.
- **Option C:** User completes `Daily Pulse` 5 times, ignores the crowded `Weekly (16 Q)` and `Mood` backlog cards, and misses silent red-flag screening.
- **Option D:** User scrolls straight past middle rows (salt/rice/drinks), hits `[ No, I feel fine ]` + `[ Save ]` in 4 seconds, logging fiction as clinical trend data.
- **Option E:** User logs 5 good days, relapses on tea-shop snacks/cheroot over Thingyan/weekend, and the app assumes `"0"`—showing false steady organ scores.
- **Option F:** User taps `"No, I feel fine"` + yesterday's steppers on autopilot for 6 days, Web Push fails inside their Messenger/Chrome browser, 3 missed days silence reminders, and they never open it again.

---

## Concrete Hybrid Fix: "Day-1 Instant Insight + Anti-Autopilot Option F"
Keep **Option F's** balanced 2-lane, ~2-minute daily cap (eliminating C's fragmentation and A's Sunday cliff), but fix the four blind spots:
1. **Kill the 7-day `"Building"` blackout:** Give an **instant Day-1 Snapshot** on first check-in using existing `health_profiles` + Day-1 answers (clearly tagged *"Day-1 Baseline — improves over 7 days"*), giving immediate payoff.
2. **Defeat `"Yesterday's Default"` zombie-taps:** Only pre-fill **1–2 low-variance items** (e.g., sleep); force a **blank visual tap** on high-variance triggers (`ACT-DRINK-02` quick-chips `"None / Tea-shop / Soda"`, `ACT-FOOD-03/04`, and `"Did anything feel unusual?"` using **2 rotating example icons** instead of static text).
3. **Replace Web Push dependency with Myanmar-native pull:** Offer a **1-tap Viber/Telegram/Messenger bot deep-link** or `"Add to Home Screen"` prompt—never rely on browser push + 3-day auto-cutoff alone.
4. **Simplify precision inputs:** Make `0.1` decimals optional/toggleable (`1` step default) and auto-suppress `TREND-BP/WEIGHT/WAIST` for 90 days once a user taps `"No cuff/scale"`, replacing them with a `"Next clinic visit?"` reminder.
```


---

## Round 3 — Judging of Synthesised Candidates (`F+`, `BF`, `CF`) (7 NEW Independent Judges)

> **Blinded Input Evaluated:** `docs/superpowers/specs/2026-12-02-question-delivery-candidates-r3.md` (`no Round 2 score anchors shared`).

### Consolidated Score & Ranking Table (`/20` per judge, `/140` total)

| Rank | Candidate | J1 Elder (65+) | J2 Working Adult | J3 Safety | J4 Culture & Privacy | J5 Data & Scoring | J6 Engineer | J7 Skeptic | **Total (/140)** | **Avg (/20)** | **#1 Votes** |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **1** | **Candidate 3 (`Option CF`) — Strict-Window Guided Flow** | **16** | 11 | **18** | 14 | **16** | **16** | 9 | **100** | **14.3** | **4** |
| **2** | **Candidate 1 (`Option F+`) — Guided Balanced Daily Flow** | 15 | 12 | 15 | **15** | 12 | 15 | **11** | **95** | **13.6** | **2** |
| **3** | **Candidate 2 (`Option BF`) — Adaptive 9-Card Cap Flow** | 13 | **17** | 14 | 14 | 11 | 11 | 10 | **90** | **12.9** | **1** |

**Outcome:** Every judge (**7 / 7**) answered **YES — serious unaddressed issues remain** in their top pick, triggering **Round 4**!
`Option CF` moved ahead (`100/140`, #1 on Elder, Safety, Data/Scoring, and Lead Engineer) because pure time-window headers + auto-rolling Checkpoints beat `F+`'s weekday-slot contradictions (`3–4` items vs `max 2` cap) and `BF`'s 3-slot starvation. Meanwhile `CF` lost points on Retention (`11`), Culture/Privacy (`14`), and Skeptic (`9`) due to fixable Checkpoint 2 / Part C stacking and shared foundation gaps.

---

### Strongest Objections Raised in Round 3 (Every One Must Be Addressed for Round 4)

1. **`Option CF` Checkpoint 2 + `Part C` Stacking & Comeback Overflow (`J1, J2, J3, J4, J5, J6, J7`):** Stacking `Part C` (`MOOD`, `TREND-WEIGHT/WAIST`, `ACT-SLEEP-03`, `ACT-TOB-02`) onto Checkpoint 2 (`SIGN-SCREEN-01` + `TREND-BP/SUGAR`) creates an `18–22` item Sunday cliff (and back-to-back comeback marathons after absences + Day-3 `GATE` collision), while clustering multiple optional private cards together on shared phones.
2. **Misplaced `24h` Items in `7d`/`14d` Sections & `"Past 7 Days"` Band Validity (`J5, J7`):** `ACT-SLEEP-02` (`last night`), `ACT-HYG-02` (`yesterday`), `ACT-HEAT-02` (`today`), and `ACT-SLEEP-04` (`last night`, weekly `≥28w` pregnancy risk) sat inside `7d`/`14d` sections; `"past 7 days"` rewording on `ACT-FOOD-02/05`, `ACT-SIT-01`, `ACT-HYG-01` breaks 1-day option bands unless phrased *"on a typical day in the past 7 days"* (or spot-checked as `"Yesterday"`).
3. **Database Schema & Stealth-Skip Infinite Loop (`J6`):** `user_answers.option_id` is currently `NOT NULL` and `questions` lacks `code` — without extending `user_answers` (`nullable option_id`, `answer_payload`, `answer_status`) and `questions.code`, numeric steppers, `null` unknowns, `90d` `"no machine"`, and skipped Checkpoints cannot persist (and stealth-skipping an entire Checkpoint re-triggers it forever).
4. **Shared-Phone `localStorage` Leak & Unshielded `GATE-PREG-01` / `ACT-PAIN-02` Gating (`J3, J4`):** Saving sensitive answers (`ACT-TOB-02`, `ACT-ALC`, `MOOD`, `SIGN-SCREEN-01` opts `30–35`) in `localStorage` drafts leaks data to family on shared phones; `GATE-PREG-01` (`60d` repeat) embarrasses 65+ women; `Option F+` accidentally gated `ACT-PAIN-02` (paracetamol) behind `ACT-PAIN-01` (NSAIDs).
5. **Morning Check-In `"Today"` Lockout, Autopilot Loops & `90d` Known-HTN/DM Pause (`J2, J3, J7`):** Asking `"Today"` habits at 8 AM collides with `UNIQUE(user_id, report_date)`; Step 1's `2` rotating cue icons risk narrowing attention; pre-filled `"Next"` and buried `ACT-DRINK-02` invite complacency; `90d` `"no cuff/meter"` pause is too long for *diagnosed* hypertension/diabetes (`needs monthly clinic check`), while `7`-day `"Building"` loses 3×/wk adults (`needs 3-day early pulse`), and `lb/inch` defaults + `🔊` offline audio practicality need clarity.

---

### Verbatim Judge Reports — Round 3

#### R3 Judge 1 — Older User in Myanmar (65+, Low Literacy, Basic Android)

````markdown
### Independent Judge Evaluation — Round 3
**Persona:** Older User in Myanmar, age 65+, basic phone skills, low literacy, small 360px Android phone (Burmese-first).

All 3 candidates benefit significantly from the Round 3 shared foundation (single calm Home CTA + red Unwell button, 1-card-per-screen `48px+` targets, `🔊` Burmese audio read-aloud, collapsed `ACT-DRINK-02`, steady pre-fill on `ACT-SLEEP-01`/`ACT-TOB-01`/`ACT-BETEL-01`, `"No machine/scale"` 90-day pause, and stealth in-flow private card). Remaining shared caveats across all 3 include the `60d` `"not pregnant"` re-confirm (`GATE-PREG-01` per `OQ07`, which is awkward for 65+ women), `SIGN-SCREEN-01`'s 30+ symptom options on a 360px screen, and 3-digit number input ergonomics for `TREND-BP-01`/`TREND-SUGAR-01`.

---

### 1. Candidate 1 (`Option F+`) — Guided Balanced Daily Flow
- **Clarity & tap ease (360px, eyesight, big buttons): 4/5**
  One card per screen, `48px+` buttons, Burmese audio (`🔊`), and collapsed drinks keep 360px tapping comfortable, and Home previews the calm ~2 min (~10 items) size. However, multi-part cards like `ACT-FOOD-01` (two steppers + examples) and Sunday's `SIGN-SCREEN-01` (30+ body options) still demand substantial scrolling/listening for older eyes.
- **Predictability & memory load: 3/5**
  The weekday length (~2–2.5 min) and Sunday sweep feel steady, so I know roughly how long it takes each day. However, Step 3 mixes `"past 7 days"` items (including Mon & Sat `ACT-FOOD-02`/`05` and auto-promoted `ACT-MED-01`/`ACT-PAIN-02`) directly behind `"today/last night"` Step 2 habits without a clear section-break screen, making it easy to confuse *today* vs *past 7 days*.
- **Fatigue tolerance on Day 14 & Weekends: 4/5**
  Keeping weekdays flat at `9–11` items and pausing Mon–Sat extras on Sunday prevents giant weekend pile-ups, and steady pre-fills help by Day 14. Still, repeating all `7–9` core items every day plus `1–2` extras starts to feel slightly long by Day 14, and Sunday `SIGN-SCREEN-01` remains heavy.
- **Confidence, privacy & dignity: 4/5**
  The clean Home screen (no `🔒` clutter), stealth private card (`[ ဖွင့်မည် ] / [ ကျော်မည် ]`), non-punishing `"Prefer not to answer"`, and grace streak preserve dignity. Confidence dips slightly when `ACT-FOOD-02`/`ACT-FOOD-05` reappear twice a week (Mon & Sat) asking `"past 7 days"`, making an elder wonder if Monday's answer was lost.
- **Total: 15/20**
- **Worst thing that could go wrong for me:** Because `"today"` daily core habits flow straight into `"past 7 days"` rotating items (like Mon/Sat `ACT-FOOD-05` ngapi/salt or promoted `ACT-MED-01`) with no clear visual divider, I lose track of the time window and report *today's* 1 meal of salt as my *whole week's* answer (or vice versa), skewing my blood-pressure/kidney feedback.

---

### 2. Candidate 2 (`Option BF`) — Adaptive Self-Healing 9-Card Cap Flow
- **Clarity & tap ease (360px, eyesight, big buttons): 4/5**
  Capping every weekday at `≤ 9` cards (`~1.5–2 min`) makes each session visually light and easy on stiff fingers on a 360px screen. Still, the 3 rotating slots can unexpectedly surface dense multi-part flows (like `TREND-BP-01` with its CDC guide, or `MOOD-PHQ/GAD`) right after quick daily taps.
- **Predictability & memory load: 2/5**
  Shifting 3 dynamic items every day breaks routine predictability for a 65+ low-literacy user: even daily anchors like `ACT-BETEL-01`, `ACT-TOB-01`, and `ACT-FOOD-04` vanish and reappear 3–4×/week. Worse, `"last 24 hours"` (`ACT-TOB-01`), `"today"` (`ACT-FOOD-04`), reworded `"past 7 days"` (`ACT-FOOD-02`/`05`/`SIT-01`/`HYG-01`), and `"past 2 weeks"` (`MOOD-*`) items mix inside the same 3-slot grab bag without window dividers.
- **Fatigue tolerance on Day 14 & Weekends: 4/5**
  The strict `≤ 9`-card cap (even on Sundays before optional `SIGN-*` drills) is the gentlest raw tap count, and dynamic bounce-back prevents a backlog wall if an elder misses 3–5 days. However, mental fatigue from constantly switching topics and time windows reduces comfort by Day 14.
- **Confidence, privacy & dignity: 3/5**
  Home stays private (no `"picked because you take BP medicine"` tags) and stealth private cards protect dignity. Yet the unpredictable daily rotation erodes trust for an older user (*"Why did it stop asking about my betel/cheroot yesterday and suddenly ask today?"*), and time-window slips lower confidence in the results.
- **Total: 13/20**
- **Worst thing that could go wrong for me:** After missing a few days, the 3 rotating slots serve a `"last 24 hours"` item, a `"past 7 days"` reworded food item, and a `"past 2 weeks"` mood item back-to-back with no divider — I misread the window, answer a 7-day question using today's intake, and feel confused about whether the app is keeping track of my regular daily habits.

---

### 3. Candidate 3 (`Option CF`) — Strict-Window Guided Daily Flow
- **Clarity & tap ease (360px, eyesight, big buttons): 4/5**
  On 5 days a week (`7–9` cards, `~1.5–2 min`), it is cleaner and shorter than `F+`, with the same `48px+` buttons, `🔊` audio, and collapsed drinks. On Checkpoint 2 + Part C days (`11–14` items, plus `SIGN-SCREEN-01` and multi-part `TREND-BP-01`/`SUGAR-01`), a single session becomes noticeably denser on a 360px screen.
- **Predictability & memory load: 5/5**
  This is the clearest mental model for a 65+ low-literacy user: 5 days a week ask *strictly* `"Today & Last Night"` (`24h`) with the exact same daily anchors, and the 2 Checkpoint days pause with an explicit Burmese visual + audio section divider (`"📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း..."` and `"Past 2 Weeks / Month"`). I always know what day-window I am answering for, and missed checkpoints roll gently to the next opened day without piling up together.
- **Fatigue tolerance on Day 14 & Weekends: 3/5**
  Five days a week feel effortless and sustainable on Day 14 (`~1.5–2 min` with steady pre-fills). However, Checkpoint 2 (Sunday) stacked with Part C (`≥14d`/`30d` items up to the `14`-item cap, right around Day 14) creates a heavy weekend peak (`11–14` items, `~3–3.5+ min` in practice for slower readers/listeners) alongside the long `SIGN-SCREEN-01` sweep.
- **Confidence, privacy & dignity: 4/5**
  Clear time-window separation means my answers accurately reflect my habits, which makes the resulting organ feedback feel trustworthy and respectful; stealth private cards and non-shaming options maintain dignity. The main minor friction is the shared `60d` `GATE-PREG-01` re-check for 65+ women and the jump from ~2 min to ~3.5 min on stacked Checkpoint 2 days.
- **Total: 16/20**
- **Worst thing that could go wrong for me:** On a Day 14 weekend (Checkpoint 2 + Part C), a 65+ user with diabetes and high blood pressure expecting the usual 2-minute check-in hits the `14`-item ceiling combining `SIGN-SCREEN-01` (30+ options) + `TREND-BP-01` + `TREND-SUGAR-01` + `MOOD-*` + `TREND-WEIGHT-01`, gets eye fatigue, and quits halfway before completing the weekly safety check.

---

### Final Ranking
1. **1st: `Option CF` (16/20)** — Strict-Window Guided Daily Flow
2. **2nd: `Option F+` (15/20)** — Guided Balanced Daily Flow
3. **3rd: `Option BF` (13/20)** — Adaptive Self-Healing 9-Card Cap Flow

### Explicit Verdict on #1 Pick (`Option CF`)
**Are there ANY serious unaddressed usability/accessibility problems left? YES.**
Even though `Option CF` is the clearest and safest structure overall, allowing **Part C (`Past 2 Weeks / Month`: `MOOD-PHQ/GAD`, `TREND-WEIGHT-01`, `TREND-WAIST-01`, `ACT-SLEEP-03`) to stack onto Checkpoint 2 (`SIGN-SCREEN-01` + `TREND-BP-01` + `TREND-SUGAR-01`) up to `14` items** creates a serious weekend/Day-14 fatigue cliff on a 360px screen for a 65+ user with low literacy (a 14-item session containing multi-part `TREND-*` screens and 30+ `SIGN-SCREEN-01` options takes far longer than 3.5 minutes with `🔊` audio and risks mid-session drop-off during the weekly safety sweep). Additionally, across the shared foundation, re-asking `GATE-PREG-01` every 60 days for 65+ women and unspecified `3-digit` stepper/input ergonomics for `TREND-BP-01`/`TREND-SUGAR-01` on 360px remain rough edges for elders.

### One Concrete Small Refinement for `Option CF`
**Never stack `Part C` (`Past 2 Weeks / Month`: `MOOD-*`, `TREND-WEIGHT/WAIST`, `ACT-SLEEP-03`, `ACT-TOB-02`) onto Checkpoint 2 (`SIGN-SCREEN-01` day); attach Part C items only onto Checkpoint 1 or a light Part-A-only day (with a strict `≤ 11`-item ceiling on every session)** so a 65+ user's weekly symptom check never collides with monthly/biweekly measurements.
````

---

#### R3 Judge 2 — Busy Working Adult in Myanmar (Retention)

````markdown
## Round 3 Retention Judge Report
**Persona:** Busy Working Adult in Myanmar (forgets easily, gets bored fast; retention specialist)

*(Note: All 3 candidates benefit significantly from the shared Round 3 foundation—single Home Start button + red Unwell CTA, smart pre-fill on steady habits, collapsed `ACT-DRINK-02`, Day-1 Starting Snapshot, Grace Streak, 3-day auto-paused reminders, and offline localStorage drafts. Scores below reflect how each candidate's scheduling model affects Day-14+ retention.)*

---

### 1. Option F+ — Guided Balanced Daily Flow
- **1. Daily friction & speed (Day 14 fatigue after work): 3/5**
  Flat `9–11` questions (`~2–2.5 min` Mon–Sat, `~2.5–3 min` Sun) avoids big surprises, but keeping `7–9` core items every night (including `ACT-FOOD-04` and tapping through pre-filled `ACT-TOB-01`/`ACT-BETEL-01`) feels repetitive and slightly heavy after a long workday by Day 14.
- **2. Streak motivation, variety & Day-1 / ongoing payoff: 3/5**
  Day-1 Snapshot, ↑↓ organ deltas, and Grace Streak provide solid feedback, and Mon–Sat adds 1–2 themed extras. However, ~80% of every session is identical, and repeating `ACT-FOOD-02` & `ACT-FOOD-05` twice a week (Mon & Sat) gets stale quickly.
- **3. Resilience after missing 3–4 days (no catch-up guilt): 3/5**
  Zero backlog dump (`max 2` extras preserved) and Grace Streak prevent catch-up guilt, and clinical safety items (`ACT-MED-01`, `ACT-PAIN-02`, `TREND-BP/SUGAR`) self-heal on return. However, missed *non-clinical* Mon–Sat habits (`ACT-ALC`, `ACT-HYG`, `ACT-MOVE-02`, `ACT-FOOD-06/07`, `ACT-SIT-01`) are simply dropped until the following week.
- **4. Weekly/monthly completion consistency: 3/5**
  Steady daily duration helps routine users, but fixed weekday binding clashes with real-world working-adult schedules—consistently busy Thu/Fri users perpetually miss alcohol, hygiene, fish/fermented food, and active-travel tracking.
- **Total:** **12/20**
- **Worst retention failure:** **Weekday-locked blind spots + core monotony**—missing the same late-week days drops non-clinical topics for entire weeks while `7–9` static daily items breed Day-14 boredom.

---

### 2. Option BF — Adaptive Self-Healing 9-Card Cap Flow
- **1. Daily friction & speed (Day 14 fatigue after work): 4/5**
  Strict `≤ 9` card hard ceiling (`~1.5–2 min` Mon–Sat, `~2.5 min` Sun) and trimming the fixed core down to `5` Sacred Core items make this the fastest, lowest-friction after-work lift. Only minor drag is mental context-switching when `24h` and `7d`-phrased rotating cards mix without a visual divider.
- **2. Streak motivation, variety & Day-1 / ongoing payoff: 4/5**
  Highest day-to-day novelty (`3` of `9` cards dynamically rotate every session), paired with Day-1 Snapshot, ↑↓ deltas, and Grace Streak. Loses 1 point because moving `"now"` `ACT-TOB-01`, `ACT-BETEL-01`, and `ACT-FOOD-04` into the 3-slot pool (`3–4×/week`) weakens immediate daily cause-and-effect payoff for smokers and betel chewers.
- **3. Resilience after missing 3–4 days (no catch-up guilt): 5/5**
  Best comeback UX by far: returning after 3–4 missed days is *still* strictly `≤ 9` cards (`~1.5–2 min`) with zero catch-up penalty, auto-paused reminders, and stateless `due_ratio` automatically floating the most overdue clinical and lifestyle items regardless of which weekday you return.
- **4. Weekly/monthly completion consistency: 4/5**
  Sub-2-minute daily cap lowers evening avoidance, and `due_ratio` ensures irregular 3–4×/week users actually cover all 68 topics across weekdays and weekends over a month. Minor risk: shifting card order and unlabelled `24h` vs `7d` wording switches can cause mild misread/skip fatigue when tired.
- **Total:** **17/20**
- **Worst retention failure:** **Daily core repetition + rotated-out smoking/betel salience**—the 5 Sacred Core items still repeat every visit, while rotating `ACT-TOB-01`/`ACT-BETEL-01`/`ACT-FOOD-04` out weakens daily self-monitoring on high-frequency habits and blends `24h`/`7d` timeframes without a divider.

---

### 3. Option CF — Strict-Window Guided Daily Flow
- **1. Daily friction & speed (Day 14 fatigue after work): 3/5**
  Five days/week are fast (`7–9` pure `24h` items, `~1.5–2 min`), but the `2` weekly Checkpoint days—especially with Part C biweekly/monthly items—spike to `11–14` items (`~2.5–3.5 min`), creating a heavy after-work barrier.
- **2. Streak motivation, variety & Day-1 / ongoing payoff: 3/5**
  Pure `24h` anchors (`TOB-01`, `BETEL-01`, `FOOD-04`) deliver clean daily organ deltas and crisp weekly milestones, but `5` consecutive days of **100% identical core questions** with zero rotating variety causes rapid Day-14 boredom.
- **3. Resilience after missing 3–4 days (no catch-up guilt): 2/5**
  Even though both Checkpoints won't stack on the same day, auto-rolling a missed Checkpoint onto the user's **very first comeback session** ambushes a returning adult with `11–14` cards (`~3–3.5 min`)—followed immediately by the other Checkpoint the next day. That feels like catch-up punishment and triggers mid-flow abandonment.
- **4. Weekly/monthly completion consistency: 3/5**
  Auto-roll prevents missed weekly coverage if users push through, but seeing `11–14` items (`~3–3.5 min`) on Home triggers `"I'll do it tomorrow"` postponement, creating a persistent Checkpoint wall.
- **Total:** **11/20**
- **Worst retention failure:** **Return-day Checkpoint cliff + 5-day monotony**—missing 3–4 days triggers back-to-back `11–14` card comeback sessions while normal weekdays offer zero question variety.

---

### Final Ranking
1. **1st: Option BF (17/20)** — Clear winner for forgetful, fast-bored working adults: tightest weekday cap (`≤ 9` cards / `~1.5–2 min`), highest daily variety, and guilt-free recovery after 3–4 missed days.
2. **2nd: Option F+ (12/20)** — Predictable duration without Checkpoint spikes, but weekday-locked non-clinical slots and a heavy `7–9` static core drag down retention.
3. **3rd: Option CF (11/20)** — Best scientific window purity, but 5 identical days/week and `11–14` card auto-rolled comeback sessions create serious retention friction.

---

### Verdict on #1 Pick (`Option BF`)
**Are there ANY serious unaddressed retention problems left? YES.**

**Reason:** Even with `Option BF`'s strict `≤ 9` cap, a forgetful adult who checks in ~3×/week faces a **Week-1/Week-2 payoff valley**: the 7-day trend bar remains stuck on `"Building (X of 7 active days)"` for **14–18 calendar days** before unlocking their organ habit baseline, while every session still opens with the exact same `5` Sacred Core items (`SLEEP-01`, `DRINK-01/02`, `FOOD-01`, `FOOD-03`, `MOVE-01`). Waiting 2+ weeks for multi-day trend payoff while repeating identical core food/drink cards drives churn around Day 10–14—compounded slightly by unlabelled `24h` vs `7d` switches in the 3 rotating slots.

**One Concrete Small Refinement:**
Add an **early `"3-Day Habit Pulse"` mini-trend preview in Step 4** (unlocking after just `3` active check-ins—showing initial multi-day direction on core sleep/water/food/movement while clearly noting the full 30-day baseline finishes at `7` active days), so inconsistent busy users get tangible multi-day trend payoff inside Week 1 instead of churning during a 2-week `"Building..."` wait.
````

---

#### R3 Judge 3 — Medical Safety Reviewer

````markdown
## Round 3 Medical Safety Review — Independent Judging Report

*(Basis: `docs/superpowers/specs/2026-12-02-question-delivery-candidates-r3.md`, `CLAUDE.md`, `docs/PROJECT_OVERVIEW.md` §2, `docs/research/check-in-questions.md`. Focused on whether the delivery schedules introduce missed/delayed warnings, false reassurance, or unsafe fallbacks.)*

---

### Candidate 1: `Option F+` (Guided Balanced Daily Flow)

- **1. Acute & emergency detection speed:** **4 / 5**
  - Home has a persistent red unwell CTA + unbypassable Step 1 safety check + immediate emergency screens (`192` / nearest hospital).
  - *Gap:* Weekly `SIGN-SCREEN-01` (37-sign sweep) is fixed to **Sunday** (`line 52, 59`). Unlike missed Tue/Wed/TREND safety items (`line 70`), `F+` specifies no Monday rollover if Sunday is skipped, leaving subacute alarms unprompted on Mon–Sat unless the user notices something "unusual" on the blank 1-tap screen.
- **2. Quiet/progressive red-flag & adherence capture (`ACT-MED`, `ACT-PAIN-02`, `TREND-BP`, `SIGN-*`):** **3 / 5**
  - Keeps daily core strong (`7–9` items) and promotes missed `ACT-MED-01`, `ACT-PAIN-02`, `TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02` ahead of food/hygiene items.
  - *Blind spots:*
    1. **Dangerous `ACT-PAIN-02` gating (`line 64`):** Lists `ACT-PAIN-01, ACT-PAIN-02 (if took painkillers)` on Wed. In the bank (`check-in-questions.md` lines 688, 747), paracetamol (`ACT-PAIN-02`) is asked of **everyone** independently of NSAIDs (`ACT-PAIN-01`) because pregnant users, dengue/fever patients, and ulcer/CKD patients take paracetamol *instead* of NSAIDs. Gating `ACT-PAIN-02` behind `ACT-PAIN-01 > 0` misses paracetamol overdose (`>8 × 500 mg/day` → `urgent, today`).
    2. **Cap/slot collision (`lines 62–70`):** Mon (3), Wed (3), Thu (4), Fri (3), Sat (3) already exceed `max 2 extras`, and bumping `ACT-CAF-01` **daily** when `ACT-SLEEP-02` shows sleep issues (`line 64`) consumes 1 of the 2 extra slots every day, delaying multi-item safety catch-up (`TREND-*` + `ACT-MED-01`) across several sessions.
    3. **Pregnancy stillbirth tip downgraded (`line 68`):** `ACT-SLEEP-04` (`≥28w` side-sleeping) is scheduled **monthly** instead of weekly (`check-in-questions.md` line 119).
- **3. Open-sign follow-up & back-off safety:** **4 / 5**
  - Step 1 surfaces `user_open_signs` (`SIGN-FEVER-01` daily + 3d post-fever; non-fever weekly/monthly) ahead of habits with `[ Still there ]`, `[ It went away ✓ ]`, `[ Already saw a doctor ]`, backing off after 3 unresolved non-fever checks.
  - *Gap:* Shared risk that `[ Still there ]` without re-asking duration/new red flags fails to escalate progressing signs (e.g., cough crossing 2 weeks, mouth ulcer crossing 3 weeks, fever dengue signs, leg swelling + clot signs), and missed-Sunday `SIGN-SCREEN-01` weakens the post-backoff safety net.
- **4. `GATE-*` fallback safety & silence/skip honesty:** **4 / 5**
  - Day 1 safety trio (`GATE-PREG-01`, `GATE-MED-01`, `GATE-DIAB-01`) + Day 2/3 gates, conservative `"unknown"` cautions until resolved, stealth private card with no Home `🔒` and no skip cooldowns, explicit `null` exclusion (`<3` inputs → `"Not enough info yet"`).
  - *Minor gap:* Unclear whether Day 2/3 gates trigger by active session vs calendar day, and `90d` `"no cuff/meter"` pause (`line 29`) is slightly long for diagnosed HTN/DM users.

- **Total: `15 / 20`**
- **Worst safety failure:** Gating `ACT-PAIN-02` (`"if took painkillers"`) behind Wed `ACT-PAIN-01` (NSAIDs), risking missed paracetamol liver-toxicity warnings (`urgent, today`) in non-NSAID users, alongside `max 2` slot crowding (daily `ACT-CAF-01` bump + 3–4 weekday items), monthly `ACT-SLEEP-04`, and no missed-Sunday `SIGN-SCREEN-01` rollover.

---

### Candidate 2: `Option BF` (Adaptive Self-Healing 9-Card Cap Flow)

- **1. Acute & emergency detection speed:** **4 / 5**
  - Identical Home Red Unwell button + unbypassable Step 1 Safety check + immediate emergency screens.
  - *Gap:* `SIGN-SCREEN-01` is pinned only to **Sunday** (`line 88`) and is absent from the Mon–Sat 3-slot pool (`line 87`). Users who skip Sundays miss the full 37-sign screen indefinitely.
- **2. Quiet/progressive red-flag & adherence capture (`ACT-MED`, `ACT-PAIN-02`, `TREND-BP`, `SIGN-*`):** **2 / 5**
  - *Severe scheduling starvation/delay bug:* `BF` moves daily items (`ACT-FOOD-04`, `ACT-TOB-01`, `ACT-BETEL-01`, `ACT-HEAT-01`, `ACT-CAF-01`) out of the core into a strict **`3`-slot/day (`18`/wk) pool** alongside ~27 weekly/monthly/6-monthly items (`ACT-*`, `TREND-*`, paired `MOOD-*` taking 2 slots, `SIGN-SUGAR-02`), ranked by `due_ratio = (today - last_answered) / cadence_days` (`×1.5` for clinical safety items, `line 84, 87`).
  - Mathematically, short-cadence items (`cadence_days = 1–3`) hit `due_ratio = 2.0–3.0` every 2–3 days and **outscore** `7d` safety items (`ACT-MED-01`, `ACT-PAIN-02`, `TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02`, which only reach `1.0 × 1.5 = 1.5` on Day 7)! Monthly/6-monthly items (`ACT-SLEEP-03` sleep apnoea, `TREND-WEIGHT-01`, `TREND-SUGAR-02` HbA1c, `ACT-SLEEP-04` late pregnancy) face severe delay or permanent starvation in multi-condition users.
  - Also cuts daily smoking/betel monitoring to `3–4×/wk` (`line 97`), gives `ACT-PAIN-01` (NSAID bleeding/kidney/pregnancy harm) no `×1.5` priority, and creates an unpredictable daily sequence for `65+` elders.
- **3. Open-sign follow-up & back-off safety:** **4 / 5**
  - Step 1 `user_open_signs` runs before the 9-card habit flow; same shared `[ Still there ]` escalation gap and Sunday-only `SIGN-SCREEN-01` backstop vulnerability if Sundays are skipped.
- **4. `GATE-*` fallback safety & silence/skip honesty:** **4 / 5**
  - Day 1 safety trio + Snapshot, conservative `"unknown"` fallbacks, `0` penalty on skips (`line 87`), and zero clinical-tag leakage on Home (`line 89`).
  - *Minor gap:* Placing Days 2–3 `GATE-*` items inside the `3`-slot pool (`line 87`) makes them compete for limited slots with `ACT-MED-01`/`TREND-*` when attendance is erratic (and one-time gates have no `cadence_days`).

- **Total: `14 / 20`**
- **Worst safety failure:** Priority-queue starvation inside the strict `3`-slot / `9`-card daily cap: `(today - last_answered) / cadence_days` allows short-cadence habits (`ACT-FOOD-04`, `ACT-TOB-01`, `ACT-BETEL-01`, `ACT-HEAT-01`) to accumulate `due_ratio ≥ 2.0` in 2–3 days and repeatedly outrank `7d` safety items (`ACT-MED-01`, `TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02`, `ACT-PAIN-02` at `1.5`), while starving `30d–180d` items (`ACT-SLEEP-03`, `TREND-WEIGHT-01`, `TREND-SUGAR-02`) and leaving `SIGN-SCREEN-01` unrecovered if Sunday is missed.

---

### Candidate 3: `Option CF` (Strict-Window Guided Daily Flow)

- **1. Acute & emergency detection speed:** **5 / 5**
  - Persistent red unwell CTA + unbypassable Step 1 Safety check + immediate emergency screens.
  - Crucial advantage: Checkpoint 2 (`SIGN-SCREEN-01`) **auto-rolls to the very next app open if missed** (`line 110, 117`), so users who never open on Sundays still reliably get the full 37-sign body sweep every active week.
- **2. Quiet/progressive red-flag & adherence capture (`ACT-MED`, `ACT-PAIN-02`, `TREND-BP`, `SIGN-*`):** **4 / 5**
  - Preserves pure `24h` daily anchors (`7–9` items, including `ACT-FOOD-04`, `"now"` `ACT-TOB-01/BETEL-01`, `ACT-HEAT-01`, conditional `ACT-CAF-01`) without crowding weekly clinical items.
  - Checkpoint 1 (~Day 3/Wed) cleanly captures `ACT-MED-01` and both `ACT-PAIN-01/02` (un-gated, asked of everyone), and Checkpoint 2 (~Day 7/Sun) captures `SIGN-SCREEN-01`, `TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02` — both auto-rolling on missed days.
  - *Gaps:*
    1. **Unspecified `≤ 14`-item cap truncation on Checkpoint 2 (`line 113`):** For a diabetic hypertensive user, Part A (`7–9` items) + Checkpoint 2 (`10–11` items, *before* Part C `MOOD-*` / `TREND-WEIGHT-01` / `TREND-SUGAR-02`) already hits `17–20` items. Without explicit clinical priority rules, a hard `≤ 14` cap could silently defer `TREND-BP-01`, `TREND-SUGAR-01`, or `SIGN-SUGAR-02`.
    2. **`ACT-SLEEP-04` (`≥28w` pregnancy) & `ACT-HEAT-02` placement (`line 113`):** `ACT-SLEEP-04` is placed in biweekly/monthly `Part C` instead of weekly (despite third-trimester stillbirth risk), and `ACT-HEAT-02` (`"Today"` sun protection) sits under `Part C ("Past 2 Weeks / Month")`.
- **3. Open-sign follow-up & back-off safety:** **4 / 5**
  - Step 1 `user_open_signs` (`SIGN-FEVER-01` daily + 3d post-fever; non-fever weekly/monthly, 3-check backoff) + Checkpoint 2 auto-roll provides the strongest weekly safety backstop among the 3 candidates.
  - *Shared gap:* `[ Still there ]` lacks an explicit duration/worsening re-check before backing off after 3 unresolved checks (e.g., cough crossing 2 weeks, ulcer crossing 3 weeks, fever dengue danger signs, leg swelling + clot signs).
- **4. `GATE-*` fallback safety & silence/skip honesty:** **5 / 5**
  - Day 1 safety trio + Snapshot, Days 2–3 gates before Checkpoint 1, conservative `"unknown"` fallbacks, stealth private card without Home `🔒` or skip cooldowns, honest `null` handling (`<3` informative inputs → `"Not enough info yet"`), plus strict `24h` vs `7d` vs `14d/30d` visual headers that prevent elders from misreporting 7-day adherence/painkiller doses as "today".

- **Total: `18 / 20`**
- **Worst safety failure:** Unspecified truncation priority under the `≤ 14`-item cap (`line 113`) when Checkpoint 2 (`SIGN-SCREEN-01` + `TREND-BP-01` + `TREND-SUGAR-01` + `SIGN-SUGAR-02` + `7 ACT-*`) overlaps with `Part C` for multi-condition users (risking silent deferral of `TREND-*`/`SIGN-SUGAR-02`), plus placing late-pregnancy `ACT-SLEEP-04` in biweekly/monthly `Part C` instead of weekly.

---

### Final Ranking & Verdict

1. **1st: `Option CF` — `18 / 20`** (`5 + 4 + 4 + 5`)
2. **2nd: `Option F+` — `15 / 20`** (`4 + 3 + 4 + 4`)
3. **3rd: `Option BF` — `14 / 20`** (`4 + 2 + 4 + 4`)

#### Explicit Verdict on #1 Pick (`Option CF`)
**Are there ANY serious unaddressed medical safety problems left in the delivery design? YES.**
- **Reason:** Two concrete delivery-level gaps remain:
  1. **`CF`-specific cap overflow (`line 113`):** Part A (`7–9`) + Checkpoint 2 (`10–11`) already exceeds `14` items for a diabetic/hypertensive user before `Part C` even loads, with no rule guaranteeing that `SIGN-SCREEN-01`, `TREND-BP-01`, `TREND-SUGAR-01`, and `SIGN-SUGAR-02` are never bumped/dropped by the `≤ 14` cap (and `ACT-SLEEP-04` at `≥28w` pregnancy is placed in `Part C` biweekly/monthly rather than weekly).
  2. **Shared Step-1 open-sign escalation gap (`line 25`):** `[ Still there ]` on `user_open_signs` does not specify re-running the parent `SIGN-*` duration/new-symptom check (cough ≥2w, mouth ulcer ≥3w, post-fever dengue red flags, swelling + clot signs) before backing off after 3 unresolved checks. (Also note the shared `90d` pause on `"No cuff/meter"` is long for users with *known* HTN/DM unless prompted earlier for clinic readings.)

#### One Concrete Small Refinement
- **Pin clinical safety items at the top of `CF`'s Checkpoint 2 & rebalance routine `ACT-*` items:** Move `ACT-FOOD-06`, `ACT-FOOD-07`, and `ACT-HYG-02` from Checkpoint 2 into Checkpoint 1 (or light Mon/Fri slots), move `ACT-SLEEP-04` (`≥28w` pregnancy) into weekly Checkpoint 1/2, and explicitly exempt **`SIGN-SCREEN-01`, `TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02`, and `ACT-MED-01`** from ever being deferred by the `≤ 14`-item cap (so only `Part C` or low-acuity `ACT-*` items roll to the next open, while Step 1 `[ Still there ]` re-opens the parent `SIGN-*` duration/new-symptom mini-check before counting toward back-off).
````

---

#### R3 Judge 4 — Burmese Language, Culture, Shared-Phone Privacy & Low-Connectivity Reviewer

````markdown
### Round 3 Judge Evaluation — Burmese Language, Culture, Shared-Phone Privacy & Low-Connectivity Reviewer

---

#### 1. `Option F+` — Guided Balanced Daily Flow — **15 / 20**
* **1. Shared household phone privacy & zero shoulder-surfing stigma:** **4 / 5**
  * Clean Home (`1` Start CTA + Red Unwell, no `🔒` badge, no `"Picked because you take BP medicine"` tags) and in-flow neutral `[ ဖွင့်မည် ] / [ ကျော်မည် ]` optional card for `ACT-TOB-02`, `ACT-ALC-01/02`, `MOOD-*`, and `SIGN-SCREEN-01` opts `30–35`.
  * *Gaps:* Fixed `Thu` (`ACT-ALC`) and `Sun` (`SIGN-SCREEN-01`) slots make sensitive days predictable on a shared phone; daily `"now"` `ACT-TOB-01`/`ACT-BETEL-01` sit in the unshielded daily core; `GATE-PREG-01` (Day 1) & `GATE-ALC-01` (Day 3) sit outside the optional shield; per-card `localStorage` drafts are not wiped/exempted for sensitive steps on shared devices.
* **2. Respectful plain Burmese tone & cultural fit:** **3 / 5**
  * Warm respectful greeting (`"🌿 မင်္ဂလာပါ ဦးမောင်"`), calm `2–2.5m` rhythm well suited to `65+` elders, culturally accurate local items (`ထန်းရည်`, `ငပိရည်`, `လက်ဖက်ရည်`, `ကွမ်းယာ`).
  * *Gaps:* Home subtitle mixes English into Burmese (`"၅/၇ ရက် Active"`), and Step 3 blends `"past 7 days"` items (`ACT-FOOD-02/05`, `ACT-SIT-01`, `ACT-HYG-01`) into a `"Today"` card flow without a Burmese section divider—even repeating `ACT-FOOD-02`/`ACT-FOOD-05` twice a week (`Mon` & `Sat`) with `"past 7 days"` phrasing, which confuses `65+` elders. Plus shared bank gaps (`68` Burmese texts unchecked; piloted Burmese GAD-2 had `alpha 0.36` per `S092`; `GATE-PREG-01` asked of all women 18+ incl. `65+` every `60d`).
* **3. Cheap Android & patchy 3G/4G resilience:** **4 / 5**
  * Single compact `GET /api/check-in/today` JSON bundle, `360px` safe `48px+` targets, offline `localStorage` draft + submit queue, deterministic `OrganScoreService` + OpenRouter template fallback, flat `9–11` Q load (`max 2` extras/day), and overdue safety promotion after missed days.
  * *Gaps:* `🔊` Burmese read-aloud on every card is unaddressed for budget Androids (offline `my-MM` TTS rarely exists natively; audio streaming fails on patchy 3G/offline), and non-clinical missed weekday slots wait a full week.
* **4. Honest consent & non-coercive sensitive prompts (`OQ02`/`OQ03`):** **4 / 5**
  * Neutral `[ ဖွင့်မည် ] / [ ကျော်မည် ]` card avoids false `"stays private/encrypted"` promises on illegal vaping (`ACT-TOB-02`, banned in Myanmar since 18 Feb 2026 per `OQ03`), shows `OQ02` helpline neutrally without clinical codes, and treats `"Prefer not to answer"` as `null` with zero penalty or multi-week safety suppression.
  * *Gaps:* `GATE-PREG-01`/`GATE-ALC-01` lack the optional shield; `check-in-questions.md` `closed lock` icons on `"Prefer not to answer"` (`ACT-TOB-02`, `MOOD-*`, `SIGN-SCREEN-01` opt 36) visually hint at confidentiality guarantees before production encryption/shared-phone protections are verified; `OQ02` (Jue Jue's Safe Space via Facebook Messenger → Telegram callback) and `192` remain unconfirmed and vulnerable to Myanmar social-app throttling.
* **Worst cultural/privacy failure:** Mixing `"Today"` and `"past 7 days"` questions (including repeating `ACT-FOOD-02`/`ACT-FOOD-05` on `Mon` & `Sat` as `"past 7 days"`) without a clear Burmese section divider—compounded by English code-switching (`"၅/၇ ရက် Active"`) on Home and unencrypted `localStorage` drafts on shared household phones.

---

#### 2. `Option BF` — Adaptive Self-Healing 9-Card Cap Flow — **14 / 20**
* **1. Shared household phone privacy & zero shoulder-surfing stigma:** **4 / 5**
  * Strongest anti-predictability: sensitive items rotate dynamically rather than landing on fixed weekdays (`Thu`/`Sun`), Home shows only neutral `"၃ ခု ထပ်မံ စစ်ဆေးပါမည်"` (no `🔒`, no condition tags), and the strict `≤9`-card cap (`~1.5–2m`) minimizes open-screen shoulder-surfing time.
  * *Gaps:* Shares the `localStorage` draft leak and unshielded Day 1–3 `GATE-PREG-01`/`GATE-ALC-01`; after multi-day absences, top `due_ratio` slots can queue multiple sensitive optional cards in one short session.
* **2. Respectful plain Burmese tone & cultural fit:** **3 / 5**
  * Pure Burmese Home progress label (`"၃ ခု ထပ်မံ စစ်ဆေးပါမည်"`—no `"Active"` English word!).
  * *Gaps:* Shifting 3 rotating topics daily is unpredictable for `65+` elders; blending `"last night"`, `"today"`, and reworded `"past 7 days"` items inside a flat 9-card stream *without* visual time-window dividers causes recall confusion; and reducing `"now"` `ACT-TOB-01`/`ACT-BETEL-01` + `ACT-FOOD-04` to `3–4×/week` weakens daily awareness of Myanmar's most prevalent habits (`58.9%` male betel use).
* **3. Cheap Android & patchy 3G/4G resilience:** **4 / 5**
  * Best low-data/low-RAM footprint of the 3 (`≤9` cards even on Sundays) and strongest automatic `due_ratio` bounce-back after 3–5 day 3G blackouts. Still loses 1 point for the unaddressed `🔊` Burmese TTS / `SIGN-SCREEN-01` picture bundle weight on budget Androids.
* **4. Honest consent & non-coercive sensitive prompts (`OQ02`/`OQ03`):** **3 / 5**
  * Same honest `OQ03` optional card and `OQ02` neutral helpline as `F+`, **but** `due_ratio = (today - last_answered_local_date) / cadence_days` paired with `"stores nothing"` (`null`) on skips and `"0 weight penalty on skips"` risks keeping `due_ratio >= 1.0` after a user taps `[ ကျော်မည် ]` / `"Prefer not to answer"`—meaning `ACT-TOB-02`, `ACT-ALC`, or `MOOD-*` could resurface the very next day, feeling subtly coercive unless a separate `last_skipped_date` cooldown is enforced.
* **Worst cultural/privacy failure:** Shifting daily topics and blending `"today"` vs `"past 7 days"` items without section dividers disorients `65+` Burmese elders, while `due_ratio` scheduling risks re-prompting skipped sensitive items (`OQ02`/`OQ03`/`ACT-ALC`) on consecutive days when `"Prefer not to answer"` stores `null`.

---

#### 3. `Option CF` — Strict-Window Guided Daily Flow — **14 / 20**
* **1. Shared household phone privacy & zero shoulder-surfing stigma:** **3 / 5**
  * Same clean Home and neutral `[ ဖွင့်မည် ] / [ ကျော်မည် ]` cards.
  * *Gaps:* Checkpoint + Part C days stretch to `11–14` items (`~3–3.5 min`), increasing shared-phone shoulder-surfing exposure, AND cluster sensitive modules in a single sitting (`Checkpoint 1` `ACT-ALC-01/02` or `Checkpoint 2` `SIGN-SCREEN-01` 30-35 alongside `Part C` `MOOD-*` + `ACT-TOB-02`), producing conspicuous back-to-back optional/locked cards in front of onlookers. Same `localStorage` and Day 1–3 `GATE-*` gaps.
* **2. Respectful plain Burmese tone & cultural fit:** **4 / 5**
  * Best Burmese cultural & cognitive fit: clean visual dividers (`Part A` today/last night vs `Part B` `"📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း..."` vs `Part C` past 2 weeks/month) prevent window confusion for `65+` elders, keep 5 days/week ultra-short (`~1.5–2m`), preserve daily betel/tobacco/food continuity, and auto-roll missed Checkpoints cleanly. Only minor fatigue on `11–14` item Checkpoint+Part C days plus shared bank/Burmese validation gaps.
* **3. Cheap Android & patchy 3G/4G resilience:** **3 / 5**
  * Uses the single JSON payload + offline `localStorage` queue + OpenRouter fallback, and 5 days/week are super light. However, after a multi-day 3G outage, missed-Checkpoint auto-roll + `Part C` creates a `14`-item peak session (plus conditional `SIGN-*` / `ACT-ALC-02` / `ACT-PAIN-02` follow-ups), raising low-RAM fatigue and mid-flow drop-off risk before final submission—on top of the shared `🔊` TTS gap.
* **4. Honest consent & non-coercive sensitive prompts (`OQ02`/`OQ03`):** **4 / 5**
  * Clean `7d`/`14d`/`30d` non-nagging cadence when skipped, honest optional `OQ03` framing, neutral `OQ02` helpline. Slight deduction because `Part C` (`MOOD-*`, `ACT-TOB-02`) sits at the tail of the longest `11–14` item Checkpoint session when older/tired users face decision fatigue, plus shared `GATE-PREG-01`/`ALC-01` and `OQ02` Messenger/Telegram gaps.
* **Worst cultural/privacy failure:** Clustering `Checkpoint 1/2` (`ACT-ALC` or `SIGN-SCREEN-01` private signs `30–35`) with `Part C` (`MOOD-*` and `ACT-TOB-02`) into a `11–14` item (`~3.5 min`) session prolongs shared-phone exposure, stacks multiple `[ ဖွင့်မည် ] / [ ကျော်မည် ]` cards in front of family onlookers, and places sensitive consent decisions at the fatigued end of the longest session.

---

### Final Ranking
1. **1st: `Option F+`** (`15 / 20`) — Best overall balance for Myanmar elders, shared-phone privacy spread, low-RAM predictability, and non-nagging consent (`max 2` extras/day).
2. **2nd: `Option CF`** (`14 / 20`) — Best Burmese time-window clarity (`"📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း..."`) and skip cadence, ahead of `BF` despite tying on raw points because `CF` preserves elder predictability, daily betel/tobacco continuity, and non-nagging consent.
3. **3rd: `Option BF`** (`14 / 20`) — Best 3G/card-cap engineering (`≤9` cards), but weakest for `65+` Burmese elder predictability, daily habit continuity, and skip-loop coercion risk on `due_ratio`.

---

### Explicit Verdict on #1 Pick (`Option F+`)
**Are there ANY serious unaddressed cultural/privacy/connectivity problems left?**
**YES.** Three serious issues remain unaddressed in `Option F+` (shared across the R3 foundation and `F+`'s copy/schedule):
1. **Shared-phone `localStorage` privacy leak:** Saving per-card drafts in persistent `localStorage` exposes half-completed answers (`ACT-TOB-02` illegal vaping, `ACT-ALC`, `MOOD-*`, `SIGN-SCREEN-01` opts `30–35`, `GATE-PREG-01`) to the next family member who opens the app on a shared household phone.
2. **Cultural & Burmese-validation gaps:** Unshielded Day-1 `GATE-PREG-01` (`"Are you pregnant now?"` asked of all women 18+, including unmarried youth and `65+` elders, and re-confirmed every `60d` per `OQ07`) and Day-3 `GATE-ALC-01` risk family stigma; `F+` also mixes English `"Active"` into Home Burmese (`"၅/၇ ရက် Active"`), mixes `"past 7 days"` items into `"Today"` flows without a divider, and relies on unvalidated Burmese text (`S092` GAD-2 `alpha 0.36`, `OQ26`).
3. **Low-connectivity audio & helpline access:** `🔊` Burmese audio read-aloud on every card lacks a viable offline/low-data mechanism on budget Myanmar Androids (which generally lack offline `my-MM` TTS), and `OQ02` (Jue Jue's Safe Space via Facebook Messenger → Telegram callback) plus `192` remain unverified and vulnerable to Myanmar social-app throttling/VPN friction.

### One Concrete Small Refinement for `Option F+`
**Exempt all sensitive/optional steps (`ACT-TOB-02`, `ACT-ALC-01/02`, `MOOD-*`, `SIGN-SCREEN-01` opts `30–35`, and `GATE-PREG-01`/`GATE-ALC-01`) from `localStorage` draft persistence—holding them in volatile memory only and clearing them immediately on `[ ကျော်မည် ]` or completion—while wrapping `GATE-PREG-01` and `GATE-ALC-01` inside the same neutral `[ ဖွင့်မည် ] / [ ကျော်မည် ]` card (and replacing `"၅/၇ ရက် Active"` with pure Burmese `"၇ ရက်အတွင်း ၅ ရက် စစ်ဆေးပြီး"`).**
````

---

#### R3 Judge 5 — Data & Rule-Based Scoring Reviewer

````markdown
# Round 3 Independent Judging Report — Data & Rule-Based Scoring Reviewer

Based strictly on `docs/superpowers/specs/2026-12-02-question-delivery-candidates-r3.md`, `CLAUDE.md`, `docs/PROJECT_OVERVIEW.md` (§2), and `docs/research/check-in-questions.md`.

---

## Shared Bank Context (Applies to All 3 Candidates)
From `docs/research/check-in-questions.md`, all 3 candidates inherit structural organ asymmetries in the 68-item pool:
- **Sole lifestyle (`ACT-*`) links:** **Gall Bladder** relies solely on `ACT-FOOD-03` (pinned daily in all 3 candidates); **Muscles** relies solely on `ACT-MOVE-02` (weekly); **Skin** relies solely on `ACT-HEAT-02` (conditional on `ACT-HEAT-01` opts 2–4); **Bone (<65)** relies solely on `ACT-FOOD-05` (`ACT-MOVE-01/02` apply to Bone only at `65+`).
- **Zero-habit organs for sub-populations:** **Prostate** (all men) has 0 `ACT/TREND/MOOD` links (only `SIGN-URINE-01`); **Bladder** (non-smokers) and **Uterus** (non-pregnant, non-smoking women) have 0 `ACT/TREND/MOOD` links; **Liver** (non-smokers, non-drinkers) only receives weak indirect `ACT-DRINK-02` (sweet drinks) and `ACT-PAIN-02` (paracetamol overuse). Note also `ACT-FOOD-04` (sweet food) has `—` organ links (sugar context only).
- Therefore, scheduling integrity—preventing starvation of the remaining single-anchor habits (`ACT-MOVE-02`, `ACT-FOOD-05`, `ACT-HEAT-02`, `ACT-FOOD-07`, `MOOD-*`) and preserving strict time-window and denominator honesty—is decisive.

---

## Candidate Evaluations

### 1. Candidate 1 (`Option F+`) — Guided Balanced Daily Flow
- **16-organ coverage & month-over-month comparability:** **3 / 5**
  - Keeps 7–9 core daily habits (`ACT-SLEEP-01`, `ACT-DRINK-01/02`, `ACT-FOOD-01/03/04`, `ACT-MOVE-01`, `"now"` `ACT-TOB-01/BETEL-01`), giving solid daily baselines for Heart, Blood Vessels, Brain, Pancreas, Intestine, and Gall Bladder.
  - However, Mon/Wed/Thu/Fri/Sat already list **3–4 items each** against a stated **`max 2 extras/day`** cap + periodic items (`TREND-*`, `MOOD-*`, `ACT-SLEEP-03/04`, `ACT-HEAT-02`, `ACT-TOB-02`) + overdue clinical promotions (`ACT-MED-01`, `ACT-PAIN-02`, `TREND-BP/SUGAR`). Routine single-organ anchors (`ACT-MOVE-02` for Muscles on Fri, `ACT-FOOD-07` for Intestine on Thu, `ACT-HEAT-02` for Skin) risk repeated displacement, and fixed weekday slots break comparability if a user consistently misses a specific weekday.
- **Psychometric & time-window integrity:** **3 / 5**
  - Daily `24h` items are clean and `MOOD-PHQ-01 + GAD-01` stays paired at 14d.
  - **Window flaws:** (a) `ACT-FOOD-02` and `ACT-FOOD-05` run 2×/week on **Mon & Sat** (asymmetric 2d/5d intervals) with `"past 7 days"` wording, creating **overlapping/double-counted 7-day recall windows**; (b) `ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-SIT-01`, and `ACT-HYG-01` use single-day option thresholds in the bank (`1–3+ cups`, `1–3+ meals`, `<4h–8h+`, `every time`), which become invalid under `"past 7 days"` wording unless explicitly phrased as *"on a typical day"*; (c) `ACT-SLEEP-02` (`last night`) and `ACT-HYG-02` (`yesterday`) run 1×/week on fixed Wed/Fri, sampling a single night (Tue night) to gate `ACT-CAF-01` daily for a week.
- **Bias immunity:** **3 / 5**
  - Good anti-autopilot UX (smart pre-fill only on steady `SLEEP-01/TOB-01/BETEL-01`, collapsed `DRINK-02`, rotating safety cue icons, `90d/60d` relapse checks).
  - Suffers from **weekday confounding** (`ACT-ALC-01/02` permanently Thursday, `ACT-SLEEP-02` permanently Tuesday night, `ACT-FOOD-02/05` Mon & Sat) and **relapse/avoidance blindness** on unpromoted fixed-weekday items (`ACT-ALC-01`, `ACT-PAIN-01`, `ACT-MOVE-02` are omitted from the overdue promotion rule, so missing Thu/Fri loses a full week).
- **Clean `null`/skip handling & missed-day denominator honesty:** **3 / 5**
  - Excludes `null` (`"I don't know"`/`"Prefer not to answer"`) from denominators, enforces `<3` informative inputs/30d → `"Not enough info yet"`, and prorates `ACT-MOVE-01` only at `>=4/7` days.
  - Loses denominator clarity when `max 2` cap collisions silently defer routine items (conflating system deferral with missed days) and when `ACT-FOOD-02/05` produce two overlapping 7d observations per week.
- **Total: 12 / 20**
- **Worst data/scoring failure:** **Queue/cap collision + asymmetric overlapping `7d` windows** — Mon/Wed/Thu/Fri/Sat schedule 3–4 items against a `max 2 extras/day` cap + overdue safety promotions, starving routine single-organ habits (`ACT-MOVE-02`, `ACT-FOOD-07`), while `ACT-FOOD-02` and `ACT-FOOD-05` ask `"past 7 days"` twice a week at asymmetric `2d`/`5d` gaps (Mon & Sat), double-counting days and distorting single-day option bands.

---

### 2. Candidate 2 (`Option BF`) — Adaptive Self-Healing 9-Card Cap Flow
- **16-organ coverage & month-over-month comparability:** **2 / 5**
  - Pins only 5–6 items (`ACT-SLEEP-01`, `ACT-DRINK-01/02`, `ACT-FOOD-01`, `ACT-FOOD-03`, `ACT-MOVE-01`) and moves `ACT-FOOD-04`, `"now"` `ACT-TOB-01`, `"now"` `ACT-BETEL-01`, and `ACT-HEAT-01` into the 3-slot Mon–Sat pool (`18` slots/week total; Sunday has `0` routine slots).
  - **Severe slot starvation:** A multi-risk user (smoker, betel chewer, drinker, BP/diabetes, hot weather, sleep issues) demands ~26–35 rotating slots/week in an 18-slot budget. Because `due_ratio = elapsed / cadence_days` climbs 3.5–15× faster for `1–2d` items (`TOB-01`, `BETEL-01`, `FOOD-04`, `HEAT-01`, `CAF-01`) and `×1.5`-weighted safety items than for `7d/14d/30d` items, **weekly and monthly organ anchors (`ACT-MOVE-02` Muscles, `ACT-FOOD-05` Kidney/Stomach/Bone, `ACT-FOOD-07` Intestine, `ACT-HEAT-02` Skin, `MOOD-*` Brain) get starved below `<3` inputs/30d**, and month-over-month baselines shift whenever high-cadence triggers turn on/off.
- **Psychometric & time-window integrity:** **2 / 5**
  - Mixes `24h` (`ACT-TOB-01`, `ACT-BETEL-01`, `ACT-FOOD-04`, `ACT-SLEEP-02`, `ACT-CAF-01`, `ACT-HYG-02`), `7d` (`ACT-ALC`, `ACT-MED`, `ACT-PAIN`, `TREND-*`, `ACT-FOOD-02/05/06/07`, `ACT-SIT-01`, `ACT-HYG-01`), `14d` (`MOOD-*`), and `30d+` (`ACT-SLEEP-03`, `TREND-WAIST-01`) into **the exact same unheaded 3-slot pool**, creating high recall-window confusion for older users.
  - Rotating `ACT-TOB-01` and `ACT-BETEL-01` (`last 24 hours`) at irregular `2–4d` intervals invites extrapolation error if `24h` counts are treated as continuous daily exposure. Rewording `ACT-FOOD-02/05`, `ACT-SIT-01`, and `ACT-HYG-01` to `"past 7 days"` breaks their single-day option cutoffs unless reframed as typical-day averages. `MOOD-PHQ-01 + GAD-01` (2 items) risks splitting or chronic deferral when `<2` of the 3 rotating slots are free.
- **Bias immunity:** **4 / 5**
  - Strongest immunity to **weekday confounding** (`ACT-ALC`, `ACT-SLEEP-02`, `ACT-FOOD-05` rotate across all weekdays rather than locking to Thu/Tue/Mon) and fastest bounce-back after 3–5 missed days.
  - Weakened slightly by **selection/sampling bias** on `ACT-TOB-01/BETEL-01` (asked `3–4×/week` on shifting days instead of daily) and reduced predictability for `65+` users.
- **Clean `null`/skip handling & missed-day denominator honesty:** **3 / 5**
  - Clean `null` exclusion and `0` weight penalty on privacy skips (no punitive resurfacing).
  - However, missingness caused by **pool congestion** (`9`-card cap never scheduling `ACT-MOVE-02`/`MOOD`/`ACT-FOOD-07`) and **scheduled non-delivery days** (`TOB-01/BETEL-01` skipped on 3–4 days/week by design) must be cleanly separated from user skips/missed days so `OrganScoreService` does not misread system starvation as user non-compliance or false `"Not enough info yet"`.
- **Total: 11 / 20**
- **Worst data/scoring failure:** **3-slot pool starvation & unheaded window-mixing** — squeezing ~26–35 slots/week of demand into `18` Mon–Sat slots causes short-cadence (`1–2d`) and `×1.5` safety items to chronically starve weekly/monthly single-organ anchors (`ACT-MOVE-02` Muscles, `ACT-FOOD-05` Kidney/Stomach/Bone, `ACT-FOOD-07` Intestine, `MOOD-*` Brain), while mixing `24h`, `7d`, `14d`, and `30d` items without window headers and rotating `24h` tobacco/betel items at erratic intervals.

---

### 3. Candidate 3 (`Option CF`) — Strict-Window Guided Daily Flow
- **16-organ coverage & month-over-month comparability:** **4 / 5**
  - Keeps all 7–9 daily `24h` anchors (`ACT-SLEEP-01`, `ACT-DRINK-01/02`, `ACT-FOOD-01/03/04`, `ACT-MOVE-01`, `"now"` `ACT-TOB-01/BETEL-01`, `ACT-HEAT-01`) uninterrupted `7×/week` while auto-rolling weekly Checkpoints 1 & 2 ensure every weekly organ anchor (`ACT-MOVE-02` Muscles, `ACT-FOOD-05` Kidney/Stomach/Bone, `ACT-FOOD-07` Intestine, `ACT-ALC`, `TREND-BP/SUGAR`) hits ~4×/month (`>=3` informative inputs/30d) for consistent month-over-month trends.
  - **Gaps:** Placing `ACT-HEAT-02` (sole Skin habit, requires `ACT-HEAT-01` opts 2–4 *today*) in Part C (`14d/30d`) risks `<3` Skin inputs/month if Checkpoint days happen to be indoor/cool days; and stacking Part A (`9–11`) + Checkpoint 2 (`7–10`) + Part C (`2–5`) exceeds the stated `<= 14` item cap for multi-condition smokers without an explicit overflow rule.
- **Psychometric & time-window integrity:** **4 / 5**
  - Strongest architecture: separates `Part A` (`24h`), `Part B` Checkpoints 1 & 2 (`7d` with clear Burmese section divider `"📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း..."`), and `Part C` (`14d/30d+` divider, strictly pairing `MOOD-PHQ-01 + GAD-01` at `>=14d`), with auto-rolling Checkpoints preserving ~7d intervals.
  - **Remaining flaws:** (a) **Checkpoint 2 (`7d` header) still holds two `24h` items** (`ACT-SLEEP-02` `"last night"` and `ACT-HYG-02` `"yesterday"`), mixing `24h` inside `7d` and gating `ACT-CAF-01` for 7 days off 1 night's sleep; (b) **Part C (`14d/30d` header) holds two `today`/`last night` items** (`ACT-HEAT-02` `"today"`, `ACT-SLEEP-04` `"last night"`, which is also a weekly late-pregnancy `>=28w` safety check, not `14d/30d`); (c) `ACT-FOOD-02` in Checkpoint 2 is a `"today"` bank item (`1–3+ cups`) omitted from CF's `(7d phrasing)` note, and all 4 converted `"today"` items (`ACT-FOOD-02/05`, `ACT-SIT-01`, `ACT-HYG-01`) need *"typical day in the past 7 days"* wording to keep their sourced bands valid.
- **Bias immunity:** **4 / 5**
  - Daily `"now"` `ACT-TOB-01/BETEL-01` avoids partial-week selection bias; auto-rolling Checkpoints eliminate fixed-weekday lock-in after missed days; clear `24h` vs `7d` sections reduce elder cognitive autopilot.
  - Minor flaw: for 100%-adherent users, Checkpoint 2 stays on Day 7 (Sunday), causing `ACT-SLEEP-02` (`"last night"`) and `ACT-HYG-02` (`"yesterday"`) to sample **Saturday night every week** (weekend sleep/brushing confounding).
- **Clean `null`/skip handling & missed-day denominator honesty:** **4 / 5**
  - Cleanest denominator alignment across `24h` (`N/30`, `ACT-MOVE-01 >=4/7` prorated) and non-overlapping `~7d` Checkpoints; `"never dumping both Checkpoints on the same day"` avoids backlog distortion after multi-day absences and honestly triggers `"Not enough info yet"` when `<3` inputs occur in 30d.
  - Needs an explicit non-truncating carry-over rule when Checkpoint 2 + Part C hits the `<= 14` item cap.
- **Total: 16 / 20**
- **Worst data/scoring failure:** **Misfiled `24h`/`today` items inside `7d` (Checkpoint 2) and `14d/30d` (Part C) headers + unguarded `<= 14` cap overflow** — `ACT-SLEEP-02` (`last night`), `ACT-HYG-02` (`yesterday`), `ACT-HEAT-02` (`today`), and `ACT-SLEEP-04` (`last night`, weekly `>=28w` pregnancy safety) contradict CF's pure-window headers and under-sample sleep/skin/pregnancy, while multi-condition smokers on Checkpoint 2 + Part C exceed `14` items (`18–26` items) with no specified overflow behavior.

---

## Final Ranking
1. **1st: Option CF (16 / 20)** — Strict-Window Guided Daily Flow
2. **2nd: Option F+ (12 / 20)** — Guided Balanced Daily Flow
3. **3rd: Option BF (11 / 20)** — Adaptive Self-Healing 9-Card Cap Flow

---

## Explicit Verdict on #1 Pick (`Option CF`)

**Are there ANY serious unaddressed data/scoring problems left?**
**YES.** While `Option CF` is clearly the strongest candidate, four concrete data/scoring problems remain unaddressed in its current specification:
1. **Window & cadence misplacement of 4 items:** `ACT-SLEEP-02` (`last night`) and `ACT-HYG-02` (`yesterday`) sit under Checkpoint 2's `"Past 7 Days"` divider (confusing `24h` with `7d`, creating Saturday-night confounding for adherent users, and locking/unlocking `ACT-CAF-01` for a full week from 1 night); `ACT-HEAT-02` (`today`, triggered only after `ACT-HEAT-01` opt 2–4) and `ACT-SLEEP-04` (`last night`, weekly late-pregnancy safety) sit under Part C's `"Past 2 Weeks / Month"` divider (breaking window purity, slowing `ACT-SLEEP-04` to biweekly/monthly, and starving Skin if Checkpoint days aren't outdoor hot days).
2. **Single-day band validity on `7d`-converted items:** `ACT-FOOD-02` (missed in CF's `7d phrasing` note), `ACT-FOOD-05`, `ACT-SIT-01`, and `ACT-HYG-01` have single-day cutoffs in `check-in-questions.md` (`1–3+ cups`, `1–3+ meals`, `4–8h+`). Without *"on a typical day in the past 7 days"* wording, a 7-day phrasing invalidates the bank's sourced thresholds.
3. **`<= 14`-item session cap overflow on Checkpoint 2 + Part C:** For a smoking, betel-chewing user with diabetes + BP machine on a hot day, Part A (`9–11`) + Checkpoint 2 (`7–10`) + Part C (`2–5`) reaches `18–26` items, exceeding the `<= 14` cap with no defined overflow/deferral rule.
4. **Rule-based scoring for zero-habit organs (shared bank limitation):** `OrganScoreService` must explicitly return `"Not enough info yet"` (never holding a silent `75` or extrapolating from unrelated habits) for organs with 0 `ACT/TREND/MOOD` links in a user's profile (Prostate, Bladder in non-smokers, Uterus in non-pregnant non-smokers, and Liver in non-drinkers/non-smokers outside weak sweet-drink links).

---

## One Concrete Small Refinement (for `Option CF`)
**Unstack `Part C` onto a dedicated non-Checkpoint day (e.g., Day 10 / next open without CP1 or CP2) and realign the 4 misplaced `24h`/`today` items:**
- Trigger `Part C` (`MOOD-PHQ-01 + GAD-01`, `TREND-WEIGHT/WAIST/SUGAR-02`, `ACT-SLEEP-03`, `ACT-TOB-02`) on the first non-Checkpoint day after `>=14d/30d` elapsed (keeping every session `<= 12–14` items with zero clipping of `MOOD` or `TREND` measures).
- Move `ACT-HEAT-02` back into `Part A` (`today` window, gated to max 1×/week on the first `ACT-HEAT-01` opt 2–4 day), move `ACT-SLEEP-04` to weekly `Checkpoint 2` (`7d` cadence), ask `ACT-SLEEP-02`/`ACT-SLEEP-04`/`ACT-HYG-02` with explicit `7d` framing (or a brief `"Yesterday / Last night"` sub-header before the `7d` divider), and phrase `ACT-FOOD-02/05`, `ACT-SIT-01`, `ACT-HYG-01` as *"on a typical day in the past 7 days"* so every sourced threshold holds mathematically.
````

---

#### R3 Judge 6 — Lead Software Engineer (Laravel 12 + React 19 + MariaDB)

````markdown
## Round 3 Engineering Judge Evaluation (Laravel 12 + React 19 + MariaDB)

Verified baseline against `organ-track-be/database/migrations/` & `docs/DATABASE_SCHEMA.md`, `organ-track-be/routes/api.php`, `organ-track-fe/src/pages/Questions.jsx`, and `organ-track-fe/src/pages/Home.jsx`:
- `health_reports` enforces `UNIQUE(user_id, report_date)` (`unique_user_report`).
- `user_answers` currently has `option_id BIGINT UNSIGNED NOT NULL` (`FK -> question_options.id`), with no `numeric_value`, `payload`, `status`, or `questions.code` column.
- `Questions.jsx` currently loads a flat `option_ids` array (`GET /daily-questions`), rejects submission unless every item has an option, and reads/writes `localStorage` drafts; `AnswerController::check` (`GET /daily-check`) currently defines `answered_today` via `>= 59/61` answers.
- All 3 R3 candidates cleanly isolate standalone unwell checks (`ai_reports` + `user_open_signs`) from daily habit check-ins (`health_reports`).

---

### 1. Candidate 1 (`Option F+` — Guided Balanced Daily Flow): **15 / 20**
- **1. Incremental architecture fit — 4/5:** Fits `Home.jsx`'s existing single `CheckinCard` structure cleanly (adding the persistent red unwell route to `ai_reports`) and avoids `health_reports` `409` races. `Questions.jsx` stays a flat single-pass card list without extra section dividers, though it still needs new card renderers (steppers, collapsed `ACT-DRINK-02`, stealth wrapper, open-sign actions) and `GET /daily-check` must drop the `59/61` threshold.
- **2. Schema & scheduler simplicity — 3/5:** Adding only `user_open_signs` with a weekday map is conceptually simple, **but** the spec contradicts itself: it states `"max 2 extras/day"` while listing 3–4 items on Mon (`3`), Wed (`3` + `CAF-01`), Thu (`4`), and Fri (`3`) *before* periodic (`TREND-*`, `MOOD-*`) and overdue safety promotions—leaving zero lighter weekday slots for periodic items. Also shares the unaddressed `user_answers.option_id NOT NULL` gap for numeric/null/skip/device-snooze answers.
- **3. Offline/network resilience & OpenRouter safety — 4/5:** Compact `9–11` item daily bundle works well with `localStorage` drafts and `OrganScoreService` deterministic pre-scoring + OpenRouter template fallback. Needs explicit pre-bundling of all `23 SIGN-*` drills in `/api/check-in/today` and client `report_date` preservation on queued offline submits to avoid next-day `unique_user_report` collisions.
- **4. Testability (`PHPUnit` / `node --test`) & phased delivery — 4/5:** Fixed Mon–Sat schedule + overdue clinical rules are easy to unit-test in PHPUnit and stage across phases, once the `max 2` vs `3–4` slot collision is resolved.
- **Worst engineering trap:** **Silent starvation / cap overflow from weekday slot collisions.** With 3–4 weekday items already assigned on Mon/Wed/Thu/Fri, periodic items (`MOOD-PHQ-01+GAD-01`, `ACT-SLEEP-03/04`, `TREND-WAIST-01`) and overdue clinical promotions have nowhere to land under `max 2 extras`, and users who regularly miss Thu or Fri will miss `ACT-ALC` or `ACT-MOVE-02` for weeks because non-clinical items aren't promoted.

---

### 2. Candidate 2 (`Option BF` — Adaptive Self-Healing 9-Card Cap Flow): **11 / 20**
- **1. Incremental architecture fit — 3/5:** Same clean `Home.jsx` and `health_reports`/`ai_reports` separation, **but** moving `ACT-FOOD-04` and `"now"` `ACT-TOB-01/BETEL-01` into a 3-slot rotating pool breaks daily signal continuity for `organ_score_histories` (1 row/organ/day) and forces runtime `"today"` vs `"past 7 days"` wording overrides on `questions` rows.
- **2. Schema & scheduler simplicity — 2/5:** Highest bug surface despite no queue tables: (a) coupled pairs (`MOOD-PHQ-01+GAD-01`, `ACT-ALC-01/02`, `ACT-PAIN-01/02`, `TREND-SUGAR-01+SIGN-SUGAR-02`) require 2 slots inside a strict 3-slot cap, causing bin-packing collisions against the `≤9` card limit; (b) `"0 weight penalty on skips"` requires tracking skip timestamps, yet `user_answers.option_id` is `NOT NULL` with no skip state; (c) cold-start `NULL` `last_answered` ratios need explicit Day-N tie-breaking.
- **3. Offline/network resilience & OpenRouter safety — 3/5:** Smallest daily bundle (`≤9` cards even on Sundays unless `SIGN-SCREEN-01` is opened) is great for low-bandwidth users, **but** rotating daily-risk habits (`TOB-01/BETEL-01/FOOD-04`) creates `"not asked today"` vs `"healthy/zero"` ambiguity in `OrganScoreService` and `OpenRouterClient` daily delta prompts.
- **4. Testability (`PHPUnit` / `node --test`) & phased delivery — 3/5:** Floating-point `due_ratio`, `×1.5` safety weights, pair packing, and skip-cadence interactions require multi-day property/simulation tests in PHPUnit and make QA reproduction harder ("why did item X show on Day 14?").
- **Worst engineering trap:** **Skip-hogging & pair-splitting inside the 3-slot ceiling.** Without a persisted skip timestamp in `user_answers`, skipping a stealth item leaves its `due_ratio` maximally overdue so it pins itself into the 3 dynamic slots on every subsequent check-in—while paired 2-card items (`MOOD`, `ALC`) collide with the strict `9`-card cap.

---

### 3. Candidate 3 (`Option CF` — Strict-Window Guided Daily Flow): **16 / 20**
- **1. Incremental architecture fit — 4/5:** Cleanest fit with `Home.jsx`, `health_reports` vs `ai_reports`, and existing `questions` copy (`24h` `"today"` items stay in `Part A`; `7d` items stay in `Part B`, avoiding runtime text mutation). Requires lightweight `Part A / B / C` section dividers inside `Questions.jsx` alongside the shared card upgrades and `GET /daily-check` fix.
- **2. Schema & scheduler simplicity — 4/5:** Adds only `user_open_signs` and avoids both `BF`'s priority bin-packing and `F+`'s weekday-slot contradictions. Checkpoint 1 (`≥7d`), Checkpoint 2 (`≥7d`), and `Part C` (`≥14d/30d`) are clean elapsed-day checks with next-open auto-roll—needing only a tie-breaker when both Checkpoints are overdue after an absence (serve oldest-answered first, never dump both) and a `Part C` item cap (`≤14` total). Still shares the `user_answers` schema gap.
- **3. Offline/network resilience & OpenRouter safety — 4/5:** Most days are ultra-light (`7–9` items), and strict `24h` / `7d` / `14d+` window separation gives `OrganScoreService` and `OpenRouterClient` the cleanest, non-contradictory inputs for deterministic scoring and template fallbacks. Checkpoint days (`11–14` items) are slightly heavier offline and still require pre-bundling `23 SIGN-*` drills + carrying original `report_date` on queued offline submits.
- **4. Testability (`PHPUnit` / `node --test`) & phased delivery — 4/5:** Integer day-threshold scheduling (`Carbon::setTestNow` tests for Day 1–3 gates, CP1/CP2 auto-roll, long-absence non-collision, and `≤14` cap) and window-pure `OrganScoreService` tests are straightforward; phased delivery maps naturally to `Part A` -> `Part B` -> `Part C`.
- **Worst engineering trap:** **Unrecorded stealth-only Checkpoints & Day-14/30 `Part C` cap overflow.** If Checkpoint 1/2 is opened and the user skips every item via stealth (`[ ကျော်မည် ]`) or `"I don't know"`, and `user_answers` records nothing, the stateless elapsed-day check will re-trigger the exact same Checkpoint every day; conversely, on Day 14/30, `Part A (7–9) + CP2 (4–6) + Part C (MOOD 2 + SLEEP + TREND)` easily breaches `14` items without an explicit `Part C` per-session quota.

---

### Final Ranking
1. **1st: `Option CF` (16 / 20)** — Best scoring/AI data integrity, avoids `F+`'s weekday cap contradiction and `BF`'s skip-hogging/pair-splitting traps, and recovers missed weekly items reliably via Checkpoint auto-roll.
2. **2nd: `Option F+` (15 / 20)** — Clean UX and simple weekday concept, held back by its internal `max 2 extras` vs 3–4 weekday items contradiction and missed-weekday starvation of non-clinical items.
3. **3rd: `Option BF` (11 / 20)** — Good payload ceiling (`≤9`), but high scheduler bug surface (pair splitting, skip-hogging without skip persistence, `questions` rewording, and daily `"not asked"` scoring noise).

---

### Explicit Verdict on #1 Pick (`Option CF`)
**Are there ANY serious unaddressed engineering problems left? YES.**

1. **`user_answers` & `questions` schema incompatibility (Blocking):** The spec asserts *"only `user_open_signs` added"* and *"cadence rules live in PHP config"*, but live MariaDB `user_answers.option_id` is `NOT NULL` (`FK -> question_options.id`), and `questions` has no `code` column (`ACT-*`, `GATE-*`). Without migrating `user_answers` (or adding sentinel rows), `Option CF` cannot store numeric steppers (`TREND-WEIGHT/WAIST/BP/SUGAR`, `ACT-DRINK-02` counts), `"I don't know"` (`null`), stealth-skipped Checkpoints, or `90d` `"no device at home"` snoozes—nor query historical `ACT-MED-01` / `GATE-*` dates reliably by code.
2. **Supporting implementation gaps to fix before build:**
   - `GET /daily-check` (`AnswerController::check`) currently checks `>= 59/61` answers and must switch to checking `health_reports` for `(user_id, report_date)`.
   - `GET /api/check-in/today` must pre-bundle all `23 SIGN-*` conditional drills for offline safety, and queued offline `POST /submit-daily` must submit the original `report_date` to avoid next-day `UNIQUE(user_id, report_date)` collisions.

### One Concrete Small Refinement
Add **one small schema migration alongside `user_open_signs`**: add `questions.code` (`VARCHAR(32) UNIQUE`) and update `user_answers` with nullable `option_id`, `answer_payload` (`JSON NULL` for steppers/multi-drink/BP), and `answer_status` (`ENUM('answered','unknown','skipped','no_device') DEFAULT 'answered'`). That single migration keeps scheduling 100% stateless in PHP while cleanly persisting numeric readings, `null` `"I don't know"`, stealth-skipped Checkpoints (preventing infinite CP re-triggers), and `90d` hardware snoozes.
````

---

#### R3 Judge 7 — Skeptic / Devil's Advocate

````markdown
# Round 3 Independent Judge Report — Skeptic / Devil's Advocate

## Cross-Cutting Real-World Failure Modes (Inherited by All 3 Candidates)
Before scoring each candidate, these shared flaws in the Round 3 foundation break in real Myanmar households across all three designs:
1. **Step-1 Cue-Anchoring & Zombie-Tap Bypass:** Home hides previews, and Step 1 pairs `[ No, all fine ✓ ]` with only **2 rotating symptom cue icons**. Older or low-literacy users assume the prompt only asks about those 2 pictures (e.g., fever/cough) and zombie-tap the fixed green `[ No, all fine ✓ ]` button while ignoring foamy pee, black/bloody stool, jaundice, or oral ulcers.
2. **Pre-Fill & Collapsed-Row Complacency:** Pre-filling yesterday's stepper on `ACT-SLEEP-01`, `ACT-TOB-01`, and `ACT-BETEL-01` where `"Next"` confirms the viewed card lets hurried users tap `Next → Next → Next` in 2 seconds and log yesterday's 8h sleep / 5 cheroots after a 4h-sleep / 15-cheroot night. Likewise, collapsing `ACT-DRINK-02` to yesterday's rows + `"+ Add another drink"` systematically undercounts newly added sugary/energy drinks (Sting, 3-in-1 coffee, sugarcane juice) behind extra modal taps.
3. **Stealth Gate = Permanent Suppression on Shared Phones:** Placing `MOOD-PHQ-01+GAD-01`, `ACT-ALC-01/02`, `ACT-TOB-02`, and `SIGN-SCREEN-01` opts `30–35` behind `[ Open ] / [ Skip ]` lets impatient users or anyone sharing a phone with spouse/children skip Myanmar's highest-burden hidden risks (alcohol = 57.7% of male cirrhosis deaths; 14.3% PHQ-2 / 22.2% GAD-2) indefinitely with zero friction.
4. **"Today" vs Morning Check-In Lockout:** All three ask `"Today"` habits (`ACT-DRINK-01`, `ACT-FOOD-01/03/04`, `ACT-MOVE-01`, `ACT-HEAT-01`), yet many Myanmar adults check in at 7–9 AM with morning tea. Answering at 8 AM records `0` water/activity/fried food (or forces guessing yesterday) and locks out the rest of the day via `UNIQUE(user_id, report_date)`.
5. **PWA / Email / Offline / VPN Dead-Ends:** Battery-aggressive Android OEMs (Xiaomi/Redmi, Oppo, Vivo), power blackouts, and VPNs break PWA Web Push; older Myanmar users rarely read email; and **auto-pausing reminders after 3 missed days** turns any 3-day outage or illness into permanent Day-4 churn. Meanwhile, offline `localStorage` drafts can desync from stateless server `CheckInScheduleService` (`last_answered_local_date`) or get wiped by Facebook/Telegram in-app browsers and Android "RAM cleaner" apps.
6. **Hardware, Unit, Clinical & Helpline Mismatches:**
   - Spec defaults `TREND-WEIGHT-01` / `TREND-WAIST-01` to `1 kg / 1 cm` steps, clashing with Myanmar's `lb` (`ပေါင်`) / `inches` (`လက်မ`) profile defaults and inviting unit-entry mistakes (e.g., entering `32` into a `cm` box).
   - Tapping `"No machine/scale"` pauses reminders for **90 days**, suppressing clinic/pharmacy BP logging (`TREND-BP-01` Part A2) for 3 months in a country where 9/10 hypertensive adults are untreated.
   - `ACT-FOOD-04` (sweet food, **0 organ links** in `check-in-questions.md`) is asked daily in `F+` and `CF`, while `ACT-FOOD-05` (ngapi/salt, **6 organ links**, ~11 g/day Myanmar average) is demoted to weekly/biweekly with broken wording.
   - All 68 Burmese texts lack native review, 18 entries lack doctor sign-off, Burmese GAD-2 had `alpha = 0.36`, `192` is unverified outside Yangon, and Jue Jue's Safe Space (FB Messenger → Telegram callback) is unreachable without a VPN.

---

## Candidate 1: `Option F+` — Guided Balanced Daily Flow

### Scores
- **1. Realistic 14-day survival in Myanmar households:** **3 / 5**
- **2. Resistance to autopilot / blind tapping & complacency:** **2 / 5**
- **3. Week-1 drop-off vs value balance:** **4 / 5**
- **4. Absence of unseen operational/UX failure modes:** **2 / 5**
- **Total: 11 / 20**

### Sharp Critique & Exact Real-World Failure Mode
- **Strengths:** Calmest weekday predictability (`~2–2.5 min`), clean Week-1 onboarding (no Day-3 or Day-7 bloat spikes), keeps daily `ACT-TOB-01/BETEL-01` continuity, and auto-promotes missed clinical safety items (`ACT-MED-01`, `ACT-PAIN-02`, `TREND-BP/SUGAR`).
- **Exact way it fails in the real world:**
  1. **Schedule-cap math contradiction (`max 2` extras vs `3–4` assigned items):** `F+` promises `1–2 extras/day` (`max 2`), yet schedules **3–4 items** on 5 of 6 days (*Mon:* 3, *Wed:* 3, *Thu:* 4, *Fri:* 3, *Sat:* 3+ periodic `TREND/MOOD`). Either the `max 2` cap silently starves `ACT-FOOD-07`, `ACT-SIT-01`, and `ACT-PAIN-02`—especially once overdue clinical promotion bumps Tue/Wed items onto Thu–Sat—or sessions quietly bloat past 13–15 cards.
  2. **Broken `"past 7 days"` rewording + double-counting:** `ACT-FOOD-02` (rice), `ACT-FOOD-05` (ngapi/salt), `ACT-SIT-01`, and `ACT-HYG-01` are designed in `check-in-questions.md` with **1-day cut-offs** (`3+ cups rice`, `3+ meals ngapi`, `8h+ sitting`). Asking them *"over the past 7 days"* collapses every Myanmar user into the top ceiling option (everyone eats >3 cups of rice and >3 ngapi meals in 7 days), and running `FOOD-02/05` on **both Mon & Sat** creates overlapping 7-day double-counting.
  3. **Thursday Alcohol Blindness:** Anchoring `ACT-ALC-01/02` to Thursday misses Friday/weekend/payday drinking spikes and gets skipped completely by users who mostly check in on weekends.
  4. **Autopilot decay:** Identical core + fixed weekday order + pre-filled `Next` + `[ No, all fine ✓ ]` quickly trains muscle-memory tapping by Day 5, while daily `ACT-FOOD-04` wastes a core slot on a 0-organ-link question.

---

## Candidate 2: `Option BF` — Adaptive Self-Healing 9-Card Cap Flow

### Scores
- **1. Realistic 14-day survival in Myanmar households:** **3 / 5**
- **2. Resistance to autopilot / blind tapping & complacency:** **2 / 5**
- **3. Week-1 drop-off vs value balance:** **3 / 5**
- **4. Absence of unseen operational/UX failure modes:** **2 / 5**
- **Total: 10 / 20**

### Sharp Critique & Exact Real-World Failure Mode
- **Strengths:** Tightest weekday cap (`≤ 9` cards, `~1.5–2 min`) and best bounce-back after erratic 3–5 day absences (e.g., blackouts/travel) without dumping a catch-up marathon.
- **Exact way it fails in the real world:**
  1. **Severe 3-Slot Pool Starvation for Multimorbid Elders:** `BF` crams **~30+ items** (`ACT-TOB-01`, `ACT-BETEL-01`, `ACT-FOOD-04/05/02/06/07`, `ACT-SIT-01`, `ACT-HYG-01/02`, `ACT-MOVE-02`, `ACT-SLEEP-02/03/04`, `ACT-CAF-01`, `ACT-PAIN-01/02`, `ACT-ALC-01/02`, `ACT-HEAT-01/02`, `ACT-TOB-03`, `5 TREND-*`, paired `2 MOOD-*`) into **3 slots/day Mon–Sat (`18` slots/week)**. For an older Myanmar smoker/betel-chewer with hypertension, diabetes, and poor sleep, `×1.5`-weighted clinical items (`ACT-MED-01`, `TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02`, `ACT-PAIN-02`) plus `ACT-CAF-01`/`TOB-01`/`BETEL-01` monopolize all 3 slots—starving `MOOD-*` (which needs 2 slots together!), `ACT-ALC`, `ACT-FOOD-07`, and `TREND-WEIGHT-01` for weeks.
  2. **Internal Sunday Cap Contradiction:** Line 85 claims `≤ 9` cards *"even on Sundays, except when user opens optional SIGN-SCREEN-01"*, whereas line 88 forces `SIGN-SCREEN-01` (+ overdue safety) on Sunday. If optional, autopilot users never open the 35-symptom sweep; if forced, Sunday breaks the `≤ 9`-card promise.
  3. **Stale Pre-Fill + Shifting Window Confusion:** Demoting `ACT-TOB-01` and `ACT-BETEL-01` to `3–4×/week` weakens daily tracking for 58.9% of Myanmar men and causes stale "yesterday" pre-fills when 2–3 days elapsed. Worse, elders 65+ get a shifting grab-bag mixing `"today"`, `"24h"`, `"7d"`, and `"month"` windows within 3 rotating slots, plus the same broken `"past 7 days"` rewording on `ACT-FOOD-02/05`, `ACT-SIT-01`, and `ACT-HYG-01`.

---

## Candidate 3: `Option CF` — Strict-Window Guided Daily Flow

### Exact Scoring Summary for `Option CF`:
- **1. Realistic 14-day survival in Myanmar households:** **2 / 5**
- **2. Resistance to autopilot / blind tapping & complacency:** **3 / 5**
- **3. Week-1 drop-off vs value balance:** **2 / 5**
- **4. Absence of unseen operational/UX failure modes:** **2 / 5**
- **Total: 9 / 20**

### Sharp Critique & Exact Real-World Failure Mode
- **Strengths:** The Burmese `"📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း..."` section divider is the strongest anti-autopilot cognitive speed-bump across all 3 candidates, and pure `24h` weekdays (`7–9` items) keep non-checkpoint days crisp.
- **Exact way it fails in the real world:**
  1. **Checkpoint 2 Arithmetic Overflow (`18–22` items vs `≤ 14` cap):** On Checkpoint 2 (Sun), `1` Safety + `7–9` Part A items + `11` Checkpoint 2 items (`SIGN-SCREEN-01` + `MOVE-02` + `FOOD-02/06/07` + `HYG-02` + `TOB-03` + `SLEEP-02` + `TREND-BP-01` + `TREND-SUGAR-01` + `SIGN-SUGAR-02`) + Part C (`MOOD-PHQ/GAD`, `TREND-WEIGHT`, `ACT-SLEEP-03`) = **19–22 items before follow-ups**! Enforcing the `≤ 14`-card cap leaves only ~4 slots for 11+ Checkpoint 2/Part C items—silently truncating clinical items or blowing past 5–6 minutes and triggering mid-session quit (locking the user in that `localStorage` draft!).
  2. **Week-1 Day-3 Collision + Post-Absence Auto-Roll Ambush:** Day 3 fires `GATE-ALC-01 + GATE-BPDEV-01` on the exact same day Checkpoint 1 starts (~Day 3/Wed = `13–16` items). And if a user misses Mon–Thu and opens on Friday, auto-rolling Checkpoint 1 onto Friday (`12–14` items) followed by Checkpoint 2 on Sunday (`14+` items) hits a returning user with two marathon sessions in 48 hours—causing immediate Week-2 drop-off.
  3. **False Promise on "Zero Window Mixing":** Despite its core selling point, `CF` places `ACT-SLEEP-02` (*"Last night, did any of these happen?"*) inside Checkpoint 2 under the `"Past 7 Days"` divider, and still forces `"7d phrasing"` onto `ACT-FOOD-02/05`, `ACT-SIT-01`, and `ACT-HYG-01` whose option thresholds are 1-day cut-offs. Also keeps 0-organ-link `ACT-FOOD-04` daily while burying paracetamol overdose check (`ACT-PAIN-02`) on weekly Checkpoint 1.

---

## Final Ranking
1. **1st: `Option F+`** (**11 / 20**) — Most predictable weekday rhythm and cleanest Week-1 onboarding, avoiding `CF`'s Day-3/Day-7/auto-roll cliffs and `BF`'s random-slot elder confusion & multimorbid pool starvation.
2. **2nd: `Option BF`** (**10 / 20**) — Best bounce-back cap (`≤ 9` cards) for erratic connectivity, but breaks for multimorbid users via 3-slot starvation and contradicts itself on Sunday `SIGN-SCREEN-01`.
3. **3rd: `Option CF`** (**9 / 20**) — Best visual window divider (`3/5` anti-autopilot), but fails 14-day survival and Week-1 retention via Day-3 Gate+Checkpoint collisions, Checkpoint 2 arithmetic overflow, and auto-roll ambushes.

---

## Explicit Verdict on #1 Pick (`Option F+`)
**Are there ANY serious unaddressed real-world problems left?**
**YES.** `Option F+` still fails in real Myanmar households on five serious fronts: (1) its `max 2` extras cap contradicts `3–4` assigned Mon/Wed/Thu/Fri/Sat items and breaks single-day answer bands on `ACT-FOOD-02/05`, `ACT-SIT-01`, and `ACT-HYG-01` via `"past 7 days"` rewording + Mon/Sat double-counting; (2) Step 1 `[ No, all fine ✓ ]` (with only 2 cue icons), pre-filled `Next` confirmation, collapsed `ACT-DRINK-02`, and `[ Open ] / [ Skip ]` stealth gates enable widespread zombie-tapping and shared-phone suppression of `MOOD-*` and `ACT-ALC-*`; (3) `"Today"` questions lock out morning check-in users for the rest of the day (`UNIQUE(user_id, report_date)`); (4) PWA/email reminders + 3-day auto-pause cause silent Day-4 churn on Xiaomi/Oppo phones and during power/VPN outages, while `1 kg / 1 cm` defaults and 90-day `"no device"` pauses miss Myanmar `lb`/`inch` norms and clinic BP checks; and (5) daily `ACT-FOOD-04` (0 organ links) crowds out ngapi/salt (`ACT-FOOD-05`, 6 organ links), alongside unreviewed Burmese text, GAD-2 (`alpha 0.36`), unverified `192`, and VPN-blocked helplines.

---

## One Concrete Small Fix for #1 (`Option F+`)
**Replace `"past 7 days"` rewording and the overloaded Mon–Sat 3–4-item buckets with strict single-day `"Yesterday"` spot-checks inside an honest `≤ 2` extra-slot/day config (swapping daily 0-organ-link `ACT-FOOD-04` for daily/3×-week `ACT-FOOD-05` ngapi/salt).**
- **Why this single fix has outsized leverage:** Keeping `ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-SIT-01`, and `ACT-HYG-01` as single-day `"Yesterday"` questions preserves their validated 1-day option bands (`3+ cups`, `3+ meals`, `8h+`), eliminates Mon+Sat overlapping 7-day double-counting, removes the `max 2` vs `3–4` item weekday overflow bug so `ACT-MED-01`/`ACT-PAIN-02`/`ACT-FOOD-07` never starve, solves the 8 AM `"Today hasn't happened yet"` recall error on rotated habits, and redirects daily core budget from a 0-organ-link item (`ACT-FOOD-04`) to Myanmar's highest-impact dietary risk (`ACT-FOOD-05`). *(To push `F+` toward `5/5`, pair this with explicit tap-to-confirm on pre-filled cards, a Day-7/14 gentle re-nudge after the 3-day reminder pause, and Myanmar `lb`/`inch` defaults.)*
````


---

## Round 4 — Judging of Finalist Candidates (`Option CF+` vs `Option F++`) (7 NEW Independent Judges — Final Round)

> **Blinded Input Evaluated:** `docs/superpowers/specs/2026-12-03-question-delivery-candidates-r4.md` (`no Round 2/3 score anchors shared`).

### Consolidated Score & Ranking Table (`/20` per judge, `/140` total)

| Rank | Finalist | J1 Elder (65+) | J2 Working Adult | J3 Safety | J4 Culture & Privacy | J5 Data & Scoring | J6 Engineer | J7 Skeptic | **Total (/140)** | **Avg (/20)** | **#1 Votes** |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **1** | **Finalist 1 (`Option CF+`) — Strict-Window Micro-Checkpoint Flow** | **16** | 13.0 | **13** | **16** | **15** | 14 | **12** | **99.0** | **14.1** | **5** |
| **2** | **Finalist 2 (`Option F++`) — Flat-Cap Daily + Single-Day Spot-Check** | 14 | **17.5** | 11 | 14 | 11 | **17** | 10 | **94.5** | **13.5** | **2** |

### Convergence & Honest Disagreement Assessment (`Maximum Round 4 Reached`)
- **Consecutive-Round Winner:** **`Option CF` (`Round 3`, `100/140`, 4/7 #1 votes) → `Option CF+` (`Round 4`, `99.0/140`, 5/7 #1 votes)** named the same strict-window guided family in two consecutive rounds, winning **5 of 7 judge perspectives** (`Older User 65+`, `Medical Safety`, `Burmese Culture & Privacy`, `Data & Scoring`, and `Skeptic/Devil's Advocate`).
- **Honest Disagreement (`5 vs 2`):** Two judges (`Busy Working Adult Retention` `17.5 vs 13.0` and `Lead Software Engineer` `17 vs 14`) ranked **`Option F++`** higher because a flat 8–11 card ceiling without grouped checkpoints feels slightly lighter on worknights and needs simpler staleness config than 3 checkpoint rules — whereas **`Option F++`** failed 5 judges on serious clinical/elder flaws (`20–24` extra-slot/wk demand squeezed into `12` slots/wk, starving `MOOD-*` / `HF TREND-WEIGHT-01` / `TREND-SUGAR-02` for chronic-disease users + `"Today"` vs `"Past 7 days"` tail card-pill mix-ups for 65+ eyes).
- **Remaining Surgical Fixes Caught on `CF+` (`Resolved directly in Final Design Spec`):**
  All 7 Round 4 judges still answered **`YES`** to specific fixable details in `CF+`'s draft spec — **every one of which is resolved directly in `2026-12-03-question-delivery-design.md`** (`moving ACT-FOOD-05 daily into Part A`, moving 5 unmodified single-day spot-checks cleanly to `1`/day inside `Part A` so `B3` drops from 10 items to 3–4 items and `"typical day in 7d"` averaging is eliminated, enabling `B2` vitals/pregnancy/HF weight from Day 1–2 rather than Day 7, allowing overdue `Part C` `≥21d` priority over `B3`, fixing Step-1 visual cues & `[ It went away ✓ ]` / `[ Already saw a doctor ]` guards, same-day `user_answers` / `OrganScoreService` idempotency, sensitive open-sign Step-1 stealth + outbox-vs-volatile sync resolution, core offline audio cache budget, and Day-14/21/30 retention micro-wins) — **plus explicitly leaving medical approval, Burmese native review, `192`/helpline verification, PWA/push OEM limits, `AUDIT-C` licensing, and DB migration approval with the owner**.

---

### Verbatim Judge Reports — Round 4

#### R4 Judge 1 — Older User in Myanmar (65+, Low Literacy, Basic Android)

````markdown
# Round 4 Independent Evaluation — Older User in Myanmar (65+, basic phone skills, low literacy, 360px Android)

---

## Finalist 1: `Option CF+` (Strict-Window Balanced Micro-Checkpoint Flow)

1. **Clarity & tap ease (360px, eyesight, big buttons): `4 / 5`**
   Both finalists inherit single-card `360px` screens, `48px+` tap targets, pure Burmese Home entry, `1`-tap yesterday pre-fills, and Myanmar `lb`/`in` units. `CF+` earns `4/5` (rather than `5/5`) because while its full-width Burmese section dividers (`"📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း..."`) are much easier for weak eyesight to spot than small card-top pills, the `4` B3 items phrased *"on a typical day in the past 7 days"* add reading complexity, and `🔊` audio still disappears offline.
2. **Predictability & memory load ("do I know what day-window is being asked without confusion?"): `4 / 5`**
   `Part A` (`Today + Last Night`), `Part B` (`Past 7 days`, max 1 grouped checkpoint/day), and `Part C` (`Past 2 weeks / 1 month`, light days only) never collide or ping-pong card-by-card, giving an elder a very clear mental boundary. It loses 1 point only because asking a low-literacy 65+ user to compute a *"typical day in the past 7 days"* average for `ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-SIT-01`, and `ACT-HYG-01` still creates minor recall friction.
3. **Fatigue tolerance on Day 14 & Weekends: `4 / 5`**
   Zero comeback ambush on missed days (`max 1 checkpoint/day`, clinical priority `B2 > B1 > B3`) and isolating `MOOD-*` onto light days keep Day 14 (`≤ 10–11` cards) and return days manageable. However, `12` cards on checkpoint days—especially if `B3`'s `10` candidate items overflow or Step 1 open-sign follow-ups run first—sits right at the upper fatigue edge for an older user.
4. **Confidence, privacy & dignity: `4 / 5`**
   Volatile in-memory stealth cards (zero `localStorage` drafts), non-clustering of sensitive items (`ACT-ALC`, `SIGN-SCREEN-01` opts `30–35`, `MOOD`, `ACT-TOB-02` never stacked together), `50+` menopause respect on `GATE-PREG-01`, and `30d/90d` no-device deferrals strongly protect household privacy and dignity. Still, guessing a *"typical day"* over 7 days on `4` B3 items and reading unreviewed draft Burmese text can cause mild self-doubt.

**`Option CF+` Total: `16 / 20`**

**Worst thing that could still go wrong (`CF+`):**
On a hot day when an elder also has an active `user_open_signs` follow-up (`[ Still there ]` triggering a `SIGN-*` mini-check), the session exceeds the `12`-card feel, and—if they are offline so the `🔊` read-aloud button hides—they struggle through unapproved draft Burmese wording trying to mentally average *"a typical day in the past 7 days"* for `4` B3 habit items.

---

## Finalist 2: `Option F++` (Flat-Cap Daily + Single-Day Spot-Check Flow)

1. **Clarity & tap ease (360px, eyesight, big buttons): `3 / 5`**
   Individual `"Today"` questions preserve unmodified 1-day phrasing without `"typical day"` wording, and tap targets/units/pre-fills match `CF+`. However, relying on a small per-card `"ပြီးခဲ့သည့် ၇ ရက်အတွင်း"` pill badge at the top of a `360px` card to distinguish `7d` items from `"Today"` spot-checks in the same 2-slot tail is hard to notice for older adults with poor eyesight and low literacy.
2. **Predictability & memory load ("do I know what day-window is being asked without confusion?"): `2 / 5`**
   The Daily Core (`Today + Last Night`) flows directly into a 2-slot tail driven by a hidden staleness formula that mixes `7d` items (`ACT-MED-01`, `ACT-PAIN-02`, `ACT-MOVE-02`), unmodified `"Today / Last night"` single-day spot-checks (`ACT-FOOD-02`, `ACT-SIT-01`, `ACT-HYG-01/02`), and `14d–180d` items. An older user can see `Today` (Card 8) → `Past 7 days` pill (Card 9) → `Today` or `Past 2 weeks` (Card 10), making time-window mix-ups very likely.
3. **Fatigue tolerance on Day 14 & Weekends: `5 / 5`**
   Ultra-flat `8–11` cards every day (`~2 min` Mon–Sat, `~2.5 min` Sunday sweep with routine Tier 2 extras suppressed), strict `≤ 2` extra-slot cap, clean Day-14 `MOOD-*` placement, and automatic missed-day/Sunday healing prevent any session spikes. Adding `ACT-FOOD-05` daily is only a tiny extra tap compared to preventing `12+` card days.
4. **Confidence, privacy & dignity: `4 / 5`**
   Shares all the strong household privacy safeguards (volatile drafts, stealth cards, `ACT-TOB-02` never paired with `MOOD` or `ACT-ALC`, `50+` `GATE-PREG-01`, `30d/90d` deferrals). However, silently switching timeframes inside the 2-slot tail via a small card-top pill can leave low-literacy elders unsure whether they just answered for today or the whole week.

**`Option F++` Total: `14 / 20`**

**Worst thing that could still go wrong (`F++`):**
An elder with weak eyesight misses the small `"ပြီးခဲ့သည့် ၇ ရက်အတွင်း"` pill badge at the top of Card 9 or 10 in the rotating tail and answers a weekly safety item (`ACT-PAIN-02` paracetamol, `ACT-MED-01` missed doses, or `ACT-ALC-01`) as if it only asked about *today*, under-reporting a real 7-day risk.

---

## Final Ranking
- **1st:** **`Option CF+`** (`16 / 20`) — Clear, grouped time-window boundaries (`Part A` / `Part B` / `Part C`) protect older low-literacy users from silent `"Today"` vs `"Past 7 days"` confusion, which outweighs `F++`'s slight edge in flat daily card count.
- **2nd:** **`Option F++`** (`14 / 20`) — Best daily fatigue flatness (`8–11` cards), but mixing `"Today"` spot-checks and `"Past 7 days"` items inside the same 2-slot tail behind small per-card badges is too error-prone for 65+ low-literacy users.

---

## Explicit Verdict on #1 Pick (`Option CF+`)
**Are there ANY serious unaddressed usability/accessibility problems left? YES.**

**Reasons:**
1. **`🔊` read-aloud disappears offline (`Section 1, #8`):** The spec notes that Burmese `🔊` MP3 voice clips hide cleanly when offline. For a **low-literacy** 65+ user in Myanmar (where mobile data is often off or unstable), losing audio during an offline check-in removes their primary way to understand questions independently. Core daily/safety audio clips need pre-bundling or aggressive offline pre-caching.
2. **Draft Burmese text not yet native-Burmese-approved + `"typical day"` mental averaging (`Header & CF+ B3`):** All `68` bank entries are explicitly marked *"NOT native-Burmese-approved"*, and `CF+` relies on *"on a typical day in the past 7 days"* phrasing for `4` B3 items (`ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-SIT-01`, `ACT-HYG-01`). Literal or formal Burmese—or abstract 7-day averaging—will confuse low-literacy elders unless rewritten and tested in plain spoken Burmese.
3. **Step 1 open-sign follow-ups + B3 overflow aren't explicitly counted inside the `≤ 12`-card ceiling (`Section 1 #3 & CF+ B3`):** Active `user_open_signs` follow-ups (`SIGN-*` mini-checks) and hot-day `ACT-HEAT-01/02` run alongside a up-to-`12`-card checkpoint, and `B3`'s `10` candidate items only have an informal note to *"split cleanly or cap extras at ≤ 12"* rather than a deterministic split rule. Also ensure all Step 1 follow-up buttons (`[ Still there ]`, `[ It went away ✓ ]`, `[ Already saw a doctor ]`) ship in plain Burmese, not English.
````

---

#### R4 Judge 2 — Busy Working Adult in Myanmar (Retention)

````markdown
### Round 4 Independent Judge Report
**Persona:** Busy Working Adult in Myanmar (forgets easily, gets bored fast) + Retention Specialist
**Scope Read:** `docs/superpowers/specs/2026-12-03-question-delivery-candidates-r4.md`, `CLAUDE.md`, `docs/PROJECT_OVERVIEW.md` (§2 & context).

---

### Finalist 1: `Option CF+` (Strict-Window Balanced Micro-Checkpoint Flow)

| Criterion | Score | Brief Reason |
|---|---|---|
| 1. Daily friction & speed (Day 14 fatigue after work) | **3.0 / 5** | Normal days are lean (`6–8` cards + Step-1, smart pre-fill, quick-add drink chips). However, 3x/week `Part B` days jump to `9–12` cards (`~2–2.5 min`), `B3` lists up to 10 eligible items requiring splitting/capping, and tired 8:30 PM users must mentally average 4 diet/sitting/hygiene items (*"On a typical day in the past 7 days..."*). |
| 2. Streak motivation, variety & Day-1 / Day-3 / ongoing payoff | **3.5 / 5** | Day-1 Snapshot, Day-3 Early Habit Pulse, and Grace Streak (`"၇ ရက်အတွင်း ၅ ရက်"`) are strong. However, pushing `ACT-FOOD-05` (ngapi/salt, 6 organ links) to weekly `B3` removes daily dietary payoff for Myanmar meals, normal days repeat the same `6–8` cards, and `Part C` (mood/weight/waist) is starved whenever `Part B` queues up. |
| 3. Resilience after missing 3–4 days (no catch-up guilt) | **3.5 / 5** | Capping comebacks at 1 checkpoint/open (`B2 > B1 > B3`, `≤ 12` cards) avoids a single-day mega-dump, and Grace Streak avoids reset-to-zero guilt. Still, returning after 3–4 missed days triggers **3 consecutive heavy `10–12` card sessions** (`B2`, then `B1`, then `B3`), and asking *"typical day in the past 7 days"* right after an absence creates recall guilt. |
| 4. Weekly/monthly completion consistency | **3.0 / 5** | On a realistic 3–4 opens/week schedule, almost *every* session becomes a heavy `Part A + Part B` backlog session, eliminating fast `6–8` card days and trapping irregular users out of `Part C`. Unpredictable session lengths erode habit automaticity by Week 3–4. |
| **Total (`CF+`)** | **13.0 / 20** | |

**Worst retention failure (`CF+`):** **The Imperfect-User Backlog Trap** — A busy adult checking in 3–4 days/week gets stuck in back-to-back 10–12 card `Part A + Part B` sessions (`B2 → B1 → B3`), never experiencing a light 6-card day, forced to compute 7-day mental averages when exhausted after work, and indefinitely starving `Part C`.

---

### Finalist 2: `Option F++` (Flat-Cap Daily + Single-Day Spot-Check Flow)

| Criterion | Score | Brief Reason |
|---|---|---|
| 1. Daily friction & speed (Day 14 fatigue after work) | **4.5 / 5** | Ultra-predictable `8–10` cards Mon–Sat (`~2 min` flat) and `9–11` on Sunday (`SIGN-SCREEN-01` + trimmed Core). Single-day spot-checks (`FOOD-02`, `SIT-01`, `HYG-01/02`, `SLEEP-02`) ask about *"Today / Last night"* with zero 7-day mental math. Minor friction: `+1` daily Core card (`ACT-FOOD-05`) and needing to notice a per-card `"ပြီးခဲ့သည့် ၇ ရက်အတွင်း"` pill on Tier-2 weekly items. |
| 2. Streak motivation, variety & Day-1 / Day-3 / ongoing payoff | **4.0 / 5** | Combines Day-1 Snapshot, Day-3 Pulse, and Grace Streak with natural daily micro-variety (2 rotating spot-check/weekly cards every evening so it never feels robotic). Promoting `ACT-FOOD-05` (salt/ngapi, 6 organ links) to daily gives immediate Myanmar-relevant cause-and-effect payoff. Minor gap: Tier-1 clinical items can temporarily delay Tier-3 novelty, and post-Day-7 retention hooks remain thin. |
| 3. Resilience after missing 3–4 days (no catch-up guilt) | **4.5 / 5** | Best-in-class comeback safety: strict `≤ 2` extra-slot cap never breaks on return, missed `SIGN-SCREEN-01` auto-rolls onto a trimmed Core day (`9–11` cards), and single-day spot-checks don't punish absent days with 7-day recall guilt. Slightly slower Tier-2/3 clearing for high-clinical Tier-1 users. |
| 4. Weekly/monthly completion consistency | **4.5 / 5** | A flat ~2-minute daily time box (no dreaded heavy checkpoint days) plus automatic rolling sweep healing (`even for weekend drinkers`) fits a forgetful, time-poor adult's evening routine far better over 30–90 days. Only minor risk is skim-reading errors if the `Today` vs `Past 7 days` card pill isn't visually unmistakable. |
| **Total (`F++`)** | **17.5 / 20** | |

**Worst retention failure (`F++`):** **Mixed-Window Skim Risk in the 2-Slot Tail** — Placing `Past 7 days` weekly items (`ACT-MED-01`, `ACT-MOVE-02`) directly behind `"Today"` Core cards with only a card-top `"ပြီးခဲ့သည့် ၇ ရက်အတွင်း"` pill badge risks fast-skimming, tired users answering weekly items as if they meant *"Today"* (corrupting trust in scores).

---

### Final Ranking
1. **1st: `Option F++`** (**17.5 / 20**) — Clear winner for busy, easily bored adults due to flat `~2 min` daily predictability, zero 7-day averaging on diet/sitting/hygiene, daily salt (`ACT-FOOD-05`) feedback, and guilt-free `≤ 2` extra-slot comeback resilience.
2. **2nd: `Option CF+`** (**13.0 / 20**) — Cleaner section dividers, but checkpoint spikes (`12` cards), 7-day mental averaging, and 3-day comeback backlogs create severe friction for non-daily trackers.

---

### Explicit Verdict on #1 Pick (`Option F++`)
**Are there ANY serious unaddressed retention problems left? YES.**

1. **Silent Churn Cliff from 3-Day Reminder Pause + Fragile Notification Channels (Shared Foundation §8):**
   - Reminders pause after just **`3` consecutive missed days**, relying on PWA *"Add to Home Screen"* phone notifications (unreliable across Myanmar Android/iOS browsers) and email fallback (rarely checked promptly by busy Myanmar working adults). For someone who **forgets easily**, one hectic 4-day workweek permanently silences the app with **no low-frequency win-back nudge** (e.g., a 7-day or 14-day gentle re-engagement check-in, or Myanmar-practical reminder channels).
2. **Post-Day-7 Motivation Plateau (`Day 14–30+` Boredom Cliff):**
   - Day 1 (Starting Snapshot), Day 3 (Early Habit Pulse), and Day 7 (Rolling 30-day Baseline) front-load early payoff well, but **nothing in the flow rewards consistency or highlights micro-wins at Day 14, Day 21, or Day 30** (e.g., *"You logged 5 low-salt days this week"* or habit-improvement milestones). Combined with slow `±2/day` score movement, fast-bored users have little emotional/curiosity payoff once the Week-1 novelty fades.
3. **Window-Confusion Risk on `F++` Tail Cards:**
   - As noted above, `F++` relies on a card-top pill (`"ပြီးခဲ့သည့် ၇ ရက်အတွင်း"`) to separate `"Today"` Core cards from `"Past 7 days"` Tier-2 cards; without a clear visual step break or loud phrasing in Burmese, tired users will misread the time window.
````

---

#### R4 Judge 3 — Medical Safety Reviewer

````markdown
### Round 4 Medical Safety Review — Independent Judgment

> **Scope note:** Evaluated strictly on whether the delivery design (`docs/superpowers/specs/2026-12-03-question-delivery-candidates-r4.md`) introduces safety gaps against `docs/research/check-in-questions.md` and `docs/PROJECT_OVERVIEW.md` §2.

---

### Finalist 1: `Option CF+` (Strict-Window Balanced Micro-Checkpoint Flow)

| Criterion | Score | Brief Reason |
|---|---|---|
| **1. Acute & emergency detection speed** | **3 / 5** | Unbypassable Step 1, red Unwell CTA, Day-1 `GATE-PREG/MED/DIAB`, and comeback priority `B2 > B1 > B3` are strong. However, **two serious speed gaps**: (a) `B2` (`SIGN-SCREEN-01`, `TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02`, `ACT-SLEEP-04`) does not start until **Day 7**, leaving newly onboarded pregnant (`≥28w`), diabetic, and hypertensive users unscreened for a full week; (b) the shared 4-cue daily safety screen (`Fever/Sweats`, `Chest/Breathing`, `Pain/Swelling`, `Toileting/Skin/Other`) hides **Neuro/Stroke (`BE-FAST`), Fainting, Sugar crises, and Pre-eclampsia visual cues** under `"Other"` and uses `"နေကောင်းပါသည် ✓"` (*"I feel well"*). Also, `ACT-PAIN-01` (NSAID GI bleed / ≥20w fetal kidney risk) is omitted from line 56's clinical truncation shield if `B1 + Part A` exceeds 12 cards. |
| **2. Quiet/progressive red-flag & adherence capture** | **3 / 5** | Dedicated `B1` (`ACT-MED-01`, `ACT-PAIN-01/02`) and `B2` (`TREND-BP/SUGAR`, `SIGN-SUGAR-02`) prevent weekly meds/vitals from competing in a narrow slot queue. However: (a) **`Part C` runs ONLY when zero `Part B` or `GATE-*` cards are due**, which **completely starves `MOOD-PHQ-01/GAD-01`, `TREND-WEIGHT-01` (`>5%` loss / `BMI <16.0`), `TREND-WAIST-01`, `TREND-SUGAR-02` (HbA1c), and `ACT-SLEEP-03` (sleep apnoea)** for users checking in `≤3` days/week; (b) **`7d` Heart Failure `TREND-WEIGHT-01` (urgent sudden weight gain) is missing from `B2`** and left in monthly/quarterly `Part C`; (c) `"typical day in the past 7 days"` softens `ACT-FOOD-05` (salt/ngapi) vs daily tracking. |
| **3. Open-sign follow-up & duration/escalation safety** | **3 / 5** | Daily `SIGN-FEVER-01` while febrile + 3d post-fever cleanly captures post-defervescence severe dengue, and running the parent `SIGN-*` duration/danger check (`≥2w` cough, `≥3w` mouth ulcer, clot/dengue flags) *before* counting toward the 3-check back-off prevents premature silencing of sub-threshold items. **Shared gaps remain:** (a) `[ It went away ✓ ]` has no guard against dismissing transient-but-urgent signs without doctor review (`SIGN-STROKE-01` TIA, `SIGN-CHEST-01` A2 resolved chest pain, `SIGN-WOMEN-01` opt 1 single postmenopausal bleed); (b) `"3-check gentle doctor back-off"` is not explicitly restricted away from unresolved `urgent`/`2-week` signs; (c) weekly/monthly non-fever cadence misses shorter deterioration rules (`SIGN-URINE-01` 48h non-improvement) and inline 5–30 min re-checks (`SIGN-HEAT-01` B10, `TREND-BP-01` C12, `SIGN-SUGAR-02`). |
| **4. `GATE-*` fallback safety & silence/skip honesty** | **4 / 5** | Clinical gates (`PREG/MED/DIAB`) on Day 1, conservative `"unknown"` fallbacks, volatile memory-only drafts for sensitive cards, `answer_status` (`unknown`/`skipped`/`no_device`) excluded from denominators, zero infinite skip loops, and explicit `"Not enough info yet"` (replacing the unsafe `75` default, including symptom-only organs) are major strengths. **Gaps:** (a) `"No BP cuff"` pausing `90d` for non-HTN/DM users misses rapid pre-eclampsia BP checks in pregnant women; (b) `GATE-PREG-01` `50+` auto-exemption without confirming menopause misses rare `50–54` perimenopausal pregnancies, and `60d` `"No"` caching hides `SIGN-SCREEN-01` opt 29 during early new pregnancies; (c) `Part C` starvation creates system-induced silence on `≤3d/wk` users. |
| **Total (`CF+`)** | **13 / 20** | |

- **Worst safety failure (`CF+`):** Delaying `Checkpoint B2` (`SIGN-SCREEN-01`, `TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02`, `ACT-SLEEP-04`) until **Day 7**—combined with `Part C` starving `7d` Heart Failure `TREND-WEIGHT-01` and `≤3d/wk` users' `MOOD-*` / `TREND-SUGAR-02` / `ACT-SLEEP-03`—leaves newly onboarded high-risk users (late pregnancy, insulin diabetes, hypertension, heart failure) unscreened for critical vitals and stillbirth/DKA/hypo risks during their first week (and HF weight gain indefinitely).

---

### Finalist 2: `Option F++` (Flat-Cap Daily + Single-Day Spot-Check Flow)

| Criterion | Score | Brief Reason |
|---|---|---|
| **1. Acute & emergency detection speed** | **3 / 5** | Tier 1 clinical items start immediately from Day 4 (avoiding `CF+`'s fixed Day-7 wait for `TREND-BP/SUGAR/ACT-SLEEP-04`), and Sunday/`≥7d` `SIGN-SCREEN-01` averages ~3.5d on new users (though up to 6d on Monday starts). However, `F++` shares the 4-cue daily screen omission of Stroke/Neuro/Fainting/Sugar/Vision cues **and** introduces a severe **queue-throttling bottleneck**: capping extra slots at **strictly `≤2/day`** means a multi-morbidity or returning user with 5–7 Tier 1 items (`ACT-MED-01`, `ACT-PAIN-01`, `ACT-PAIN-02`, `TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02`, `ACT-SLEEP-04`) waits **3–4 separate check-in days** to clear acute/urgent checks like `ACT-PAIN-02` (paracetamol overdose) or `TREND-BP-01` crisis. |
| **2. Quiet/progressive red-flag & adherence capture** | **2 / 5** | Promoting `ACT-FOOD-05` (ngapi/salt) to daily Core, preserving unmodified 1-day spot-check bands (`FOOD-02`, `SIT-01`, `HYG-01`), and naming `7d` Heart Failure `TREND-WEIGHT-01` are good in intent. **However, `F++`'s tiering + `≤2`-slot cap causes severe chronic-care starvation:** **`7d` Heart Failure `TREND-WEIGHT-01`, `TREND-SUGAR-02` (HbA1c), `ACT-SLEEP-03` (sleep apnoea), and `MOOD-PHQ-01/GAD-01` (explicitly blocked on any day with Tier 1 items!) are all demoted to Tier 3.** Complex chronic-disease users (HF + DM + HTN + meds, whose Tier 1 items consume 3–4 days/week + Sunday sweep) will see Tier 3 indefinitely starved behind Tier 1 & overdue Tier 2 items. Tier 1 self-congestion also delays weekly `TREND-BP/SUGAR` `"2 readings"` escalation beyond 7 days. |
| **3. Open-sign follow-up & duration/escalation safety** | **3 / 5** | Uses the same Step 1 `user_open_signs` + daily+3d post-fever dengue + pre-backoff parent-check guard as `CF+`, and Sunday/`≥7d` `SIGN-SCREEN-01` sits in Step 1. Shares all of the same unaddressed open-sign gaps (`[ It went away ✓ ]` closing transient TIA/chest-pain/postmenopausal-bleed signs, undefined 3-check backoff on urgent/cancer signs, weekly non-fever cadence missing 48h UTI worsening and 5–30 min inline re-checks), plus `TREND-WEIGHT-01` (`>5%` loss trigger for `SIGN-WEIGHT-01`) faces Tier 3 congestion. |
| **4. `GATE-*` fallback safety & silence/skip honesty** | **3 / 5** | Shares the strong Day-1 clinical `GATE-*` ordering, conservative unknown fallbacks, volatile drafts, `answer_status` exclusion from denominators, and `"Not enough info yet"` baseline rule, as well as the `90d` pregnancy BP-pause and `50+` `GATE-PREG-01` edge cases. Docked 1 point below `CF+` because the `≤2`-slot bottleneck creates **system-induced silence** (items never even asked, neither answered nor skipped) on Tier 3 (`MOOD-*`, `TREND-WEIGHT-01` HF, `TREND-SUGAR-02`, `ACT-SLEEP-03`) specifically for the highest-risk multi-morbidity users. |
| **Total (`F++`)** | **11 / 20** | |

- **Worst safety failure (`F++`):** Placing **`7d` Heart Failure `TREND-WEIGHT-01`**, **`TREND-SUGAR-02` (HbA1c)**, **`ACT-SLEEP-03`**, and **`MOOD-PHQ-01/GAD-01` (explicitly excluded on any day with a Tier-1 item)** into **Tier 3** behind a strict `≤2`-slot/day cap—so the sickest chronic-disease users (Heart Failure + Diabetes + Hypertension + regular meds, whose 5–7 Tier-1 items saturate the `2`-slot queue for 3–4 days every week) are systematically starved of depression/anxiety, HbA1c, sleep apnoea, and weekly heart-failure fluid-overload checks while urgent Tier-1 items also throttle each other across days.

---

### Final Ranking & Verdict

- **1st:** `Option CF+` (**13 / 20**)
- **2nd:** `Option F++` (**11 / 20**)

**Verdict on #1 pick (`Option CF+`): Are there ANY serious unaddressed medical safety problems left in the delivery design?**
**YES.** `Option CF+` is safer than `Option F++` because it groups clinical vitals (`B2`) and meds/painkillers (`B1`) without Tier-1 cross-throttling or Tier-3 exclusion rules, **but serious unaddressed medical safety problems remain** before implementation/clinician review:
1. **`CF+` Day-7 delay for `B2`:** First `SIGN-SCREEN-01`, `TREND-BP-01`, `TREND-SUGAR-01`, `SIGN-SUGAR-02`, and `ACT-SLEEP-04` (`≥28w` stillbirth tip) wait until **Day 7**—too late for newly onboarded pregnant, diabetic, or hypertensive users. (`B2` vitals/sleep-position/sweep need Day 1–2 entry once Day-1 gates trigger them.)
2. **Blind spots on the shared daily 4-cue screen:** Omitting **Head/Stroke (`BE-FAST`)**, **Fainting**, **Blood sugar**, and **Pre-eclampsia visual cues** from the 4 visible daily prompts (lumping them under `"Other"`) plus the `"I feel well ✓"` button label risks missed TIAs/strokes and silent-condition false reassurance on non-sweep days.
3. **`Part C` starvation + HF weight placement (`CF+`) + `ACT-PAIN-01` shield:** Users opening `≤3` days/week never reach `Part C` (`MOOD-*`, `TREND-WEIGHT-01`, `TREND-SUGAR-02`, `ACT-SLEEP-03`); `7d` Heart Failure `TREND-WEIGHT-01` belongs in `B2`, not `Part C`; and `ACT-PAIN-01` must be protected alongside `ACT-PAIN-02` against `B1` truncation.
4. **Shared `user_open_signs` & `90d` pregnancy BP-pause flaws:** `[ It went away ✓ ]` must not clear transient-but-urgent signs (`SIGN-STROKE-01`, `SIGN-CHEST-01` A2, `SIGN-WOMEN-01` opt 1) without doctor confirmation; the 3-check back-off must exclude `urgent`/`within 2 weeks` signs; `SIGN-URINE-01` needs 48h escalation; and `"No BP cuff"` in pregnancy must not pause `TREND-BP-01` clinic/midwife prompts for `90d` (nor `90d` for `"No scale"` in Heart Failure).
````

---

#### R4 Judge 4 — Burmese Language, Culture, Shared-Phone Privacy & Low-Connectivity Reviewer

````markdown
### Round 4 Independent Review — Burmese Language, Culture, Shared-Phone Privacy & Low-Connectivity

Reviewed strictly from:
- `docs/superpowers/specs/2026-12-03-question-delivery-candidates-r4.md`
- `CLAUDE.md`
- `docs/PROJECT_OVERVIEW.md` (Section 2)

---

### Finalist 1: `Option CF+` (Strict-Window Balanced Micro-Checkpoint Flow)

| Criterion | Score (/5) | Reasons |
|---|---|---|
| **1. Shared household phone privacy & volatile draft safety** | **4 / 5** | Neutral optional card (`[ ဖွင့်မည် ] / [ ကျော်မည် ]`) with no `🔒` badge, volatile memory cleared immediately on skip/submit, and explicit day separation so sensitive cards (`ACT-ALC`, `SIGN-SCREEN-01` opts 30–35, `MOOD-*`, `ACT-TOB-02`) never cluster together. Docked because Step 1 `user_open_signs` follow-ups (`SIGN-GENITAL-01`, `SIGN-PREG-01`, `SIGN-WOMEN-01/02`, `SIGN-MEN-01`, `SIGN-BREAST-01`), same-day `[ ယနေ့အဖြေများ ထပ်မံပြင်ဆင်မည် ]` edits, and `ACT-TOB-01` smart pre-fill are not explicitly stealth-gated; also no explicit `user_id` scoping/logout wipe on `localStorage` or neutral push-notification text. |
| **2. Respectful plain Burmese tone & cultural/unit fit** | **4 / 5** | Natural, pure Burmese Home/CTA copy (`"၇ ရက်အတွင်း ၅ ရက် စစ်ဆေးပြီး"`, zero English code-switching), Myanmar `ပေါင် (lb)` / `လက်မ (in)`, `50+`/menopause `GATE-PREG-01` exit, `လက်ဖက်ရည် / 3-in-1 / အချိုရည်` chips, and clean `Part A / B / C` section dividers that prevent elders from confusing time windows. Docked because 4 weekly items (`ACT-FOOD-02/05`, `ACT-SIT-01`, `ACT-HYG-01`) use *"typical day in the past 7 days"* mental averaging (harder for 65+ elders than concrete *"Today"*), `ACT-FOOD-05` (*ngapi*/salt) is weekly instead of daily, several spec labels remain English placeholders, and the 68-question bank is explicitly **not native-Burmese-approved**. |
| **3. Cheap Android & patchy 3G/4G resilience** | **4 / 5** | Single-bundle `GET /api/check-in/today` (questions + all 23 `SIGN-*` drills), offline outbox preserving client `report_date`, rule-first `OrganScoreService` + instant template fallback (never hangs on OpenRouter over 3G), and `🔊` pre-recorded MP3 clips that hide cleanly offline. Docked because checkpoint days reach `≤ 12` cards (`B3` may exceed 5 and need splitting), 68+23 MP3 clips lack a data/storage/bitrate budget and option-level read-aloud spec for low-storage Androids, and Myanmar's dominant OEMs (Xiaomi/Oppo/Vivo) aggressively kill PWA push reminders while email fallback misses non-email elders. |
| **4. Honest consent & non-coercive sensitive prompts (`OQ02`/`OQ03`)** | **4 / 5** | Clear `[ ဖွင့်မည် ] / [ ကျော်မည် ]` opt-in, `'unknown'`/`'skipped'` excluded from denominators with zero punitive re-prompts or skip loops, plain Burmese *"စိတ်ခံစားမှု စစ်ဆေးချက်"* + `OQ02` helpline card, and zero sensitive-card clustering. Docked because the spec omits plain-Burmese non-coercive consent wording inside the optional card (reassuring elders skipping won't penalize them) and does not confirm a real, reachable Myanmar local helpline for `OQ02`. |
| **Total (`Option CF+`)** | **16 / 20** | |

**Worst cultural/privacy failure (`CF+`):** Unwrapped `user_open_signs` Step 1 follow-ups and same-day `[ ယနေ့အဖြေများ ထပ်မံပြင်ဆင်မည် ]` re-edits can surface sensitive reproductive/genital/pregnancy symptoms (`SIGN-GENITAL-01`, `SIGN-PREG-01`, `SIGN-WOMEN-01/02`) right at the top of the screen on a shared household phone (alongside visible `ACT-TOB-01` pre-fill and a 68-entry question bank that is not yet native-Burmese-approved).

---

### Finalist 2: `Option F++` (Flat-Cap Daily + Single-Day Spot-Check Flow)

| Criterion | Score (/5) | Reasons |
|---|---|---|
| **1. Shared household phone privacy & volatile draft safety** | **3 / 5** | Shares the stealth optional card, volatile-only private drafts, and no `🔒` badge, plus Sunday sweep keeps `SIGN-SCREEN-01` away from routine Tier 2 extras. However, besides the shared Step 1 `user_open_signs`, same-day edit, `ACT-TOB-01` pre-fill, and `localStorage` multi-user gaps, `F++` only blocks `ACT-TOB-02` from pairing with `MOOD-*` or `ACT-ALC` — leaving `ACT-ALC-01/02` (Tier 2) and `MOOD-PHQ-01+GAD-01` (Tier 3) able to land together in the same 2-slot tail on a non-Tier-1 day. |
| **2. Respectful plain Burmese tone & cultural/unit fit** | **4 / 5** | Preserves concrete `"Today / Last night"` recall on `ACT-FOOD-02`, `ACT-SIT-01`, `ACT-HYG-01/02` (no *"typical day in the past 7 days"* mental math for elders), promotes `ACT-FOOD-05` (*ngapi*/salt — 6 organ links) to daily (accurate for Myanmar meals), and shares `lb`/`in`, `50+`/menopause `GATE-PREG-01` exit, pure Burmese Home copy, and quick-add drink chips. Docked because mixing `"Today"` spot-checks and `"Past 7 days"` items (`ACT-MED-01`, `ACT-MOVE-02`) inside the same 2-slot tail relies on a small per-card `"ပြီးခဲ့သည့် ၇ ရက်အတွင်း"` pill badge that elders on `360px` screens can miss; plus the 68-item bank is still not native-Burmese-approved. |
| **3. Cheap Android & patchy 3G/4G resilience** | **4 / 5** | Ultra-flat `8–11` cards max every day (`~2 min`, strict `≤ 2` extras/day) with zero checkpoint spikes, plus the same `GET /api/check-in/today` pre-bundle, offline outbox, rule-first template fallback, and offline-hiding MP3 audio. Docked for the same unbudgeted MP3 storage/data footprint across 68+23 clips, volatile state loss if low-RAM Android kills the tab mid-card, and OEM battery-saver killing PWA reminders. |
| **4. Honest consent & non-coercive sensitive prompts (`OQ02`/`OQ03`)** | **3 / 5** | Neutral `[ ဖွင့်မည် ] / [ ကျော်မည် ]` choice, non-punitive `'unknown'`/`'skipped'` handling without skip loops, and plain Burmese *"စိတ်ခံစားမှု စစ်ဆေးချက်"* + `OQ02` helpline card. Docked because `F++` does not prevent `ACT-ALC-01/02` and `MOOD-PHQ-01+GAD-01` from colliding in the 2-slot tail (two consecutive sensitive stealth prompts in one short check-in), plus the shared gaps on plain-Burmese consent framing and verified Myanmar `OQ02` helpline info. |
| **Total (`Option F++`)** | **14 / 20** | |

**Worst cultural/privacy failure (`F++`):** On top of the unwrapped Step 1 `user_open_signs` / same-day edit shared-phone leaks and unapproved Burmese question bank, `F++`'s rolling 2-slot queue does not prevent `ACT-ALC-01/02` and `MOOD-PHQ-01+GAD-01` from landing back-to-back in the same session, and its mixed `"Today"` / `"7d"` tail relies on small per-card pill badges that older users can easily misread.

---

### Final Ranking & Verdict

- **1st:** **`Option CF+` (`16 / 20`)**
- **2nd:** **`Option F++` (`14 / 20`)**

**Explicit verdict on #1 pick (`Option CF+`): Are there ANY serious unaddressed cultural/privacy/connectivity problems left in the delivery design?**
**YES.** Four concrete issues remain unaddressed and should be resolved in the spec before implementation:
1. **Shared-phone leaks outside the optional card (`Privacy`):** Step 1 `user_open_signs` follow-ups for sensitive signs (`SIGN-GENITAL-01`, `SIGN-PREG-01`, `SIGN-WOMEN-01/02`, `SIGN-MEN-01`, `SIGN-BREAST-01`), same-day `[ ယနေ့အဖြေများ ထပ်မံပြင်ဆင်မည် ]` re-edits, and `ACT-TOB-01` smart pre-fill need stealth/masking rules, and `localStorage` drafts/outbox must be scoped per `user_id` and wiped on logout (with neutral push-notification text).
2. **Unapproved Burmese question bank & elder `"typical day"` phrasing (`Language/Culture`):** All 68 bank entries remain **not native-Burmese-approved**, all English spec labels need polite native Burmese copy (`Eng`/`Bur`), and the 4 `"typical day in the past 7 days"` items in `B3` should be tested with 65+ Burmese elders for comprehension.
3. **Unverified Myanmar `OQ02` helpline & consent copy (`Culture/Safety`):** `OQ02` must point to a real, reachable Myanmar helpline (not a placeholder), and the `[ ဖွင့်မည် ] / [ ကျော်မည် ]` card needs a brief plain-Burmese non-coercive explanation that skipping will not hurt scores.
4. **Low-end Android audio & reminder reality (`Connectivity/Hardware`):** `🔊` MP3 clips (68+23 items, including options for low-literacy/low-vision elders) need a strict bitrate/lazy-cache budget so they don't blow mobile data or 16–32GB storage, and PWA reminder plans need to account for Xiaomi/Oppo/Vivo background-kill behavior.
````

---

#### R4 Judge 5 — Data & Rule-Based Scoring Reviewer

````markdown
# Round 4 Independent Review — Data & Rule-Based Scoring

*(Read only: `docs/superpowers/specs/2026-12-03-question-delivery-candidates-r4.md`, `CLAUDE.md`, `docs/PROJECT_OVERVIEW.md` §2, and `docs/research/check-in-questions.md`.)*

---

## Verified Organ-Link Audit (from `check-in-questions.md`)
- `ACT-FOOD-03`: **Heart** (weak), **Gall Bladder** (weak — **sole Gall Bladder habit**).
- `ACT-FOOD-04`: **0 organ links** (`—`; tooth decay only, teeth not in 16 organs).
- `ACT-FOOD-05`: **6 organ links** — **Blood Vessels** (strong), **Heart** (strong), **Kidney** (moderate), **Stomach** (moderate), **Bone** (moderate — **sole habit link for Bone in ages 18–64**, since `ACT-MOVE-01/02` Bone links apply only at `65+`), **Pancreas** (weak).
- `ACT-MOVE-02`: **Muscles** (moderate — **sole Muscles habit**), **Bone** (`65+` only, strong).
- `ACT-HEAT-02`: **Skin** (moderate — **sole Skin habit**).
- `ACT-SLEEP-02`: **0 direct links** (acts via `ACT-SLEEP-01` → Heart, Blood Vessels, Brain, Pancreas).
- `ACT-SLEEP-03`: **Blood Vessels, Heart, Pancreas, Brain** (moderate).
- `ACT-SLEEP-04`: **Uterus** (moderate, pregnancy `≥28w`).
- `TREND-WEIGHT-01`: **Pancreas** (strong), **Heart** (strong), **Blood Vessels** (moderate).
- `TREND-WAIST-01`: **Pancreas** (moderate), **Blood Vessels** (moderate).
- `TREND-BP-01`: **Blood Vessels, Heart, Kidney, Brain**, and in pregnancy **Uterus + Blood Vessels** (strong).
- `TREND-SUGAR-01`: **Pancreas, Brain** (strong).
- `TREND-SUGAR-02`: **Pancreas** (moderate).
- `MOOD-PHQ-01` & `MOOD-GAD-01`: **Brain** (sign worth following up), **Heart** (weak), **Blood Vessels** (weak).

---

## Finalist 1: `Option CF+` — **15 / 20**

1. **16-organ coverage & month-over-month comparability — 3 / 5**
   - Full `68`-entry coverage; weekly `7d` checkpoints stabilize month-over-month comparisons for `B1` (`ACT-MOVE-02` Muscles, `ACT-PAIN-01/02`, `ACT-TOB-03`, `ACT-ALC-01/02`) and `B2` (`TREND-BP/SUGAR`, `SIGN-SCREEN-01`).
   - *Deductions:* Putting `ACT-FOOD-05` (`6` organ links; **sole 18–64 Bone habit** and key non-NSAID **Stomach** habit) inside `B3` alongside `9–10` other items under a `≤5`-card checkpoint cap (`≤12` total) causes `B3` truncation or splitting, and `B2 > B1 > B3` priority starves `B3` and `Part C` (`MOOD-*`, `TREND-WEIGHT-01`, `ACT-SLEEP-03`) for 3–5 day/week users. `Skin` (`ACT-HEAT-02`, hot days only, max 1×/week) drops below `≥3` inputs/30d in cool/rainy months or indoor users.

2. **Psychometric & time-window integrity — 4 / 5**
   - Cleanest section-level window separation (`Part A` Today/Last Night vs `Part B` `"📅 ပြီးခဲ့သည့် ၇ ရက်အတွင်း..."` vs `Part C` `"📅 ပြီးခဲ့သည့် ၂ ပတ် / ၁ လအတွင်း..."`), keeping `MOOD-*` strictly `≥14d` and `ACT-HEAT-02` `"Today"`.
   - *Deductions:* Converting `ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-SIT-01`, `ACT-HYG-01` to *"typical day in the past 7 days"* introduces cognitive averaging bias; `ACT-HYG-02` (`"Yesterday"` times) and `ACT-SLEEP-02` (`"Last night"` multi-select of 4 insomnia symptoms) are converted to `7d` day/night counts without re-specified option bands (and `ACT-SLEEP-02` loses symptom detail); `ACT-FOOD-04` (`Today` bands) has unspecified framing inside `B3`.

3. **Bias immunity — 4 / 5**
   - Strong immunity to weekday confounding (all `Part B` items capture the full 7 days regardless of check-in day) and autopilot (deliberate 1-tap confirm only on `SLEEP-01/TOB-01/BETEL-01`; no pre-fill on food/drinks/mood/trends; `90d` `"used to"` re-checks).
   - *Deduction:* Lowest-priority `B3` overflow + `Part C` gating (`zero Part B/GATE due`) creates slot starvation for `B3`/`Part C` items when users miss days.

4. **Clean `null`/skip/no-device handling & missed-day denominator honesty — 4 / 5**
   - Clean `answer_status` (`answered`/`unknown`/`skipped`/`no_device`), exclusion from denominators, `30d/90d` no-device back-off, `≥4/7` prorated `ACT-MOVE-01`, `≥7` active days for 30d baseline, `≥3` informative inputs/30d per organ (`"Not enough info yet"` fallback including symptom-only Prostate / non-smoker Bladder / non-pregnant non-smoker Uterus), and `B2 > B1 > B3` `1`-checkpoint/day comeback rule.
   - *Deductions:* `B3` truncation/split causes uneven denominators across `B3` items; `ACT-HYG-02` option 4 (`no natural teeth — not scored`) lacks an explicit `7d` denominator rule; non-drinker `Liver` relies on `ACT-DRINK-02`'s weak indirect sweet-drink link (`risk of false precision` if counted as full `≥3` coverage).

- **Worst data/scoring failure (`CF+`):** **`B3` (`9–10` items under a `≤5` cap) + `Part C` starvation**, compounded by putting `6`-organ `ACT-FOOD-05` (sole 18–64 **Bone** habit) in `B3` instead of daily `Part A` and unvalidated `7d` conversions on `ACT-HYG-02` / `ACT-SLEEP-02`.

---

## Finalist 2: `Option F++` — **11 / 20**

1. **16-organ coverage & month-over-month comparability — 3 / 5**
   - Promoting `ACT-FOOD-05` (`6` links, sole 18–64 `Bone` habit) to Daily Core ahead of `0`-link `ACT-FOOD-04` is a strong data gain.
   - *Deductions:* Strict `≤2` extra-slot cap (`12` slots/week Mon–Sat max; `6–8` for Grace-Streak users) faces **`15–20` slots/week** of demand (`5–6` Tier 1 + `~12–14` Tier 2 + `~1–2` Tier 3). Because Tier 1 never yields, **Tier 2** (`ACT-MOVE-02` = **sole `Muscles` habit**, `ACT-HYG-01`/`ACT-TOB-03` = **`Lungs`**) stretches past `7d` and can fall below `3` inputs/30d for chronic users, while `1-day` spot-checks (`N=3–5` days/month) create high month-over-month variance.

2. **Psychometric & time-window integrity — 3 / 5**
   - Preserves unmodified `1-day` `"Today / Last night"` wording and exact sourced option bands for `ACT-FOOD-02/04/05`, `ACT-SIT-01`, `ACT-HYG-01/02`, `ACT-SLEEP-02`, `ACT-CAF-01`, `ACT-HEAT-02`.
   - *Deductions:* Mixing `Today`, `Yesterday` (`ACT-HYG-02`), `Past 7d` (`MED-01/PAIN/MOVE-02`), and `Past 14d/30d` (`MOOD/SLEEP-03/TOB-02`) inside the same 2-slot tail with only small per-card header pills causes **time-window whiplash** for 65+ users; chronic overflow stretches `MOOD-*` past its `14d` window.

3. **Bias immunity — 2 / 5**
   - *Two severe structural biases:*
     1. **Slot starvation:** Tier 1 (`ACT-MED-01`, `ACT-PAIN-01/02`, `TREND-BP/SUGAR`, `SIGN-SUGAR-02`, `ACT-SLEEP-04`) eats up to 6/12 weekly slots, and **`MOOD-PHQ-01 + GAD-01` is explicitly blocked on any day with a Tier-1 item** — starving depression/anxiety screening for the exact multi-condition users at highest risk (e.g., medication non-adherence). Meanwhile `0`-link `ACT-FOOD-04` competes on equal staleness footing with sole-habit `ACT-MOVE-02`.
     2. **Weekday confounding (Sunday blind spot):** Blocking routine Tier 2 extras on Sunday (`SIGN-SCREEN-01` day) systematically excludes Sundays from `1-day` spot-checks (`FOOD-02`, `FOOD-04`, `SIT-01`, `HYG-01/02`, `SLEEP-02`).

4. **Clean `null`/skip/no-device handling & missed-day denominator honesty — 3 / 5**
   - Shares Section 1 `answer_status`, `no_device` back-off, `≥3` inputs/30d, and daily `ACT-FOOD-05` resilience.
   - *Deductions:* Under staleness overflow, sparse Sunday-excluded `1-day` spot-checks (`3–4` days/month) lack explicit sampling-exposure weighting; `ACT-MOVE-02` can silently fall below `3` inputs/30d on chronic users; paired items (`TREND-SUGAR-01 + SIGN-SUGAR-02`, `ACT-ALC-01 + ACT-ALC-02`, `MOOD-PHQ-01 + GAD-01`) have ambiguous 1-slot vs 2-slot accounting under `max 2`.

- **Worst data/scoring failure (`F++`):** **Chronic extra-slot starvation (`15–20` weekly demand vs `≤2`/day Mon–Sat cap) + Sunday Tier-2 suppression**, starving `MOOD-*` on Tier-1-heavy chronic users, stretching `ACT-MOVE-02` (`Muscles`), and blinding `1-day` spot-checks to Sundays.

---

## Final Ranking & Verdict

- **1st:** **`Option CF+` (`15 / 20`)**
- **2nd:** **`Option F++` (`11 / 20`)**

- **Are there ANY serious unaddressed data/scoring problems left in `Option CF+`? YES.**
  1. **`B3` overflow (`9–10` items vs `≤5` cap) & `Part C` starvation:** Splitting `B3` steals a `Part C` light day (leaving `Part B` on 4 days/week), while capping drops tail items — and `B2 > B1 > B3` preemption starves `Part C` (`MOOD-*`, `TREND-WEIGHT-01`, `ACT-SLEEP-03`, `ACT-TOB-02`) for 3–5 day/week users. Moving `6`-organ `ACT-FOOD-05` (sole 18–64 **Bone** habit) into daily `Part A` (even as a trade-off) and fixing `B3` item count is needed.
  2. **Broken `7d` rewording on `ACT-HYG-02`, `ACT-SLEEP-02`, and ambiguous `ACT-FOOD-04`:** `ACT-HYG-02` (`"Yesterday"` times) and `ACT-SLEEP-02` (`"Last night"` multi-select) lack valid `7d` count option bands, and `ACT-FOOD-04` needs explicit `"typical day"` vs `7d` framing.
  3. **Weak/seasonal single-habit organ scoring gaps:** `Skin` (`ACT-HEAT-02`, hot days only, max 1×/week) drops to `"Not enough info yet"` outside hot weather, and non-drinker `Liver` risk-of-false-precision if `ACT-DRINK-02`'s weak indirect sweet-drink link satisfies `≥3` inputs/30d without a strength/relevance gate.
````

---

#### R4 Judge 6 — Lead Software Engineer (Laravel 12 + React 19 + MariaDB)

````markdown
## Round 4 Independent Engineering Judgment (`Option CF+` vs `Option F++`)

Evaluated as Lead Software Engineer (Laravel 12 + React 19 + MariaDB) against `docs/superpowers/specs/2026-12-03-question-delivery-candidates-r4.md`, `CLAUDE.md`, `docs/PROJECT_OVERVIEW.md`, `docs/DATABASE_SCHEMA.md`, and `organ-track-be/routes/api.php`.

---

### 1. Option CF+ (`Light-Checkpoint Window Flow`) — **14 / 20**

- **Incremental architecture fit (`Home.jsx`, `Questions.jsx`, `health_reports` vs `ai_reports`): 4 / 5**
  - Cleanly fits single Home Start CTA + red Unwell CTA (`health_reports` vs `ai_reports`). Section-level grouping (`Part A 24h`, `Part B 7d`, `Part C 14d+`) aligns naturally with a stepped `Questions.jsx` UI and makes same-day `"Update today's answers"` re-hydration deterministic per bucket. Docked 1 point because `Part B3` lists **10** broadly-eligible items, violating its stated `~3–5` checkpoint size and forcing dynamic truncation/splitting inside `Questions.jsx`.
- **Schema & scheduler simplicity (stateless PHP, cap rules, no skip-loops/collisions): 3 / 5**
  - Shares the clean `questions.code`, `user_answers` (`option_id` nullable, `answer_payload`, `answer_status`), and `user_open_signs` extensions, and avoids skip-loops via `answer_status='skipped'`. However, the stateless PHP scheduler is noticeably heavier: Days 1–3 gate holdoff, `ACT-HEAT-02` 1×/week guard, 3 distinct `Part B` checkpoints with different start offsets (`Day 4 / Day 7 / Day 5 or +2`), comeback priority (`B2 > B1 > B3`), `Part C` light-day-only exclusion, `MOOD-*` vs `ACT-TOB-02` collision guard, **and an unspecified `B3 > 5` overflow splitter**.
- **Offline/network resilience & OpenRouter fallback safety: 4 / 5**
  - `GET /api/check-in/today` pre-bundling `23 SIGN-*` drills + rule-first `OrganScoreService` with OpenRouter template fallback is strong. Grouping stealth cards into `B1`/`B2`/`Part C` keeps routine `Part A` days free of volatile-memory vs offline-outbox conflicts. Docked 1 point because `ACT-FOOD-05` (6 organ links) sits in weekly `B3` (giving `OrganScoreService` less frequent salt signal) and `B3` dynamic splitting complicates offline replay determinism.
- **Testability (`PHPUnit` / `node --test`) & phased delivery ease: 3 / 5**
  - Underspecified `B3 > 5` split/cap rules block deterministic golden-path `PHPUnit` tests until another sub-scheduler is designed. Rewording 4 items (`ACT-FOOD-02`, `05`, `SIT-01`, `HYG-01`) to *"typical day in the past 7 days"* also adds extra clinical + Burmese copy review before shipping.
- **Worst engineering trap (`CF+`):**
  - **The `Part B3` 10-card overflow & silent starvation trap.** `B3` contains 10 mostly-ungated items (`ACT-FOOD-02/04/05/06/07`, `ACT-SIT-01`, `ACT-HYG-01/02`, `ACT-SLEEP-02`, `ACT-CAF-01`). Combined with Step 1 (`1–2`) + `Part A` (`6–8`), `B3` hits `15–20` cards—breaking the `<= 12` hard ceiling. Capping at `<= 12` without an item-level staleness queue permanently starves tail items (`ACT-HYG-02`, `ACT-SLEEP-02`, `ACT-CAF-01`) and squeezes out `Part C` light days; adding an item-level staleness queue means implementing `F++` *inside* `CF+`.

---

### 2. Option F++ (`Flat-Cap Daily + Single-Day Spot-Check`) — **17 / 20**

- **Incremental architecture fit (`Home.jsx`, `Questions.jsx`, `health_reports` vs `ai_reports`): 4 / 5**
  - Clean fit with `Home.jsx`, `health_reports` (`UNIQUE(user_id, report_date)`), and `ai_reports`. Keeps every session ultra-flat (`8–11` cards) on `360px` screens and elevates daily `ACT-FOOD-05` (`6 organ links`) into Core. Docked 1 point because `Questions.jsx` needs per-card timeframe pill badges (since `"Today"` spot-checks and `"Past 7 days"` items share the 2 extra slots), and `GET /api/check-in/today` must anchor to today's already-submitted `user_answers` during same-day `"Update today's answers"` so the staleness picker doesn't swap in 2 *different* extras on an 8 PM edit.
- **Schema & scheduler simplicity (stateless PHP, cap rules, no skip-loops/collisions): 4 / 5**
  - One unified stateless staleness formula (`days_since_answered - cadence_days`, treating `'answered'|'unknown'|'skipped'|'no_device'` uniformly so skip-loops are impossible) + Tier sort + `slice(0, 2)` + rolling `>=7d` `SIGN-SCREEN-01` Sunday sweep. Much simpler PHP than `CF+`. Docked 1 point for **Tier 3 starvation & slot-budget math** (12 Tier-2 items at `4d–7d` cadences ≈ 15 slots/wk + Tier-1 clinical items competing for `6 days × 2 = 12` extra slots/wk; `MOOD-*` gated on *"no Tier-1 items"* can starve for DM/HTN users) and **slot vs card ambiguity** on paired items (`TREND-SUGAR-01+SIGN-SUGAR-02`, `ACT-ALC-01+02`, `MOOD-PHQ-01+GAD-01`).
- **Offline/network resilience & OpenRouter fallback safety: 4 / 5**
  - Smaller, bounded `GET /api/check-in/today` payload (`8–11` cards + `23 SIGN-*` drills); stateless staleness automatically self-heals when an offline outbox payload for `report_date = T-1` syncs late; daily `ACT-FOOD-05` feeds higher-signal data into rule-first `OrganScoreService` before optional `OpenRouterClient` narration. Docked 1 point for the shared unresolved conflict between volatile-only sensitive state and persistent offline outbox queuing, plus needing strict `report_date` binding on late outbox replay of single-day spot-checks (`ACT-FOOD-02`, `SIT-01`, `HYG-01`).
- **Testability (`PHPUnit` / `node --test`) & phased delivery ease: 5 / 5**
  - `CheckInScheduleService` is a pure deterministic function ideal for `PHPUnit` `dataProvider` multi-day simulations (Days 1–90, missed-day healing, skip handling, `<= 11` card invariants), and client rendering/outbox tests map cleanly to `node --test`. Preserves original 1-day bank thresholds unchanged and supports trivial phased rollout (Core + Tier 1 first, then Tier 2/3 config entries).
- **Worst engineering trap (`F++`):**
  - **Tier 1/2 slot deficit starving `Tier 3` (`MOOD-*` / `TREND-WEIGHT-01`) + same-day re-edit slot drift.** With `12` extra slots/week (`6 days × 2`), users with multiple Tier-1 items (e.g., DM + HTN + pain meds) leave zero Tier-1-free days—starving `MOOD-PHQ-01+GAD-01` indefinitely under the *"no Tier-1 items"* rule—while a naive stateless query on `"Update today's answers"` treats 8 AM extras as `days_since = 0` and rotates in 2 new questions at 8 PM.

---

### Final Ranking
1. **1st: `Option F++` (17 / 20)**
2. **2nd: `Option CF+` (14 / 20)**

### Explicit Verdict on #1 Pick (`Option F++`): Are there ANY serious unaddressed engineering problems left?
**YES.** While `Option F++` is the clear architectural winner, **4 concrete engineering issues remain unaddressed** and must be resolved in the implementation spec before coding:

1. **Same-day `"Update today's answers"` state & job-idempotency gap (`health_reports` + `user_answers` + `OrganScoreService`):**
   - `user_answers` currently has `answered_date` (client `datetime`), no `report_date` column, and no uniqueness per `(user_id, question_id, report_date)`, while `AnswerController::submitDaily` currently blocks re-submit with `409`. The spec must define: (a) anchoring `GET /api/check-in/today` to today's existing `user_answers` so 8 PM edits re-open the *same* 2 extra cards; (b) atomic upsert/replace of today's daily `user_answers`; and (c) handling an in-flight or completed `GenerateDailyHealthReportJob` (`health_reports.status` `pending`/`processing`/`completed`) so `organ_score_histories` does not apply the `±2` daily score delta twice on the same day.
2. **Tier 3 (`MOOD-*`) starvation & paired-card slot accounting under `max 2 extras/day`:**
   - Need explicit slot-vs-card rules for `TREND-SUGAR-01+SIGN-SUGAR-02`, `ACT-ALC-01+02`, and `MOOD-PHQ-01+GAD-01` (counting paired 2-card items as `2` slots or relaxing the cap to `<= 12` on `MOOD` days), plus an overdue escalation cap (e.g., once `MOOD-*` is `>= 21d` overdue, promote it over Tier-2 / allow it alongside 1 Tier-1 item so DM/HTN users are not starved).
3. **Volatile sensitive memory vs offline outbox persistence contradiction:**
   - Sensitive items (`ACT-ALC-01/02`, `MOOD-*`, `ACT-TOB-02`, `SIGN-SCREEN-01` opts `30–35`) are banned from `localStorage` drafts, yet the offline outbox persists failed submits for later replay. The spec must explicitly resolve how offline submits containing sensitive answers are handled (e.g., omit sensitive fields with user notice, keep in memory/session only, or explicitly permit encrypted/ephemeral outbox with wipe-on-sync).
4. **MariaDB schema/index & SQLite test-parity gaps (`DATABASE_SCHEMA.md`):**
   - `user_answers` currently has only single-column FK indexes; stateless staleness scans need a composite index (e.g. `(user_id, ai_report_id, answered_date, question_id)` or `report_date`). `questions.code` must preserve existing `235` rows' FK integrity on `user_answers`, and migrations must explicitly match MariaDB collations (`utf8mb4_general_ci` on `user_answers`/`health_reports` vs `utf8mb4_unicode_ci` on `questions`/`users`) and verify `ENUM`/`JSON` constraints on MariaDB since `phpunit.xml` runs on SQLite.
````

---

#### R4 Judge 7 — Skeptic / Devil's Advocate

````markdown
## Round 4 Independent Skeptic / Devil's Advocate Judgment

*(Read only `docs/superpowers/specs/2026-12-03-question-delivery-candidates-r4.md`, `CLAUDE.md`, and `docs/PROJECT_OVERVIEW.md`.)*

---

### Finalist 1: `Option CF+` — Strict-Window Balanced Micro-Checkpoint Flow
**Scores (`12 / 20`):**
1. **Realistic 14-day survival in Myanmar households:** `3 / 5`
2. **Resistance to autopilot / blind tapping & complacency:** `3 / 5`
3. **Week-1 drop-off vs value balance:** `4 / 5`
4. **Absence of unseen operational/UX failure modes:** `2 / 5`

**Sharp Critique:**
- **Strengths:** Cleanest elder mental model (`Part A Today` vs `📅 Past 7 days` vs `📅 Past 2 weeks/1 month`), zero mid-session recall-window whiplash, calm Days 1–3 gate ramp (`3+2+2`), and `B2 > B1 > B3` recovery avoids comeback ambushes.
- **Weaknesses:**
  - **Pushes `ACT-FOOD-05` (`ngapi`/salt — 6 organ links) to weekly B3**, losing real-time tracking of Myanmar's biggest daily hypertension/kidney/stomach habit and replacing it with rosy weekly averaging.
  - **Converts 4 items (`ACT-FOOD-02`, `ACT-FOOD-05`, `ACT-SIT-01`, `ACT-HYG-01`) to *"on a typical day in the past 7 days"***, introducing recall/optimism bias and modifying bank semantics without doctor or native-Burmese validation.
  - **Inherits all shared Myanmar loopholes:** 8 AM `"Today"` false-zero check-ins when Web Push fails on budget Androids, 1-tap Step-1/pre-fill zombie-taps, and post-submit shared-phone privacy leaks.

**Concrete Failure Modes (`CF+`):**
1. **B3 10-Card Overflow & `Part C` Starvation:** `Checkpoint B3` actually contains **10 items** (`FOOD-02/05`, `SIT-01`, `HYG-01`, `FOOD-04/06/07`, `HYG-02`, `SLEEP-02`, `CAF-01`). Combined with Step-1 Safety (`1`) + `Part A` (`6–9` cards, up to `10` on hot tobacco/betel days), a single B3 day hits **17–19 cards** — blowing past the promised `≤ 12` ceiling. Conversely, enforcing `≤ 12` splits B3 across **2–3 opens** (and B1/B2 across 2–3 opens on complex users), occupying **5–7 days/week**. Since `Part C` (`MOOD-PHQ-01+GAD-01`, `TREND-WEIGHT-01`, `TREND-WAIST-01`, `ACT-SLEEP-03`, `ACT-TOB-02`, `HbA1c`) can ONLY run when **zero** `Part B` or `GATE-*` items are due, any realistic 4–5 day/week user will **indefinitely starve `Part C`**.
2. **Same-Day Edit (`Update today's answers`) Side-Effects:** Re-opening at 8 PM after an 8 AM save risks double-counting `B3` (`"+2 openings after B1"`), mis-incrementing `user_open_signs` (`3-check doctor back-off`), or colliding with `GenerateDailyHealthReportJob` (`±2`/day organ-score clamping in `PROJECT_OVERVIEW.md` §6).

---

### Finalist 2: `Option F++` — Flat-Cap Daily + Single-Day Spot-Check Flow
**Scores (`10 / 20`):**
1. **Realistic 14-day survival in Myanmar households:** `3 / 5`
2. **Resistance to autopilot / blind tapping & complacency:** `2 / 5`
3. **Week-1 drop-off vs value balance:** `3 / 5`
4. **Absence of unseen operational/UX failure modes:** `2 / 5`

**Sharp Critique:**
- **Strengths:** Promoting `ACT-FOOD-05` (`ngapi`/salt) to the Daily Core is clinically smart for Myanmar, and keeping `FOOD-02/SIT-01/HYG-01/02/SLEEP-02` as true `"Today / Last night"` items preserves unmodified bank thresholds.
- **Weaknesses:**
  - **Severe Time-Window Whiplash:** After 7–11 `"Today"` cards, the 2-slot tail mixes `7d` items (`ACT-MED-01`, `ACT-PAIN-01/02`, `ACT-MOVE-02`, `ACT-ALC-01/02`, `ACT-TOB-03`, `ACT-FOOD-06/07`) with `Today` spot-checks (`ACT-FOOD-02`, `ACT-SIT-01`, `ACT-HYG-01/02`, `ACT-SLEEP-02`), separated only by a small top card pill (`"ပြီးခဲ့သည့် ၇ ရက်အတွင်း"`). Elders on `360px` screens will routinely answer `"Past 7 days"` Paracetamol/NSAIDs/alcohol with *"None today"*.
  - **4–5 Day Spot-Check Sampling Blindness:** Measuring sitting, veggies/fried food, or hygiene once every 5–10+ days invites lucky-day complacency.
  - **Core + Extra Bloat:** Core (`7`) + Step 1 (`1`) + `open_signs` (`0–2`) + conditional `TOB-01/BETEL-01/HEAT-01/HEAT-02` (`up to 4`) + `2` extras = **10–15 cards** on hot tobacco/betel days (breaking the claimed `8–11` max).
  - **Wastes scarce slots on `ACT-FOOD-04` (`0 organ links`)**.

**Concrete Failure Modes (`F++`):**
1. **Mathematical ~2x Queue Overbooking & Permanent `MOOD` / Tier-2 Starvation:**
   - **Demand:** `Tier 1` (`5–7` slots/wk) + `Tier 2` (`~14–16` slots/wk across `3d/4d/5d/7d` cadences) + `Tier 3` (`1–2` slots/wk) = **~20–24 extra slots/week**.
   - **Supply:** At `max 2/day` across 6 days (`0` routine Tier 2 on Sunday `SIGN-SCREEN-01`), **maximum supply is 12 slots/week** — and for a realistic 4–5 day/week user, only **6–8 slots/week**!
   - **Result:** Every non-Sunday is **permanently maxed at +2 overdue items** (zero light recovery days). Worse, for a medicated HTN/DM user checking in 4–5 days/week, **`Tier 1` (`MED/PAIN-01/PAIN-02/BP/SUGAR`) eats 5–7 of the 6–8 slots**, starving Tier 2 items to 14–30+ day delays and **permanently blocking `MOOD-PHQ-01+GAD-01`** (which cannot run on any day with a Tier-1 clinical item!).
2. **Day-4 Cold-Start Stampede & Sunday Collision:** With no staggered start dates specified for `F++`, all ~20 `NULL`-answered Tier 1/2/3 items tie as overdue on Day 4, creating 10+ straight maxed-out days right in Week 1–2. And on Sunday (`SIGN-SCREEN-01`), skipping *"routine Tier 2 extras"* leaves `Tier 1` either overflowing `11` cards or slipping past `7d`.

---

### Final Ranking
1. **1st: `Option CF+`** (`12 / 20`) — Superior time-window clarity, Week-1 stagger, and elder predictability, despite a major `B3` size/starvation defect.
2. **2nd: `Option F++`** (`10 / 20`) — Unworkable `2:1` slot overbooking + `Today`/`7d` recall whiplash inside the same tail.

---

### Explicit Verdict on #1 Pick (`Option CF+`)
**Are there ANY serious unaddressed real-world problems left in the delivery design? YES.**

Even choosing `Option CF+`, **6 serious real-world problems remain unresolved** in the spec:
1. **Morning `"Today"` Loophole + Myanmar Notification Failure:** Web Push fails silently in Facebook Messenger/Viber webviews, non-installed iOS Safari, and aggressive Xiaomi/Oppo/Vivo/Realme/Tecno battery savers (and older users rarely check Gmail). Without reliable 8 PM reminders, users open at **7–9 AM** when today's food, salt, drinks, alcohol, and smoking haven't occurred—recording false-healthy `"0"` days. Seeing `"Completed ✓"`, few will return to tap `"Update today's answers"` (and re-editing vs `GenerateDailyHealthReportJob` `±2`/day clamping, checkpoint counters, and `open_signs` is unspecified).
2. **`B3` 10-Item Bloat & `Part C` Starvation (`CF+`-specific):** Moving `ACT-FOOD-05` (`ngapi`/salt) to B3 loses daily salt capture, and 10 eligible B3 items either blow the `12`-card ceiling (`17–19` cards) or block `Part C` (`MOOD`, `WEIGHT`, `TOB-02`) for weeks on 4–5 day/week users.
3. **Zombie-Tap Traps in Step 1 & Pre-Fill:** A static 1-tap `[ နေကောင်းပါသည် ✓ ]` green gate (culturally misread by Myanmar elders who say `"နေကောင်းပါတယ်"` despite mild swelling/cough) + 1-tap `[ Same as yesterday ✓ ]` on Sleep/Tobacco/Betel will trigger Day-7 muscle-memory tapping.
4. **Post-Submit Shared-Phone Privacy Leak:** Volatile memory drafts protect answers *while filling*, not *after submit*—`health_reports`, organ cards, and symptom tracks expose alcohol, smoking, mood, or pregnancy data to family members sharing the phone.
5. **`user_open_signs` `[ Already saw a doctor ]` & `"Not enough info yet"` Gaps:** Unclear if `[ Already saw a doctor ]` permanently suppresses worsening symptoms instead of setting a re-check window; and permanent `"Not enough info yet"` on symptom-only organs (`Prostate`, `Bladder`, `Uterus`) may alarm/confuse elders.
6. **Unapproved 68-Question Bank + Unbounded Audio Storage:** Line 4 notes the 68-question bank is **neither doctor-approved nor native-Burmese-approved** (plus `CF+` alters 4 items to 7-day averages), and caching MP3s for 68+23 items risks storage/data bloat on budget 32–64GB Myanmar phones while hiding `🔊` offline removes help when elders need it most.
````
