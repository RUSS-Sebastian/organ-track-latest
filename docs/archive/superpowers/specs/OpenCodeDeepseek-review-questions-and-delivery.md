# Independent Review — Check-In Question Bank + Delivery Design v2

> **Reviewer:** OpenCode / DeepSeek V4.1 Flash (independent adversarial audit)
> **Date:** 2026-12-04
> **Branch:** `design/question-delivery` @ `dec1549` (`2026-12-03 Gemini committed: Mark final question delivery design spec owner-approved`)
> **Reviewed artifacts**
> - `docs/research/check-in-questions.md` (`BANK`) — working-tree version, 2,345 lines, 68 entries
> - `docs/superpowers/specs/2026-12-03-question-delivery-design.md` (`DELIVERY`) — v2, 191 lines
> - `docs/DATABASE_SCHEMA.md` (`SCHEMA`) — live MariaDB truth
> - `docs/superpowers/specs/2026-12-03-question-delivery-perspectives-r5.md` (`R5`)
> - `docs/research/check-in-questions-check-report.md` (`CHECK`), `docs/superpowers/plans/2026-12-01-check-in-questions.md` (`PLAN`), `docs/superpowers/specs/2026-12-01-check-in-questions-design.md` (`DESIGN`), `docs/superpowers/specs/question-delivery-progress.md`
> **Compliance:** no existing document, app file, seeder, migration or schema was modified; this is the only new file. The branch was not merged or pushed.
> **Method / limits:** all 68 bank entries, all 24 `SIGN-*` entries, both design docs and the live-schema sections were read; source citations were spot-checked, not all 190 URLs re-opened. The 30-day persona runs are desk simulations of the written rules, not usability tests. Clinical statements below are consistency/safety findings, not a doctor's opinion. Counts: 68 unique IDs, 24 `SIGN-*`, 23 conditional drills, 51 `OQ*` items, 18 `needs a doctor's check` entries, 62 old daily questions (`keep 0`, `change 31`, `drop 31`), 235 seeded `questions`, 1,398 live `user_answers`.
> **Line numbers** are from the reviewed working tree and may drift.

---

## 1. Executive Verdict & Scores

### 1.1 Scores

| Artifact | Criterion | Score | Why |
|---|---|---:|---|
| **Question bank** | Evidence and traceability | **4 / 4** | 190 sources, exact quotes, independent checker, 77 findings resolved, `keep 0 / change 31 / drop 31` mapping complete, 18 confidence-marked entries, 51 open questions, doctor checklist. This is unusually good research hygiene. |
| | Coverage vs Myanmar adult burden | **2 / 4** | Strong on habits, BP/sugar, tobacco/betel, pregnancy warning signs. Missing or only "noted for review": acute watery diarrhoea/dehydration, TB contact/sputum, reduced fetal movement, GDM, postpartum haemorrhage/infection, breastfeeding alcohol, malaria/snakebite, oral cancer follow-through. Mouth, throat, breast, blood/bone marrow and ovaries have no organ, so they vanish from the 16-organ model (`OQ43–OQ49`, `OQ51`). |
| | Clinical safety and sign-off readiness | **2 / 4** | 18/68 entries are `needs a doctor's check`, and 13 of the 24 `SIGN-*`/`TREND-*` safety entries are in that set (`CHECK` summary; `BANK` line 2480). Burmese PHQ-2/GAD-2 are unvalidated (`OQ26`), `192` is unverified (`OQ04`), and several rules over-triage (fever B6/B7, BP C7, weight loss at 18). The bank itself says "No clinician has reviewed this document" (`BANK` line 17). |
| | Implementability (data model, scoring, seeding) | **2 / 4** | No answer model for multi-select, no `questions.code`, no scoring table from 68 codes to 16 organs, no plan to retire 62 old daily questions, no option/picture/audio manifest. The bank is a question pool, not a buildable product spec. |
| | Testability and acceptance | **2 / 4** | Time windows and cadences are stated, which is testable. But there is no expected output per persona, no scoring oracle, no "what does a red flag do to the score" rule, and no acceptance test for the 18 unapproved items. |
| **Question bank total** | | **12 / 20** | **As a research artifact: 12/20. As a build-ready clinical question set: 6/20.** |
| **Delivery design v2** | Safety architecture and state machine | **3 / 4** | `user_open_signs` states, dengue `defervescence_watch`, clinic-vs-pharmacy split, transient-alarm guard, `48h`/`14d` safety nets, SBAR card, privacy mask, caregiver mode, shift clock: the right *shape*. But the transition matrix is missing (events → states), and `defervescence_watch` has no rule for missed days. |
| | Scheduling math and fairness | **1 / 4** | The headline `≤ 12` invariant is arithmetically false (see `BLK-01`), and "zero starvation at 2×/week" is impossible at the stated capacity (see `BLK-02`). The priority formula is under-specified and, as written, doubles the effective cadence of every unboosted block. |
| | Privacy and identity | **1.5 / 4** | The UI-level mask is thoughtful, but `user_answers`/`ai_reports` are plaintext, sensitive answers go to OpenRouter, `ACT-TOB-02` "local-only" still leaves device traces, and Assisted Mode has no authorization model. The privacy promise is stronger than the storage design. |
| | Buildability (schema, APIs, migration) | **2 / 4** | Names the right endpoints and migrations, but the proposed `UNIQUE (health_report_id, question_id)` cannot store multi-select answers, `health_profiles` is not live yet and is not in the §5 sign-off list, and the 68-question seeding/retirement plan is absent. |
| | Usability, localisation, testability | **2.5 / 4** | Burmese-first 360px sketches, warm opener, one CTA, Grace Streak, SBAR: good direction. But "~2–2.5 min" is unsupported against a 37-option screen, `lb`/`in` primary units are a poor fit for Myanmar, audio covers only 15–20 of 68 entries, and there are no acceptance tests for the six personas. |
| **Delivery v2 total** | | **10 / 20** | **As a design narrative: 10/20. As a build-ready specification: 4/20.** |

### 1.2 Verdict in one paragraph

The research bank is the strongest part of this project: it is sourced, independently checked, honest about uncertainty, and unusually careful about pregnancy, age and Burmese wording. The delivery design is ambitious and genuinely improved by Round 5, but it is **not yet a specification**: two of its headline mathematical claims are false, its scheduler is not an algorithm, its safety states have no transition table, its data model cannot store the answers it schedules, and its privacy/caregiver claims are not backed by the live schema or the single-token auth model. The correct status is **"owner-approved direction, not implementation-ready"**. The `Owner-Approved` badge and the progress file's "68/68 entries verified" invite the reader to skip the 18 clinical approvals, the 68 Burmese checks, the `192` verification and the schema sign-off. Those are not footnotes; they are the launch gate.

### 1.3 Five claims that do not survive checking

1. **"`≤ 12` cards hard enforced even for multimorbid users"** (`DELIVERY` §1, line 14). The §4.1 allocator gives a minimum of **9** and a maximum of **16**, not 8–12, before Day 1–3 `GATE-*` cards are counted. The exact multimorbid persona named in §4.1 hits **13–15** cards on 7 of the first 30 days (`BLK-01`).
2. **"Zero starvation … even at 2×/week"** (`DELIVERY` §4.4 heading, line 136). Demand is ~5.4 checkpoint slots/week; supply for a 2×/week user is 2 slots/week. No scheduler can honour the stated cadences at that capacity (`BLK-02`).
3. **"`~2–2.5 min`"** (`DELIVERY` §1). One weekly `SIGN-SCREEN-01` card has **37 options** with pictures (`BANK` lines 1023–1061); `ACT-DRINK-02` has 8 rows; `ACT-ALC-02` is a 6-row matrix behind a privacy gate. Card count is not time, and the estimate has no tap model.
4. **"`ACT-TOB-02` … never saved to server"** (`DELIVERY` §1, §4.4). A browser-local answer still lives in IndexedDB/cache/history and still renders a result; "not on the server" is not "not on the phone". It is also placed in a server-scheduled `Part C` block, which the server must know is due.
5. **"`68/68` entries verified"** (`question-delivery-progress.md` line 10). "Verified" there means "present and cross-referenced", not "clinically verified". The same file's next section says clinician review, native Burmese review, `192` and licensing are still open.

### 1.4 What is genuinely good (so the criticism is proportionate)

- The bank's `Old questions mapping` is complete (62/62) and the `Replaces` field is bidirectional. That is the right foundation for a migration.
- The `SIGN-*` entries have real time windows ("past 7 days", "right now"), explicit follow-up chains, and a `Warning rule` per entry. Most app question banks do not get this far.
- The delivery's `user_open_signs` idea, the dengue `defervescence_watch`, the `clinic_safety_net` vs `pharmacy_only` split, the transient-alarm guard for TIA/chest pain/PMB, the 10-second SBAR and the shared-phone mask are all correct *directions*. They need a state table and a data model, not a rewrite.
- The R5 document is candid about failure modes (zombie-tapping, midnight splits, postpartum vacuum, clinic handoff). The v2 does try to answer them. The problem is that the answers were written as prose, not as testable rules.

### 1.5 Readiness snapshot

| Layer | Ready? | Evidence |
|---|---|---|
| Question research | **Yes, with caveats** | 190 sources; 77 findings fixed; 18 open clinical items clearly marked. |
| Clinical approval | **No** | 18/68 entries, including the core safety screen, are unreviewed (`BANK` line 2480; `CHECK` summary). |
| Burmese/localisation | **No** | 68/68 Burmese strings carry `(needs a native speaker's check)`; no validated PHQ-2/GAD-2 (`OQ26`). |
| Data model | **No** | `user_answers` has no `health_report_id`, no uniqueness, `option_id NOT NULL`, no multi-select child table (`SCHEMA` §4.6). |
| Scheduler | **No** | No due gate, no tie-break, no initial state, no transition matrix, no capacity model. |
| APIs | **No** | `GET /api/check-in/today` does not exist; no `PATCH` for same-day edit; no caregiver route; no SBAR endpoint. |
| Privacy/security | **No** | Plaintext health answers; OpenRouter data flow; single `localStorage["token"]`; no caregiver authorization. |
| Test oracle | **No** | No expected card counts, no golden traces, no clinical rule tests. |
| Build | **0%** | `DELIVERY` §8 says "Zero application code or database changes have been made." |

## 2. Critical Blockers

Each blocker is something that **cannot be fixed by wording alone**; it changes the schema, the scheduler, the safety model or the clinical content. "Blocks coding" means an engineer cannot implement the spec as written without making a product decision that the spec does not authorise.

### BLK-01 — The `≤ 12`-card invariant is arithmetically false

**Where:** `DELIVERY` §4.1 (line 105–111), §1 (line 14), §4.3–4.5.

**The claim:** "`Step 1` (`1` base warm gate + `0–2` open-sign follow-ups) + `Part A` (`6–8` cards max) + at most `1` checkpoint (`Part B` or `Part C`, `2–5` cards) = **`8–12`** cards total."

**The arithmetic:**

| Component | Minimum | Maximum |
|---|---:|---:|
| `Step 1` | 1 | 3 (`1 + 2` follow-ups) |
| `Part A` | 6 | 8 (6 core + 1 rotating + `ACT-HEAT-01`) |
| Checkpoint | 2 | 5 |
| **Total** | **9** | **16** |

The stated `8–12` is wrong at **both ends**: the minimum is 9 (so the "8" is impossible) and the maximum is 16 (so the "12" is exceeded by 4 before any `GATE-*` or symptom drill). If the checkpoint is capped at 4 (as §4.4 line 138 says "`2–4` cards max"), the maximum is still 15. The "safety deferral" rule does not rescue it: if `Step 1` grows past 4 cards, the total is `5 + 8 = 13` even with no checkpoint.

**The gates are not in the budget at all.** `DELIVERY` §4.5 adds `GATE-PREG-01 + GATE-MED-01 + GATE-DIAB-01` on Day 1 (3 cards), `GATE-TOB-01 + GATE-BETEL-01` on Day 2 (2 cards), and `GATE-ALC-01 + GATE-BPDEV-01` on Day 3 (2 cards). The §4.1 formula never mentions them. So Days 1–3 are structurally 2–3 cards over the model even for a healthy user.

**The multimorbid persona in the spec's own words** ("smokers with diabetes, hypertension, heart failure, and hot outdoor work"):

Counting convention: `Step 1 = 1` base + open-sign drills; `Part A = 6` core (the batch card includes `ACT-SLEEP-01` + `ACT-TOB-01` + `ACT-BETEL-01` + `ACT-CAF-01`) + 1 rotating + 1 `ACT-HEAT-01`; `B2a = SIGN-SCREEN-01 + TREND-BP-01 + TREND-WEIGHT-01`; `B1 = ACT-MED-01 + ACT-PAIN-01 + ACT-PAIN-02` + missed-med/NSAID follow-ups; `B3 = ACT-MOVE-02 + ACT-TOB-03 + ACT-ALC-01 + ACT-ALC-02`; `B2b = TREND-SUGAR-01 + SIGN-SUGAR-02`.

| Day | `Step 1` | Gates | `Part A` | Checkpoint | **Total** | vs 12 |
|---|---:|---:|---:|---|---:|---:|
| 1 | 1 | 3 | 8 | — | **12** | 0 |
| 2 | 1 | 2 | 8 | `B2a` 3 | **14** | **+2** |
| 3 | 1 | 2 | 8 | `B2b` 2 | **13** | **+1** |
| 4 | 1 | 0 | 8 | `B1` 5 | **14** | **+2** |
| 5 | 1 | 0 | 8 | `B3` 4 | **13** | **+1** |
| 6 | 1 | 0 | 8 | — | **9** | 0 |
| 7 | 1 | 0 | 8 | `B2a` 3 | **12** | 0 |
| 8 | 1 | 0 | 8 | `Part C` 2 | **11** | 0 |
| 14 | 1+2 | 0 | 8 | `B2a` 3 | **14** | **+2** |
| 21 | 1+1 | 0 | 8 | `B2a` 3 | **13** | **+1** |
| 30 | 1 | 0 | 8 | `B3` 4 | **13** | **+1** |

**Impact:** the single headline guarantee is false on 5 of the first 5 days and 7 of 30 days for the exact persona it names. An engineer implementing "hard enforced" must either truncate clinical checkpoints (starvation) or silently break the cap. Neither is acceptable for a safety app. The `2–2.5 min` claim inherits the same failure.

**Required fix:** see `FIX-01` and `FIX-02`. Minimum: define the budget in **parent cards including gates**, define checkpoint sizes per block (not a range), add `estimated_seconds`/`max_taps`, and publish a day-by-day table for each of the six personas as the acceptance oracle.

### BLK-02 — "Zero starvation at 2×/week" is impossible at the stated capacity, and the priority formula doubles unboosted cadences

