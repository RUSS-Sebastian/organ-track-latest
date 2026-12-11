# Final multi-perspective review: check-in question bank and delivery design

| | |
|---|---|
| Date | 2026-12-05 |
| Lead reviewer (main judge) | Claude (scheduled, autonomous run) |
| Judge model and effort | Opus 5.5 (`claude-opus-5-5`), medium effort as requested. The harness runs the judge at a low reasoning-effort setting with no per-call override, so the judge ran at the closest available level (see §2, deviations) |
| Subagent model | Sonnet (harness alias `sonnet`, Sonnet 5.5 family), one per perspective, 9 in total, run in parallel |
| Branch / commit reviewed | `develop` at `f356ddaa067612d81ebf532d325873189dfdf96a` ("Merge branch 'deepseek-fixes' into develop"). Working tree was clean before the review |
| Scope | Review only. No code, migrations, seeders, API, UI, bank, design, plan, progress or check-report changes. This file is the only one added |

---

## 1. Summary

**Verdict: REVISE.** The question bank is careful, well-sourced draft work. The delivery design (`docs/superpowers/specs/2026-12-03-question-delivery-design.md`, "CF+ v2") is a thoughtful direction, but it is **not ready to plan an implementation from**. Six blocking (P0) and 24 P1 findings remain. Most come from one pattern: the design says the bank and the app provide protection, card limits and scheduling guarantees that, when checked, they do not.

---

## 2. Method

**Perspectives run (9 of 9 completed):** 1 Township GP / clinic nurse; 2 Pregnant / postpartum woman; 3 Older adult / low-literacy user; 4 Family caregiver / proxy; 5 Young shift worker; 6 Behavioural / health-communication designer; 7 Adversarial QA / chaos tester; 8 Product / engineering feasibility; 9 Burmese language and culture.

Each subagent got the same brief (shared reading list, rules, return format) plus a perspective paragraph. Subagents did not see each other's output and were told not to edit files. None did: `git status` was clean before the commit.

**Files read by the judge:**
- In full: the delivery design.
- Sections of the bank: header and rules; SIGN-SCREEN-01 with all 37 options; SIGN-FEVER-01; SIGN-FAINT-01; SIGN-PREG-01; SIGN-WOMEN-01 applicability and warning rule; SIGN-SUGAR-01/02 rules; SIGN-HEAT-01 B4/B8; TREND-SUGAR-01 rule; MOOD-PHQ-01/GAD-01 rules and Burmese stem; ACT-DRINK-01/02; ACT-FOOD-05; ACT-PAIN-01; ACT-TOB-02; GATE-PREG-01; cadence lines of all entries.
- The progress file and the handover header.
- `docs/DATABASE_SCHEMA.md` §4.6–4.8.
- Code: `organ-track-be/database/migrations`, `DailyCheckInService.php`, `GenerateDailyHealthReportJob.php`, `SaveHealthProfileSectionRequest.php`, `organ-track-fe/public`.

**What the judge verified independently:** 13 high-risk claims, listed in §10. They include the card-budget arithmetic, a 90-day simulation of the priority formula, the SIGN-SCREEN-01 option mapping, the postpartum content in the bank, the water-tip conflict, the live schema, and one subagent claim that turned out to be wrong.

**What could not be verified:**
- No subagent could reach nhs.uk, who.int or the law-firm source on the vape ban; the web proxy blocked them. So every external threshold was checked only against the bank's own quoted sources (`check-in-questions-sources.md`) and the earlier check report.
- 192 as Myanmar's ambulance number, and whether the OQ02 helpline can be reached: NOT VERIFIED.
- No live database access. Schema facts come from the migrations and `DATABASE_SCHEMA.md`.
- No native-Burmese or clinician judgement. Burmese findings are linguistic flags, not final.

**Harness deviations:**
1. The judge's reasoning-effort setting is fixed by the harness at a low level and cannot be raised per call. The task asked for medium; the closest available was used. To make up for this, the judge ran its own spot checks and a numeric simulation rather than relying on subagents.
2. Per-subagent model selection takes only family aliases, so subagents ran on `sonnet` (the Sonnet 5.5 family as served).
3. The QA subagent found and ran the judge's own scratch simulation script (`scratchpad/sim.py`) and extended it. Its scheduler-starvation finding is therefore only partly independent of the judge's. The behavioural and GP reviewers reached the same conclusion from the formula alone.

---

## 3. Executive verdict: **REVISE**

1. **Safety coverage is promised but not delivered.** The design replaces the daily alarm list with a calm opener and a weekly SIGN-SCREEN-01 sweep. But the sweep is counted in *active* days, and it also sits inside the B2a checkpoint that competes for one slot a day. A user who checks in twice a week can go 3–4 weeks without the full emergency screen.
2. **The pregnancy and 6-week postpartum journey claims guards the bank does not contain.** There is nothing on postpartum haemorrhage, postpartum fever or sepsis, reduced fetal movement or GDM. The design also never schedules the pre-eclampsia danger signs.
3. **The "≤12 cards, hard enforced" invariant is arithmetically false by the design's own numbers** (worst case 15–16; 17 in week 1). The only defined way to shed cards is to defer the B1/B2 clinical checks, and it hits the sickest users.
4. **"Zero starvation" is false.** Five weekly blocks plus mood and Part C cannot fit in two check-ins a week. Simulation shows MOOD served once or never in 90 days at 2×/week, and the 30/90/180-day items never.
5. **The fever "clinic pause" (48 h) can silence dengue danger-sign checks** during the critical phase. The defervescence watch counts app opens, not calendar days.
6. **A Home tip ("drink 1 more glass") and the "One Gentle Focus" example advise extra water.** The bank forbids this for heart failure and CKD.
7. **The data model contradicts the live app.** There is no `health_report_id` on `user_answers`. A 409 is returned on resubmit, and the job skips completed reports. Multi-select answers are truncated today. There is no PWA, no tenancy for caregivers, and the WebCrypto design contradicts itself.
8. **The bank itself is sound draft work.** It is consistently sourced and honestly labelled "needs a doctor's / native speaker's check". Its remaining issues (hypo under-triage, sugar over-triage, a crisis path for mood, Burmese for 5 of 6 urgency levels) belong to the clinician and native reviews that are already planned.

All the blocking issues can be fixed on paper in a v3 of the design. No owner decision needs to be thrown out.

---

## 4. Perspective verdict table

