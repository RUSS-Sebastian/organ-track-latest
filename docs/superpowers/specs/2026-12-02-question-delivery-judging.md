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