**Where:** `DELIVERY` §4.4 (lines 136–147), §4.5 (line 150).

**The claim:** "`staleness_ratio = days_since_answered / target_cadence_days + clinical_boost` … mathematically guaranteeing **0 starvation** for `2×/week` or `5/7` users."

**Capacity proof (independent of the formula).** The weekly checkpoint demand is:

| Block | Target | Slots/week |
|---|---|---:|
| `B1` meds/painkillers | 7 d | 1.0 |
| `B2a` BP/HF weight/pregnancy | 7 d | 1.0 |
| `B2b` sugar/hypos (multimorbid) | 7 d | 1.0 |
| `B3` muscles/smoke/alcohol | 7 d | 1.0 |
| `B4` diet variety/caffeine | 7 d | 1.0 |
| `Part C` `MOOD-*` | 14 d | 0.5 |
| `Part C` 30/90/180 d items | 30–180 d | ~0.9 |
| **Total** | | **~5.4–6.4** |

Supply: `1` checkpoint per session. A `2×/week` user has **2** slots/week against **5.4+** demand. The deficit is **3.4+ slots/week**. No priority formula can create capacity. The only honest outcomes are: (a) the cadences are relaxed (e.g. weekly → 14–21 d), (b) the session carries 2 checkpoints (breaking `≤ 12` or the "1 checkpoint" rule), or (c) the user is told the full schedule needs ≥4–5 sessions/week. The spec does none of these; it claims "0 starvation". For a `5/7` user, supply is 5 vs 5.4 demand, so any open sign, gate or missed day defers a checkpoint; `B3`/`B4` will slip to 10–14 days, exactly as R5 found.

**Formula proof.** Let `B` be a boosted block (`B1`/`B2`) with cadence 7 and `clinical_boost = 1.0`. After it is answered its ratio is `1.0` and rises to `2.0` after 7 days. Let `U` be an unboosted block with cadence `C`. `U` is selected only when `d_U / C > r_B`. Because `r_B` is almost always in `[1.0, 2.0]`, `U` is selected at `d_U` between `1C` and `2C`; in steady state (two boosted blocks alternating) the band is ~`1.3C–2C`. Consequences:

| Unboosted block | Target | Effective interval under the formula |
|---|---:|---:|
| `B3` / `B4` | 7 d | ~9–14 d |
| `MOOD-PHQ-01` / `MOOD-GAD-01` | 14 d | ~18–28 d |
| `ACT-TOB-02`, `ACT-SLEEP-03`, `TREND-WEIGHT-01` | 30 d | ~39–60 d |
| `TREND-WAIST-01` | 90 d | ~117–180 d |
| `TREND-SUGAR-02` (HbA1c) | 180 d | ~234–360 d |

This is not a corner case; it is the steady state. The `+1.0` boost is equivalent to adding a **whole cadence**, so the boosted blocks permanently outrank the unboosted ones. The `MOOD-*` result is the most serious: the validated window is "over the last 2 weeks (never changed)" (`BANK` lines 935–936), and the formula asks it every ~4 weeks, leaving a 2-week blind gap in a depression screen.

**Three more underspecified pieces:**
- **No due gate.** The formula has no "not before `last_answered + cadence`" condition. If the scheduler is run literally every day, the boosted block is re-asked every 2 days (`1.14` vs `0.14`), wasting the slot and starving everything else. If a due gate is added, the capacity proof above applies. The spec says neither.
- **Initial state undefined.** What is `days_since_answered` for a never-answered block? 0, cadence, or infinity? Day 1's output depends entirely on this, and `DELIVERY` §4.5 hard-codes Days 1–3 gates that contradict the formula anyway.
- **Tie-break undefined.** On Day 1 every block has the same ratio. Which one runs? `B1`? `B2a`? `MOOD-*`? The order changes the first month's data.

**Impact:** the scheduler cannot be coded from this text; "0 starvation" is only "eventual service", and every unboosted cadence is roughly doubled. The `MOOD-*` 2-week window and the BP/weight/HbA1c trends are clinically compromised.

**Required fix:** see `FIX-02`. Minimum: a due gate, a **capacity budget per adherence band**, a hard `max_interval` constraint per block, a deterministic tie-break, and an explicit "reduced cadence mode" for `≤ 3` sessions/week.

### BLK-03 — There is no rule for how warning signs affect the 0–100 organ scores

**Where:** `DELIVERY` §1 (line 17), §3 (Screen 4), §4.2; `BANK` `Warning rule` fields; `docs/PROJECT_OVERVIEW.md` score rules; `SCHEMA` §4.8 (`health_report_organs`, `organ_score_histories`).

The bank defines seven warning levels (`emergency now`, `urgent, get checked immediately`, `urgent, today`, `very urgent, within 2 days`, `urgent, within 2 weeks`, `see a doctor soon`, `keep watching`; `BANK` line 2472). The app shows 16 organ scores in three bands (`Good ≥75`, `Moderate 60–74`, `Needs Attention <60`) with a `±2/day` clamp (`PROJECT_OVERVIEW` §6). `DELIVERY` never states the precedence between the two. Consequences:

- A user can tick "chest pain now" (`SIGN-CHEST-01 A1+B1`, **emergency now**) and still see `Heart 78 Good` on the same screen, because the `±2/day` clamp cannot move the score enough to change the band and no rule suppresses it.
- A user can tick "blood in pee" (`SIGN-URINE-01`, **urgent, today**) and see `Kidney 76 Good`.
- The SBAR card says "zero `0–100` organ scores" (`DELIVERY` §1), but Home still shows them; the GP judge's "Heart 78 = false clearance" problem is not solved, only bypassed in one modal.
- The bank's own "Silent conditions" rule says "No, all fine" is never "you are healthy" (`BANK` line 2476), but the organ score does exactly that.

**Impact:** this is the most dangerous clinical inconsistency in the product. The disclaimer "not a medical diagnosis" does not neutralise a green organ score next to a red flag.

**Required fix:** see `FIX-03`. Minimum: a separate `risk_state` (`none / watch / clinic / urgent / emergency`) that is **never** derived from the organ score; if any active `urgent`/`emergency` sign exists, the linked organ card must show the risk state, not a "Good" band; define whether the score is hidden, capped, or annotated. Add a `risk_events` record for audit and SBAR.

### BLK-04 — The proposed `UNIQUE (health_report_id, question_id)` cannot store multi-select answers

**Where:** `DELIVERY` §4.5 (line 155), §5 #5 (line 165), §7 #1 (line 188); `SCHEMA` §4.6 (lines 234–244), §4.4 (line 212).

The live `user_answers` table stores **one row per selected option**: `option_id` is `NOT NULL`, and the table has no uniqueness (`SCHEMA` line 244). Multi-select is already a first-class question type (`questions.question_type enum('single','multiple')`, `SCHEMA` line 212), even though all current rows are `single`. The bank has many multi-select entries: `SIGN-SCREEN-01` ("Tick all that apply", 37 options), `ACT-DRINK-02` (8 rows), `ACT-ALC-02` (6-row matrix), `ACT-TOB-01` (4 rows), `ACT-HEAT-01` (a/b), `SIGN-FEVER-01` B, and more.

The spec proposes all of:
- `user_answers.health_report_id` FK,
- nullable `option_id`,
- `answer_payload JSON`,
- `answer_status ENUM(...)`,
- `UNIQUE (health_report_id, question_id)`.

Those five are not one design. The unique key allows **exactly one row per question per report**. If multi-select stores one row per option (the current model), the unique key rejects the second tick. If multi-select stores a JSON array in `answer_payload` with `option_id = NULL`, then every existing query that joins `question_options` for scoring, display and `Replaces` mapping breaks, and the 37-option screen has no relational integrity (no FK, no option-level cascade, no "deleted option" handling). The spec does not say which model wins.

**Backfill is also unspecified.** There are 1,398 live `user_answers` rows with no `health_report_id`; daily rows are identified only by `ai_report_id IS NULL` (`SCHEMA` line 238). `answered_date` is a `DATETIME` in the client timezone (`SCHEMA` line 242), while `health_reports.report_date` is a `DATE` (`SCHEMA` line 260). A near-midnight answer may not map to any `report_date`; a failed report may have no row. The migration needs a rule for "cannot map", not a silent `NULL`.

**Impact:** the safety questions — the ones that matter most — are the multi-select ones. A data model that cannot store them is a hard blocker.

**Required fix:** see `FIX-04`. Recommended: keep `user_answers` as the **per-question parent** (`UNIQUE (health_report_id, question_id)` is then fine), add a child `user_answer_options(user_answer_id, option_id)` for every ticked option, keep `option_id` for the legacy single-select path or drop it after backfill, and put free numeric/text values in `answer_payload`. Backfill by `(user_id, DATE(answered_date)) → health_reports(user_id, report_date)`; leave unmapped rows in a `legacy_unmapped` table, do not guess.

### BLK-05 — Caregiver / Assisted Mode has no authorization model

**Where:** `DELIVERY` §1 (line 24), §3 (Screen 1), §4.5 (line 154), §7 #1 (line 188); `CLAUDE.md` ("Protected endpoints … scope data with `Auth::id()`"; "There are no roles"); `SCHEMA` §4.2 (`personal_access_tokens`), `users` table.

The spec promises "multi-profile switching without outbox wipes", "separate encrypted outboxes safely across profiles", a header like "answering for Mum (74)", and `unobserved` tags. The live app has:
- one `localStorage["token"]`,
- one `Auth::id()` per request,
- no `caregiver_links`, no `dependent`/`subject` column, no roles, no policy,
- a `401` interceptor that redirects to `/login` and wipes volatile state (`CLAUDE.md`; R5 QA `Bug 3.3`),
- an account switch via Google OAuth that overwrites the token without hitting the logout handler (R5 QA `Bug 3.4`).

So there are only two possible implementations, both unspecified:
1. **Two real accounts.** The caregiver logs out/in to switch. The spec says the outbox must survive, but `CLAUDE.md`'s token model and the logout wipe say it will not; and the server cannot link the two people, so "Mum's profile" is just "another login".
2. **One account with a `subject_user_id`.** No route, header, policy or table exists; `Auth::id()` would return the caregiver, so every query would write Mum's answers to the caregiver unless every controller is changed. That is a cross-cutting authorization change, not a UI feature.