| # | Perspective | Verdict | Top concern |
|---|---|---|---|
| 1 | Township GP / clinic nurse | APPROVE WITH CONDITIONS (leaning REVISE) | The daily opener does not reach the bank's emergency-level signs (stroke, breathlessness, GI bleed, pre-eclampsia); only the weekly sweep does |
| 2 | Pregnant / postpartum woman | REVISE | Postpartum bleed, sepsis and fetal-movement guards are claimed but absent from the bank; pre-eclampsia signs are reachable only through the weekly sweep |
| 3 | Older adult / low literacy | REVISE | The ≤12-card, 2–2.5 min and 15–20 audio-clip claims fail when counted against the bank; a pre-ticked "normal" invites rubber-stamping |
| 4 | Family caregiver / proxy | REVISE | `unobserved` answers have no scoring rule, so a caregiver who was not there can produce a false "all clear"; there is no dependent data model |
| 5 | Young shift worker | APPROVE WITH CONDITIONS | Three competing day-boundary definitions; local-only vaping conflicts with the bank and the server scheduler |
| 6 | Behavioural / health-comms | APPROVE WITH CONDITIONS | The "extra water" focus contradicts the HF/CKD rule; the Day-7 "30-day baseline" has no uncertainty label |
| 7 | Adversarial QA | REVISE | Card-cap arithmetic gives 16; the priority formula starves MOOD and Part C; week-1 schedule contradicts itself |
| 8 | Engineering feasibility | REVISE | `user_answers` schema, the 409 rule and the job guard contradict same-day edit, the unique key and multi-select; offline and caregiver are new platforms |
| 9 | Burmese language and culture | APPROVE WITH CONDITIONS | Only the "Emergency now" level has Burmese; design terms (ဆေးထုပ်, တိုင်းရင်းဆေး) are not in the bank |

---

## 5. Blocking findings (P0)

| ID | Sev | Location | Finding | Evidence | Required fix | Raised by |
|---|---|---|---|---|---|---|
| P0-1 | P0 | design §4.2 l.121, §4.4 l.141, §3 Screen 2; bank SIGN-SCREEN-01 (l.1001–1061) | **Emergency-level signs are not reliably reachable between weekly sweeps.** (a) The sweep runs "once per ≥7 *active* days", but the bank's window is "past 7 days, including right now", so a 2×/week user is unscreened for about 2.5 of every 3.5 weeks. (b) §4.4 also puts SIGN-SCREEN-01 inside B2a, which competes in the one-block-per-day scheduler, so the sweep can starve (QA). (c) The daily "Something feels off" branch opens "4 symptom groups" that are not defined in the bank. Its examples (bleeding, belly pain, chest pain, dizziness, fever) leave out stroke (opts 1–3), cannot breathe (5), vomiting blood (11), heat illness (26) and pre-eclampsia (29). | Design: "Runs in Step 1 once per `≥7` active days"; B2a: "`SIGN-SCREEN-01` (replaces Step 1 daily opener cleanly on Day 7/rolling 7d)". Bank l.1008: "Time window: past 7 days, including right now". | Take the sweep out of the scheduler and run it at least once every 7 **calendar** days, on the first check-in after that. Define the "Something feels off" branch as a mapping table in which every bank "emergency now" option (1–5, 11, 12, 25–29, plus 30 for pregnancy) is reachable in ≤2 taps. Add a test for that. | GP, Pregnancy, QA, Older adult, Judge |
| P0-2 | P0 | design §1.4, §4.5 l.151; bank SIGN-PREG-01 (l.1664–1708), SIGN-BREAST-01, profile P7 | **The 6-week postpartum "pre-eclampsia/bleed/breastfeeding guards" do not exist in the bank, and SIGN-PREG-01 is never scheduled.** SIGN-PREG-01 B1–B8 cover only pre-eclampsia and fits. There is nothing on postpartum haemorrhage, fever or foul discharge, calf pain, sudden breathlessness, mastitis, reduced fetal movement, waters breaking or GDM. SIGN-BREAST-01 is a cancer-lump entry. ACT-DRINK-01 is not a guard. The "6 weeks" figure is unsourced: S150 says "days or weeks after". The birth date (P7) is not yet in the profile. The design asks for ACT-SLEEP-04 (side-sleeping, a stillbirth measure) at 28 weeks or more, but never asks whether the baby is moving. | Bank SIGN-PREG-01 options B1–B9 (judge read); design §5 #1 itself lists fetal movement and GDM as gaps; S150 quote "days or weeks after your baby is born". | Do not ship the pregnancy or postpartum state, or any UI text saying it "protects", until a clinician has added: postpartum bleeding, fever/sepsis, clot/breathlessness, breast infection, and reduced fetal movement (from 28 weeks). Schedule SIGN-PREG-01 B-signs at least weekly from 20 weeks to the end of the postpartum window, and add them to the daily "something feels off" list for pregnant or postpartum users. Make P7 (birth date) a dependency. Until then, the UI must say only pre-eclampsia signs are checked. | Pregnancy, GP, Judge |
| P0-3 | P0 | design §4.1 l.105–111, §4.3 l.125–134, §4.4 l.138–147 | **The ≤12-card invariant is false, and its only shedding rule defers clinical checks.** Step 1 (≤3) + Part A (6 core + HEAT-01 + spot-check = 8) + checkpoint ("2–5" in §4.1, "2–4" in §4.4) gives a worst case of **16**. B2a lists 4 items but is labelled "2–3 cards"; B3 lists 4 but is labelled "3"; B4 lists 4. The core is labelled "5–6" but lists 6. The deferral rule fires only when Step 1 is above 4 cards, which by §4.1 never happens. When it does fire, it defers B1 (medicines/NSAID/paracetamol) and B2 (BP/sugar) for exactly the users who are unwell, with no limit on repeated deferral. GATE cards on days 1–3 are not counted at all (day 2 can reach 17). | §4.1: "= `8–12` cards total … even for smokers with diabetes…"; Home sketch says "၇-၁၀ ခု" (7–10). | Publish a per-block maximum card table and a worst-case table (smoker + betel + HTN + DM + HF + hot work + an open sign). Set the drop order: optional Part A spot-check → HEAT-02 → checkpoint deferred (at most 1 day, then forced). **Safety drills never count against the cap and are never cut.** Count GATE cards. Either raise the cap honestly on checkpoint days, or trim block contents. | QA, Older adult, GP, Behavioural, Judge |
| P0-4 | P0 | design §4.2 l.115–118; bank SIGN-FEVER-01 cadence (l.1546) | **The dengue safety net depends on app opens and can be paused during the critical phase.** (a) `defervescence_watch` needs "3 consecutive daily checks", so a user who does not open the app is never re-asked and the counter stalls. (b) "Examined at clinic" pauses nagging for **48 h** for fever. A patient told "go home, paracetamol" on fever day 2–3 then gets no danger-sign prompts through the post-fever window, where WHO says severe signs appear. The bank says to re-ask "each day while the fever lasts and for a few days after it goes down". The 48 h, 14 d and 3-day figures are design-own and unsourced. | Bank l.1546; design l.115, l.117. | Base the watch on calendar days from the "fever broke" tap. Show the B1–B8 list at that tap. Send a daily reminder (once a transport exists). Never pause fever danger-sign prompts while febrile or within the watch. Set the clinic net for "urgent within 2 weeks" signs to the referral deadline, not 14 days. A clinician confirms all the windows. | GP, Judge |
| P0-5 | P0 | design §3 Screen 1 l.45, §3 Screen 4 l.97; bank ACT-DRINK-01 (l.153) | **The app advises extra water to everyone, against the bank's own heart-failure and CKD rule.** The Home strip shows "🟢 ဒီနေ့: ရေ ၁ ခွက်ပိုသောက်ပါ" (today: drink one more glass), and the One Gentle Focus example is "extra water after salty family curry". Neither is sourced. | Bank l.153: "**Heart failure** in the profile: never suggest drinking more… **Chronic kidney disease** in the profile: same 'follow your doctor's advice' wording". | Draw every Home tip and One Gentle Focus option only from bank-sourced advice, with that entry's profile gates applied (no "drink more" for HF, CKD or unknown). A clinician reviews the focus menu. | Behavioural, Older adult, Judge |
| P0-6 | P0 | design §1.4, §3 Screen 3 l.78–79, §5 #5 (`answer_status`) | **Proxy and carried-forward answers can produce a false "all clear".** `unobserved` and `unknown` are only enum values. No rule excludes them from scores, from "no warning signs" results or from pre-fill. One button merges "don't know" with "I wasn't with them", next to "✓ all same as yesterday". A caregiver who was absent, or anyone rubber-stamping, produces answers that score as real observations. The R5 rule "unobserved days don't fake Good scores" did not reach v2. | design l.165 enum; Screen 3 buttons. | Add a rule table. `unobserved`, `unknown`, `skipped` and a new `confirmed_same` contribute no score and no "all clear". Results show "not enough information". Never say "no warning signs" after proxy answers. Add an "I can't tell" choice on SIGN-SCREEN-01. Split the two button meanings. Assisted Mode is blocked until this exists. | Caregiver, Behavioural, Older adult |

---

## 6. P1, P2 and P3 findings

### P1 (likely user harm or major rework)

| ID | Location | Finding | Evidence | Fix | Raised by |
|---|---|---|---|---|---|
| P1-1 | design §4.4 l.137–147 | "0 starvation" is false. Five 7-day blocks (B1, B2a, B2b, B3, B4) plus MOOD and Part C exceed the slots available at 2×/week or 5/7. The +1.0 clinical boost makes it worse. The formula does not define eligibility. | Judge simulation (one block a day, ratio = days/cadence + boost, 90 days). Daily multimorbid user: B1, B2a and B2b each about every 4 days (over-served); B3 maximum gap 12 days; **MOOD maximum gap 23 days**; 30-day items about every 50 days; waist and HbA1c never. 2×/week: MOOD once (gap 43), B4 gap 28, all 30/90/180-day items never. QA reproduced this under both eligibility readings. | Define eligibility (days_since ≥ cadence) and an absolute lateness override: MOOD and the sweep get reserved slots, any item at 1.5× cadence preempts. For users under 3×/week, move B3/B4 to 14 days. Make the simulator a test. | QA, Behavioural, GP, Judge |
| P1-2 | design §4.5 l.150 | The week-1 schedule contradicts itself. B2a (BP) is scheduled for day 2 but GATE-BPDEV-01 is day 3. Day 7 runs B2a **and** B2b, which breaks "1 block a day". The day-1 Routine Batch needs the TOB/BETEL gates, which are asked on day 2. Four days cover five blocks. | design l.150. | Add a day 1–7 table with card counts, including gates. | QA |
| P1-3 | design §1.1, l.17 | The Privacy Mask has no exemption for urgent or emergency results, SIGN-PREG-01/WOMEN-01, or the mood helpline. The PIN protects only edits, not viewing. Tobacco and betel counts show on the Routine card. | "hiding Uterus, Alcohol, Mood, and Vaping cards … + optional PIN on edits". | The mask changes labels only. An urgent result always shows (a neutral "Needs attention, tap to read" is fine). The helpline is always reachable. Offer a viewing PIN when shared-phone mode is on. Mask the tobacco and betel lines. | GP, Pregnancy, Shift worker, Behavioural |
| P1-4 | design §4.2 l.121, l.19; bank SIGN-SCREEN-01 opts 30–36 | The bleeding cue is mis-mapped. The design says "opt 30" is a neutral "Unusual bleeding / severe lower-belly pain" outside the skip gate, with opts 31–35 leading to GENITAL, WOMEN-01/02, MEN and BREAST. In the bank, opt 30 is women-only vaginal bleeding inside the closed private panel that opt 36 skips. Lower-belly pain is opt 32 ("often / does not go away", not "severe"). WOMEN-01 is reached only through opt 30, and opt 34 (testicle) is not mapped. The design also places the cue in three different spots (§1, Screen 2, §4.2). | Bank l.1010: "Options 30–35 sit in a separate, optional 'private signs' panel … option 36 skips that panel". | Write the new neutral option into the bank with its own direct route to WOMEN-01 opts 5/6 (pregnancy and ectopic emergency follow-up). Fix the option numbers. Pick one location. Send the new wording to clinician and native review. | Judge, Pregnancy, Behavioural, Older adult, GP |
| P1-5 | design §4.4 B1 l.140, §1.4; bank ACT-MED-01, ACT-PAIN-01 | The design says B1 covers mixed pharmacy packets (ဆေးထုပ်) and traditional medicine (တိုင်းရင်းဆေး). **Neither word appears in the bank** (0 hits). ACT-PAIN-01 names drugs only. Unlabelled packets, a common source of NSAIDs and steroids, are undercounted. | `grep -c` returns 0; design l.140 "NSAIDs + mixed `ဆေးထုပ်` check". | Add bank options: a packet picture, "don't know what is in it" (a caution, not "no NSAID"), and a respectful traditional-medicine prompt. | Caregiver, Burmese, Judge |
| P1-6 | design §4.5 l.155, §5 #5, §7.1; migrations, `DailyCheckInService`, job | Same-day edit and the unique key contradict the live code. `user_answers` has no `health_report_id` and `option_id` is NOT NULL. Answers are written before the report exists. Resubmission throws a 409 (`unique_user_report`). The job skips `completed` reports and uses frozen `job_params`. `collectAnswers` already truncates multi-select to `option_ids[0]` (l.162). UNIQUE(health_report_id, question_id) breaks one-row-per-option multi-select (DRINK-02, SIGN-SCREEN-01). There is no plan for the 1,398 existing rows. | Judge confirmed: migration file, `DailyCheckInService.php:162`, `GenerateDailyHealthReportJob.php:66`. | Write an explicit migration spec: nullable `health_report_id` with a backfill rule, one row per question with `answer_payload` for multi-select, an edit endpoint that replaces the 409, revision passed to the job, the guard inside a locked transaction, `job_params` rewritten, and a test on a copy of the MariaDB database. Fix the truncation bug first, as a separate change. | Feasibility, QA, Judge |
| P1-7 | design §4.3 l.124, §4.5 l.153 | Three competing day-boundary definitions (`client_date` with a 2 h grace, a custom shift reset, and the server's `report_date` from the timezone) with no rule for overlaps, offset changes, travel, or server-side checking of `client_date`. | design l.124, l.153; FEATURES_AND_USER_FLOWS (timezone). | The server derives `report_date` from local time minus a stored reset offset, and accepts it only within ±1 day. The grace applies only when the offset is 0. Store the tz offset on the report. Add a manual "new shift" rollover. | Shift worker, QA |
| P1-8 | design §1.4, §4.5, §7.1; auth docs | Caregiver multi-profile has no tenancy model. The app has one token per user, `Auth::id()` scoping, no roles, unique `(user_id, report_date)`, `health_profiles` unique per user, and `verified` middleware. | AUTHENTICATION_AND_AUTHORIZATION.md: "There are no roles, policies or gates". | Choose a model (a linked users row or a profiles entity) as an owner schema decision before planning Assisted Mode. Treat it as its own spec. | Caregiver, Feasibility, QA |
| P1-9 | design §4.5 l.154; `organ-track-fe/public` | The offline design contradicts itself and has no foundation. A "WebCrypto session-key outbox wiped on tab-close" cannot carry "weeks of zero-data check-ins". There is no service worker, manifest or IndexedDB in the frontend today. "<30 KB" cannot include the bilingual text. | Judge confirmed `public/` holds only icons; there are no `serviceWorker`/`indexedDB` references. | Phase 1 is online-only. Offline becomes a phase-2 spec with an honest key model (a PIN-derived key, or best-effort and short-lived), idempotency keys, poison-item quarantine, and a saved Step-1 draft. | Feasibility, Caregiver, QA, Shift worker |
| P1-10 | design §3 Screen 3 l.72–79, §4.3 l.126 | The Routine Batch "✓ all same as yesterday" turns recall into rubber-stamping. TOB-01 is a "last 24 hours" count, and sleep is "last night". It collapses TOB-01's cigarette and cheroot rows into one number and drops the betel tobacco-in-quid follow-up, which carries the main harm. Rotating shifts make the copied values stale. | Bank l.519–525, l.600–617. | Never pre-fill sleep hours. Show the earlier value as a hint, not an answer. Store as `confirmed_same` and down-weight it. Force a fresh entry every few days. Keep the TOB-01 rows and the betel tobacco question. | Older adult, Behavioural, Shift worker, Caregiver |
| P1-11 | design §3 Screen 4 l.97, l.36 | The Day-7 "Rolling 30-Day Habit Baseline" is built from at most 7 days. v2 drops the "Not enough info yet", "Building N of 7" and "not a medical diagnosis" rules that PRODUCT_REVIEW (l.154, l.188) defines. | grep finds none of these in v2. | Call it "First-week picture (early)". Restate the minimum-data rules and the not-a-diagnosis line in v3. | Behavioural |
| P1-12 | bank MOOD-*, OQ02; design §4.4 | No crisis path. There is no self-harm item (by design), PHQ-2 ≥3 means only "see a doctor soon", and the helpline (Messenger, then Telegram) is unverified and needs data and possibly a VPN. MOOD can be masked and, per P1-1, starved. | Bank MOOD warning rules: "This screen asks nothing about danger". | Owner and clinician decide a crisis route: a visible number that works offline, wording for item 2 = 3, and the helpline reachable under the mask. Guarantee the MOOD slot (P1-1). | GP, Behavioural, Pregnancy |
| P1-13 | bank SIGN-SUGAR-02 opt 5; TREND-SUGAR-01 rule (a); SIGN-SUGAR-01 | Diabetes triage is miscalibrated. A severe hypo (needed help, passed out, had a fit) is only "see a doctor soon" (under-triage). Any reading above target (e.g. 135 mg/dL fasting) plus nausea is "emergency now, call 192" (over-triage). | Judge read: opt 5 "severe hypo; see a doctor soon [S127]"; TREND-SUGAR-01 "(a) A reading above the target and any of C1–C5: emergency now". | Clinician to set an "urgent, today" level for severe hypo and readings under 54, and a numeric floor before "emergency now" for hyperglycaemia. | GP, Judge |
| P1-14 | PHQ-2/GAD-2 in Assisted Mode (design l.146) | Proxy answers to self-report mood instruments are invalid but would be stored as scores. | Bank MOOD stems are first-person, 2-week self-report. | Add a per-question `proxy_allowed` flag and an `answered_by` field. Never store caregiver-tapped PHQ-2/GAD-2 answers as scores. | Caregiver |
| P1-15 | Caregiver consent (design l.17, l.24, l.69) | No consent, visibility or ownership rule for the cared-for person. The SBAR and triage cards can expose mood, alcohol and sexual-health signs to family. | Design text only. | Hide sensitive categories from the caregiver view by default, record consent, allow withdrawal, and let SBAR omit private signs unless the elder taps to include them. | Caregiver |
| P1-16 | design l.24, l.69, l.190 | The 3-line "Clinic / Watch / One Habit" triage card is not specified, and could read as a diagnosis. | Mentioned 3 times, never defined. | Make it a deterministic mapping from bank warning levels only, show "not enough information" on proxy days, and never downgrade a level. | Caregiver |
| P1-17 | bank §Warning signs l.984–996 | Only "Emergency now" has Burmese. The other five urgency levels ("today", "2 days", "2 weeks", "soon", "watch") are English only, and these are the wordings where a mistranslation changes urgency. | Burmese reviewer; judge confirmed the level block. | Draft all six levels together as fixed phrases and send them to native and clinician review. | Burmese |
| P1-18 | design l.124, l.75 vs bank ACT-SLEEP-01 | "Last main sleep" appears in three Burmese forms. Both design forms drop "main" (အဓိက) and can read as "bedtime". | Burmese reviewer. | Use one phrase, settled by a native speaker. | Burmese, Shift worker |
| P1-19 | design §3, l.14, §5 #2 | "~2–2.5 min" (about 11 s a card) and "15–20 audio clips" are unvalidated. A count gives 60+ prompts needing audio. Large-range values (weight 22–660 lb, glucose 20–900) are specified as +/- steppers. | Older adult reviewer; no timing data in the repo. | Label the time as a hypothesis. Run a timed test with 5 users aged 65+. Use a numeric keypad pre-filled from the last value. Either budget about 80 clips or TTS, or show 🔊 only where a clip exists. | Older adult, Behavioural |
| P1-20 | design §3 Screen 2 | The opener's pre-ticked green "normal and comfortable" invites rubber-stamping (elders call symptoms "just old age"), and does not fit users with chronic conditions. | Bank l.1061 "None of these … never read as healthy". | No pre-tick. Use "Nothing unusual noticed" as the wording, add a "usual for me / already known" choice, and rotate button positions. | Older adult, Behavioural |
| P1-21 | design §4.5 l.151 vs bank GATE-PREG-01 | The design says "Women 50–54 confirm menopause once; 55+ skipped". The bank says "Asked at every age … because no opened source was used to skip it". | Judge confirmed bank l.~2094. | Keep the bank rule, or record the age skip as an owner and clinician decision with a source. | Pregnancy, Judge |
| P1-22 | design §1.4, §4.4 l.147 vs bank ACT-TOB-02, OQ03 | "100% browser-local" vaping is a new decision beyond OQ03. It cannot feed the bank's organ links or the server scheduler, and it leaves a local record of an illegal act on a shared phone. | Bank l.559: do not promise privacy until private storage exists. | Owner chooses between keeping it in memory only (no score, tip only) and normal server storage with no privacy promise. | Shift worker, Feasibility |
| P1-23 | design §4.2 l.118, Assisted Mode | A caregiver tap on "It went away" or "Still there" can close a sign or advance backoff. | design l.118. | In Assisted Mode, a proxy tap alone can only set `clinic_safety_net` or leave the sign active. | Caregiver |
| P1-24 | backend `SaveHealthProfileSectionRequest.php:69` | The bank is 18+ only, but the profile accepts any birth year up to the current year, and there is no 18+ gate. | Judge confirmed `'birth_year' => [... 'max:'.now()->year]`. | Add an 18+ rule to onboarding and the profile (existing-app gap). | GP |

### P2 (quality and consistency)

| ID | Location | Finding | Fix | Raised by |
|---|---|---|---|---|
| P2-1 | design l.128 vs bank ACT-DRINK-02 | The design says "yesterday's drinks"; the bank window is "today" (judge confirmed). | Pick one and match the bank; list the 3 quick-add chips. | Older adult |
| P2-2 | design §4.4 l.141 vs l.146 | TREND-WEIGHT-01 is in B2a (7 days, heart failure) and in Part C (30 days), with no rule for when the HF flag changes. "Part C never shares a day with B1" adds nothing under one block a day. | Treat Part C items as single-card candidates in the same ranking. | QA |
| P2-3 | design l.48, l.190 | The Grace Streak rule is not defined: does a Step-1-only, unwell-CTA or Assisted day count? Travel can break streaks. | Define it, with ±1 day travel tolerance; consider a count with no denominator. | QA, Behavioural |
| P2-4 | design §5 #6; R3/R4 owner #4 | The reminder contract (opt-in, at most 1 a day, auto-pause after 3 missed days) was dropped from v2, yet the defervescence watch and habits depend on it. | Restore owner #4 as a contract and test it on Xiaomi, Oppo and Vivo. | Behavioural, GP |
| P2-5 | bank ACT-HEAT-01/02 | There is no indoor/outdoor split, so "outdoor ≥1 h only" cannot be enforced, and HEAT-02 (sun protection) makes no sense for factory heat. | Add an "indoor hot workplace" option that skips HEAT-02. | Shift worker |
| P2-6 | bank TREND-BP-01 vs design l.141 | "Midwife ANC-visit date" sync has no input in the bank. | Add an ANC date and a "BP taken at ANC" path. | Pregnancy |
| P2-7 | bank SIGN-PREG-01 B7, SIGN-FEVER-01 B6/B7, TREND-BP-01 C7/C9/C10 | Over-triage: first-trimester vomiting, tiredness and thirst after fever (common at 70), and anxiety or tinnitus at high BP all map to urgent or emergency. Already on the §5 #1 clinician list. | Clinician calibration. | GP, Pregnancy, Older adult |
| P2-8 | bank SIGN-FEVER-01 | There is no malaria or typhoid rule for endemic Myanmar. The bank lists this as an evidence gap. | Clinician adds a "fever ≥3 days or chills in a malaria area: get tested" rule. | GP |
| P2-9 | bank MOOD-GAD-01, S092 | The Burmese GAD-2 had alpha 0.36 in the only Myanmar study. GAD item 1 adds "heart pounding". | Show results without an organ-score effect until validated; native check. | Behavioural, Burmese |
| P2-10 | design l.52, l.17 | "🩺 ဆရာဝန်ပြရန်" reads as "go see a doctor", not "show the clinic card". | Relabel (native speaker to decide). | Burmese |
| P2-11 | bank SIGN-SCREEN-01 opt 2 (l.1026) | Stray "…မမြင်ရတာ ဝါးတာ" in a stroke-sign option. | Native speaker to fix. | Burmese |
| P2-12 | design §3 | Mixed register (colloquial and literary), mixed time phrases (ပြီးခဲ့သည့် and လွန်ခဲ့တဲ့), and Latin digits beside Burmese digits. | One register; Burmese digits on display, both accepted in input. | Burmese, Older adult |
| P2-13 | bank SIGN-SCREEN-01 | 37 long options at 360 px is the longest reading task in the app. | Split by body area across 4–6 screens, with 🔊 for each group. | Older adult |
| P2-14 | design §3 Screen 3 | Three buttons in one row at 360 px, with "open" next to "skip". The live app's buttons are 36–44 px (`min-h-11`, `h-9`). | Stack the buttons, minimum 48 px. | Older adult |
| P2-15 | design l.45, l.52 | 🚨 on a routine "if unwell" CTA, and an unlabelled 🚨/🟡/🟢 counter strip that relies on colour alone. | Keep 🚨 for emergencies only; add words to the counters. | Burmese, Older adult |
| P2-16 | design §7.1, `questions.code` | There is no mapping from 235 existing rows to 68 bank IDs, and no seeding rule for new questions. | Add a mapping table and seeder ownership in `seeders/data/*.json`. | Feasibility |
| P2-17 | design §7.4 | There is no `node --test` runner in the repo, and unique and collation behaviour needs MariaDB rather than SQLite. | Add test-infrastructure setup to the plan. | Feasibility |
| P2-18 | design §4.3 l.126 | "Auto-expires after 3 stable nights" is the design's own rule; the bank's trigger is SLEEP-02. "Stable" is not defined. | Define it. | Shift worker, QA |
| P2-19 | design §4.4 B3 | Showing ACT-ALC-02 inline "only if drank" reveals drinker status through the card count. | Keep the card count constant, or mask it. | Behavioural |
| P2-20 | bank SIGN-* organ links | Mouth, breast, testicle and blood are not among the 16 organs, so many SIGN results cannot be scored. | State that SIGN-* is a non-scoring safety path. | Feasibility |
| P2-21 | bank ACT-PAIN-02 | Same 8-tablet limit for everyone. Low weight, alcohol and liver disease get only "ask a pharmacist", and there is no "was this on purpose?" branch. | Clinician review. | GP |
| P2-22 | design §1, §4.5 | The SBAR card does not label proxy-sourced values, and prints "none" where there is no data. | Show source and date on each line; omit lines with no data. | Caregiver |

### P3 (polish)

| ID | Location | Finding | Fix |
|---|---|---|---|
| P3-1 | bank SIGN-SCREEN-01 opt 27 (l.1051) | "follow-up checks **999** signs": a UK number left in the meaning column | Reword to "emergency signs" |
| P3-2 | bank SIGN-HEAT-01 B4 vs B8 | "Heavy sweating" appears in both B4 (emergency) and B8 (exhaustion); B4 needs the "burning hot" qualifier to be the driver (judge: partial overlap, not a full contradiction) | Clarify the wording |
| P3-3 | design l.42–43 | Hard-coded honorific (ဦးမောင်) and "မေမေ" | Build from the user's own fields; caregiver picks the relationship |
| P3-4 | design l.79 | 👀 suggests "watching", not "not observed" | Use a different icon and add a word |
| P3-5 | design l.134 | Spot-checks have no "why this matters" line | Add a one-line organ link |
| P3-6 | bank private signs | Green tick on "None of these" (the bank says it is never "healthy"); a heart icon on the erection item | Neutral tick; native register review |
| P3-7 | design l.43 | The caregiver identity header appears only on Home | Show it on every card |

---

## 7. Cross-perspective themes and minority report

**Themes (raised by 3 or more perspectives):**
1. **Claims ahead of content.** The design says the bank and app provide things they do not yet have: postpartum guards, the ဆေးထုပ် prompts, the neutral bleeding option, ANC sync, the 55+ skip, the "Not enough info" rules, the offline platform and the caregiver tenancy. Seven perspectives hit at least one of these. v3 should add a column to every rule: "exists in bank / design-own / needs new bank entry".
2. **Numbers that do not add up.** The card cap, block card counts, starvation guarantee, 2–2.5 minutes, 15–20 audio clips and <30 KB each fail when counted (QA, Older adult, GP, Behavioural, Feasibility, Shift worker).
3. **One-tap convenience against honest data.** "All same as yesterday", the pre-ticked "normal", the merged "don't know / not there" button and proxy answers (Caregiver, Older adult, Behavioural, Shift worker).
4. **The privacy mask against safety.** Masking must never hide urgent results or the helpline (GP, Pregnancy, Shift worker, Behavioural).
5. **The weekly sweep as the only full safety net** (GP, Pregnancy, QA, Older adult).

**Minority report and rejected claims:**
- **Burmese PHQ-2/GAD-2 stem (rejected).** The Burmese reviewer rated "ဘယ်လောက် မကြာခဏ" P1, as meaning "how *in*frequently". The judge disagrees. In standard Burmese, **မကြာခဏ means "often / frequently"** (literally "not long between"), so "ဘယ်လောက် မကြာခဏ" is a normal rendering of "how often". The claim is not carried as a finding; the native reviewer can confirm. The reviewer's separate point that GAD item 1 adds "heart pounding" (ရင်တုန်) is kept (P2-9).
- **Daily opener (owner #13).** The GP and Behavioural reviewers accept the calm opener *only if* P0-1 is fixed. The Older-adult reviewer thinks even the small symptom list under the opener brings back the threat wall. The judge sides with the GP: emergency signs must be reachable daily, but behind a tap, not listed on the main screen.
- **Severity of the card cap.** The Older-adult reviewer rated it P1, and the QA reviewer P0. The judge rates it P0 because the only defined shedding rule defers clinical blocks for unwell users.
- **ACT-TOB-02 browser-local.** The GP reviewer is fine with it. The Shift-worker and Feasibility reviewers want it revisited. It is left as an owner decision (P1-22).
- **Caregiver Assisted Mode.** The Caregiver and Feasibility reviewers would defer it entirely. The judge recommends deferring it to its own spec rather than dropping owner decision #12.

---

## 8. Medical and safety review

**Sound (verified against the bank and its quoted sources):**
- The bank's level system (emergency → keep watching) is clear, and "age only raises a level" is the right rule.
- The emergency Burmese message ("do not drive yourself or ride a motorbike") is good.
- The stroke timing check is sound.
- Dengue B1–B8 match the WHO warning signs as quoted in S166, with a "paracetamol, not ibuprofen/aspirin" tip.
- The paracetamol limit (8 × 500 mg in 24 h, at least 4 h apart, "urgent today" above it) matches the S077 quote, after check-report fix F-B09.
- NSAIDs are avoided from 20 weeks of pregnancy (S078).
- The pre-eclampsia signs match the S150 list.
- The design's expanded transient guard for TIA, chest pain, postmenopausal bleeding, haematuria, melena, haemoptysis, syncope and hypos is correct and good (GP: PASS).
- Splitting "examined at clinic" from "bought at pharmacy" is a real safety improvement.

**Must change before build:** P0-1 (daily reachability of emergency signs), P0-2 (pregnancy and postpartum content and scheduling), P0-4 (dengue watch and clinic pause), P0-5 (water advice), P0-6 (false all-clear), P1-3 (mask exemption), P1-12 (crisis path), P1-13 (hypo and hyperglycaemia triage).

**For the clinician (already partly on design §5 #1):**
- Over-triage items: P2-7.
- Malaria and typhoid: P2-8.
- Paracetamol for low weight or alcohol, and intentional overdose: P2-21.
- Whether 48 h, 14 d and 3 days are the right windows.
- The 18+ gate: P1-24.

---

## 9. Delivery and scheduling logic review

**Card arithmetic (design's own numbers):**

| Component | Min | Max | Source |
|---|---|---|---|
| Step 1 | 1 | 3 (1 + 0–2 follow-ups) | §4.1 |
| Part A core | 6 (listed items 1–6, labelled "5–6") | 6 | §4.3 |
| Conditional HEAT-01 | 0 | 1 | §4.3 |
| Rotating spot-check | 1 | 1 | §4.3 |
| Checkpoint | 0 | 5 (§4.1) / 4 (§4.4; B2a, B3 and B4 each list 4 items) | §4.1, §4.4 |
| GATE cards (days 1–3) | 0 | 2–3 | §4.5 |
| **Total** | **8** | **16 (17–19 in week 1)** | vs claimed "8–12" |

The Safety Deferral Rule ("Step 1 > 4 cards") cannot fire under §4.1's own Step-1 maximum of 3. Even if it fired at 4, 4 + 8 + 2 = 14 is still above 12.

**Scheduler simulation (judge).** Formula as written: one block a day, highest ratio wins, clinical boost +1.0, Part C items as individual candidates. Results over 90 days are in P1-1. Two counterexamples:
- **2×/week user with DM + HTN:** in 90 days MOOD is served once (day ~43). Waist and HbA1c are never served.
- **Daily multimorbid user:** B1, B2a and B2b come back every ~4 days and starve B3/B4.

The basic problem is capacity, not the formula: 5+ weekly blocks against 2 slots a week. A fix needs reserved slots or longer cadences, not a better ratio.

**Other counterexamples (QA, judge-reviewed):**
- *00:00–02:00 grace:* two dates are open, so "today" answers can be filed under the wrong day.
- *Travel to UTC+8:* a calendar date is skipped; flying back repeats a date and hits the 409.
- *Leap day and DST:* harmless only if every window uses calendar dates. The design never says so.
- *Two devices:* without an idempotency key, the second drain is either dropped or overwrites.
- *App killed mid-flow:* there is no rule to save the Step-1 draft, so safety answers are lost.
- *Stale 8 AM job against an 8 PM edit:* the revision check is not atomic, the job does not take a revision argument today, and `prevScores` can double-count the day.
- *Migration and rollback:* 1,398 legacy rows have no `health_report_id` and include duplicates. The unique index needs a dedupe and must allow NULLs.

---

## 10. Research and source integrity review

The bank's process is strong:
- 190 sources.
- An independent check in parts A–D, with findings fixed in Task 6.
- Confidence marks on every entry.
- Honest "needs a doctor's / native speaker's check" labels.
- The Burmese is Unicode with no Zawgyi (Burmese reviewer's script scan).

The design, in contrast, adds several figures with no source:
- the 48 h / 14 d / 3-day windows;
- "6-week" postpartum;
- "<30 KB";
- "2–2.5 min";
- "zombie-tapping by week 3 (90%)";
- every behavioural mechanic (`check-in-questions-sources.md` has no behavioural sources).

These should be labelled as design hypotheses.

**Judge spot checks (independent of the subagents):**

| # | Claim | Result | Evidence |
|---|---|---|---|
| 1 | Bank has 68 entries, 24 SIGN-* | PASS | `grep -c '^### [A-Z]*-'` = 68; 24 SIGN headings |
| 2 | 235 existing questions; 16 organs | PASS | `questions.json` length 235; `organs.json` 16 |
| 3 | ≤12-card invariant holds | FAIL | §9 table |
| 4 | "0 starvation at 2×/week" | FAIL | judge simulation, §9 |
| 5 | SIGN-SCREEN-01 opt 30 is a neutral bleeding/lower-belly-pain option outside the skip gate | FAIL | bank l.1010 and option table rows 30–36 |
| 6 | SIGN-SCREEN-01 sweep cadence matches the bank | FAIL (active days vs a 7-calendar-day window) | bank l.1008–1009 |
| 7 | Postpartum bleed and breastfeeding guards exist | FAIL | SIGN-PREG-01 options B1–B9 cover pre-eclampsia only |
| 8 | Extra-water advice is safe for all users | FAIL | bank l.153 HF/CKD rule; design l.45, l.97 |
| 9 | GATE-PREG-01 skips 55+ | FAIL | bank GATE-PREG-01: "Asked at every age" |
| 10 | ဆေးထုပ် / တိုင်းရင်းဆေး are in the bank | FAIL | grep count 0 |
| 11 | Live `user_answers` supports the design's unique key | FAIL | migration; DATABASE_SCHEMA §4.6; `DailyCheckInService.php:162` truncates multi-select |
| 12 | Severe hypo level is adequate | FAIL (under-triage) | SIGN-SUGAR-02 opt 5 "see a doctor soon" |
| 13 | Bank re-asks fever danger signs daily after defervescence | PASS (the bank does; the design weakens it) | bank l.1546 |
| 14 | PHQ-2 Burmese stem means "how infrequently" (subagent claim) | FAIL (claim rejected) | မကြာခဏ = "often" |
| 15 | DRINK-02 window | PASS for bank "today"; design "yesterday" is inconsistent | bank l.163–170 |

**Subagent verification summary (combined):**

| Claim | Result |
|---|---|
| Paracetamol limit (S077) | PASS against the bank quote; NOT VERIFIED online |
| NSAIDs from 20 weeks (S078) | PASS against the bank; NOT VERIFIED online |
| Dengue signs (S166) | PASS against the sources file; NOT VERIFIED online |
| Pre-eclampsia list (S150) | PASS |
| TREND-BP-01 pregnancy threshold of 140/90 | PASS |
| PHQ-2 specificity 92% (S090) | PASS against the quoted abstract |
| GAD-2 Burmese alpha 0.36 (S092) | PASS (a limitation) |
| 192 ambulance number | NOT VERIFIED (Canadian travel page S114 only) |
| Jue Jue's helpline reachable | NOT VERIFIED |
| Myanmar vape ban, Feb 2026 | NOT VERIFIED (web blocked; the bank says the order itself was not opened) |
| 3-day defervescence, 48 h and 14 d windows | UNCERTAIN (no source) |
| HEAT-01 options 3–4 = ≥1 h | PASS |
| "Outdoor only" | FAIL |
| Burmese Unicode, no Zawgyi | PASS |

---

## 11. Privacy, accessibility and bilingual review

**Privacy:**
- The mask is a good idea, but it is optional, protects only edits, and leaves out tobacco and betel lines, history, SBAR and notifications (P1-3).
- Local-only vaping leaves an on-device record (P1-22).
- The inline alcohol follow-up reveals drinking status (P2-19).
- Caregiver consent and visibility are undefined (P1-15).
- The bank's private-sign rules ("prefer not to answer", body signs only, never about sexual activity) are good.

**Accessibility:**
- Number entry should use a keypad, not steppers.
- Buttons need to be at least 48 px and stacked.
- Colour-only counters need words.
- The 37-option sweep should be split into screens.
- The audio budget is too small.
- One recall window per screen, with a visible chip (Older-adult D9).
- None of this is validated with users. A timed test with 5 users aged 65+ is the cheapest next step.

**Bilingual:**
- The bank is honestly labelled draft.
- Before any Burmese ships, a native and clinician review needs to cover:
  - the five urgency levels with no Burmese (P1-17);
  - the "last main sleep" variants (P1-18);
  - the clinic-card button label (P2-10);
  - the stray word in the stroke option (P2-11);
  - register and digits (P2-12);
  - the ngapi spelling;
  - the wording of the private signs.
- Every new UI string needs both languages (CLAUDE.md). The design's sketches are Burmese only.

---

## 12. Consistency with the current app and docs

| Design assumption | Live app (verified) | Gap |
|---|---|---|
| `user_answers.health_report_id`, nullable `option_id`, unique per question | None of these; `option_id` NOT NULL; no uniqueness; 1,398 rows | Redesign plus backfill (P1-6) |
| Same-day edit with `revision` | 409 on resubmit; `unique_user_report`; job skips `completed` | New edit flow (P1-6) |
| Multi-select stored | `collectAnswers` keeps only `option_ids[0]` (existing defect) | Fix first, separately |
| Offline PWA, IndexedDB | No service worker, manifest or IndexedDB | Phase-2 platform (P1-9) |
| Caregiver profiles | One user, one token, `Auth::id()`, no roles | Tenancy decision (P1-8) |
| AI only through `OpenRouterClient` | Respected; the design adds no new AI path | OK |
| No new tables without asking | `user_open_signs` (and events) put to owner sign-off in §5 #5: OK. Dependent/profile tables are implied but not named | Name them for sign-off |
| Migrations match the live DB (collations) | `general_ci` on `user_answers`/`health_reports`, `unicode_ci` elsewhere | Declare collation explicitly in new migrations |
| 16 organs, frontend `organ.js` IDs 1–16 | Matches | OK |
| Not-a-diagnosis framing, "Not enough info yet" | In PRODUCT_REVIEW, missing from v2 | Restore (P1-11) |
| Adults 18+ | Not enforced in the profile request | P1-24 |

Building in steps behind a flag is feasible. `GET /api/check-in/today` can sit beside `/daily-questions` while `/submit-daily` stays untouched, provided every new column is nullable with a default.

---

## 13. Owner decisions to revisit and open questions

**Owner decisions to revisit.** Only those with a safety, legal, feasibility or consistency conflict:

1. **"≤12 cards hard enforced"** (design §1). It is not achievable with the current block contents. Either cut content or accept about 14 on checkpoint days, with safety drills outside the cap.
2. **#12 Caregiver Assisted Mode.** Needs a tenancy and schema decision and proxy-validity rules first. Recommend its own spec and a later phase.
3. **#13 Calm opener and rotating cue.** Keep it, but only with P0-1's daily mapping of emergency options; pregnant users get daily pre-eclampsia cues.
4. **#14 Privacy Mask.** Add an exemption for urgent results and the helpline, cover tobacco and betel, and offer a viewing PIN in shared-phone mode.
5. **#15 Browser-local ACT-TOB-02.** Choose in-memory only with no score, or normal storage with no privacy promise.
6. **OQ02 / no self-harm item.** Decide a crisis route that works offline and without a VPN.
7. **Reminders (R3/R4 owner #4).** Restore them in v3; the dengue watch depends on them.

**Open questions for the clinician:**
- Postpartum sign set, reduced fetal movement and GDM (P0-2).
- Severe hypo and hyperglycaemia levels (P1-13).
- The 48 h, 14 d and 3-day windows (P0-4).
- Malaria and typhoid (P2-8).
- Over-triage list (P2-7).
- Paracetamol for low weight or alcohol, and intent (P2-21).
- The "One Gentle Focus" menu (P0-5).
- Whether the 55+ GATE-PREG skip is acceptable (P1-21).
- The crisis wording (P1-12).

**Open questions for the native reviewer:**
- Six urgency-level phrases (P1-17).
- "Last main sleep" (P1-18).
- The clinic-card label (P2-10).
- The stroke option 2 typo (P2-11).
- PHQ/GAD stems: confirm မကြာခဏ, and "ရင်တုန်" in GAD item 1.
- ဆေးထုပ် / တိုင်းရင်းဆေး option wording (P1-5).
- Register and digits; honorifics; the private-sign vocabulary; ngapi spelling.

---

## 14. Recommended next steps and go/no-go

**Go/no-go: NO-GO for implementation planning on v2. GO for a focused v3 design revision.** The bank stays on its planned path to clinician and native review.

1. **v3 design pass, paper only:**
   - Close P0-1 to P0-6.
   - Add a "source: bank / design-own / new bank entry needed" column to every rule.
   - Publish the per-block card table, the worst-case table and the day 1–7 table.
   - Define scheduler eligibility and reserved slots, and attach the simulator as an acceptance test.
2. **Bank additions, routed to the clinician:**
   - postpartum sign set and fetal movement;
   - the neutral bleeding option with its routing;
   - ဆေးထုပ် / တိုင်းရင်းဆေး options;
   - Burmese for the five urgency levels;
   - P1-13 triage fixes.
3. **Owner decisions:** items 1–7 in §13, plus the §5 #5 schema sign-off, extended with the P1-6 migration spec.
4. **Phase the build:**
   - Phase 1: online-only, solo user, no caregiver mode, no local-only vaping. Behind a flag, next to the current questionnaire.
   - Before Phase 1 starts, fix the existing multi-select truncation and add an 18+ gate (both separate, small changes to the existing app).
   - Phase 2: offline, caregiver tenancy, audio.
5. **Validate:**
   - timed test with 5 users aged 65+ at 360 px;
   - MariaDB migration rehearsal on a copy of the database (no dumps committed);
   - external checks of 192 and the helpline from inside Myanmar.

---

## 15. Appendix

**Subagent completion status:** all nine completed and returned the requested format.

| Perspective | Status | Findings returned | Web checks |
|---|---|---|---|
| GP / clinic nurse | Completed | 12 | Attempted; who.int and nhs.uk unreachable |
| Pregnant / postpartum | Completed | 12 | nhs.uk unreachable |
| Older adult / low literacy | Completed | 12 | None needed |
| Caregiver / proxy | Completed | 12 | None |
| Shift worker | Completed | 10 | tilleke.com blocked |
| Behavioural | Completed | 12 | None |
| Adversarial QA | Completed | 12 | None (it reused the judge's simulation script; see §2) |
| Engineering feasibility | Completed | 12 | None |
| Burmese language | Completed | 12 (1 rejected by the judge) | None |

**Files read (all reviewers combined):**
- The delivery design (all reviewers).
- `2026-12-01-check-in-questions-design.md`, `plans/2026-12-01-check-in-questions.md`, `HANDOVER-gemini.md`, `check-in-questions-check-report.md`, `check-in-questions-progress.md`.
- `check-in-questions.md`, the sections named above.
- Targeted lines of `check-in-questions-sources.md`: S011, S050, S051, S075–S078, S087, S090, S092, S096/S097, S114, S150, S166.
- The R3, R4 and R5 papers, for rationale only.
- App docs: FEATURES_AND_USER_FLOWS, PROJECT_OVERVIEW, DATABASE_SCHEMA, API_DOCUMENTATION, AUTHENTICATION_AND_AUTHORIZATION, PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.
- Backend: routes, `DailyCheckInService`, `GenerateDailyHealthReportJob`, migrations, `SaveHealthProfileSectionRequest`, seeders data.
- Frontend: `public/`, `axios.js`, `Questions.jsx`, `QuestionParts.jsx`, `profileSchema.js`.

**Sources checked:** only through the repository's quoted source summaries. No external page could be opened from this environment.

**Not checked:**
- the live MariaDB database;
- real device rendering at 360 px and Burmese fonts on low-end Android;
- real timings with older users;
- the full 2,573-line bank line by line (sections were sampled by risk);
- every one of the 190 sources;
- the AUDIT-C licence question (§5 #4);
- the Viber/Telegram reminder transport;
- the full R3–R5 argument trail.