Neither is specified. The R5 two-tab bug (User A's answers + User B's token → User B's DB) is still unaddressed by v2; `expected_user_id` is a client-supplied field, not a server-side binding. The `unobserved` status is in the `answer_status` enum but has no UI rule, no schema for "who observed", and no effect on scoring.

**Impact:** the Assisted Mode is the flagship inclusion feature, and it cannot be built without a new authorization model. Worse, a naive implementation silently writes one person's health data into another person's record — the exact failure the feature is meant to prevent.

**Required fix:** see `FIX-05`. Minimum: `caregiver_links(caregiver_user_id, dependent_user_id, status, consent_at, scope)`, a server-validated `X-Acting-For` header or a session `subject_user_id`, per-subject outbox keys, an audit log (`actor_user_id`, `subject_user_id`), and a rule that a dependent must be 18+ (the bank is adults-only).

### BLK-06 — Privacy is UI-level only; the data at rest, in the LLM call and on the device is unprotected

**Where:** `DELIVERY` §1 (lines 16–17), §3 (Screens 1–4), §4.5 (line 154), §5 #3 (line 163); `SCHEMA` §4.6 (`user_answers`), §4.7 (`ai_reports`), §4.8a (`health_profiles.sections` encrypted, everything else not); `CLAUDE.md` (OpenRouter server-side).

The mask hides `Uterus`, `Alcohol`, `Mood` and `Vaping` behind `"General Wellness"` and an optional PIN on edits. That is a *display* control. The underlying data is:
- `user_answers.option_id` plaintext; `ai_reports.ai_response` JSON plaintext; `user_open_signs` (proposed) plaintext; only `health_profiles.sections` is encrypted (`SCHEMA` line 279).
- The red unwell CTA "writes strictly to `ai_reports` + `user_open_signs`" (`DELIVERY` line 17). `ai_reports` is fed to OpenRouter; the answers to `MOOD-*`, `ACT-ALC-*`, `SIGN-WOMEN-01`, `SIGN-GENITAL-01`, `GATE-PREG-01` leave the server to a third-party model. There is no data-processing agreement, no redaction, no retention rule, no consent for this new processing.
- `ACT-TOB-02` is "100% browser-local". The phone is the threat model: a shared Android in a dorm, a browser history entry, a cached PWA shell, a screenshot, a notification preview. "Not on the server" is not "not on the phone", and vaping has been illegal in Myanmar since 2026-02-18 (`BANK` line 559, `S051`). Asking the question locally still creates a local record of a criminalised behaviour.
- The SBAR card is opened by a tap, not a PIN, and includes "active signs, 14d meds/NSAIDs/OTC say-htok, dated BP/sugar" (`DELIVERY` line 17). A family member can open it "to help". Pregnancy/STI/alcohol items are not excluded.
- No retention, deletion, export or consent-withdrawal path is specified for `user_open_signs`, `ai_reports` or the new `answer_status` rows. `health_profiles` has consent (`SCHEMA` line 277), but the check-in answers do not.

**Impact:** the privacy promise is the product's main trust asset for shared phones and stigmatised conditions; the storage design does not support it. The "Show at Clinic" card can leak the very data the mask hides.

**Required fix:** see `FIX-06`. Minimum: encrypt sensitive `answer_payload` values at rest (Laravel `encrypted:array` cast), redact or exclude sensitive codes from the OpenRouter prompt, add a retention/delete/export policy, gate SBAR behind the same PIN/biometric as edits and exclude sensitive sections unless unlocked, and remove the `tel:192` link until `192` is verified (a `tel:` link also writes to the phone's call log).

### BLK-07 — 13 of the 24 safety entries are not clinically approved, and the delivery treats approval as a checklist, not a gate

**Where:** `BANK` line 3 and line 17 ("No clinician has reviewed this document"); `BANK` lines 2480–2499 (all 18 `needs a doctor's check` entries); `CHECK` summary ("18 … matches Section B 1:1"); `DELIVERY` §5 #1 (line 161: "`18` `OQ*` items").

The 18 entries are: `MOOD-PHQ-01`, `MOOD-GAD-01`, `SIGN-SCREEN-01`, `SIGN-BOWEL-01`, `SIGN-SKIN-01`, `SIGN-WEIGHT-01`, `SIGN-SUGAR-01`, `SIGN-FEVER-01`, `SIGN-HEAT-01`, `SIGN-FAINT-01`, `SIGN-WOMEN-01`, `SIGN-BREAST-01`, `SIGN-MEN-01`, `SIGN-GENITAL-01`, `TREND-WEIGHT-01`, `TREND-BP-01`, `TREND-SUGAR-01`, `TREND-SUGAR-02`. That is 13 of the 24 `SIGN-*`/`TREND-*` entries, plus the only two mood screens. The core safety screen `SIGN-SCREEN-01` — the one that gates all 23 conditional drills — is itself unapproved.

`DELIVERY` §5 #1 says "Clinician Review (`18` `OQ*` items + All `24 SIGN-*` + Round 5 Clinical Flags)". That conflates three different sets: there are **51** `OQ*` items (`OQ01–OQ51`, `BANK` lines 2387–2462), of which 7 are owner decisions and 44 are evidence gaps; the "18" is the number of **question entries** needing a doctor, not `OQ*` items. A reader cannot tell what to review. The progress file's "68/68 entries verified" makes it worse.

**Impact:** the safety path is the least approved part of the bank. Shipping it behind an "Owner-Approved" banner is a governance failure, not just a documentation bug.

**Required fix:** see `FIX-07`. Minimum: a signed clinician review of the 18 entries **and** the 24 `SIGN-*` warning rules before any build; a separate list of the 51 `OQ*` items with owner/doctor/linguist ownership; and a status field per entry (`approved`, `approved-with-changes`, `not-approved`) that the scheduler refuses to serve in production if `not-approved` and the entry can produce an urgent/emergency level.

### BLK-08 — Myanmar-critical safety content is missing, and §5 lists it as "review" rather than "add"

**Where:** `BANK` `SIGN-SCREEN-01` options 1–37 (lines 1023–1061); `BANK` `Open questions` `OQ20`, `OQ29`, `OQ31`, `OQ34`, `OQ42`, `OQ50`; `DELIVERY` §5 #1 (line 161).

The 37-option screen has **no diarrhoea, no vomiting (except blood), no dehydration, no snakebite, no malaria, no TB contact/sputum, no measles, no dengue-specific rash/bleeding beyond fever, no postpartum haemorrhage, no reduced fetal movement, no GDM, no breastfeeding-alcohol item**. `SIGN-COUGH-01` asks cough ≥2 weeks, which is a TB symptom, but there is no TB contact, no "sputum test", no household screening. `SIGN-FEVER-01` covers dengue danger signs but not malaria in forest/border areas (`OQ29`). `OQ34` explicitly lists meningitis (stiff neck/rash), malaria, snakebite and testicular pain as left out for lack of a source. `OQ20` says no source on alcohol and breastfeeding. `OQ31` says GDM has no source.

`DELIVERY` §5 #1 lists "acute watery diarrhoea / TB-contact gaps" among "Round 5 Clinical Flags" for the clinician to review. A clinician cannot "review" a question that does not exist. The delivery must either add the items to the bank (with sources and Burmese) or declare them explicitly out of scope with a safe fallback ("for any symptom not listed, see a health worker").

**Impact:** in Myanmar, diarrhoeal disease/dehydration, TB, dengue, malaria and postpartum haemorrhage are major avoidable causes of adult death. An app whose "None of these" screen omits them can reassure a user who is in danger. The bank's own "Silent conditions" rule is not enough; the screen must include the common lethal ones.

**Required fix:** see `FIX-08`. Minimum: add a " diarrhoea/vomiting/dehydration" option and follow-up, a TB contact/cough/sputum prompt, a `≥28w` fetal-movement item, a 24–28w GDM prompt, a postpartum haemorrhage/infection item, and a breastfeeding-alcohol line; or a hard "not covered — go to a health worker" fallback on the screen.

### BLK-09 — There is no bank→database build path, and "preserving 235 rows" contradicts "drop 31"

**Where:** `BANK` lines 6–7 and 2287–2289 (`keep 0`, `change 31`, `drop 31`); `DELIVERY` §7 #1 (line 188: "`questions.code` (`preserving 235 existing rows`)"); `SCHEMA` §4.4 (235 `questions`, 750 `question_options`), §4.3 (`organs` 1–16), §4.8 (`health_report_organs`, `organ_score_histories`).

The bank replaces **all 62** old daily questions: 31 topics carry over reworded, 31 are dropped. The 68 new entries expand to hundreds of options (37 in `SIGN-SCREEN-01` alone; 8 in `ACT-DRINK-02`; 6 in `ACT-ALC-02`; 4 in `ACT-TOB-01`; the `SIGN-*` follow-ups add more). The delivery's build plan says:
- add `questions.code VARCHAR(32) UNIQUE` "preserving 235 existing rows",
- pre-bundle "23 `SIGN-*` drills",
- `rule-first + template fallback` in `GenerateDailyHealthReportJob`.

It does not say:
- how 68 codes map to `questions.id` (and whether old IDs 174–235 are kept, soft-retired, or deleted; 31 have no successor),
- how `question_options` rows (750) are migrated/added and how pictures/audio are stored,
- how `OrganScoreService`/`organ_score_histories` are rebuilt when the daily question set changes from 62 to 68 and 31 topics disappear,
- how the AI prompt (which currently formats the old questions) is rewritten,
- what happens to historical scores when the inputs change (a discontinuity at deploy),
- what "preserving 235 existing rows" means if 31 daily rows are dropped. 235 − 31 + 68 = 272, not 235.

**Impact:** no engineer can start. A naive "add 68 rows" produces double counting (old + new daily questions both scored) or orphaned answers (`question_options.question_id` is `ON DELETE SET NULL`; `questions.organ_id` is `ON DELETE CASCADE`). Deleting old questions cascades answers.

**Required fix:** see `FIX-09`. Minimum: a `code` column, a `retired_at`/`replaced_by_code` map, no hard deletes, a seeding manifest (question, options, picture, audio, organ links), a versioned scoring table, and a one-time `score_cutover_date` so historical reports are not reinterpreted.

### BLK-10 — Same-day edit and offline ordering are client-enforced only; the revision guard does not cover late inserts

**Where:** `DELIVERY` §4.5 (lines 152–155); `SCHEMA` §4.6 (`answered_date`), §4.8 (`unique_user_report (user_id, report_date)`); `CLAUDE.md` (401 redirect).

The spec says: client sends `client_date`, `expected_user_id`, drains FIFO outbox before `GET /api/check-in/today`; `health_reports.revision` increments on edit; the job checks `$jobRevision === $report->revision`. That solves one race (stale job overwriting its own report). It does **not** solve:
- **Late insert:** a Day `T-1` outbox payload arrives after Day `T` is submitted. The server has no monotonic guard; `report_date` can go backwards; Day `T`'s "previous scores" were computed without `T-1`; no recompute. R5 QA `Bug 3.2` is still open.
- **Client-supplied `client_date`:** it can be spoofed or wrong; the server accepts it. `expected_user_id` is also client-supplied; `Auth::id()` is the only real binding.
- **Custom shift clock:** §4.3 offers a custom waking reset (e.g. 09:00) but §4.5 only implements a `2h` midnight grace. A 19:00–07:00 shift opened at 02:00 is stamped to "yesterday"; the same calendar day's 15:00 session is "today"; the 19:00 session may collide with the 02:00 report. `report_date` is a `DATE`, so a custom 09:00 boundary needs a synthetic date rule, not a grace window.
- **Two tabs / account swap:** R5 QA `Bug 3.4` (User A's answers + User B's token) is not fixed by `expected_user_id`; the server must bind the payload to the session that issued it.
- **Edit after the AI job completed:** the revision bump re-runs the job; cost, rate limit and idempotency are unspecified. If the edit adds a follow-up (e.g. `ACT-HEAT-01` indoor → outdoor), the new card set can exceed 12; no rule.
- **`PATCH` does not exist:** the API has `POST /api/answers/daily` and returns 409 on a second submit (`AnswerController::submitDaily`, `DailyCheckInService::submit`). "Update today's answers" needs a `PATCH`/`PUT` route, a 409/423 contract, and a UI path; none is specified.

**Impact:** silent data corruption, wrong organ scores, and the midnight/shift promise fails for the users it was written for.

**Required fix:** see `FIX-10`. Minimum: a server-side `check_in_sessions` record (`session_token`, `subject_user_id`, `client_date`, `locked_codes`, `revision`), a monotonic `report_date` guard (reject inserts older than `N` days), a `PATCH` with `If-Match: revision`, and a recompute rule for late inserts.

## 3. Moderate Issues & Edge Cases

### 3.1 Six-persona, Days 1–30 card simulation

Counting convention identical to `BLK-01`: parent cards only; the `Routine Batch Card` is 1; `SIGN-SCREEN-01` is 1 even though it has 37 options; inline follow-ups are counted when the rules say they fire. "Days > 12" counts `Step 1 + gates + Part A + one checkpoint`. The simulation uses `DELIVERY`'s own rules, not a proposed fix.

| Persona | Profile | Max cards | Days > 12 (of 30) | Main failure mode |
|---|---|---:|---:|---|
| **P1 Healthy adult** | 30F, no conditions, indoor, non-smoker, no meds | 11 | 0 | Fits, but with **zero slack**: any open-sign follow-up (+2) or a `B2a` with BP + weight + screen (+3) pushes to 13. The 37-option weekly sweep is counted as 1 card; real burden is much higher. |
| **P2 65+ low-literacy elder** | 74F, HTN, no home cuff, no scale, caregiver reads the phone | 12 | 1 | Fits only on paper. The caregiver cannot answer `ACT-DRINK-01/02`, `ACT-FOOD-05`, `ACT-SIT-01` for the hours they were absent; `unobserved` is not in the UI. The 37-option screen is unreadable at 360px for a low-literacy user; only 15–20 audio clips exist. |
| **P3 Night-shift worker** | 24M, factory 19:00–07:00, sleeps 08:00–15:00, smoker + betel + energy drinks | 12 | 1 | Card count fits; the **calendar** does not. `report_date` + `unique_user_report` split the shift at midnight; `ACT-CAF-01` asks "yesterday, 6 hours before bed" against a daytime sleep; the 19:30 reminder fires during the shift. |
| **P4 Pregnant ≥28w** | 32F, no other conditions, ANC at a midwife | 12 | 1 | Fits; misses the two things that matter most: **reduced fetal movement** and **24–28w GDM** are not in the bank. `SIGN-PREG-01` has no scheduled weekly check from 20w; it only opens from `SIGN-SCREEN-01` opt 29/3 or `SIGN-SWELL-01` opt 5. |
| **P5 Caregiver + mother** | 38F caring for 74F, both on one phone | 12 **per session** | 0 per session, **18–24/day across two profiles** | The `≤12` cap is per session, but the caregiver does two sessions plus profile switching. No `caregiver_links`, no `subject_user_id`, no per-subject outbox; logout wipes the queue; a two-tab swap can write one person's answers into the other's record. |
| **P6 Multimorbid** | 58M, DM + HTN + HF + smoker + betel + alcohol + hot outdoor work + poor sleep + NSAIDs | **15** | **7** | The exact persona in `DELIVERY` §4.1 breaks the cap on Days 2, 3, 4, 5, 14, 21 and 30. See `BLK-01` for the day table. |

**P4 day-by-day note:** Day 2 is `Step 1 (1) + GATE-TOB/BETEL (2) + Part A (6) + B2a (SIGN-SCREEN-01 1 + ACT-SLEEP-04 1 + TREND-BP-01 1) = 12`. Day 7 is the same 12. Any `SIGN-PREG-01` follow-up (headache/vision/swelling) adds 1–3 and breaks the cap. The `SIGN-SCREEN-01` pregnancy option 29 is in the main list, but the **bleeding** option 30 is inside the optional private panel (`BANK` line 1054), so the ectopic/pregnancy-bleeding path is behind a `[Skip]` gate — the exact R5 failure is only half-fixed by the "neutral cue" in `DELIVERY` §3.

**P5 day-by-day note:** the caregiver's own session (9–12 cards) + mother's session (9–12) + two profile switches + two identity confirmations = 20–26 interactions. The spec's `~2–2.5 min` is per session; the real caregiver burden is double, and the `unobserved` tag is the only thing that prevents false "Good" scores. There is no "I wasn't with them today" state in the schema.

### 3.2 Card-budget and scheduler edge cases

| ID | Edge case | What the spec says | What actually happens | Severity |
|---|---|---|---|---|
| M-01 | **`Step 1 > 4` safety deferral** | "If active `Step 1` symptom drills consume `> 4` cards … auto-defer `Part B/C`" (`DELIVERY` §4.1) | `Step 1` is capped at `1 + 0–2 = 3` cards in the same section, so `> 4` is **unreachable** as written. If a drill opens another drill (`SIGN-BOWEL-01 → SIGN-LIVER-01`), the cap is violated and the deferral rule has no threshold. | High |
| M-02 | **Checkpoint size mismatch** | `Part B/C` max `2–5` cards (`§4.1`); "max 1 block (`2–4` cards)" (`§4.4`); `B2a` "`2–3` cards" but lists 4 items (`SIGN-SCREEN-01`, `TREND-BP-01`, `TREND-WEIGHT-01`, `ACT-SLEEP-04`); `B1` "`2–3`" but lists 3 + follow-ups; `B3` "3" but lists 4 (`ALC-02` inline) | The numbers disagree. An engineer cannot size the checkpoint or write the property test. | High |
| M-03 | **No due gate / tie-break / initial state** | `staleness_ratio` only (`§4.4`) | Day 1 all ratios tie; a never-answered block has no defined `days_since`; a boosted block can be re-asked every 2 days. See `BLK-02`. | High |
| M-04 | **"Active days" vs calendar days** | `SIGN-SCREEN-01` "once per `≥7` active days" (`§4.2`); `staleness_ratio` uses `days_since_answered` (`§4.4`) | For a 2×/week user, 7 **active** days = ~24 **calendar** days. The formula counts calendar days, so the weekly screen and every "7d" cadence are 3.4× too slow for low-frequency users. | High |
| M-05 | **Return after 20 missed days** | "Max 1 checkpoint/day", "never stack backlog" (`§4.1`, `R5`) | Ten blocks are overdue; the user needs 10 sessions to catch up, but `Grace Streak` and the "light day" logic may keep deferring. There is no "catch-up mode", no "most important 1" rule, and no clinical triage of what must be asked first. | High |
| M-06 | **`GATE-BPDEV-01` ordering** | Day 3 gate (`§4.5`); `B2a` "only Day 2/3 after gates" (`§4.5`) | If `B2a` runs on Day 2, `TREND-BP-01` asks for a reading **before** `GATE-BPDEV-01` (Day 3) tells the scheduler whether the user has a cuff. If `B2a` runs on Day 3, it collides with `GATE-ALC-01 + GATE-BPDEV-01`. Either way the branch is undefined. | High |
| M-07 | **`GATE-PREG-01` for men / 55+** | Day 1 trio includes `GATE-PREG-01` (`§4.5`) | A 58M or a 60F post-menopause gets a pregnancy gate unless the client filters. The spec says women `55+` are "skipped cleanly" and `50–54` confirm menopause once, but the Day-1 trio is written unconditionally. | Medium |
| M-08 | **`SIGN-SUGAR-01` starvation** | The bank says people with diabetes "may see it weekly" (`BANK` line 2036-ish); `B2b` contains only `TREND-SUGAR-01 + SIGN-SUGAR-02` (`§4.4`) | `SIGN-SUGAR-01` (very thirsty / peeing a lot / very tired) is only reachable from `SIGN-SCREEN-01` opt 24. A diabetic who never ticks opt 24 never gets the high-sugar drill; the weekly diabetic check is lost. | High |
| M-09 | **`SIGN-MOUTH-01` monthly mirror prompt** | Bank: "the later design may prompt betel chewers and smokers to look in a mirror monthly" (`BANK` line 1140-ish) | The delivery lists `SIGN-MOUTH-01` in the 24 but never schedules the monthly prompt. For a betel-chewing population, oral cancer is the main harm (`OQ43`); the "Mouth" organ does not exist, so it also has no score. | High |
| M-10 | **`SIGN-PREG-01` weekly from 20w** | Bank: "may show it weekly from 20 weeks … until a few weeks after birth" (`BANK` line 1664-ish) | No weekly schedule in `§4.2–4.5`; only screen-triggered. The 6-week postpartum guard is asserted in `§4.5` but not scheduled. | High |
| M-11 | **`ACT-SLEEP-02` 5-day rotation vs `ACT-CAF-01` "3 stable nights"** | `ACT-SLEEP-02` in the 5-day rotation (`§4.3`); `ACT-CAF-01` "auto-expires cleanly back to weekly `B4` after 3 stable nights" (`§4.3`) | You cannot observe "3 stable nights" if `ACT-SLEEP-02` is asked once every 5 days. Either the expiry never triggers or it triggers on stale data. | High |
| M-12 | **`ACT-FOOD-02` / `ACT-HYG-02` 90-day preference vs 5-day rotation** | `§4.1`: store rice type and fluoride as "90-day profile preferences after first ask"; `§4.3`: both are in the 5-day rotating spot-check | Direct self-contradiction. If they are 90-day facts, asking them every 5 days is noise; if they are daily/weekly behaviours, they cannot be profile facts. | High |
| M-13 | **"No machine" / "No scale" / "No tape"** | `TREND-BP-01` has a "no machine" state; `TREND-WEIGHT-01` has "No scale"; `TREND-WAIST-01` has no "no tape" state (`§4.4`) | A low-income user without a tape is forced to guess or skip; `answer_status` has `no_device`, but the waist question does not use it. Same for a broken scale mid-month. | Medium |
| M-14 | **Units** | `§4.4` says `lb`/`kg` for weight and `in`/`cm` for waist; `§7` says "`lb`/`in` primary units" | In Myanmar, clinic scales are kg, markets use viss/kyattha, and waist is often inches. `lb` primary is a US assumption; `viss` is absent; HbA1c has no `%` vs `mmol/mol` choice; no rounding rule (`0.5 kg`? `0.5 in`?). | Medium |
| M-15 | **`prefer_not_to_answer` missing from `answer_status`** | `answer_status ENUM('answered','unknown','skipped','no_device','unobserved','deferred_offline')` (`§5 #5`) | The bank uses "Prefer not to answer" for vape (`ACT-TOB-02`, `OQ03`) and private signs (`SIGN-SCREEN-01` opt 36). `skipped` is not the same as a deliberate refusal; scoring, audit and SBAR need to distinguish them. | Medium |
| M-16 | **`SIGN-SCREEN-01` opt 36/37 semantics** | opt 36 "skips options 30–35; stores nothing"; opt 37 "None of these; clears the others" (`BANK` lines 1060–1061) | In a multi-select JSON payload, "skip private" and "none of these" must be distinct states, and "none" must not erase a previously ticked private sign on a same-day edit. No rule. | Medium |
| M-17 | **`ACT-TOB-01` cheroots vs cigarettes** | Bank separates cigarettes and cheroots because only 28.1% of daily smokers use factory-made cigarettes (`BANK` line 530) | The batch card sketch shows "`ဆေးလိပ်: 2 လိပ်`" (cigarettes) only (`DELIVERY` Screen 3). A cheroot smoker may confirm "2" and undercount the majority habit; the batch card must show both rows or a combined "tobacco today" with a breakdown. | Medium |
| M-18 | **`ACT-PAIN-02` paracetamol strength** | Bank: `> 8 × 500 mg` or `> 4 × 1 g` in 24h (`OQ24`); Myanmar tablet strengths unknown | The question asks "how many tablets", not "how many mg". If the local tablet is 500 mg, 8 is the threshold; if 1 g, 4. Without a strength prompt, the warning rule is wrong by 2×. | High |
| M-19 | **`ACT-DRINK-01` water target vs HF/CKD** | Bank says "follow your doctor's advice" for heart failure/CKD (`OQ10`) | The daily water card is universal; a HF/CKD user may be on fluid restriction. The card must branch on profile conditions or show a neutral "your doctor's limit" state. | High |
| M-20 | **"One Gentle Focus" example can be harmful** | `§3` Screen 4: user picks "extra water after salty family curry" | For HF/CKD, extra water is wrong; for CKD, "less salt" can be right but potassium substitutes are risky (`OQ12`); for gout, "more water" is right. The experiment must be condition-aware. | High |
| M-21 | **`MOOD-*` skip = permanent silence** | `§3` Screen 4: "Skipping won't hurt your score"; `§4.4` 14d | A user who skips because family is nearby is never re-prompted that day; the next ask is 14–28 days later. The "ask me privately later / remind me" option from R5 is not in the state model. | High |
| M-22 | **`clinic_safety_net` can hide worsening** | `§4.2`: clinic visit pauses daily nagging until 48h/14d | If the user does not return, or the clinic visit was a pharmacy injection, the sign is paused and the SBAR still says "seen". There is no escalation if the safety-net date passes without an answer. | High |
| M-23 | **`defervescence_watch` day counting** | `days_done 0..3` (`§4.2`) | No rule for a missed day, a new fever during the watch, or a same-day edit that reverses "fever broke". Does `days_done` increment on calendar days or answered days? Does a new fever reset to `active`? | High |
| M-24 | **State-transition matrix absent** | Five states are listed (`active`, `defervescence_watch`, `clinic_safety_net`, `resolved`, `backed_off`) | No table of `event × state → next state`. What does `skipped`/`unknown`/`unobserved`/`deferred_offline` do? What does a new severe symptom do to `backed_off`? What does a recurrence do to `resolved`? Without this, two engineers will implement different machines. | **Blocker-level** |
| M-25 | **`previous_snapshot` is one level** | `§4.2` | Same-day 8 AM → 8 PM → 8 AM edits need a history, not one snapshot. R5 proposed event sourcing; v2 kept a single JSON column. | Medium |
| M-26 | **`backed_off` re-trigger resets counters** | `§4.2`: 3-check backoff; weekly sweep re-triggers | No `episode_id` uniqueness on `(user_id, code)`; a re-trigger either resurrects `follow_up_count = 3` (skips early follow-ups) or inserts a duplicate active row. R5 `Bug 4.3` is still open. | High |
| M-27 | **`SIGN-SCREEN-01` deferred by safety rule** | `§4.1` "auto-defer `Part B/C`" | The weekly screen lives inside `B2a`. If `B2a` is deferred, the only whole-body sweep is deferred too; the 23 conditional drills can starve. The screen should be a **Step 1** obligation, not a checkpoint. | High |
| M-28 | **`ACT-HEAT-01` heat definition** | "`≥ 1h` outdoor heat (`opt 3–4`) and `max 2×/week`" (`§4.1`) | No heat index, no season, no acclimatisation; "outdoor" is self-defined. A factory worker in a hot indoor shed is excluded; a gardener in the cool season is included. | Medium |
| M-29 | **`ACT-MOVE-01` weekly proration** | "weekly total prorated if `≥ 4/7` days answered" (`§4.3`) | Prorating self-reported minutes assumes missing days are average; a user who was ill/away may be over-scored. No rule for `0` vs missing. | Medium |
| M-30 | **Audio coverage** | "`~15–20` compact offline-cached audio clips" (`§5 #2`) | 68 questions + 37 options + follow-ups + UI strings cannot be covered by 15–20 clips. The spec does not list which ones; a low-literacy elder cannot use the rest. | High |

### 3.3 Clinical calibration and safety edge cases

These are not "the bank is wrong"; they are places where the delivery would **ship an unreviewed rule as if it were approved**, or where two correct rules collide.

| ID | Issue | Evidence | Why it matters | Owner |
|---|---|---|---|---|
| C-01 | `SIGN-FEVER-01` B6/B7 ("very tired/weak/restless", "very thirsty") map to **emergency now** | `BANK` lines 1560–1600; R5 GP judge; `DELIVERY` §5 #1 lists it for review | Ordinary viral fever triggers an emergency; clinic/ER panic and loss of trust. WHO's severe-dengue list does include these, but only in a dengue context with other signs; the mapping needs a doctor. | Doctor |
| C-02 | `TREND-BP-01` C7 ("feeling very anxious") can trigger **emergency now** at `≥180/120` before a 5-minute rest | `BANK` `TREND-BP-01` option C7; R5 GP judge | Anxiety raises BP transiently; a resting re-check is standard. As written, a anxious user is sent to the ER. | Doctor |
| C-03 | `SIGN-WEIGHT-01` unexplained appetite loss at any adult age → **urgent, within 2 weeks** (cancer pathway) | `BANK` `SIGN-WEIGHT-01`; R5 GP judge | A 19-year-old with 1 week of poor appetite gets a cancer workup message. Needs age/weight-loss amount/duration calibration. | Doctor |
| C-04 | `SIGN-PREG-01` B7: any vomiting in 7 days at any week → **urgent, get checked immediately** | `BANK` `SIGN-PREG-01` B7; `OQ31` | First-trimester morning sickness is common; over-triage drives unnecessary clinic visits and anxiety. WHO says after the first trimester; NHS says any week. Needs a symptom-severity rule (cannot keep fluids, blood, weight loss). | Doctor |
| C-05 | `SIGN-BREAST-01` raises the level for "any family cancer" because the profile's free text is unreadable | `BANK` `SIGN-BREAST-01` option 6; `F4` | A family history of, say, lung cancer raises breast concern. The bank flags it; the delivery does not carry the caveat into the UI. | Doctor + owner |
| C-06 | `ACT-PAIN-01/02` do not capture unlabelled pharmacy mixed packets (`ဆေးထုပ်`) or steroid injections | `BANK` `ACT-PAIN-01/02`; R5 GP judge | This is the dominant OTC exposure in Myanmar; missing it defeats the NSAID/bleeding and HF/renal warnings. `DELIVERY` adds a caution text, not a structured question. | Doctor + native speaker |
| C-07 | `ACT-MED-01` adds herbal `တိုင်းရင်းဆေး` as a text prompt, but there is no interaction/contraindication data | `DELIVERY` §4.4 `B1`; `BANK` `ACT-MED-01` | Asking "do you take herbal medicine?" without a safe response is worse than not asking. Needs a "tell your health worker / bring the packet" response, not a score. | Doctor |
| C-08 | Alcohol is not AUDIT-C and has no validated cut-off (`OQ01`) | `BANK` `ACT-ALC-01/02`; `OQ01` | The UI must not label a user "risky drinker" or show a risk score; the bank says so, the delivery's `B3` block does not. | Owner + doctor |
| C-09 | Burmese PHQ-2/GAD-2 are unvalidated; GAD-2 alpha 0.36 in the only piloted version | `OQ26`; `CHECK` summary | A depression/anxiety result in Burmese may be wrong. The delivery schedules it every 14–28 d and shows a helpline; the score interpretation is undefined. | Doctor + native speaker |
| C-10 | `TREND-BP-01` delivery branches (`7d` cuff, `30d` pharmacy for HTN/40+, `90d` young healthy) are **invented by the delivery**, not in the bank | `DELIVERY` §4.4 `B2a`; `BANK` `TREND-BP-01` cadence "weekly with machine, monthly otherwise" | These are clinical policy, not scheduling. They need a doctor, and the `90d` pause for a young healthy adult may miss early HTN. | Doctor |
| C-11 | `TREND-WEIGHT-01` is mandated weekly for HF; the bank says HF "may choose weekly" (bank's own, no source) | `DELIVERY` §4.4; `BANK` `TREND-WEIGHT-01` | Mandatory weekly weighing is a burden and may not be the local HF protocol; needs a "doctor's plan first" branch. | Doctor |
| C-12 | "One Gentle Focus" example "extra water after salty curry" | `DELIVERY` §3 Screen 4 | Unsafe for HF/CKD fluid restriction; "less salt" is good for HTN but potassium substitutes are risky in CKD (`OQ12`). The experiment must be condition-aware. | Doctor + owner |
| C-13 | `ACT-DRINK-01` universal 6–8 cups | `BANK` `ACT-DRINK-01`; `OQ10` | HF/CKD fluid restriction; the card must branch or say "follow your doctor's limit". | Doctor |
| C-14 | `SIGN-SUGAR-02` only for insulin/tablets; no pathway for non-diabetic hypoglycaemia | `BANK` `SIGN-SUGAR-02`; `OQ35` | A non-diabetic with shaking/sweating gets no drill; the bank says "assumes most homes have no glucagon". Needs a safe general wording. | Doctor |
| C-15 | `SIGN-PREG-01` is not scheduled weekly from 20w; postpartum guards are asserted but not scheduled | `BANK` `SIGN-PREG-01`; `DELIVERY` §4.5 | Pre-eclampsia can appear after 20w and up to 6 weeks postpartum; a screen-only trigger can miss it. | Doctor + owner |
| C-16 | `SIGN-SCREEN-01` opt 29 (pregnancy danger signs) is in the main list; opt 30 (unusual bleeding) is inside the optional private panel | `BANK` lines 1053–1054 | A woman with an unconfirmed pregnancy and bleeding sees the pregnancy danger signs but the bleeding question is behind `[Skip]`; the R5 "ectopic in the skip box" failure is only partly fixed by the neutral cue in `DELIVERY` §3. | Doctor + native speaker |
| C-17 | No reduced fetal movement, GDM, postpartum haemorrhage/infection, breastfeeding alcohol | `BANK` 68 entries; `OQ20`, `OQ31`; `DELIVERY` §5 #1 | These are core obstetric safety items; "review" cannot add a question that is not in the bank. | Doctor |
| C-18 | No diarrhoea/dehydration, TB contact/sputum, malaria, snakebite | `BANK` `SIGN-SCREEN-01` 1–37; `OQ29`, `OQ34`, `OQ42` | Common lethal adult presentations are absent from the "none of these" screen. | Doctor |
| C-19 | `192` is unverified and the UI plans a `tel:` link | `OQ04`; `DELIVERY` §5 #3 | If `192` is wrong or unreachable, the emergency card fails at the worst moment; a `tel:` link also writes to the call log. Need "go to the nearest hospital" as the primary, verifiable instruction and a local facility list. | Owner |
| C-20 | Caregiver mode has no 18+ gate | `BANK` line 17 ("adults 18+"); `DELIVERY` §1 Assisted Mode | A caregiver can add a child; the bank is adults-only and many questions are inappropriate. Add an age gate or a separate child bank (out of scope). | Owner + doctor |

### 3.4 Privacy, offline, and state-transition blind spots

1. **Volatile RAM vs outbox is still an unresolved "or".** `DELIVERY` §4.5 says sensitive offline payloads "either use a WebCrypto session-key encrypted outbox … **or** mark explicitly `answer_status = 'deferred_offline'`". Two contradictory implementations are offered. R5 QA `Bug 3.1` showed the failure: non-sensitive answers go to the outbox, sensitive ones stay in RAM, the PWA tab is killed by MIUI/ColorOS, and the server receives a partial `B1` payload it cannot distinguish from intentional skips.
2. **The `<30 KB` pack is only the schedule.** It cannot contain 68 questions, 250–350 options, Burmese strings, pictures and audio. The spec says "weeks of zero-data check-ins"; that requires the whole bank cached in the app bundle or IndexedDB, not a 30 KB rule pack. Content updates then need an app update or a versioned pack; neither is specified.
3. **`401` wipes the in-progress check-in.** `CLAUDE.md`'s axios interceptor redirects to `/login` on any 401; React state is lost. A token expiry mid-check-in (or a caregiver account switch) destroys the answers, including the sensitive ones held only in RAM.
4. **`ai_reports` is a visible history.** The red unwell CTA writes to `ai_reports`, which is the "tracks" table shown in the UI (`SCHEMA` §4.7). An emergency check at 2 AM becomes a track in the list; a family member browsing the phone sees it. The privacy mask hides organ cards, not the tracks list.
5. **No retention/delete/export.** `user_open_signs`, `ai_reports`, `user_answers` and `health_reports` have no retention period, no user delete, no export, and no consent withdrawal for the new processing. `health_profiles` has consent; check-ins do not.
6. **No audit of who opened the SBAR.** The 10-second clinic card is the most sensitive screen; there is no log of `viewed_by`, no PIN, and no "sensitive sections excluded" rule. A caregiver can open it for a relative "to help".
7. **`ACT-TOB-02` local-only is a device record.** Browser storage, cache, screenshots and notification previews are all local copies; the illegality risk (`S051`) is not solved by avoiding the server.
8. **No `prefer_not_to_answer` status.** The enum has `skipped`, but the bank uses a deliberate refusal for vape and private signs. Scoring and SBAR need to distinguish "I don't know" / "I'd rather not" / "no device" / "I wasn't there".
9. **The state machine has no transition table.** For each of `active`, `defervescence_watch`, `clinic_safety_net`, `resolved`, `backed_off`, the following events are undefined: `skipped`, `unknown`, `unobserved`, `deferred_offline`, `same-day edit`, `new severe symptom`, `weekly sweep re-trigger`, `safety-net date passes with no answer`, `fever returns during watch`, `pregnancy ends`, `caregiver switch`. This is the single biggest source of implementation divergence after the scheduler.
10. **`clinic_safety_net` has no escalation.** If the `48h`/`14d` re-check date passes with no answer, the sign stays paused. A worsening user is not re-prompted; the SBAR still says "seen at clinic".

### 3.5 Burmese, pictogram, unit and accessibility readiness

The bank is a text research artifact; the product is a 360px Burmese-first UI for low-literacy users. The gap is large.

| Asset | What the docs require | What exists | Ready? |
|---|---|---|---|
| English question text | 68 entries | 68 | **Yes** |
| Burmese question text | 68 entries, native-checked | 68 draft strings, **all** carry `(needs a native speaker's check)` (`BANK` line 15) | **No** |
| Option rows | "one picture per option", best answer first | ≈250–350 option rows; `SIGN-SCREEN-01` alone 37 | **Text only** |
| Pictures | One per option (bank format) | 0 designed/field-tested; no asset list | **No** |
| Audio | "`~15–20` compact clips" | 0 recorded; 15–20 of 68+ is a fraction | **No** |
| UI strings | Bilingual (`Eng`/`Bur`) per `CLAUDE.md` | `DELIVERY` has many Burmese-only labels; no English table | **Partial** |
| Units | `lb`/`in` primary (`§7`), `kg`/`cm` in bank | No conversion/rounding table, no `viss`, no `mmol/mol` | **No** |
| "No device" states | `no_device` in enum | No per-question copy for no cuff/scale/tape/meter | **No** |
| Error/consent/retention copy | Needed for `401`, 409, offline, AI failure, refusal | Not specified | **No** |
| Fonts/contrast | Burmese Unicode, 360px, older users | No font, line-height, contrast, tap-target or screen-reader spec | **No** |
| Clinical approval | 68/68 | 50/68 `strong`/`reasonable`; 18 `needs a doctor's check` | **No** |

**Unit note:** Myanmar clinics use kg and mmHg; markets use viss/kyattha; many households know their weight in viss, not lb. `lb`/`in` primary is a US-centric choice that adds conversion errors. The bank's `TREND-WEIGHT-01` already accepts `lb`/`kg`; the delivery should default to **kg** and offer viss with a clear conversion, and use **cm** with inches as secondary.

### 3.6 What the moderate issues add up to

Even after `BLK-01` and `BLK-02` are fixed, the product still: over-triages common benign symptoms (C-01–C-05), under-covers common lethal ones (C-17–C-18), asks a low-literacy elder to read a 37-option screen (3.5), cannot preserve a caregiver's outbox (3.4 #1), and can show a green organ score next to a red flag (`BLK-03`). These are not polish items; they determine whether the app is safe for the users it is designed for.

## 4. Inconsistencies Between the Two Docs

The bank is deliberately a **pool** ("The bank is a pool. How often and in what order questions are asked is decided later; each entry only gives its time window and a suggested cadence", `BANK` line 16). The delivery is a **schedule**. Contradictions are therefore expected at the edges; the ones below are not cosmetic, because they change what data is collected or what the user is told.

| # | Topic | `BANK` says | `DELIVERY` says | Consequence |
|---|---|---|---|---|
| I-01 | **Status / readiness** | "Status: Task 6 complete … **awaiting clinician and native-speaker sign-off**" (line 3); "No clinician has reviewed this document" (line 17) | "**Owner-Approved** … ready for future implementation planning once owner-level dependencies in §5 … are cleared" (lines 3–4) | A reader can quote "approved" without the 18 clinical and 68 Burmese gates. The label should be "direction approved; content not approved". |
| I-02 | **What a cadence means** | "suggested cadence"; the delivery decides | hard schedule with `7d`, `14d`, `30d`, `90d`, `180d` | The delivery treats suggestions as commitments. Where the bank says "daily or weekly" the delivery must choose and say why; it often chooses silently. |
| I-03 | **"68/68 entries verified"** | 68 entries, 18 `needs a doctor's check`, 68 Burmese unchecked | progress file: "`68/68` entries verified" | "Verified" is ambiguous; it reads as clinical/linguistic verification. It is only presence/cross-reference. |
| I-04 | **Old questions** | 62 old daily questions; `keep 0`, `change 31`, `drop 31`; 31 topics have no successor (lines 7, 2287–2289) | "`questions.code` … **preserving 235 existing rows**" (§7 #1) | 235 − 31 + 68 = 272, not 235. "Preserve" and "drop 31" cannot both be true unless "preserve" means soft-retire; that is not stated. |
| I-05 | **The "18"** | 18 **question entries** with `needs a doctor's check` (line 2480) | "Clinician Review (`18` `OQ*` items + All `24 SIGN-*` …)" (§5 #1) | There are 51 `OQ*` items (`OQ01–OQ51`); 7 are owner decisions, 44 evidence gaps. The review scope is mis-stated. |
| I-06 | **`SIGN-*` count wording** | 24 `SIGN-*` entries (verified) | "All `24 SIGN-*`" in §4.2, but "`23` Conditional Drills" in §4.2 and "pre-bundling `23 SIGN-*` drills" in §7 | 24 = `SIGN-SCREEN-01` + 23 drills. The text sometimes says "24" for the drills. Cosmetic, but it confuses the bundle contract. |
| I-07 | **`ACT-FOOD-04` time window** | "today" (`BANK` `ACT-FOOD-04`) | `B4` is "past 7 days" (`§4.4`: "`ACT-FOOD-04` (sugar context … today/recent check)") | A "today" question inside a "past 7 days" banner yields ambiguous answers; R5 flagged it. Either reword to "past 7 days" or move it to `Part A`. |
| I-08 | **`ACT-FOOD-02` cadence** | "daily or weekly" | `§4.1`: rice type is a "90-day profile preference after first ask"; `§4.3`: in the 5-day rotating spot-check | Three different cadences for one item. If it is a 90-day fact, the 5-day rotation is wrong; if it is a daily behaviour, the 90-day preference is wrong. |
| I-09 | **`ACT-HYG-02` cadence** | "yesterday (a whole day …)"; "weekly" | `§4.1`: fluoride as a "90-day profile preference"; `§4.3`: 5-day rotation | Same contradiction as I-08. Fluoride is a household product fact, not a daily behaviour; the daily/weekly framing is already odd. |
| I-10 | **`ACT-SLEEP-02` cadence** | "daily or weekly (the warning rule needs repeated answers over months)" | 5-day rotation (`§4.3`) | A frequency-based warning rule (e.g. "3 nights a week") cannot be evaluated on a 5-day sample; the rotation breaks the rule. |
| I-11 | **`ACT-CAF-01` cadence** | "daily while `ACT-SLEEP-02` shows sleep problems, otherwise weekly" | batch card daily + "auto-expires … after 3 stable nights" (`§4.3`); also `B4` weekly | "3 stable nights" requires nightly `ACT-SLEEP-02`, which is 5-day. The state transition has no observable input. |
| I-12 | **`ACT-TOB-01` cadence** | "last 24 hours"; "daily or weekly" | batch card daily | The batch card shows a single "cigarettes" row; cheroots are separate in the bank. A cheroot smoker's count is lost. |
| I-13 | **`TREND-BP-01` cadence** | "weekly for people with a machine at home; monthly for others; a doctor's own plan comes first" | `7d` cuff / midwife ANC / `30d` pharmacy for HTN or 40+ / `90d` young healthy; `Part D` `30d` gated | The `30d`/`90d` branches and the age/HTN rule are not in the bank. They are clinical policy invented by the delivery. |
| I-14 | **`TREND-WEIGHT-01` cadence** | "monthly; people with heart failure may **choose** weekly (bank's own; no opened source)" | `7d` if HF, mandatory (`§4.4 B2a`) | "May choose" becomes "must"; no consent, no "doctor's plan first", no source. |
| I-15 | **`SIGN-SCREEN-01` timing** | "weekly; the later design may also open it any time from an 'I feel unwell' button" | only in `B2a` ("replaces Step 1 daily opener cleanly on Day 7/rolling 7d"); `B2a` can be deferred by the safety rule | The only whole-body sweep is in a deferrable checkpoint. If `B2a` is deferred, the 23 drills and the screen starve. |
| I-16 | **`SIGN-SUGAR-01`** | "only after `SIGN-SCREEN-01` option 24; people with diabetes in the profile may see it weekly" | `B2b` = `TREND-SUGAR-01 + SIGN-SUGAR-02`; no `SIGN-SUGAR-01` | The weekly diabetic high-sugar drill is lost. A diabetic who never ticks opt 24 never sees it. |
| I-17 | **`SIGN-PREG-01`** | "may show it weekly from 20 weeks … until a few weeks after birth" | `§4.5` keeps it "active" postpartum, but no weekly schedule; only screen-triggered | Pre-eclampsia surveillance from 20w to 6w postpartum is not actually scheduled. |
| I-18 | **`SIGN-MOUTH-01`** | "the later design may prompt betel chewers and smokers to look in a mirror monthly" | listed in the 24, never scheduled | Oral cancer is the main betel harm (`OQ43`); the monthly mirror prompt is dropped. |
| I-19 | **`MOOD-*` cadence** | "every 2 weeks (works only at a cadence of 2 weeks or longer, because of its window)" | `Part C` `14d`; formula `+1.0` boost makes it ~28d; `Part C` "max 2 items" | The validated 2-week window is broken to 4 weeks. The bank's own condition ("works only at 2 weeks or longer") is violated. |
| I-20 | **`GATE-BPDEV-01` ordering** | "once, before the first `TREND-BP-01`; the profile does not record this" | Day 3 gate; `B2a` "only Day 2/3 after gates"; `TREND-BP-01` in `B2a` | If `B2a` is Day 2, BP is asked before the gate; if Day 3, it collides with the gate. The branch is undefined. |
| I-21 | **"Zero code/DB changes" vs build plan** | bank: no app code | `§8`: "Zero application code or database changes have been made"; `§7` lists migrations, endpoints, services, UI | Both are true now, but `§7` is a build plan for changes the owner has not approved. The doc should separate "design" from "approved scope". |
| I-22 | **The `≤ 12` claim vs its own numbers** | — | "`≤ 12` cards hard enforced" (§1); "`8–12`" (§4.1); "`7–10` items" (Screen 1); "`2–2.5 min`" | Four different claims for the same session. The Home screen says 7–10, the spec says 8–12, the arithmetic says 9–16. |
| I-23 | **Organ scores vs SBAR** | `SIGN-*` entries carry organ links; the app shows 16 organ scores | SBAR: "zero `0–100` organ scores"; `§3`: "15-organ `↑/↓` overload" replaced by "One Gentle Focus" | There is no rule for whether a `SIGN-*` answer changes the organ score. The SBAR hides scores; Home still shows them; "One Gentle Focus" is a behavioural layer, not a scoring rule. |
| I-24 | **Warning levels vs states** | 7 warning levels (`BANK` line 2472) | 5 `user_open_signs` states (`§4.2`) | No mapping. Is "very urgent, within 2 days" `active` or `clinic_safety_net`? Is "see a doctor soon" `active`? Two engineers will choose differently. |
| I-25 | **"Used to" / pregnancy re-ask** | `OQ06`/`OQ07`: re-ask "occasionally; decide how often later"; `OQ07` notes no source for stopping after menopause | `§4.5`: 90d milestone checks; women 50–54 confirm menopause once; 55+ skipped; `GATE-PREG-01` 60d re-ask | The delivery invents cadences the bank explicitly left open, and the 50–54/55+ rule has no source (`OQ07`). |
| I-26 | **Recent birth** | "the profile does not record a recent birth" (`BANK` line 1013); `P7` suggests adding it | `§4.5` "Baby Arrived! (6-Week Postpartum Care)" transition | The state has no profile field to store the birth date; `P7` is a suggestion, not a migration. The transition cannot be implemented from the bank alone. |
| I-27 | **Refusal status** | "Prefer not to answer" (`ACT-TOB-02`, `SIGN-SCREEN-01` opt 36) | `answer_status` enum has `skipped`, not `prefer_not_to_answer` | A deliberate refusal is recorded as a skip; scoring/audit cannot tell them apart. |
| I-28 | **Pictures/audio** | "one picture per option"; every option names a picture | "`~15–20` compact audio clips"; no picture asset plan | ≈250–350 pictures and 68+ audio clips are implied; 15–20 clips is not a plan. |

**Which contradictions are fatal:** I-08, I-10, I-11, I-15, I-16, I-17, I-19, I-20, I-24, I-26, I-27 change the data or the safety path; they must be resolved before a schema is written. I-06, I-21, I-22, I-23 are documentation/hygiene and can be fixed in the same edit pass. The rest are clinical-policy choices that need the doctor/owner checklist in §6.

## 5. Concrete Recommended Fixes

The fixes are ordered by dependency: the scheduler and data model must be settled before the clinical content is wired in, and the privacy/identity model must be settled before any caregiver build. Each fix has an **acceptance test** so it can be verified, not just agreed.

### FIX-01 — Replace the card budget with a real, testable allocator

**Do:**
1. Define the budget in **parent cards including `GATE-*`**: `12` is the cap, `9` is the practical floor.
2. Fix the per-block sizes: `B1 = 3` (or `4` with a missed-med follow-up), `B2a = 3` (screen + BP + weight; `+1` if pregnant), `B2b = 2`, `B3 = 4`, `B4 = 4`, `Part C = 1–2`. Do not write "2–5" and then "2–4".
3. Add `estimated_seconds` and `max_taps` per card. A 37-option screen is not 1 "card-minute". Budget `≤ 150 s` and `≤ 40 taps` for the session; if the card exceeds it, split the screen into body-area pages (still one parent card).
4. Count `GATE-*` as cards. Days 1–3 get their own published trace.
5. Publish the **six-persona, 30-day table** as the acceptance oracle; a build that exceeds 12 on any day fails.

**Acceptance test:** a table-driven test with the six personas and the exact counts in §3.1; assert `total ≤ 12` for every day; assert `Step 1 + Part A ≤ 9`; assert no checkpoint is split.

### FIX-02 — Replace `staleness_ratio` with a due-gated, capacity-aware scheduler

**Do:**
1. Add a **due gate**: `eligible = days_since(last_answered) >= min_interval`. Never schedule a block before its minimum.
2. Add a **hard `max_interval`** per block. If `days_since >= max_interval`, the block is `hard` and must be selected before any non-hard block.
3. Replace `+1.0` on the ratio with a small deterministic tie-break (`+0.1`), or better: `priority = (hard ? 1 : 0, overdue_days / max_interval, clinical_rank)`. Do **not** add a whole cadence to a ratio; it doubles every unboosted cadence.
4. Define the **initial state**: a never-answered block is `due` on Day 1 with `overdue_days = max_interval` (or a per-block `first_due_day` from the gate script).
5. Define the **tie-break**: `clinical_rank` order `B1 > B2a > B2b > B3 > B4 > Part C`, then `question_code` ascending. Deterministic, testable.
6. **Capacity model:** publish a table per adherence band. For `1–2` sessions/week, the honest schedule is a **reduced cadence**, not "0 starvation":

| Block | 5–7 sessions/wk (min/max days) | 3–4/wk | 1–2/wk |
|---|---|---|---|
| `B1` | 7 / 14 | 7 / 21 | 14 / 28 |
| `B2a` | 7 / 14 | 14 / 28 | 21 / 42 |
| `B2b` | 7 / 14 | 14 / 28 | 21 / 42 |
| `B3` | 7 / 14 | 14 / 28 | 21 / 42 |
| `B4` | 7 / 14 | 14 / 28 | 21 / 42 |
| `MOOD-*` | 14 / 28 | 28 / 42 | **not valid** (<2 sessions/wk) |
| `Part C` 30/90/180 | 30/60, 90/120, 180/210 | 45/75, 120/150, 210/240 | 60/90, 150/180, 240/270 |

7. For `MOOD-*` at `> 14` days, show an explicit caveat ("this covers the last 2 weeks; we have not asked since …"), or send a 2-week link. Do not claim the PHQ-2/GAD-2 window is intact.
8. Store `sessions_per_week` as a rolling 28-day value and recompute the band weekly; a user who drops from 7 to 2 sessions must see the reduced schedule, not silent starvation.

**Acceptance test:** a 90-day simulation for each band; assert every block is served within `max_interval`; assert `MOOD-*` is never claimed valid beyond 14 days; assert no block is served before `min_interval`; assert the Day-1 output is deterministic.

### FIX-03 — Separate `risk_state` from the organ score and define precedence

**Do:**
1. Add a per-user `risk_state` for the current day: `none / watch / clinic / urgent / emergency`, computed from the active `SIGN-*` levels (the bank's 7 levels map to these 5; publish the map).
2. Add a `risk_events` table (`user_id`, `date`, `question_code`, `option_code`, `level`, `state`, `source`, `created_at`). This is the audit trail for SBAR and for "why did the app say emergency?".
3. Define the UI precedence:
   - `emergency` / `urgent`: show the risk banner; **do not show a "Good" band** for the linked organ(s); show the habit score as "habit score only" or hide it.
   - `clinic` / `watch`: show an amber annotation; keep the score but add "see the warning sign above".
   - `none`: normal score.
4. Do not let "One Gentle Focus" override a risk state; if a risk is active, the focus card is replaced by the Doctor Visit Prep card.
5. Add a regression test: `SIGN-CHEST-01 A1+B1` must never render `Heart 78 Good`.

**Acceptance test:** a matrix of `risk_state × organ` assertions; a snapshot test for the Home card; a test that `risk_events` is written exactly once per sign per day.

### FIX-04 — Fix the answer data model (multi-select, backfill, collations)

**Recommended model:** `user_answers` = one row per question per report (parent); `user_answer_options` = one row per ticked option (child). This preserves FKs and makes `UNIQUE (health_report_id, question_id)` valid.

```sql
ALTER TABLE user_answers
  ADD COLUMN health_report_id BIGINT UNSIGNED NULL AFTER ai_report_id,
  MODIFY COLUMN option_id BIGINT UNSIGNED NULL,
  ADD COLUMN answer_payload JSON NULL,
  ADD COLUMN answer_status ENUM('answered','unknown','skipped','prefer_not_to_answer',
        'no_device','unobserved','deferred_offline') NOT NULL DEFAULT 'answered',
  ADD CONSTRAINT user_answers_health_report_fk
        FOREIGN KEY (health_report_id) REFERENCES health_reports(id) ON DELETE CASCADE,
  ADD CONSTRAINT user_answers_one_context
        CHECK ((health_report_id IS NULL) <> (ai_report_id IS NULL));

CREATE TABLE user_answer_options (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_answer_id BIGINT UNSIGNED NOT NULL,
  option_id BIGINT UNSIGNED NOT NULL,
  UNIQUE KEY uao_unique (user_answer_id, option_id),
  CONSTRAINT uao_answer_fk FOREIGN KEY (user_answer_id)
        REFERENCES user_answers(id) ON DELETE CASCADE,
  CONSTRAINT uao_option_fk FOREIGN KEY (option_id)
        REFERENCES question_options(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Backfill:** map existing daily rows by `(user_id, DATE(answered_date))` to `health_reports(user_id, report_date)`; if no unique match, write to `legacy_unmapped_answers` and report a count. Do **not** guess near-midnight rows. For symptom answers, keep `ai_report_id` and leave `health_report_id NULL`.

**Collations:** new tables must use `utf8mb4_unicode_ci` (the majority) and any join to `user_answers`/`health_reports` (`utf8mb4_general_ci`) must use an explicit `COLLATE` or a converted column. Add a migration test on MariaDB, not only SQLite.

**Acceptance test:** round-trip `SIGN-SCREEN-01` with 5 ticked options + "none" + "skip private"; assert 1 parent + 5 children; assert a second tick does not violate the unique key; assert a deleted option cascades and the parent remains.

### FIX-05 — Add a real caregiver/dependent authorization model

**Do:**
1. Add `caregiver_links`: `caregiver_user_id`, `dependent_user_id`, `status` (`pending/active/revoked`), `consent_at`, `scope JSON`, `created_at`, `updated_at`, `UNIQUE (caregiver_user_id, dependent_user_id)`.
2. Add `subject_user_id` to `check_in_sessions` and to the request context. The API accepts `X-Acting-For: <dependent_user_id>`; a middleware checks an `active` link and a scope (`checkin:read`, `checkin:write`, `sbar:read`). `Auth::id()` remains the caregiver; every query uses the **resolved subject**.
3. Issue **one token per actor**, never two people on one token. The outbox key is `(actor_id, subject_id)`; switching profiles must not wipe either queue.
4. Add an audit log (`actor_user_id`, `subject_user_id`, `action`, `ip`, `created_at`) for every read/write of a dependent's data.
5. Require `dependent.age >= 18` (the bank is adults-only); show a hard stop for a child profile, or mark it "not supported yet".
6. Add a "not with them today" flow that writes `answer_status='unobserved'` and excludes the item from the score, not from the record.

**Acceptance test:** caregiver A can read/write dependent B with an active link; A cannot read C; revoking the link returns 403; the two-tab test cannot write A's answers to B; the outbox survives a profile switch.

### FIX-06 — Make privacy a storage property, not a UI toggle

**Do:**
1. Encrypt sensitive `answer_payload` values at rest (`encrypted:array` cast) for `ACT-ALC-*`, `MOOD-*`, `GATE-PREG-01`, `SIGN-WOMEN-*`, `SIGN-GENITAL-01`, `SIGN-MEN-01`, `SIGN-BREAST-01`, `ACT-TOB-02`. If a column cannot be encrypted (index/filter), store only a non-identifying code and keep the value in the encrypted payload.
2. Redact or exclude those codes from the OpenRouter prompt. If the LLM needs them for a report, send a summarised, non-identifying flag (`sensitive_flag: true`) and keep the raw value server-side.
3. Remove the `tel:192` link until `OQ04` is verified. Primary text: "Go to the nearest hospital now. Do not drive yourself." Add a locally verified facility list (offline pack) and a "call 192 only if it works in your area" note.
4. Gate the SBAR behind the same PIN/biometric as edits; exclude `MOOD-*`, `ACT-ALC-*`, `SIGN-WOMEN-*`, `SIGN-GENITAL-01` unless the user unlocks "include sensitive items".
5. Add retention: `user_open_signs` 24 months, `ai_reports` 24 months, `user_answers` 24 months (configurable), plus a user "delete my check-in data" action and an export.
6. Add a consent line for check-in processing and for the LLM call; record `consent_at` and `model_version`.
7. For `ACT-TOB-02`, either do not ask it, or ask it with a clear "this stays on this phone" and provide a "clear local data" button. Do not put it in a server-scheduled `Part C` block.

**Acceptance test:** a database dump of a test user contains no plaintext sensitive values; the OpenRouter request log contains no raw sensitive answers; `DELETE` removes all rows; the SBAR with the PIN off hides the sensitive sections.

### FIX-07 — Make clinical approval a per-entry, enforced gate

**Do:**
1. Add `clinical_status ENUM('not_reviewed','approved','approved_with_changes','rejected')` and `clinical_reviewed_by`, `clinical_reviewed_at` to the question manifest (not necessarily the DB; a JSON manifest is enough).
2. The scheduler must refuse to serve any entry that can produce `urgent`/`emergency` and is not `approved`. A `not_reviewed` entry may be shown only in a "research preview" build with a banner.
3. Replace `DELIVERY` §5 #1's "18 `OQ*` items" with three explicit lists:
   - **18 question entries** (`BANK` 2480–2499),
   - **51 `OQ*` items** (`OQ01–OQ51`, with the 7 owner decisions marked),
   - **24 `SIGN-*` warning rules** (`BANK` Section C).
4. Add a "clinical change log" so a doctor's edit to a threshold is traceable to a version and a date.
5. Publish the exact 18-entry list in `DELIVERY` §5, not a count.

**Acceptance test:** a build fails if any `not_reviewed` entry is in the production schedule; the manifest lists 18/24/51 counts and matches the bank.

### FIX-08 — Add the missing Myanmar-critical safety content (or declare it out of scope)

Minimum additions, each with a source and Burmese:
1. **Diarrhoea/vomiting/dehydration**: an option in `SIGN-SCREEN-01`, a follow-up with "cannot keep fluids / very little urine / sunken eyes / drowsy" → urgent today; oral rehydration advice; no anti-diarrhoeal recommendation.
2. **TB**: cough ≥2 weeks already exists; add "close contact with TB / living in a TB household" and "sputum test" wording; a 2-week cough in Myanmar should mention TB, not only cancer.
3. **Reduced fetal movement**: `≥28w`, "baby moving less than usual today" → urgent, same-day midwife/hospital.
4. **GDM**: a one-time 24–28w "has a midwife/clinic offered a sugar test?" prompt; no self-diagnosis.
5. **Postpartum haemorrhage/infection**: heavy bleeding, fever, foul discharge, severe headache/vision in the 6 weeks after birth → emergency/urgent.
6. **Breastfeeding alcohol**: "if you drink, not while breastfeeding; no safe amount" (`OQ20`).
7. **Malaria/snakebite**: at least a "fever after forest/border travel" and "snakebite" fallback, or an explicit "not covered — go to a health worker" line.
8. **Mouth/oral cancer**: the monthly mirror prompt for betel/smokers (`SIGN-MOUTH-01`), even without a Mouth organ.

If the owner refuses an addition, the screen must show a **general safety net**: "For any symptom not listed here, or if you feel very unwell, go to the nearest health worker or hospital." The current "None of these" is not a safe fallback.

**Acceptance test:** a clinical coverage matrix (symptom → entry → level → source) with no blank rows for the top 10 Myanmar adult killers; the "none" path always shows the fallback.

### FIX-09 — Define the bank→DB build, seeding and retirement

**Do:**
1. Add `questions.code VARCHAR(32) UNIQUE`, `retired_at`, `replaced_by_code`; **never hard-delete** a question that has answers. `question_options` gets `code`, `picture_path`, `audio_path`.
2. Create a `scoring_rules` table: `(question_code, option_code NULL, organ_id, direction, weight, condition, source)`. This replaces the AI-only organ mapping and makes scores testable. A `score_cutover_date` in config separates historical reports.
3. Publish a seeding manifest (`database/seeders/data/check-in-questions.json`): 68 questions, options, codes, organ links, pictures, audio, clinical status. `QuestionSeeder` reads it; a `--dry-run` prints the diff.
4. Retire 174–235 by `retired_at`, not delete: 31 have no successor, 31 map to new codes. Historical answers remain readable; new check-ins never use retired rows.
5. Rewrite the AI prompt to use codes and the new bank; keep a `prompt_version`. Add a `rule-first` path that can produce all 16 organ scores without the LLM, with the LLM only writing prose.
6. Add an asset budget: ≈250–350 pictures, 68 question audio + option audio, all versioned. If the budget is not approved, reduce the option set (e.g. body-area pages) before build.

**Acceptance test:** `migrate --seed` on a throwaway DB produces 68 active codes + retired 174–235; a historical report still renders; a new report has a rule-based score for every organ with data; the manifest and DB match.

### FIX-10 — Add server-side sessions, a monotonic date guard and a `PATCH` edit path

**Do:**
1. Add `check_in_sessions(id, user_id, subject_user_id, client_date, session_token, locked_codes JSON, revision, status, opened_at, submitted_at)`.
2. `POST /api/check-in/sessions` returns `session_token`, `client_date`, `locked_codes`, `revision`, `expected_user_id`. The client sends the token with the submit; the server rejects a token bound to another user.
3. Add `health_reports.revision INT NOT NULL DEFAULT 0` and `PATCH /api/check-in/{report}` with `If-Match: <revision>`; a mismatch returns `409` with the current report. A successful edit increments `revision` and queues a re-score.
4. Add a monotonic guard: reject a `report_date` older than `max(report_date) - 2` days, or accept it with `late=true` and queue a recompute of the affected rolling baseline. Never silently insert behind a newer report.
5. Define the custom shift clock: `report_date = date(now - day_boundary)` with `day_boundary` in the profile (e.g. 09:00). A `2h` grace is not a shift clock.
6. The job checks `$jobRevision === $report->revision` **and** `$report->report_date === $expectedDate`; a mismatch aborts and logs.

**Acceptance test:** the 23:55 → 00:03 case, the 02:00 shift case, the Day T-1 late outbox case, the two-tab case, and the 8 AM → 8 PM edit case each produce one correct report and no cross-user write.

### FIX-11 — Unify cadence units and publish golden traces

**Do:**
1. Choose **one** unit. Recommended: **active check-in days** for all "7d/14d" cadences, because the bank's safety advice is about "how many times you have looked", not calendar time. Store `active_day_index` per user (increment on each submitted check-in) and `last_answered_active_day` per block.
2. If calendar days are kept, stop saying "active days"; use `days_since` consistently and document the `1–2/wk` reduced cadence (`FIX-02`).
3. Publish **golden traces**: six personas × 30 days × expected `(date, block, cards, questions)` as CSV/JSON in the repo. The property test reads the same file.
4. Add a `schedule_explain` endpoint/debug page: "why this block today?" (`due`, `overdue`, `hard`, `tie-break`). This is essential for support and for the owner's review.

**Acceptance test:** the golden traces pass on every commit; the debug page explains every selected and deferred block.

### FIX-12 — Define the test plan and release gates

**Do:**
1. **Property tests:** `total_cards ≤ 12` for all personas/days; `no block served before min_interval`; `every block served within max_interval`; `no split checkpoint`; `no duplicate answers`; `revision monotonic`.
2. **Clinical rule tests:** one test per `SIGN-*` warning rule, with the exact option combination and the expected level; include the over-triage cases C-01–C-05.
3. **Privacy tests:** DB dump scan for plaintext sensitive values; OpenRouter request log scan; delete/export test; SBAR PIN test.
4. **Accessibility/localisation:** 360px layout, Burmese font/line-height, contrast, tap targets, screen reader; 100% of visible strings in both languages; audio coverage report.
5. **Persona acceptance:** the six personas must complete Days 1–30 in a scripted UI test with no dead end and no `> 12` card session.
6. **Release gates:** clinical sign-off (18 + 24), native speaker sign-off (68), `192` verified, `WHO AUDIT-C` decision, schema migration signed, retention/consent live. No gate, no production.

### 5.13 What must still be specified before coding

| # | Artifact | Why it blocks | Owner |
|---|---|---|---|
| A-01 | `check_in_sessions` + `health_reports.revision` + `PATCH` contract | Same-day edit, two-tab, late outbox | Backend lead |
| A-02 | `user_answers` parent/child model + backfill script | Multi-select safety questions | Backend lead |
| A-03 | `user_open_signs` DDL + full transition matrix + `episode_id` | Safety state machine | Backend + doctor |
| A-04 | `caregiver_links` + `X-Acting-For` policy + audit | Assisted Mode | Backend + owner |
| A-05 | Scheduler pseudocode + due gate + tie-break + capacity table | The core of the product | Backend lead |
| A-06 | `scoring_rules` + `score_cutover_date` + prompt version | Organ scores after the bank change | Backend + doctor |
| A-07 | Question/option/picture/audio manifest | Seeding and assets | Product + native speaker |
| A-08 | Risk-state → organ-card precedence | "Heart 78 Good" next to chest pain | Doctor + product |
| A-09 | Clinical status per entry + 18/24/51 lists | Cannot ship unapproved safety rules | Doctor |
| A-10 | Privacy/retention/consent/LLM-redaction spec | Shared phones, special-category data | Owner + legal |
| A-11 | `192` verification + offline facility list | Emergency path | Owner |
| A-12 | Units/conversion/rounding table (kg/viss/lb, cm/in, mmHg, %/mmol/mol) | Data quality | Product + native speaker |
| A-13 | Burmese glossary + audio script + font/line-height spec | Low-literacy users | Native speaker |
| A-14 | Accessibility spec (contrast, tap target, screen reader, 360px) | Older users | Design |
| A-15 | API contracts for `GET /api/check-in/today`, `POST /sessions`, `PATCH`, SBAR | Build | Backend |
| A-16 | Error/empty/offline/401/409/AI-failure copy (both languages) | Trust and recovery | Product + native speaker |
| A-17 | Analytics events (no sensitive payloads) + incident response | Safety monitoring | Owner |
| A-18 | Versioning/changelog for the bank and the schedule | Traceability of clinical changes | Owner |
| A-19 | Rollout/rollback and `score_cutover` plan | Historical score continuity | Backend + owner |
| A-20 | The six-persona golden traces | Acceptance oracle | QA |

## 6. Checklist of Questions (Owner / Doctor / Native Speaker)

These are the questions that must be answered **before** coding, not during it. Each one has a default recommendation so an unanswered item still has a safe fallback. "Blocks" says what cannot proceed until it is answered.

### 6.1 Owner / product decisions

| # | Question | Why it matters | Recommendation | Blocks |
|---|---|---|---|---|
| O-01 | **What is the launch promise?** Is this a "daily habit tracker with safety prompts" or a "symptom triage tool"? | The two have different liability, clinical review and UI priorities. `DELIVERY` mixes them. | Declare it a habit tracker with a **safety escalation layer**, not a diagnostic tool; say so in the store listing. | Whole build |
| O-02 | **Is the "Owner-Approved" badge accurate?** Will you rename it to "direction approved; content pending clinical/linguistic review"? | A reader can currently cite approval that does not exist (`I-01`). | Rename; add a visible status block with the 18/24/51/68 gates. | Governance |
| O-03 | **Do you accept `≤ 12` as the real cap, and what gives way when it cannot be met?** | The cap is arithmetically false (`BLK-01`); something must yield: cadence, checkpoint size, or the cap. | Keep 12 as a **hard UI cap**; reduce checkpoint sizes and publish the reduced cadence table (`FIX-02`). | Scheduler, UI |
| O-04 | **What adherence band is the design target?** 7/7, 5/7, or 2/7? | "0 starvation at 2×/week" is impossible at the stated capacity (`BLK-02`). | Target 5/7 for full schedule; publish the degraded schedule for 1–2/7. | Scheduler |
| O-05 | **Is `ACT-TOB-02` (vape) in or out?** | Vaping is illegal in Myanmar since 2026-02-18 (`S051`); asking it creates a local record of a criminalised behaviour. | **Out of the server-scheduled set**; if kept, local-only with an explicit "clear local data" and no scoring. | Privacy, `Part C` |
| O-06 | **Is the 18+ adult scope final?** | The bank is adults-only; Assisted Mode has no age gate (`C-20`). | Yes, 18+; a child profile is a separate product. | Caregiver, consent |
| O-07 | **Who is the "caregiver" legally?** A family member, a paid carer, a community health worker? | Consent, audit and scope differ (`BLK-05`). | Family member with the dependent's consent; a CHW is a separate role. | Caregiver |
| O-08 | **Which sensitive sections may appear in the SBAR card?** | The card is the biggest leak (`BLK-06`). | Exclude `MOOD-*`, `ACT-ALC-*`, `SIGN-WOMEN-*`, `SIGN-GENITAL-01` unless unlocked. | Privacy, UI |
| O-09 | **What is the retention period and the delete path?** | No retention/delete/export exists (`3.4 #5`). | 24 months, user delete, export; document it. | Privacy, legal |
| O-10 | **Is a `tel:192` link allowed before `192` is verified?** | `OQ04`: `192` is unverified. | No; use "nearest hospital" + a verified facility list. | Emergency UI |
| O-11 | **Which languages are launch-blocking?** English + Burmese only, or also Karen/Shan/Dawei? | The bank is English/Burmese; many users speak another first language. | English + Burmese at launch; say so; do not imply wider coverage. | Localisation |
| O-12 | **Who signs off the 68 Burmese strings, and by when?** | 68/68 are draft (`BANK` line 15). | A named native speaker with a written checklist; block launch. | Localisation |
| O-13 | **Is the AI report allowed to see sensitive answers?** | `ai_reports` is fed to OpenRouter (`BLK-06`). | No raw sensitive values; send a non-identifying flag. | Privacy, AI |
| O-14 | **What happens when a clinic date passes with no answer?** | `clinic_safety_net` has no escalation (`M-22`). | Re-prompt at 48h; escalate to `active` at 7d if no answer. | Safety state |
| O-15 | **Is the app allowed to show a "Good" organ score at all?** | A green score next to a red flag is the core safety contradiction (`BLK-03`). | Keep scores only when `risk_state = none`; otherwise show the risk state. | Scoring, UI |
| O-16 | **What is the release gate list?** | `DELIVERY` §5 is a checklist, not a gate (`BLK-07`). | 18 clinical + 24 warning rules + 68 Burmese + `192` + AUDIT-C + migration + privacy. | Release |
| O-17 | **Who owns incident response for a wrong warning?** | A safety app needs a named owner and a rollback. | Name a clinical safety officer; publish a contact. | Operations |
| O-18 | **Is the current 62-question daily set retired at launch or run in parallel?** | Running both double-counts (`BLK-09`). | Retire 174–235; one cutover date; no parallel scoring. | Migration |
| O-19 | **Is the AI-generated organ score the product, or is a rule-based score the product?** | The AI is non-deterministic and cannot be the safety path. | Rule-first score; AI writes prose only (`FIX-09`). | Scoring, AI |
| O-20 | **What is the minimum device/browser target?** | The PWA, WebCrypto, IndexedDB and 360px claims depend on it. | Android 9+, Chrome 90+, 2 GB RAM, 360×640. | Frontend, offline |
| O-21 | **Do you accept the added Myanmar safety items in `FIX-08`?** | Diarrhoea, TB, fetal movement, GDM, PPH, malaria are missing (`BLK-08`). | Add at least 1, 2, 3, 5 and a general fallback; defer 4, 6, 7 with a written rationale. | Clinical content |
| O-22 | **Who is the doctor, and what is the review format?** | "Needs a doctor's check" has no named reviewer. | A named clinician; a per-entry sign-off table; a change log. | Clinical |
| O-23 | **Is the WHO AUDIT-C licence compatible with a commercial app?** | `OQ01` flags the licence. | Check before shipping any alcohol score; otherwise use unvalidated frequency only. | Alcohol module |
| O-24 | **What is the support path for a user who gets an emergency card?** | The app says "go to hospital" but has no follow-up. | A non-clinical "did you get seen?" check at 24h; no diagnosis. | Safety UX |
| O-25 | **Are community health workers a user role?** | The SBAR card is designed for a clinic handoff. | Out of scope for v1; design the SBAR so a CHW can read it later. | Scope |

### 6.2 Doctor / clinical reviewer questions

These are phrased as questions because this review is not a clinical opinion. Each maps to a bank entry or a delivery rule.

**Safety screen and warning levels**

| # | Question | Entry / rule | Why it needs a doctor |
|---|---|---|---|
| D-01 | Is `SIGN-SCREEN-01` (37 options) the right **minimum** set for Myanmar adults? What common lethal presentations are missing? | `SIGN-SCREEN-01` 1–37; `OQ34`, `OQ42` | Diarrhoea/dehydration, TB contact, malaria, snakebite, PPH, reduced fetal movement are absent (`BLK-08`). |
| D-02 | Should the 7 warning levels be collapsed to the 5 delivery states, and how? | `BANK` line 2472 vs `DELIVERY` §4.2 (`I-24`) | "very urgent, within 2 days" has no state. |
| D-03 | Is "none of these" safe without a general "any other symptom → health worker" fallback? | `SIGN-SCREEN-01` opt 37 | A negative screen can reassure a user in danger. |
| D-04 | Should the screen be a **Step 1** daily/weekly obligation rather than a deferrable `B2a` checkpoint? | `DELIVERY` §4.1, §4.4 (`M-27`) | If `B2a` is deferred, the whole-body sweep and 23 drills starve. |

**Fever / dengue**

| # | Question | Entry | Why |
|---|---|---|---|
| D-05 | Are B6 ("very tired/weak/restless") and B7 ("very thirsty") really **emergency now** for any fever, or only in a dengue context with other signs? | `SIGN-FEVER-01` B6/B7 (`C-01`) | Ordinary viral fever would trigger an emergency. |
| D-06 | What exactly does "3 consecutive days" mean for `defervescence_watch` — answered days or calendar days, and what if a day is missed? | `DELIVERY` §4.2 (`M-23`) | `days_done 0..3` is off-by-one and undefined on gaps. |
| D-07 | If fever returns during the watch, does it reset to `active`, and does the 3-day count restart? | `DELIVERY` §4.2 | No transition rule. |
| D-08 | Is `SIGN-HEAT-01` (heat illness) correctly separated from fever, and what heat index/season applies? | `SIGN-HEAT-01`; `M-28` | "Outdoor ≥1h" is self-defined. |

**BP / sugar / weight**

| # | Question | Entry | Why |
|---|---|---|---|
| D-09 | Should `TREND-BP-01` C7 ("very anxious") trigger **emergency now** before a 5-minute rest and re-check? | `TREND-BP-01` C7 (`C-02`) | Anxiety raises BP transiently; over-triage. |
| D-10 | Are the delivery's `7d` / `30d` / `90d` BP branches (cuff, HTN/40+, young healthy) clinically correct, or should the bank's "weekly with machine, monthly otherwise" stand? | `DELIVERY` §4.4 vs `BANK` (`I-13`) | The branches are invented by the delivery. |
| D-11 | For a diabetic, should `SIGN-SUGAR-01` (thirst/urination/fatigue) be asked **weekly** regardless of the screen? | `SIGN-SUGAR-01`, `B2b` (`M-08`) | The weekly diabetic drill is currently unreachable unless opt 24 is ticked. |
| D-12 | Is `SIGN-SUGAR-02` safe for non-diabetics, and what is the hypoglycaemia advice where glucagon is unavailable? | `SIGN-SUGAR-02`, `OQ35` (`C-14`) | No non-diabetic pathway. |
| D-13 | Is weekly mandatory weighing for HF correct, or should it be "doctor's plan first"? | `TREND-WEIGHT-01` (`C-11`, `I-14`) | "May choose" became "must". |
| D-14 | Is "unexplained appetite loss at any adult age → urgent within 2 weeks" correctly calibrated by age and amount of weight loss? | `SIGN-WEIGHT-01` (`C-03`) | A 19-year-old with 1 week of poor appetite gets a cancer message. |
| D-15 | What is the correct paracetamol threshold in Myanmar tablet strengths — 8 × 500 mg or 4 × 1 g — and should the card ask mg? | `ACT-PAIN-02`, `OQ24` (`M-18`) | The warning is wrong by 2× without a strength prompt. |

**Pregnancy / postpartum / women**

| # | Question | Entry | Why |
|---|---|---|---|
| D-16 | Should `SIGN-PREG-01` be scheduled **weekly from 20 weeks to 6 weeks postpartum**, not only screen-triggered? | `SIGN-PREG-01` (`M-10`, `I-17`) | Pre-eclampsia surveillance is asserted but not scheduled. |
| D-17 | Is "any vomiting in 7 days at any week → urgent immediately" correct, or should severity (cannot keep fluids, blood, weight loss) gate it? | `SIGN-PREG-01` B7 (`C-04`) | First-trimester morning sickness over-triage. |
| D-18 | Should the bleeding option (opt 30) be in the main screen rather than the optional private panel? | `SIGN-SCREEN-01` opt 29/30 (`C-16`) | Ectopic/pregnancy bleeding is behind `[Skip]`. |
| D-19 | Are reduced fetal movement, 24–28w GDM, PPH and postpartum infection in scope, and what are their rules? | Missing (`C-17`, `BLK-08`) | Core obstetric safety. |
| D-20 | Is the 50–54 "confirm menopause" / 55+ "skip" rule evidence-based? | `OQ07`, `DELIVERY` §4.5 (`I-25`) | No source; may miss late pregnancy or abnormal bleeding. |
| D-21 | Are the Uterus/Ovary organ links and the "private panel" wording clinically safe for a woman who has not told anyone she is pregnant? | `SIGN-WOMEN-01`, Screen 2 mask | Privacy and safety are coupled. |

**Breast / men / genital / bowel / skin / mouth**

| # | Question | Entry | Why |
|---|---|---|---|
| D-22 | Should any family cancer history raise the breast level, or only breast/ovarian? | `SIGN-BREAST-01` opt 6 (`C-05`) | Free-text history is unreadable by the rule. |
| D-23 | Is `SIGN-MEN-01` / `SIGN-GENITAL-01` wording and urgency correct for Myanmar men, and is the private panel enough? | `SIGN-MEN-01`, `SIGN-GENITAL-01` | Stigma and delayed care. |
| D-24 | Is `SIGN-BOWEL-01` (blood in stool, change in habit) calibrated by age, and does it duplicate `SIGN-SCREEN-01`? | `SIGN-BOWEL-01` | Colorectal pathway at 30 vs 50. |
| D-25 | Is `SIGN-SKIN-01` (changing mole/ulcer) safe without a picture guide, given dark-skin presentation? | `SIGN-SKIN-01` | Visual options are hard to draw and easy to misread. |
| D-26 | Should `SIGN-MOUTH-01` get the monthly mirror prompt for betel/smokers even without a Mouth organ? | `SIGN-MOUTH-01`, `OQ43` (`M-09`) | Oral cancer is the main betel harm. |

**Mental health / alcohol / tobacco**

| # | Question | Entry | Why |
|---|---|---|---|
| D-27 | Are Burmese PHQ-2 and GAD-2 valid, and if not, what should the app say instead of a score? | `MOOD-*`, `OQ26` (`C-09`) | GAD-2 alpha 0.36 in the only piloted version. |
| D-28 | What is the safe response to a positive PHQ-2/GAD-2 where no crisis line is reliable? | `DELIVERY` §3 Screen 4 | "Helpline" may not exist; needs a local pathway. |
| D-29 | Is the alcohol module allowed to label or score risk, given it is not AUDIT-C and has no validated cut-off? | `ACT-ALC-01/02`, `OQ01` (`C-08`) | Legal and clinical risk. |
| D-30 | Is asking about vaping safe given it is criminalised, and what is the advice if a user discloses? | `ACT-TOB-02`, `S051` (`BLK-06`) | Do not create a record; do not advise illegally. |
| D-31 | Should cheroot and cigarette be counted separately in the daily batch card? | `ACT-TOB-01` (`M-17`, `I-12`) | 28.1% of daily smokers use factory cigarettes. |

**Meds / painkillers / traditional medicine**

| # | Question | Entry | Why |
|---|---|---|---|
| D-32 | How should the app ask about unlabelled pharmacy mixed packets (`ဆေးထုပ်`) and steroid injections? | `ACT-PAIN-01/02` (`C-06`) | The dominant OTC exposure in Myanmar. |
| D-33 | What is the safe response to "I take herbal medicine" without interaction data? | `ACT-MED-01` (`C-07`) | Asking without advice is worse than not asking. |
| D-34 | Is the NSAID warning correct for HF/CKD and for users on warfarin/aspirin? | `ACT-PAIN-01/02`, `B1` | Bleeding and renal risk. |
| D-35 | Is a daily water target safe for HF/CKD, and how should the card branch? | `ACT-DRINK-01`, `OQ10` (`C-13`, `M-19`) | Fluid restriction. |

**Scoring / risk**

| # | Question | Entry | Why |
|---|---|---|---|
| D-36 | What should the 16 organ scores do when a red flag is active — hide, annotate, or override? | `BLK-03` | "Heart 78 Good" next to chest pain. |
| D-37 | Should a single bad day move an organ score, or should the score be a 7/14-day trend? | `PROJECT_OVERVIEW` §6; `±2/day` clamp | The clamp makes a red flag invisible. |
| D-38 | Which questions may produce a **score** at all, and which are "record only"? | Bank `Warning rule` fields; no scoring table | No bank→organ mapping exists. |
| D-39 | What is the clinical meaning of "Needs Attention <60" for an organ with no data this week? | `PROJECT_OVERVIEW` §6 | Missing data must not read as disease. |

**Emergency / referral**

| # | Question | Entry | Why |
|---|---|---|---|
| D-40 | Is "go to the nearest hospital" the right primary instruction for every emergency level, and what is the secondary if the hospital is 3 hours away? | `DELIVERY` §3, `C-19` | `192` is unverified; rural access differs. |
| D-41 | Should the app ever say "call 192", and in which regions? | `OQ04` | Wrong number at the worst moment. |
| D-42 | What is the safe wording for "see a health worker" vs "see a doctor" where there is no doctor? | `BANK` warning levels | Myanmar's rural workforce is midwife/CHW-heavy. |

**Data / measurement**

| # | Question | Entry | Why |
|---|---|---|---|
| D-43 | Which units should be primary — kg or viss, cm or inches, mmHg, % or mmol/mol HbA1c? | `M-14`, `§7` | `lb`/`in` is US-centric. |
| D-44 | What rounding is clinically acceptable for weight (0.5 kg?) and waist (0.5 cm?)? | `TREND-WEIGHT-01`, `TREND-WAIST-01` | False precision. |
| D-45 | Is a home BP reading without a validated cuff usable, and should the app ask for the device? | `TREND-BP-01`, `GATE-BPDEV-01` | Cuff accuracy. |

### 6.3 Native Burmese speaker / localisation questions

| # | Question | Scope | Why |
|---|---|---|---|
| L-01 | Are all 68 question strings natural spoken Burmese, not literary Burmese? | 68 entries, `BANK` line 15 | The audience is low-literacy; formal register fails. |
| L-02 | Are the 37 `SIGN-SCREEN-01` options understandable without a picture, and which need a picture first? | 37 options | The screen is the safety gate. |
| L-03 | Is "None of these" (`ဘာမှမရှိပါ`) safe, or does it read as "I am healthy"? | opt 37 | The bank's "silent conditions" rule depends on it. |
| L-04 | Are the PHQ-2/GAD-2 Burmese items the validated ones, and if not, which wording was used in the pilot? | `MOOD-*`, `OQ26` | A wrong translation changes the score. |
| L-05 | Are the pregnancy and genital terms acceptable to say aloud on a shared phone? | `SIGN-PREG-01`, `SIGN-WOMEN-01`, `SIGN-GENITAL-01` | Stigma and privacy. |
| L-06 | Is "viss"/"kyattha" understood for weight, and should it be an input option? | `TREND-WEIGHT-01` | Market weight, not lb. |
| L-07 | Are the alcohol terms (`အရက်`, `ဘီယာ`, `ထန်းရည်`) complete, including home brew and toddy? | `ACT-ALC-01/02` | Under-counting. |
| L-08 | Are the tobacco terms complete — cheroot (`ဆေးပြင်းလိပ်`), cigarettes, betel (`ကွမ်းယာ`) with tobacco? | `ACT-TOB-01`, `ACT-BETEL-01` | Cheroot is the majority habit. |
| L-09 | Are the danger-sign phrases the ones people actually use ("မျက်လုံးဝါ", "ဆီးနည်း", "အသက်ရှူကျပ်")? | `SIGN-*` | Literal translations are not recognized. |
| L-10 | Is the "I feel unwell" CTA warm and non-stigmatising, or does it sound like a diagnosis? | Screen 2/4 | Trust. |
| L-11 | Are the 15–20 audio clips enough, and which 48+ questions are left silent? | `§5 #2` (`M-30`) | Low-literacy users. |
| L-12 | Is the font (Myanmar Unicode, e.g. Noto Sans Myanmar) legible at 360px and at large system font sizes? | UI | Older users. |
| L-13 | Are the numbers, dates and units rendered in Burmese digits or Arabic digits, consistently? | UI | Confusion. |
| L-14 | Is the "answering for Mum" header respectful and clear in Burmese? | Assisted Mode | Identity confusion. |
| L-15 | Are the error, offline, 401 and 409 messages in plain Burmese with a next step? | `3.4` | Recovery. |
| L-16 | Is the SBAR card readable by a Myanmar GP/midwife in 10 seconds, in their vocabulary? | SBAR | Handoff. |
| L-17 | Are the food items in `ACT-FOOD-*` the local ones (rice, curry, mohinga, laphet) and not Western placeholders? | `ACT-FOOD-01/02/04` | Recognition. |
| L-18 | Is "salty" (`ဆား`) distinguished from fish sauce, shrimp paste and `ငါးပိ`? | `ACT-FOOD-04` | Sodium source. |
| L-19 | Are the mental-health terms non-judgemental and not "crazy" (`ရူး`)? | `MOOD-*` | Disclosure. |
| L-20 | Is the app's name and tone appropriate in Burmese, and does it avoid claiming to diagnose? | Whole app | Trust and liability. |

### 6.4 The five questions that must be answered first

If the owner reads nothing else, these five decide whether the design can be built:

1. **O-03 / O-04** — Is `≤ 12` hard, and at what adherence? Without this, the scheduler cannot be written (`BLK-01`, `BLK-02`).
2. **D-01 / D-03 / O-21** — Is the 37-option screen the minimum safe set, and is "none of these" safe? Without this, the safety screen ships incomplete (`BLK-08`).
3. **D-36 / O-15** — What does a red flag do to the organ score? Without this, the app can show "Heart 78 Good" next to chest pain (`BLK-03`).
4. **O-05 / O-08 / O-13 / O-09** — What is stored, where, for how long, and what reaches the LLM and the SBAR? Without this, the privacy promise is false (`BLK-06`).
5. **BLK-04 / BLK-05 / BLK-09** — Can the schema store the answers, can a caregiver act for another adult, and how are 68 new questions seeded and 62 old ones retired? Without this, no code can start (`BLK-04`, `BLK-05`, `BLK-09`).

### 6.5 Sign-off block (to be completed by the named reviewers)

| Gate | Reviewer | Date | Result (`approved` / `approved-with-changes` / `rejected`) | Notes |
|---|---|---|---|---|
| 18 `needs a doctor's check` entries | | | | |
| 24 `SIGN-*` warning rules | | | | |
| Missing Myanmar safety items (`FIX-08`) | | | | |
| 68 Burmese strings | | | | |
| PHQ-2/GAD-2 Burmese validity | | | | |
| `192` verification + facility list | | | | |
| AUDIT-C licence | | | | |
| Schema migration (`BLK-04`, `BLK-05`, `BLK-09`, `FIX-10`) | | | | |
| Privacy/retention/consent (`BLK-06`) | | | | |
| Six-persona golden traces (`FIX-11`) | | | | |

---

## Closing assessment

The bank is close to being a genuinely good research artifact; the delivery design is close to being a genuinely good product direction. Neither is close to being implementable, and the gap is not wording. It is four missing artifacts: **a capacity-aware scheduler with a due gate and a published cadence table**, **an answer model that can store multi-select safety answers and a caregiver identity**, **a risk-state layer that outranks the organ score**, and **a privacy/consent model that matches the shared-phone reality**.

The single most useful next step is not another design round. It is to write the **six-persona, 30-day golden trace** (`FIX-11`) and the **transition matrix** (`M-24`) as tables, because those two artifacts will expose every remaining contradiction in a form the owner, the doctor and the engineer can agree on. Until then, the honest label is **"direction approved; not implementation-ready"** — not "Owner-Approved".

*End of review. No existing document, code, seeder, migration or schema was changed.*








