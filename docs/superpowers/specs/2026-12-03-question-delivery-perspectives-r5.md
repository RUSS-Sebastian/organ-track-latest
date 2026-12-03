# New-Perspective Design Reviews & Fresh Brainstorming (Round 5)

> **Reviewed Target:** `docs/superpowers/specs/2026-12-03-question-delivery-design.md` (`Option CF+`)
> **Branch:** `design/question-delivery`
> **Note:** Conducted with **7 brand-new independent judge perspectives** never used in Rounds 2–4 to expose structural blind spots and brainstorm fresh alternatives.

---

## 1. Consolidated Scorecard (`/20` per reviewer)

| Perspective | Scores (`/5` × 4) | **Total (/20)** | Highest-Impact Blind Spot Uncovered |
|---|---|---:|---|
| **Behavioral Psychologist & Health-Comm** | `3, 4, 3, 2` | **12 / 20** | Daily 4-cue alarm wall triggers **both** morning hypochondria & Week-3 zombie-taps; 15 organ `↑/↓` deltas lack a `"one thing at a time"` behavioral lever. |
| **Pregnant & Woman User (18–45)** | `3, 2, 3, 2` | **10 / 20** | **Postpartum vacuum** drops 6-week postpartum pre-eclampsia guards on delivery; ectopic/bleeding (`opt 30`) sits inside `[Skip]`; missing `≥28w` fetal movement & GDM. |
| **Myanmar Township GP / Clinic Nurse** | `2, 3, 2, 2` | **9 / 20** | No **10s Clinic Handoff view**; `[Already saw a doctor]` blurs GP vs shop/injection (`ဆေးထုပ်`); `[It went away ✓]` lacks guards on haematuria/melena/haemoptysis/syncope. |
| **Young Shift Worker (18–35)** | `2, 2, 2, 2` | **8 / 20** | **Midnight shift split** (`report_date` + `"last night"`); dull vs suspicious stealth banner in crowded bunk; Feb 2026 banned vaping sent to server; `0`-data payday gaps. |
| **Family Caregiver Proxy (30–45 + 70+ Parent)** | `2, 1, 2, 3` | **8 / 20** | **Assisted-mode catch-22:** `"Open when alone / Skip won't hurt score"` forces caregivers to skip Mum's bleeding/mood; logout-wipe destroys sibling/parent outboxes. |
| **Adversarial QA & Chaos Tester** | `2, 2, 1, 2` | **7 / 20** | Missing `SIGN-FEVER-01` `defervescence_watch` state; SQL upsert impossible on `DATETIME + NULL`; `Part A+B` exceeds `≤12`; `≤2×/wk` starves `B3/Part C`; RAM vs outbox drops. |
| **Multimorbid 30-Day Simulator** | `1, 2, 2, 2` | **7 / 20** | Heavy chronic user hits **`14–28` cards/day** across `Days 1–30` (`Part A` alone hits `13–19` w/ `CAF-01` + `TOB` + `BETEL` + `HEAT`); `14d MOOD-*` locks out under `≥21d` rule. |

---

## 2. Synthesised Brainstorming: 6 Major Structural Upgrades to Consider

### Group A — Fixes Needed Purely Because the Math / State Machine Broke (`No Policy Ambiguity`)
1. **Honest `≤ 12`-Card Cap for Heavy Users (`Fixes QA + Multimorbid 14–28 Card Overflow`):**
   - Collapse steady `ACT-SLEEP-01 + TOB-01 + BETEL-01 (incl. tobacco-in-quid) + CAF-01` into **1 pre-filled `"Your Usual Routine"` quick-confirm card** (expands only if changed); gate `ACT-HEAT-01 a/b` to `≥1h` heat max 2×/wk; treat rice type & fluoride as 90d preferences. Keeps `Step 1 + Part A` at **`6–8` cards max** even for hot-weather smokers.
   - For multi-condition users (`DM + HTN/HF`), split `B2` into **`B2a (BP + HF Weight)`** and **`B2b (Sugar + Hypos)`** (`2–3` cards each, starting Days 2–3 cleanly after `GATE-*`), and replace static priority with an **age-weighted deficit ratio (`elapsed / cadence + clinical boost`)** so `MOOD-*` (`14d`) and `B3` never starve on `2×/wk` users.
2. **State-Machine & Async Job Hardening (`Fixes QA`):**
   - Add `defervescence_watch` (`days_done 0..3`) to `user_open_signs` + snapshot/action events so `[ Fever went away ]` keeps the 3-day dengue plasma-leakage watch AND supports reversible 8 PM edits.
   - Lock `session_opened_date` in client timezone (`UTC+6:30`, `2h` post-midnight grace), key daily `user_answers` by `health_report_id + question_id` with an integer `revision` guard on `GenerateDailyHealthReportJob`, enforce `expected_user_id === Auth::id()`, and choose one non-contradictory offline rule (`defer sensitive steps offline as 'deferred_offline'` OR `PIN/session-key encrypted outbox`).
3. **Medical Safety Gaps (`Fixes GP/Nurse + Pregnant/Woman`):**
   - Split `[ Already saw a doctor ]` into **`[ Clinic / Hospital doctor ]`** (sets appropriate safety-net re-check) vs **`[ Bought shop/pharmacy medicine only ]`** (never closes warning signs + asks about mixed packets `ဆေးထုပ်` / herbal remedies `တိုင်းရင်းဆေး`).
   - Expand `[ It went away ✓ ]` doctor-prompt warning to **painless haematuria (`SIGN-URINE-01`), black/bloody stool (`SIGN-BOWEL-01`), coughing blood (`SIGN-COUGH-01`), syncope (`SIGN-FAINT-01`), and hypos (`SIGN-SUGAR-02`)**; flag `SIGN-FEVER-01 B6/B7` & `TREND-BP-01 C7` over-triage + `≥28w` fetal movement + GDM screening for clinician bank review.

### Group B — New Design Concepts Where Product Direction Needs Owner Input
4. **Caregiver / Assisted Mode + Shared-Home Profile Switcher (`Fixes Family Proxy`):**
   - Add `"I'm helping a family member"` mode: replaces `"Open when alone / Skip"` with **a 10-second 1-tap Private Audio Pass-Phone Card** (`🔊 Mum listens & taps privately`) + **`"I wasn't with Mum today"` (`unobserved`) button**, plus safe multi-profile switching that doesn't wipe queued outboxes.
5. **Night-Shift / Young-Worker Ergonomics + Local-Only Vape Shield (`Fixes 18–35 Shift Worker`):**
   - Personal waking-day boundary (`for night shifts`), **"1-Tap Normal Workday Clone"** (`Part A` in 15 sec), `<30 KB` 30-day offline schedule pack, dull cover labels (`"Weekly Check"` + 15s auto-blur instead of `"Private Secrets"`), and **100% on-device evaluation of `ACT-TOB-02` vaping** (`never sent/stored on backend`).
6. **Pregnant & 6-Week Postpartum Journey + Silent Bleeding Cue + Calm Daily Flow + 10s Clinic Summary (`Fixes Pregnancy, GP & Psychology`):**
   - Move neutral **"Unusual bleeding / severe lower-belly pain"** outside `[Skip]`; add a `Pregnant -> 6-Week Postpartum / Loss` state + midwife ANC-synced `TREND-BP-01` prompt; replace daily 4-cue threat wall with warm `"How does your body feel today?"` + rotating single cue; add **1-Tap `"Show at Clinic"` 10s GP SBAR Card** + **1-Tap Home `"Shared-Phone Mask"` (`👁️`)** + **"One Gentle Focus"** weekly self-efficacy experiment.

---

## 3. Verbatim New-Perspective Judge Reports

#### R5 Judge 1 — Young Adult & Shift Worker in Myanmar (18–35)

````markdown
### Independent Review — Perspective: Young Adult & Shift Worker in Myanmar (Age 18–35)
*Persona lens: Factory / delivery / service worker on rotating or night shifts, sleeping during the day or erratic hours, living in a shared dorm or with siblings, using a budget 2–3 GB RAM Android (Oppo/Vivo/Xiaomi) on tight prepaid mobile data.*

---

### 1. Scores (`8 / 20`)

| Criterion | Score | Concrete Reasons from `Option CF+` & Bank |
|---|---:|---|
| **1. Fit with irregular sleep/shift schedules** | **2 / 5** | Gives partial credit for `Grace Streak` ("X of 7 active days") and non-stacking missed days. **Fails hard in practice:** Screen 3 hard-codes `"ယနေ့နှင့် မနေ့ည"` and `ACT-SLEEP-01` `"မနေ့ညက ဘယ်နှနာရီ အိပ်ခဲ့ပါသလဲ?"` (dropping even the night-shift note from `check-in-questions.md`). `ACT-SLEEP-02` hard-codes dark windows, waking at night, and sunrise; `ACT-CAF-01` assumes evening bedtime (moon icon, *"yesterday 6h before bed"*). A midnight `(user_id, report_date)` rollover splits a 7 PM–7 AM shift into two dates, the `7:30–8:30 PM` reminder hits during sleep or shift start, and `"morning submit → evening edit"` is backwards when you sleep 8 AM–3 PM. |
| **2. Freedom from parental nagging & boredom** | **2 / 5** | `≤12` cards, `ACT-DRINK-02` collapsed quick-add chips, and steady pre-fill on 3 items (`SLEEP-01/TOB-01/BETEL-01`) help a little. **Fails on daily friction & tone:** Home greets you like an elder (`🌿 မင်္ဂလာပါ ဦးမောင်`), forces an **unbypassable Step-1 4-cue symptom gate every single day** (365 `"None of these ✓"` taps/year for a healthy 24-year-old) plus Section Transition banners (`ရှေ့ဆက်မည် >`). Worse, **7 daily `Part A` food/water/move cards have NO yesterday pre-fill**, forcing repetitive manual tapping of identical canteen meals/water. The framing also scolds shift-survival staples—`instant noodles (ACT-FOOD-06)`, `3-in-1 / energy drinks (ACT-DRINK-02)`, `ngapi (ACT-FOOD-05)`, `fried street food (ACT-FOOD-03)`—with zero awareness of time/wage constraints (e.g., telling a delivery rider to *"keep out of midday sun"* or *"eat 5 portions of fruit/veg"*). |
| **3. Shared dorm / peer phone privacy** | **2 / 5** | Volatile-memory stealth gating (`ACT-ALC`, `MOOD-*`, `ACT-TOB-02`, `SIGN 30–35`) is a good start, **but breaks in real shared living:** (a) **§5 #6 admits Home/organ result summaries are NOT hidden post-submit**, so anyone borrowing your unlocked dorm Android sees alcohol/mood/pregnancy/vape impacts on the dashboard; (b) `ACT-TOB-02` (vaping, banned in Myanmar since Feb 18, 2026 `[S051]`) is still transmitted/stored in server `user_answers` (even `"skipped"`), creating real legal/surveillance anxiety; (c) the loud Stealth banner `"ကိုယ်ရေးကိုယ်တာ ကျန်းမာရေး မေးခွန်းအချို့ — တစ်ယောက်တည်းရှိချိန်မှသာ ဖွင့်ပါ"` advertises to anyone glancing over your shoulder in a crowded bunk that you're hiding secrets; and (d) `MOOD-*` asks you to wait until you're "alone" (rare in a 6-person dorm) and routes help through Facebook Messenger → Telegram (often VPN-dependent and visible in recent apps). |
| **4. Cost & friction on tight mobile data / cheap phones** | **2 / 5** | `user_id`-scoped outbox, rule-first template fallback on 3G timeouts, and keeping core `🔊` audio to `1–2 MB` show effort. **Fails on budget Android reality:** (a) `GET /api/check-in/today` requires a server round-trip to know which rotating spot-check or `B1/B2/B3` checkpoint is due—if you're out of mobile data for 2–3 days before payday, the schedule stalls; (b) every option in `check-in-questions.md` specifies a custom picture plus `~15–20` cached audio clips, bloating storage/RAM and Chrome PWA reloads on 2 GB RAM devices; (c) ColorOS/FuntouchOS/MIUI battery savers kill PWA Web Push (explicitly acknowledged in §4.6), and the **email fallback** is useless because young shift workers in Myanmar rarely check email; (d) polling `Countdown.jsx` / `ReportBubble.jsx` for OpenRouter AI reports burns extra data on patchy industrial-zone 3G. |

---

### 2. Top 3 Blind Spots This Design Completely Missed for 18–35 Shift / Young Workers

1. **Midnight Calendar Rollover (`report_date`) vs. Waking-Shift Clocks:** The entire spec (reminders at `7:30–8:30 PM`, `"Today & Last Night"`, `"Update tonight if answered this morning"`, `health_reports` uniqueness on `(user_id, report_date)`) assumes a 9-to-5 daytime life. Night-shift and rotating-shift workers live across midnight; splitting one waking shift across two `report_date` keys corrupts caffeine/sugar/sleep totals and turns same-day edit into a trap.
2. **Economic & Survival Context of Shift Habits (and Pre-Fill Asymmetry):** `Option CF+` pre-fills cigarettes and betel, yet forces manual entry every day for water, fruit/veg, fried food, ngapi, and active minutes—even though factory/service workers eat nearly identical dorm/canteen meals all week. Worse, flagging instant noodles, 3-in-1 coffee, and energy drinks as pure bad habits without practical, affordable shift swaps feels like nagging from a doctor who doesn't understand a 12-hour shift wage.
3. **Dormitory Shoulder-Surfing + Post-Submit Leaks + Feb 2026 Vape Legal Risk:** Hiding *input cards* in RAM while leaving **post-submit organ results visible on Home (§5 #6)**, storing `ACT-TOB-02` answers on a remote server despite the Feb 2026 ban, and displaying a conspicuous `"Personal/Secret Questions — open only when alone"` banner ignore how shared phones and crowded dorms actually work.

---

### 3. Worst Real-World Failure Mode

**"The 2 AM Shift-Split + Dorm-Borrow Double-Burn":**
A 24-year-old garment factory worker on a 7 PM–7 AM night shift (sleeping 8 AM–3 PM) never gets the 7:30 PM reminder (killed by Oppo ColorOS battery saver). On their 2:00 AM break over weak 3G, they open the PWA:
1. After forced to tap through Step-1 safety, `ACT-SLEEP-01` asks *"How many hours did you sleep **last night**?"*—last night they were working, so their 6-hour daytime sleep is skipped or mislogged.
2. They log two 8 PM + 1 AM energy drinks and a 3-in-1 coffee—all recorded onto the *post-midnight* date. When they wake up at 3 PM (still the *same* calendar day!) and open the app to log lunch, Home shows `"Update today's answers"`, **merging two separate waking shifts into one day's `>400 mg` caffeine & sugar spike**.
3. They skip `MOOD-*` and `ACT-TOB-02` because coworkers are sitting beside them, then lock/lend their phone later; a roommate opens Chrome, sees the unhidden Home organ summary and `"energy drink / sleep"` alerts still sitting there, and the worker deletes the shortcut for good.

---

### 4. Two Fresh Brainstormed Design Ideas

1. **"Wake-to-Sleep Shift Clock + 1-Tap Workday Routine Clone"**
   - **Personal Day-Boundary Setting:** In onboarding, let shift/night workers choose a **personal day reset** (e.g., *Day routine: 4 AM rollover* vs *Night/Rotating shift: manual `"New Shift / Just Woke Up"` button or custom reset hour*). Automatically switch all sleep/caffeine copy (`ACT-SLEEP-01/02`, `ACT-CAF-01`) to `"your last main sleep"` (`"နောက်ဆုံး အိပ်စက်ချိန်"`) so midnight never splits a shift in two.
   - **1-Tap Workday Baseline Clone (`Part A` Delta Mode):** Save the user's typical workday `Part A` pattern (water, canteen rice/ngapi/veg, commute minutes) locally. Show **one summary card**: `[ ✓ ပုံမှန်အလုပ်နေ့အတိုင်းပဲ (Same as normal workday) ]` plus quick toggle chips to tweak *only* what differed today (e.g., `+1 Energy Drink`, `Instant Noodles`), shrinking daily input from 10+ cards (~2.5 min) to **1–2 taps (~15 sec)**. Move Step-1 Safety for healthy under-40s from an unbypassable daily blocker to a sticky 1-tap header pill (`"Any new symptoms today? [Tap if yes]"`), reserving the full modal gate for weekly sweeps or active `user_open_signs`.

2. **"Zero-Data Local Schedule Pack + Dorm Stealth Auto-Blur & On-Device Vape Shield"**
   - **30-Day Offline Rule Pack + Text/Emoji Data-Saver Mode:** Bundle the deterministic `Part A/B/C` scheduling logic into a `<30 KB` client-side JSON pack cached in IndexedDB so check-ins work for weeks with **zero mobile data** between top-ups (syncing silently when Wi-Fi/data returns). Replace heavy per-option illustrations and automatic audio preloads with crisp **inline SVG/emoji + opt-in audio**, and swap email reminders for an optional **Viber-bot / local phone calendar nudge**.
   - **Neutral Cover, 15s Auto-Blur & Zero-Server Vape Mode:** Drop the conspicuous `"ကိုယ်ရေးကိုယ်တာ (Personal)"` banner in favor of a boring, ordinary label (`"အပတ်စဉ် ကျန်းမာရေး"` / `"Weekly Check"`), add an **auto-blur / quick-collapse back to a neutral water-tip screen** after 15 seconds idle or tab switch, and hide sensitive Mood/Alcohol/Pregnancy/Vape cards on Home by default unless unlocked. Most importantly, evaluate **`ACT-TOB-02` (vaping) 100% locally in-browser** to show a neutral lung/nicotine harm-reduction tip **without ever sending or storing a vape record on the backend server**.
````

---

#### R5 Judge 2 — Woman / Pregnant & Postpartum User in Myanmar (18–45)

````markdown
### Independent Review: Woman / Pregnant & Postpartum User in Myanmar (Age 18–45)
*Perspective: Navigating ≥28w pregnancy or uncertain early pregnancy, menstrual/bleeding/breast symptoms, and husband/in-laws near a shared phone.*

---

### Scores (10 / 20 Total)

| Criterion | Score | Concrete Reasons (Grounded in Spec & Question Bank) |
|---|---:|---|
| **1. Privacy & emotional safety** *(pregnancy, bleeding, 50–54 menopause, in-law shared phones)* | **3 / 5** | **Strengths:** Sensitive questions (`GATE-PREG-01`, `SIGN-SCREEN-01` opts 30–35) sit behind a neutral stealth gate (`"တစ်ယောက်တည်းရှိချိန်မှသာ ဖွင့်ပါ"`), stay volatile in memory only (never `localStorage`/outbox disk), and avoid partner/sexual-activity questions (`SIGN-WOMEN-01`, `SIGN-GENITAL-01` use shield/calendar icons). Sensitive `user_open_signs` are gated on Step 1.<br>**Weaknesses:** (1) **Post-submit privacy is unresolved (§5 #6):** Home still renders Uterus scores (`PROJECT_OVERVIEW.md` §6), Day-1/Day-3 snapshots, and `"Update today's answers"` (`spec §3`), leaking pregnancy/reproductive risks if family checks the phone later. (2) **`SIGN-SCREEN-01` opt 29 (`Pregnancy`) sits *outside* the closed private panel** (`line 1010/1053`) and displays to women whose pregnancy is *unknown* (`line 1013`). (3) **`60d` re-asking (`GATE-PREG-01`)** has no gentle exit after miscarriage/stillbirth/loss, and `50–54` menopause confirmation is buried in Day 1 setup. |
| **2. Pregnancy safety speed** *(early missed pregnancy, ≥28w sleep, pre-eclampsia, fetal movement, GDM)* | **2 / 5** | **Strengths:** High-risk users (`pregnant ≥28w`) get **Day 2 `B2-lite`** vitals instead of waiting until Day 7 (`spec §4.3/§4.5`), `TREND-BP-01` flags pregnancy `≥140/90` as urgent immediately (`SIGN-PREG-01` part B opens), and `ACT-SLEEP-04` targets ≥28w side-sleeping.<br>**Critical Gaps:** (1) **Ectopic/pregnancy bleeding (`SIGN-WOMEN-01` opts 5–6) is trapped inside the optional `[Open/Skip]` private box (`opt 30`)**; on 6 days/week Step 1's Burmese 4-cue screen (`spec §3 line 58`) shows `ဖျား/ချွေး | ရင်ဘတ်/အသက်ရှူ | ခေါင်းမူး/အားနည်း/မူးလဲ | ရောင်ရမ်း/ဆီး/သကြား`—omitting both bleeding and `"Preg"`! (2) **Reduced fetal movement is completely absent** across all 68 questions. (3) **Gestational diabetes (GDM) is blind:** `TREND-SUGAR-01` (`line 2005`) is strictly for pre-existing diabetes, has no pregnancy glucose targets, and offers no 24–28w screening prompt. |
| **3. Respectful tone** *(no clinical shame, honest `[Open/Skip]` vs urgent signs)* | **3 / 5** | **Strengths:** Warm, non-shaming NHS reassurance (`SIGN-WOMEN-01`: *"doctors and nurses are used to talking about these signs"*), neutral `"no answer is better"` framing (`GATE-PREG-01`), and culturally grounded drink options (`ACT-DRINK-02` milk tea, 3-in-1, sugarcane, green tea).<br>**Weaknesses:** (1) **False safety reassurance on `[Open/Skip]`:** Screen 4 explicitly tells users `"ကျော်သွားလျှင်လည်း ရမှတ်ကို မထိခိုက်ပါ"` (`"Skipping won't hurt your score"`), lumping **emergency ectopic/pregnancy bleeding (`opt 30`)** into the same skip box as alcohol/mood guilt. (2) **Uterus `0–100` organ scoring** (`ACT-DRINK-02` caffeine, `ACT-SLEEP-04` back-sleeping, plus forcing ovarian/cervical/STI signs under `"Uterus"` while `"Breast"` has no organ) risks maternal guilt/confusion. (3) `SIGN-PREG-01` B7 flags *any* vomiting in 7 days at *any* week as `"urgent, get checked immediately"`, over-alarming routine 1st-trimester morning sickness. |
| **4. Practical reality in Myanmar households** *(no cuff at home, midwife visits, post-birth transition)* | **2 / 5** | **Strengths:** `TREND-BP-01` accepts clinic/pharmacy/health-worker readings (`A2`), `"No machine"` (`A3`), and `mmHg` + `lb`/`in`; `SIGN-PREG-01` references `clinic, hospital or midwife` (`သားဖွားဆရာမ`).<br>**Weaknesses:** (1) **Weekly `B2` BP nagging without a cuff:** `spec §4.3` schedules `TREND-BP-01` every `7d` in pregnancy even when `GATE-BPDEV-01` says no home cuff, forcing 3 weeks/month of `"No, not in past 7 days"` taps instead of aligning to ANC/midwife visit dates (and no place to log ANC urine protein tests noted in `SIGN-PREG-01`). (2) **No post-birth transition:** `check-in-questions.md` (`lines 1013, 1676`) admits `"the profile does not record a recent birth"`. After delivery, either `ACT-SLEEP-04` keeps asking a new mom how she slept while pregnant until the `60d` re-ask, or switching `GATE-PREG-01` to `"No"` strips away postpartum pre-eclampsia (`SIGN-PREG-01`), postpartum hemorrhage, and breastfeeding protections (`SIGN-BREAST-01`, `ACT-DRINK-01`). (3) `192` ambulance advice is unverified outside Yangon (`spec §5 #3`), and `🔊` audio clips risk exposing private questions aloud in shared rooms. |

---

### Top 3 Blind Spots Missed for Women & Pregnant Users

1. **The "Post-Birth Vacuum" (Missing Delivery / Postpartum / Pregnancy-Loss State):**
   - `GATE-PREG-01` tracks `Yes (1–42 weeks)` / `No` / `Not sure`, with no `"I gave birth"` or `"Pregnancy ended"` transition (`check-in-questions.md` explicitly leaves `"recent birth"` as an open gap). A postpartum mother either gets stuck in late-pregnancy prompts (`ACT-SLEEP-04`) or loses critical 6-week postpartum pre-eclampsia (`SIGN-PREG-01`), postpartum bleeding/infection, and breastfeeding (`SIGN-BREAST-01` opt 5, `ACT-DRINK-01`) safeguards the moment she marks `"No"`.
2. **Missing Reduced Fetal Movement (`≥28w`), Missing GDM Screening, and 1st-Trimester Vomiting Over-Triage:**
   - The spec builds a Day 2 `B2-lite` fast-track and `ACT-SLEEP-04` specifically for ≥28w stillbirth prevention, yet **never asks about reduced fetal movements**. Likewise, `TREND-SUGAR-01` excludes non-diabetic pregnant women entirely (`line 2005`), missing gestational diabetes, while `SIGN-PREG-01` B7 treats early-pregnancy morning vomiting as `"urgent, get checked immediately"`.
3. **Asymmetric Privacy Trap (`opt 29` Exposed, `opt 30` Buried, Home Results Unmasked):**
   - `SIGN-SCREEN-01` puts `opt 29` (`Pregnancy`) openly in the main checklist for women with unknown pregnancy status, yet locks `opt 30` (`Unusual bleeding` → ectopic pregnancy / pregnancy bleeding) inside the optional `[Open/Skip]` panel—while leaving post-submit Home/Uterus outputs unmasked (`§5 #6`).

---

### Worst Real-World Failure Mode

**Hidden early ectopic pregnancy silenced by shared-phone privacy UX:**
A 24-year-old woman in Myanmar with an unconfirmed/hidden 7-week pregnancy wakes up with vaginal spotting and sharp lower-belly pain while her husband or mother-in-law is nearby on the shared phone.
1. On Step 1 (6 days/week), the Burmese 4-cue card (`spec §3 Screen 2`, line 58) shows **no cue for bleeding, pelvic pain, or pregnancy** (`ဖျား/ချွေး | ရင်ဘတ်/အသက်ရှူ | ခေါင်းမူး/အားနည်း/မူးလဲ | ရောင်ရမ်း/ဆီး/သကြား`). She taps `[ None of these today ✓ ]`.
2. Even if she taps `"🚨 I feel unwell right now"`, `SIGN-SCREEN-01` hides unusual bleeding (`opt 30` → `SIGN-WOMEN-01` opts 5–6) behind the closed `"Private signs (optional)"` panel (`opt 36` skips it)—and in the daily flow that gate says `"Open only when alone / Skipping won't hurt your score"`.
3. To avoid her in-laws seeing reproductive/bleeding questions, she hits **`[ Skip ]`**. The app gives her routine hydration/food feedback instead of the **emergency ectopic warning**, delaying urgent care until tubal rupture.

---

### 2 Fresh Brainstormed Design Ideas

1. **"Silent Red-Flag Split" + 1-Tap "Shared-Phone Mask" (`👁️`):**
   - **Split obstetric red flags out of the `[Open/Skip]` stigma box without exposing `"pregnancy"`:** Move a neutral, discreet cue into Step 1's 4-cue card and main `SIGN-SCREEN-01` list—e.g., **`"🩸 ပုံမှန်မဟုတ်သော သွေးဆင်းခြင်း / ဗိုက်အောက်ပိုင်း ပြင်းထန်စွာနာခြင်း"`** (*"Unusual bleeding / severe lower-belly pain"*—omitting words like *pregnancy*, *sex*, or *vaginal* on the outer label). Keep STI sores/discharge/post-sex bleeding (`SIGN-GENITAL-01`, `SIGN-WOMEN-01` opt 3) inside the private `[Open/Skip]` gate, and move `opt 29` inside a subtle `"Headache / vision / sudden swelling"` flow that confirms pregnancy status privately only after tapping.
   - **Close §5 #6 with a Home `"Shared-Phone Mask"` toggle (`👁️`):** When enabled, Home hides Uterus/pregnancy/mood/alcohol cards under neutral `"General Wellness"`, disables `🔊` loudspeaker auto-play (or warns `"Use earphones"`), and hides reproductive details inside `"Update today's answers"` behind a 4-digit PIN.

2. **"Pregnancy & 6-Week Postpartum Journey Card" (Midwife-Synced + Fetal Movement + GDM):**
   - Replace static `GATE-PREG-01` (`1–42w` + `60d` re-ask) with a gentle **Journey Pill**: **`[ Pregnant (Weeks) ] → [ Baby Arrived! (6-Week Postpartum) ] → [ Pregnancy Ended / Pause ]`** (preventing painful `60d` re-prompts after loss and preventing silent loss of postpartum safeguards).
   - **In ≥28w Pregnancy (`B2`):** Add a 1-tap **`"Baby moving as usual today?"`** check beside `ACT-SLEEP-04`; replace weekly `"No cuff"` `TREND-BP-01` nagging with **"When is your next midwife/clinic (ANC) visit?"** so `TREND-BP-01` + a simple urine-protein check prompt fires right after her clinic visit; add a one-time 24–28w GDM test nudge; and scope `SIGN-PREG-01` B7 vomiting urgency to `≥14w` or inability to keep fluids down.
   - **In 6-Week Postpartum Mode:** Auto-retire `ACT-SLEEP-04`, keep `SIGN-PREG-01` postpartum pre-eclampsia + heavy-bleeding/fever checks active, and apply breastfeeding rules (`ACT-DRINK-01`, `SIGN-BREAST-01`) until graduating cleanly at Week 7.
````

---

#### R5 Judge 3 — Busy Myanmar Township GP / Clinic Nurse

````markdown
**Reviewer Perspective:** Busy Myanmar Township GP / Clinic Nurse (40+ patients/day, 5-minute consultations; patient walks in showing OrganTRACK on their phone).
**Basis Read:** `docs/superpowers/specs/2026-12-03-question-delivery-design.md`, `CLAUDE.md`, `docs/PROJECT_OVERVIEW.md` (§2, §6–7), and `docs/research/check-in-questions.md` (`SIGN-*`, `TREND-*`, `ACT-MED-01`, `ACT-PAIN-02`, triage levels).

---

### 1. Scorecard (`/20` Total: **9 / 20**)

| Criterion | Score | Concrete Clinical Reasons |
|---|---|---|
| **1. Diagnostic-confusion avoidance** (*"not a medical diagnosis"* vs Step-1/B2 escalations & organ score labels) | **2 / 5** | Text disclaimers (`"not a diagnosis"`, `"this can be a sign of..."`, `"one reading is never a diagnosis"`) are careful, **but the UI architecture still breeds diagnostic confusion** in a 5-min visit: (a) Daily habit scores still produce **15 per-organ `0–100` labels** (`Good ≥75`, `Moderate 60–74`, `Needs Attention <60`) with forced disease-to-organ mappings (ovarian bloating/STIs/stillbirth → `Uterus`, anxiety → `Brain`, HbA1c → `Pancreas`, while oral cancer/dengue/leukaemia/breast lumps have no organ link). Myanmar patients read `"Heart 78 Good"` as medical clearance and `"Pancreas 58 Needs Attention"` (from white rice + sweet tea) as organ disease. (b) Triage rules carry NHS/NICE prescriptions (*"arrange urgent blood tests within 2 days"*, *"ask for a FIT stool test"*, *"urgent within 2 weeks"* suspected-cancer framing) that clash with cash out-of-pocket township GP care and create false expectations. (c) Burmese copy and all `24 SIGN-*` / `18 OQ*` rules are still unapproved by a clinician/native speaker (`spec §5 #1–2`). |
| **2. Utility of patient history** (`B1/B2/B3` adherence, painkillers, BP/sugar trends, open signs) in a 5-min clinic visit | **3 / 5** | **High-signal variables:** `ACT-MED-01` (TB/antihypertensive adherence + missed drug class + doctor-stopped check), independent/untruncated `ACT-PAIN-01` (NSAIDs) & `ACT-PAIN-02` (500 mg paracetamol + cold-med co-ingestion), `TREND-BP-01` (home `135/85` vs clinic/pharmacy `140/90` + orthostatic dizziness), `TREND-SUGAR-01` (pre/post-meal tags + `SIGN-SUGAR-02` hypos + HbA1c), and `SIGN-FEVER-01` 3-day post-defervescence dengue watch are clinically spot-on for Myanmar. **Why it loses 2 points:** (a) **No clinician handoff view** (`PROJECT_OVERVIEW.md §7` confirms clinician sharing/export is not implemented; `spec §3` only shows consumer habit cards and 15-organ scores). In a 5-min visit, a GP/nurse cannot dig through consumer menus to extract BP/meds/NSAID history. (b) **Myanmar OTC blind spots:** `ACT-MED-01` excludes traditional/herbal remedies (`တိုင်းရင်းဆေး`), and `ACT-PAIN-01/02` don't capture unlabelled street-pharmacy mixed pain/steroid packets (`ဆေးထုပ်` / *say-htok*). |
| **3. Safety of `[ Already saw a doctor ]`, `[ It went away ✓ ]`, and `"30d/90d no-device"` clinic tracking** | **2 / 5** | (a) **`[ Already saw a doctor ]`** (`spec §4.1`) pauses episode follow-up until future weekly sweeps. In Myanmar, patients often say they "saw a doctor" after visiting an unqualified drug seller or pharmacy for a single injection/symptom pill without tests (and even real GP visits rely on safety-netting: e.g., 48h UTI check or 2-week cough resolution). (b) **`[ It went away ✓ ]`** only guards 3 transient signs (`SIGN-STROKE-01` TIA, `SIGN-CHEST-01` A2, `SIGN-WOMEN-01` opt 1 PMB). It **fails to guard** painless intermittent **gross haematuria** (`SIGN-URINE-01` opt 1), **stopped melena/haematemesis** (`SIGN-BOWEL-01` opt 1/2), **single haemoptysis** (`SIGN-COUGH-01` B1), **syncope** (`SIGN-FAINT-01`), and **nocturnal/recurrent hypos** (`SIGN-SUGAR-02`). (c) **`90d` `"No machine"` BP pause** leaves high-risk `40+` Myanmar adults (where ~25% have HTN and ~90% are untreated) unprompted for 3 months despite ward pharmacies offering cheap BP checks; HF `"No scale"` fallback is also unspecified (`spec §4.4`). |
| **4. Triage noise control** (panic flooding vs missed silent worsening) | **2 / 5** | Fails in **both** directions. **Over-triage/panic flood:** `SIGN-FEVER-01` maps *"Very tired, weak, or restless"* (`B6`) and *"Very thirsty"* (`B7`) directly to **`EMERGENCY NOW` (Call 192 / nearest hospital now)**—guaranteeing massive ER/clinic panic for ordinary viral fevers; `TREND-BP-01` triggers `EMERGENCY NOW` on `≥180/120` + *"feeling very anxious"* (`C7`) before a 5-min rest; `SIGN-WEIGHT-01` triggers *"urgent, within 2 weeks"* (cancer pathway) for unexplained appetite loss at age 18+; and the 36-item weekly `SIGN-SCREEN-01` dump invites anxiety. **Silent worsening missed:** 6 days/week, Step 1 compresses red flags into 4 broad cue chips with a prominent `[ None of these today ✓ ]` button—inviting streak-chasing tap-through while hiding GI bleed, jaundice, and stroke FAST details until Sunday. Acute watery diarrhoea/dehydration and asymptomatic TB-contact screening are absent, while habit-driven `Good` organ scores mask silent Hep B (6.5% Myanmar prevalence), early CKD, and HTN. |

---

### 2. Top 3 Clinical-Practice Blind Spots in This Design

1. **Zero 10-Second Clinic Handoff ("Show My Doctor" View):** The design optimizes for a 2-minute daily consumer flow, not the 5-minute clinic encounter it routes patients into. When a patient hands their phone to a busy township GP/nurse, there is no single consolidated view of *active red flags, 14-day missed Rx classes, NSAID/paracetamol/mixed-packet exposure, and dated BP/sugar readings*.
2. **UK NHS/NICE Gatekeeper Assumptions Mapped onto Myanmar Township Care:** Six UK triage tiers (`Emergency now`, `Urgent today`, `Very urgent 2d`, `Urgent 2w`, `See a doctor soon`, `Keep watching` + `get checked immediately`), unverified `192` ambulance advice outside Yangon, and specific test demands (`FIT stool test`, `48h FBC`) collide with Myanmar's cash-clinic/pharmacy reality—where `"saw a doctor"` often means a *say-saing* injection, `taing-yin-say` / *say-htok* are ubiquitous, and cheap ward-pharmacy BP checks are ignored by a binary `90d` home-cuff pause.
3. **Miscalibrated Triage Extremes (False-Alarm Fever/BP Panics vs. Silently Closed Intermittent Alarms):** Non-specific systemic symptoms (`SIGN-FEVER-01` B6/B7 tiredness/thirst; `TREND-BP-01` C7 anxiety) fire `EMERGENCY NOW`, whereas genuinely lethal **intermittent** alarms (painless haematuria, stopped upper-GI bleed, haemoptysis, syncope) lack the `[ It went away ✓ ]` warning guard.

---

### 3. Worst Clinic Encounter / Triage Failure Mode

A **58-year-old male manual worker** with knee pain and undiagnosed Hepatitis B + hypertension has no home BP cuff (`TREND-BP-01` paused **90 days**) and keeps a **`76 Good` Liver & Kidney score** from drinking plain water and abstaining from alcohol. He buys unlabelled NSAID/steroid pain packets (*say-htok*) at a street shop (`ACT-PAIN-01` misses mixed packets, or he marks 2 days of ibuprofen).
- On **Tuesday**, he passes **painless pink urine** (`SIGN-URINE-01` opt 1) and dark tarry stool (`SIGN-BOWEL-01` opt 2). He visits a local drug shop/unqualified practitioner for an injection and antacid; by **Thursday** the pink urine and dark stool stop.
- He taps **`[ Already saw a doctor ]`** or **`[ It went away ✓ ]`**—because neither painless haematuria nor stopped melena is in the 3-item transient-guard list (`spec §4.1`), **the app silently closes the alarm**.
- Meanwhile, the township GP's 5-minute queue is flooded by a **26-year-old with viral flu** waving a red **`EMERGENCY NOW — 192 / Hospital`** screen for *"fever + very tired + very thirsty"* (`SIGN-FEVER-01` B6/B7) and an anxious **22-year-old** demanding a 2-week cancer workup for 1 week of poor appetite (`SIGN-WEIGHT-01` opt 2).
- **Outcome:** False-positive panic overwhelms clinic bandwidth while a high-risk upper-GI bleed / urological malignancy patient walks away reassured by `"Good"` organ scores and a silenced follow-up.

---

### 4. Two Fresh Design Ideas (Clinical Handoff & Delivery Adjustments)

1. **1-Tap `"Show at Clinic (ဆရာဝန်ပြရန် အကျဉ်းချုပ်)"` Read-Only SBAR Card (Zero AI Prose, Zero Organ Scores):**
   - Place a calm clinic-summary button on Home and on every `"See a doctor"` / `"Urgent"` result card. Opening it renders **one `360px` high-contrast bilingual table** readable by a GP/nurse in **<10 seconds**:
     - **A. Active / Recent Signs (14d):** Exact checked `SIGN-*` items, onset date, plus flags if `[ Already saw a doctor ]` or `[ It went away ]` was tapped recently.
     - **B. Meds & OTC Exposure (14d):** Missed Rx classes (`ACT-MED-01`), NSAID days (`ACT-PAIN-01`), max-day paracetamol + cold-med co-ingestion (`ACT-PAIN-02`), and 1-tap toggle for **pharmacy mixed packets (`ဆေးထုပ်`) / traditional meds (`တိုင်းရင်းဆေး`)**.
     - **C. Dated Vitals:** Last 3–5 `TREND-BP-01` (explicitly tagged `Home` vs `Clinic/Pharmacy`), `TREND-SUGAR-01` (`Fasting` vs `Post-meal`), `HbA1c`, `Weight`, and `Pregnancy/Allergies`.
   - Keeps organ scores strictly on the lifestyle side so doctors aren't forced to debunk `"Pancreas 58"` in a 5-minute visit.

2. **`"Clinic vs Pharmacy"` Gate + Expanded Transient-Alarm Safety Net + Fever/BP Noise Filter:**
   - **Split `[ Already saw a doctor ]` into 2 plain-Burmese taps:** *"Examined at a clinic/hospital"* (pauses daily nagging *only* until a scheduled safety-net re-check, e.g., 48h for fever/UTI or 14d for cough/bleed: *"Did it clear as expected?"*) vs *"Bought medicine at a pharmacy / shop"* (**never** closes `user_open_signs`, and explicitly warns against NSAIDs/mixed packets during fever or stomach pain).
   - **Expand the `[ It went away ✓ ]` non-silent guard** to include *all* intermittent alarms (`haematuria`, `melena/haematemesis`, `haemoptysis`, `syncope`, `dengue defervescence`, `severe hypos`), and **de-noise `EMERGENCY NOW`** by moving `SIGN-FEVER-01` B6/B7 (`tiredness`/`thirst` alone) to `keep watching / urgent today if unable to drink` and requiring a **5-minute rest re-check** before `TREND-BP-01` `C7` (`anxiety` alone) triggers `EMERGENCY NOW`.
   - **Replace passive `90d` `"No machine"` BP silence** for `40+` / high-risk adults with a **once-every-30d gentle nudge**: *"Next time you pass a clinic or pharmacy, ask for a BP check and enter it here"*—turning Myanmar's ubiquitous pharmacy BP checks into longitudinal trend data without daily nagging.
````

---

#### R5 Judge 4 — Family Caregiver / Adult Child Proxy

````markdown
## Independent Review: Family Caregiver / Adult Child Proxy (`age 30–45` helping a `70+` low-literacy parent in Myanmar)

**Reviewed basis:** `docs/superpowers/specs/2026-12-03-question-delivery-design.md`, `CLAUDE.md`, `docs/PROJECT_OVERVIEW.md` (§2).

---

### 1. Scorecard (`8 / 20`)

1. **Assisted-mode comfort: `2 / 5`**
   - `Option CF+` assumes a **solo secretive user** hiding answers on a shared phone (`Screen 2` neutral gate `[ ကျန်းမာရေး နောက်ဆက်တွဲ မေးခွန်း ၁ ခု: ဖွင့်မည် / ကျော်မည် ]`; `Screen 4` stealth card `"တစ်ယောက်တည်းရှိချိန်မှသာ ဖွင့်ပါ / (ကျော်သွားလျှင်လည်း ရမှတ်ကို မထိခိုက်ပါ)"`).
   - A `70+` low-literacy parent cannot navigate the app alone—their adult child is holding the phone and reading aloud. There is **no Caregiver / Assisted mode** (`PROJECT_OVERVIEW.md §3`: single `Registered user` role only). Telling the caregiver *"Only open when alone"* creates immediate cultural awkwardness (`အရှက်အကြောက်`) around `SIGN-WOMEN-01/02`, `SIGN-GENITAL-01`, `SIGN-MEN-01`, `SIGN-BREAST-01`, `MOOD-*`, and `ACT-ALC-*`. Worse, telling them *"Skipping won't hurt your score"* actively incentivizes tapping `[ ကျော်မည် ]` on critical red flags like postmenopausal bleeding or depression.
   - `🔊` audio (`~15–20` cached clips for `68` questions) doesn't cover the full bank, so the elder still cannot privately listen and tap alone.

2. **Multi-person / caregiver-phone contamination: `1 / 5`**
   - OrganTRACK uses a single `localStorage["token"]` (`CLAUDE.md`), no multi-profile / dependent switcher, and session-based Google Socialite (`routes/web.php`), which binds easily to the caregiver's own Google account on their phone.
   - If the caregiver tracks themselves (`User A`) and Mum (`User B`) on the caregiver's phone, `Option CF+` specifies **`user_id`-scoped storage wiped on logout** (`§6`, `§7`). Logging out to switch from Mum to themselves (or vice versa) on spotty Myanmar 3G risks **deleting un-synced outbox answers** before they upload.
   - Sensitive answers (`MOOD-*`, `ACT-ALC-*`, `SIGN-*` opts 30–35) live in **volatile memory only**. In a household setting—interrupted by phone calls, chores, or Xiaomi/Oppo/Vivo aggressive background tab killing—those answers vanish mid-session.
   - Screen 1 only shows a small first-name greeting (`🌿 မင်္ဂလာပါ ဦးမောင်`). If the caregiver forgets to switch accounts and submits Mum's habits under their own token (or Dad's), same-day upsert (`(user_id, report_date)`) silently overwrites the wrong person's daily record and pre-fill seeds.

3. **Proxy accuracy: `2 / 5`**
   - **Once-a-day evening recall blind spot:** An adult child who works all day or visits every 2–3 days does not witness Mum's daytime water (`ACT-DRINK-01`), afternoon 3-in-1 tea/snacks (`ACT-DRINK-02`), salty ngapi lunch (`ACT-FOOD-05`), or sitting hours (`ACT-SIT-01`). Low-literacy `70+` elders frequently reply *"ပုံမှန်ပါပဲ"* ("normal / nothing special").
   - **Pre-fill rubber-stamping:** `Part A`'s `[ ✓ မနေ့ကအတိုင်း (7 နာရီ) အတည်ပြုမည် ]` tempts a tired caregiver—who didn't sleep beside Mum—to tap "Same as yesterday" without verifying restless nights or daytime betel chewing.
   - **Hidden OTC & toilet symptoms:** In Myanmar, elders often take unlabelled pharmacy pain packets (`စပ်ဆေး` / NSAIDs, `ACT-PAIN-01/02`) without telling their children, and hide urinary burning (`SIGN-URINE-01`) or bowel changes (`SIGN-BOWEL-01`). Step 1's four dense icon groups paired with one clean `[ ဒီလက္ခဏာတွေ ဒီနေ့ တစ်ခုမှ မရှိပါ ✓ ]` button makes it far too easy to wave away subtle warning signs.
   - **Visiting gap vs `7d` checkpoints:** For a child visiting 2×/week, `CF+` drops missed days (`never stack backlog`) and rotates 1 spot-check/day, yet `B1/B2/B3` still ask about the *past 7 days* (`ပြီးခဲ့သည့် ၇ ရက်အတွင်း`) that the visitor wasn't there to observe—pushing them toward guesses or frequent `[ မသေချာပါ ]` (`Not enough info yet`).

4. **Caregiver burden & clarity: `3 / 5`**
   - **Strengths:** `~2–2.5 min` (`≤12` cards), single Home CTA, `Grace Streak` (no streak-shaming), `lb`/`in` primary units matching local scales, clear Burmese time-window banners, and safety guards that refuse to silently close TIA (`SIGN-STROKE-01`), chest pain (`SIGN-CHEST-01`), or postmenopausal bleeding (`SIGN-WOMEN-01`) even if resolved.
   - **Friction & gaps:**
     - **No "Clinic vs Watch at Home" decision summary:** After submitting, the caregiver faces `15` separate organ scores (`0–100`) clamped at **`±2 per day`** (`PROJECT_OVERVIEW.md §6`). An acute downward shift only moves `75 → 73` (`Good → Moderate`), masking urgency from a busy adult child trying to decide whether to take leave for a clinic visit (`ဆေးခန်းပြမလား`).
     - **`ai_reports` isolation & no clinician/family handoff:** Emergency `"🚨 I feel unwell right now"` outputs save only to `ai_reports` (`§4.1 #3`, `§6`) and don't surface as a top-level Home alert card; there is also no export/summary card (`PROJECT_OVERVIEW.md §7`) to show a Myanmar GP or share in a family Viber chat.
     - **Unverified Burmese & partial audio (`§5 #2`, `§6`):** With `68` unreviewed draft texts and only `~15–20` `🔊` clips, the adult child bears 100% of reading and translating medical terms.

---

### 2. Top 3 Blind Spots Missed When Family Members Help Older Parents

1. **The "Low-Literacy + Stealth Privacy" Catch-22:** `CF+` assumes the person needing privacy can *read and answer alone later*. A `70+` low-literacy parent *never* uses the app alone—they rely on the adult child to read every screen. Consequently, `"Open only when alone"` (`Screen 4`) and neutral open-sign gates (`Screen 2`) permanently bury `SIGN-WOMEN-01/02`, `SIGN-GENITAL-01`, `SIGN-MEN-01`, `MOOD-*`, and `ACT-ALC-*` behind polite `[ ကျော်မည် ]` taps.
2. **Single-Account Auth + Logout-Wipe Breaks the Caregiver's Phone:** Without dependent profiles or multi-user token switching (`CLAUDE.md`, `PROJECT_OVERVIEW.md §3`), managing one's own health plus Mum/Dad on one phone forces repeated logout/login (plus Google OAuth conflicts). Because `CF+` wipes `user_id`-scoped storage on logout (`§6`), pending offline/3G outbox submissions are destroyed during account switching, or caregivers accidentally submit answers to the wrong person's `(user_id, report_date)`.
3. **Daytime Observability & OTC Blindness:** `CF+` assumes the respondent experienced the last 24 hours firsthand. A working or visiting child doesn't see Mum's daytime salt/3-in-1/betel intake, unobserved sleep quality, silent toilet symptoms, or unlabelled pharmacy pain packets (`စပ်ဆေး`), turning `"Same as yesterday ✓"` and `"None today ✓"` into polite false negatives.

---

### 3. Worst Real-World Breakdown in a Multi-Generational Home

Sunday evening in a shared Yangon/Mandalay living room on the daughter's Xiaomi/Oppo phone (she uses OrganTRACK for herself and also manages 74-year-old Mum, who has hypertension and low literacy):

1. Earlier on weak 3G, the daughter submitted her own check-in (queued in outbox), then logs out to open Mum's account—**wiping her own un-synced outbox**—or worse, forgets she is still logged in as herself and taps `"Start today's check-in"`, overwriting her own `health_reports` row with Mum's BP/habits.
2. Assuming she is on Mum's profile, she reads aloud in front of Grandma, grandchildren, and Auntie. At **Step 1**, Mum waves off mild dizziness and bathroom discomfort with *"ဘာမှမဖြစ်ပါဘူး"* (`"I'm fine"`), so the daughter taps `[ ဒီလက္ခဏာတွေ ဒီနေ့ တစ်ခုမှ မရှိပါ ✓ ]`.
3. Next, an active open-sign neutral gate (`Screen 2`, e.g., `SIGN-WOMEN-01`) or `Screen 4`'s **`"တစ်ယောက်တည်းရှိချိန်မှသာ ဖွင့်ပါ"`** (`MOOD-*`) appears. Embarrassed to ask about vaginal bleeding or depression in a crowded room—and reassured by `"ကျော်သွားလျှင်လည်း ရမှတ်ကို မထိခိုက်ပါ"`—the daughter taps **`[ ကျော်မည် ]`**.
4. In **Part A**, not having been home all day, she rubber-stamps `[ ✓ မနေ့ကအတိုင်း ]` for sleep, guesses `"0"` for afternoon 3-in-1/ngapi snacks, and misses 3 packets of OTC `စပ်ဆေး` (NSAIDs) Mum took for knee pain (`B1`).
5. **Result:** Mum's daily organ scores stay at `73–75` (`±2/day` cap), giving the family calm green/moderate numbers while an unmonitored NSAID + hypertension + postmenopausal bleed risk goes completely unnoticed until an acute clinic/ER emergency.

---

### 4. Two Fresh Design Ideas for Caregiver-Assisted / Shared-Home Delivery

#### Idea 1: Dependent Profile Switcher + Explicit "Assisted Mode" (`ကူညီဖြေဆိုခြင်း`)
- **Zero-Wipe Family Switcher & Identity Lock:** Allow one caregiver login to switch cleanly between linked household profiles (or isolate encrypted per-`user_id` outboxes **without** wiping queued syncs on switch), backed by an unmistakable color-coded header on every card (`"👩 မေမေ့အတွက် ဖြေဆိုနေသည် (အသက် ၇၄)"`) to eliminate cross-person contamination.
- **Replace "Stealth Skip" with Caregiver-Safe Split Delivery:** When Assisted Mode is active:
  - Reframe `SIGN-WOMEN/GENITAL/URINE/BOWEL` calmly as *"ဆရာဝန် မေးလေ့ရှိသော ကျန်းမာရေး မေးခွန်းများ"* (clinical normalization rather than "secret shame"), and replace `"Skip, won't affect score"` with **`[ နောက်မှ သီးသန့်မေးမည် — ညနေ သတိပေးပါ ]`** (`"Ask privately later — remind me"`) so red flags never disappear silently.
  - Add a **1-Tap Private Audio Pass-Phone Card** (`[ 🔊 မေမေ ကိုယ်တိုင် နားထောင်နှိပ်ရန် ]`) for sensitive `MOOD-*` / `SIGN-*` items: giant Yes/No icon buttons with full voiceover so a low-literacy elder can tap privately in 10 seconds without the adult child reading it aloud, alongside a caregiver observation fallback for mood (`"အရင်ကထက် စိတ်ညစ်/တိတ်ဆိတ်နေပုံ ရှိပါသလား?"`).

#### Idea 2: "Unobserved-Honest Proxy Probes" + Top-of-Home 3-Line Caregiver Triage Card
- **Honest Proxy Tagging (`ဒီနေ့ အတူမရှိခဲ့ပါ`):** For `Part A` food/drinks/sleep and `B1` pain meds, give caregivers a 1-tap **"I wasn't with Mum today / Didn't see (`ဒီနေ့ မမြင်လိုက်ပါ`)"** option (distinct from `"No"` and separate from rubber-stamping `"Same as yesterday ✓"`), plus a Myanmar-specific **`စပ်ဆေး / ဆိုင်ဆေး` (unlabelled pharmacy packet)** visual prompt in `B1` so OTC NSAIDs aren't missed. Unobserved days don't fake `Good` scores or pollute pre-fill baselines.
- **Action-First Caregiver Summary Card (Above the 15 `±2`-Capped Organ Scores):** Immediately after daily submit (and pinned on Home), show a plain-Burmese 3-bucket decision card that cuts through `±2/day` score inertia:
  1. **🚨 Clinic Needed (`ဆေးခန်းပြရန်`):** Surfaces any active Step-1/`user_open_signs`/recent `ai_reports` red flags regardless of whether daily habit score is `75`.
  2. **🟡 Watch / Verify Tonight (`မေးမြန်း/စောင့်ကြည့်ရန်`):** Unverified OTC meds, `48h` `SIGN-URINE-01` re-check, or overdue home BP/sugar reading.
  3. **🟢 One Household Habit Today + Clinic Share Card (`ဒီနေ့ တစ်ခုတည်း`):** One concrete dinner/hydration tip for the family cook, plus a **1-tap Burmese/English 14-day Clinic & Sibling Summary Image/Card** (BP, sugar, meds, open signs) ready for a Myanmar GP visit or family Viber group.
````

---

#### R5 Judge 5 — Behavioral Psychologist & Health-Communication Designer

````markdown
### Behavioral Psychologist & Health-Communication Review — `Option CF+` (`2026-12-03-question-delivery-design.md`)

**Total Score: `12 / 20`**

---

#### 1. Dimension Scores (`/5` each)

1. **Emotional balance (awareness without health anxiety, hypochondria, or guilt/shame): `3 / 5`**
   - **What works:** The Home Hub uses one calm CTA (`"Start today's check-in"`) with no locked-box clutter (`§3 Screen 1`), and the Stealth Private Gate explicitly reassures users that skipping sensitive alcohol/mood/vaping/symptom questions will not hurt their score (`"(ကျော်သွားလျှင်လည်း ရမှတ်ကို မထိခိုက်ပါ)"`, `§3 Screen 4`), reducing shared-phone shame and stigma.
   - **Where it hurts emotional balance:** Every single daily session opens with an unbypassable bodily-threat scan (`Step 1`, `§3 Screen 2`) listing stroke, chest/breathing, fever, sugar, and swelling cues alongside a `🚨` button. For health-anxious users, daily morning symptom scanning triggers somatic hypervigilance (`"Am I slightly dizzy right now?"`). Additionally, tapping `[ It went away ✓ ]` on transient urgent symptoms (`SIGN-STROKE-01`, `SIGN-CHEST-01`, `SIGN-WOMEN-01` opt 1) triggers `"Still see a doctor promptly to check what caused this"` (`§4.1 #1`)—clinically prudent, but without calm triage context in regions where `192` ambulance coverage is unverified (`§5 #3`), it can provoke acute helplessness and panic. Daily tracking of shared-meal foods like salt/ngapi (`ACT-FOOD-05`) and deep-fried food (`ACT-FOOD-03`) also lacks any buffer against food guilt when users eat dishes cooked by family members.

2. **Non-punitive framing (`"Not enough info yet"`, skipped questions, `Grace Streak`, `"Used to"` re-checks): `4 / 5`**
   - **What works:** This is the spec's strongest behavioral pillar. Replacing fragile all-or-nothing streaks with `Grace Streak` (`"၇ ရက်အတွင်း ၅ ရက် စစ်ဆေးပြီး"`, `§3 Screen 1`), auto-pausing reminders after `3` consecutive missed days (`§4.6`), zero missed-day backlog stacking (`§4.6`), `null` skip statuses (`unknown`, `skipped`, `no_device`) excluded cleanly from denominators without nagging loops (`§4.6`), and honest `"Not enough info yet"` labels (`<3` inputs/30d or symptom-only organs) genuinely prevent shame and the *"what-the-hell"* abandonment effect.
   - **Where it slips slightly:** The `90d` `"Used to"` re-check for tobacco/betel/alcohol (`§4.5`, `OQ06`) re-asks about past habits without affirming recovery (*"Still tobacco-free after 3 months?"* vs raw re-gating), which can feel quietly distrustful. Similarly, `"Not enough info yet"` on 4–5 permanent low-habit organs (Prostate, non-smoker Bladder, etc.) could worry older users (*"Did I miss something or is data broken?"*) unless explicitly phrased as *"No warning signs reported — we simply don't guess without daily inputs."* Also, a `90d` `"No scale / No tape"` snooze (`§4.4`) will feel repetitive for low-income households unlikely to buy a scale every quarter.

3. **Actionable cause-and-effect payoff (Day 1 Snapshot -> Day 3 Pulse -> Day 7 -> Day 14/21/30 micro-wins): `3 / 5`**
   - **What works:** The staged feedback ladder (`§3 Screen 5`) solves the cold-start problem with an immediate Day-1 Starting Snapshot, bridges to Day-3 Early Pulse and Day-7 Rolling 30-Day Baseline, and avoids cheap gamification badges by using behavioral consistency micro-wins at Days 14/21/30 (*e.g., `"10 of 14 days with less salt/ngapi"`*). Moving `ACT-FOOD-05` to daily `Part A` tightens cause-and-effect fidelity.
   - **Where it falls short of `PROJECT_OVERVIEW.md §2`:** The owner's stated goal is *"change one thing at a time"* and see how small habits add up. Showing `Today's ↑/↓ deltas` across 15 organs at once (`§3 Screen 5`) tells users *what moved* without giving them **one clear, manageable behavioral lever** for tomorrow—risking overwhelm rather than self-efficacy. Moreover, rotating daily spot-checks (`ACT-HYG-01` handwashing, `ACT-HYG-02` toothbrushing, `ACT-SIT-01` sitting, `§4.2`) appear disconnected unless the UI explicitly explains *why* oral/hygiene habits affect specific organs (e.g., Heart/Stomach), and flat scores after Day 14 (under the `±2/day` cap) risk making consistency counts feel repetitive rather than cumulatively protective.

4. **Alarm-fatigue immunity (daily Step-1 4-cue screen + 3-check open-sign backoff + mood PHQ/GAD delivery): `2 / 5`**
   - **What works:** The `3-check gentle doctor back-off` for mild `keep watching` open signs (`§4.1 #1`) avoids endless weekly nagging while protecting red flags, and separating `MOOD-PHQ-01 + MOOD-GAD-01` onto biweekly (`≥14d`) light days—never stacked with `ACT-TOB-02` (`§4.4`)—prevents clinical overload and shame pile-ons.
   - **Where alarm-fatigue immunity breaks down:** Putting the **exact same static, dense 4-cue Step-1 safety wall** (`11+` symptom concepts packed into 4 emoji clusters above a fixed `[ None of these today ✓ ]` button, `§3 Screen 2`) in front of *every single morning's* habit check-in (`6 days/week`) guarantees **muscle-memory zombie-tapping within 10–14 days**—a failure mode Round 2/4 judges already flagged (`§6`). Once the tap reflex hardens, users tune out the symptom list and blow past early warning signs. Meanwhile, `backed_off` open signs pause after 3 checks only to risk awkward re-triggering during the weekly `SIGN-SCREEN-01` sweep (`B2`), and delivering `PHQ/GAD` behind a stark *"open only when alone"* gate followed by an unverified helpline card (`§5 #3`) can feel cold or stigmatizing in Myanmar's somatic/high-stigma context.

---

#### 2. Top 3 Psychological / Communication Blind Spots

1. **Habituation vs. Hypervigilance Paradox on Step 1 (`§3 Screen 2`, `§4.1 #2`):**
   Requiring a daily, identical, unbypassable 4-category medical alarm check (`Fever/Chest/Stroke/Swelling`) before simple lifestyle logging (`sleep`, `water`) splits users into two failure modes: **90% develop blind motor-reflex tapping** (`[ None today ✓ ]` in <1 second by Week 3, missing genuine mild signs), while **health-anxious users experience daily somatic priming** every morning before breakfast.
2. **15-Organ Delta Overload Without a Single "One Thing at a Time" Lever (`PROJECT_OVERVIEW §2` vs `§3 Screen 5`):**
   `Option CF+` optimizes *question scheduling* cleanly, but its *feedback loop* still exposes multi-organ `↑/↓` deltas alongside `"Not enough info yet"` without translating them into **one user-chosen micro-experiment**—nor distinguishing foods a user controls (`drinks/snacks`) from shared Myanmar family dishes (`ngapi`, oily curries) cooked by someone else.
3. **Socioeconomic & Cultural Stigma Friction in Escalation and Mood/Recovery Gates (`§4.1 #1`, `§4.4`, `§4.5`, `§5 #3`):**
   - Warning `"Still see a doctor promptly"` on resolved transient symptoms (`[ It went away ✓ ]`) or repeating `"No scale"` every `90d` without intermediate, low-cost guidance (*"what to monitor while arranging a clinic visit"*) induces helpless anxiety where `192` ambulance and clinic access are uneven (`§5 #3`).
   - Wrapping `PHQ/GAD` in stark secrecy + an unverified helpline card without warm somatic validation risks reinforcing mental-health shame, and uncelebrated `90d` `"Used to"` re-checks treat recovering abstainers like suspect relapsers.

---

#### 3. Worst Emotional / Alarm-Fatigue Failure

**The "Step-1 Zombie-Tap & Transient-Alarm Trap" (`§3 Screen 2` + `§4.1 #1–2`):**
Because Screen 2 displays the exact same 4 crowded symptom lines (`🌡️ Fever/Sweats`, `🫁 Chest/Breathing`, `🧠 Dizzy/Weak/Faint/Sugar`, `🩹 Swelling/Urine/Skin/Preg`) 6 days a week with a prominent bottom confirm button (`[ ဒီလက္ခဏာတွေ ဒီနေ့ တစ်ခုမှ မရှိပါ ✓ ]`), users quickly learn to tap `"None today"` purely by spatial muscle memory to reach their `Part A` habit cards. That destroys **both** safety and retention:
- **Tuning out:** Either users stop reading Step 1 completely (so subtle early signs like ankle swelling or mild burning urine are auto-dismissed), or healthy users grow weary of starting every wellness check-in by staring at stroke/heart/fever prompts.
- **Panic spike:** Conversely, if a conscientious/anxious user hesitates and flags a brief sensation that has *already passed* (`[ It went away ✓ ]` on a chest twinge or lightheadedness), the spec fires `"Still see a doctor promptly to check what caused this"` without practical urgency grading—and if a mild sign hits the 3-check backoff, the weekly `SIGN-SCREEN-01` sweep in `B2` re-surfaces the full body checklist anyway, cycling between alarm and tune-out.

---

#### 4. Two Fresh Design Ideas to Deepen Caring, Anxiety-Free Habit Insight

1. **"One Gentle Focus" Weekly Experiment & Shared-Meal Agency Framing (Replacing 15-Organ Delta Overload):**
   - **How it works:** At Day 7 (and every 14 days after), instead of expecting users to interpret `↑/↓` arrows across 15 organs, invite them to choose **one** tiny, self-paced `"Kindness to My Body"` focus tied directly to a habit they logged (e.g., *"1 extra cup of water before afternoon tea"*, *"Lighter ngapi/broth portion at dinner"*, *"2-minute stand-and-stretch break"*, or *"Just track quietly — no goal this week"*).
   - **Psychological payoff:** Directly delivers the owner's *"change one thing at a time"* vision (`PROJECT_OVERVIEW §2`) using Self-Determination Theory (autonomy + achievable mastery). Crucially, for shared Myanmar family meals where the user doesn't control cooking salt/oil, feedback shifts from guilt (*"Salty food -> Kidney ↓"*) to protective agency (*"Family meals are often salty — adding extra plain water today helps your kidneys balance it"*). Days 14/21/30 micro-wins then celebrate *their chosen experiment* rather than passive day-counts.

2. **Warm "How Does Your Body Feel Today?" Opener + Rotating Single-Cue Body Check & "Doctor Visit Prep Card":**
   - **How it works:** Replace the static 6-days/week `🚨` 4-cue wall on Screen 2 with a calm, plain-language greeting: `"ဒီနေ့ ခန္ဓာကိုယ် ဘယ်လိုခံစားရလဲ?"` (*"How does your body feel today?"*) with two equal-weight paths: **`[ ပုံမှန်အတိုင်း သက်တောင့်သက်သာ ရှိပါတယ် ✓ ]`** (*"Feeling normal & comfortable today"*) vs **`[ တစ်ခုခု ပုံမှန်မဟုတ်သလို ခံစားရသည် ]`** (*"Something feels off today"* → opens the 4-cue selector + drills). Every 3–4 days, vary *one* brief, friendly awareness cue right in that opener (e.g., *"Feet/ankles feeling normal, or any new puffiness?"*; *"Breathing comfortable on normal stairs/walking?"*) while keeping the full `SIGN-SCREEN-01` sweep once per 7 active days (`B2`) and the persistent red Home unwell button. Whenever a transient-urgent warning (`[ It went away ✓ ]`) or `3-check` sign advises seeing a doctor, add a calm **"Doctor Visit Prep Card"** (*1-sentence summary of what they noticed + when to go urgently vs routine clinic visit*)—and reframe `90d` `"Used to"` re-checks as an encouraging milestone (*"3 months ago you said you stopped — still going strong?"*).
   - **Psychological payoff:** Breaks spatial zombie-tapping without priming daily morning hypochondria, respects Myanmar clinic/access realities by turning scary medical warnings into calm preparedness, and replaces suspicion with warmth on long-term recovery.
````

---

#### R5 Judge 6 — Adversarial QA & Chaos Tester

````markdown
# Adversarial QA & Chaos Audit: `2026-12-03-question-delivery-design.md`

**Perspective:** Adversarial QA & Chaos Tester (cross-checked strictly against `2026-12-03-question-delivery-design.md`, `CLAUDE.md`, and `docs/DATABASE_SCHEMA.md`).

---

## 1. Scorecard: **7 / 20**

### 1) Midnight / Timezone (`UTC+6:30`) & Same-Day Edit State Determinism — **2 / 5**
*Strength:* Spec identifies same-day edits (`question_ids` lock, `(user_id, report_date)` idempotency, `ai_reports` isolation).
*Exact Trace Bugs Found:*
- **Bug 1.1 (`11:55 PM → 12:03 AM` date-anchor ambiguity & `UTC` vs `UTC+6:30` split-brain):** Spec defines no `report_date` anchor (`session_opened_at` vs `submitted_at`) and no timezone contract on `GET /api/check-in/today`. In `DATABASE_SCHEMA.md §4.6`, `user_answers.answered_date` uses the client's timezone while Laravel server `now()` defaults to UTC (`00:00–06:30` Yangon = previous UTC day). Opening at `23:55` (`Dec 3`) and submitting at `00:03` (`Dec 4`) either stamps `Dec 3`'s rotation/checkpoint onto `Dec 4` (marking `Dec 3` missed and prematurely locking `Dec 4` into `"Update today's answers"` at `08:00 AM`) or overwrites `Dec 3` if the user fell asleep and submitted at `08:00 AM` next morning.
- **Bug 1.2 (`user_answers` upsert schema impossibility):** §7.1 proposes a **non-unique** composite index `(user_id, ai_report_id, answered_date, question_id)` where `answered_date` is `DATETIME` (`DATABASE_SCHEMA.md §4.6`) and `ai_report_id` is `NULL` for daily answers. In MariaDB, `NULL != NULL` in unique indexes and `DATETIME` differs by seconds between 8 AM and 8 PM — **atomic SQL upsert of same-day `user_answers` is impossible** without a `DATE` key or `health_report_id` FK.
- **Bug 1.3 (Locked `question_ids` vs 8 PM dynamic triggers / unwell symptoms):** Locking 8 PM edits strictly to 8 AM's `question_ids` (§4.6) breaks whenever an edit changes a gating answer (`ACT-HEAT-01` indoor → hot outdoor never asks `ACT-HEAT-02`; `ACT-SLEEP-02` poor → good leaves `ACT-CAF-01` orphaned; `GATE-*` No → Yes cannot reveal follow-ups). Worse, if a morning `B1` user feels unwell at 8 PM and taps `"Update today's answers"` instead of the red emergency button, Step 1 either gets bypassed (missing an emergency) or triggers `SIGN-SCREEN-01` + `SIGN-*` drills without specifying whether those write to `ai_reports` or mutate `health_reports` / `user_answers` past the 12-card lock.
- **Bug 1.4 (Async `GenerateDailyHealthReportJob` out-of-order overwrite):** `CLAUDE.md` / `DATABASE_SCHEMA.md §4.8` run daily scoring asynchronously via `queue:work` (`health_reports.status`). Submitting at `08:00 AM` (slow OpenRouter call, Job 1) followed by a `08:01 AM` edit (Job 2) allows Job 1 to finish last and overwrite `health_report_organs` + `organ_score_histories` with stale 8 AM scores. Idempotency per `(user_id, report_date)` prevents duplicate rows, not out-of-order overwrites.

### 2) Checkpoint & `Part C` Scheduling Invariant Guarantees (`never starving, never >12 cards`) — **2 / 5**
*Strength:* Splitting `B1/B2/B3`, moving `ACT-FOOD-05` to `Part A`, and adding `Part C ≥21d` preemption over `B3` eliminates the Sunday cliff for 7-day/week users.
*Exact Trace Bugs Found:*
- **Bug 2.1 (`≤ 12` cards ceiling is mathematically violated before `Part B`/`Part C` even start):** Counting §4.1–§4.2 cards: `Step 1 (1) + due open sign (1) + Part A core (7) + rotating (1) + TOB-01 (1) + BETEL-01 (1) + HEAT-01/02 (2) + CAF-01 (1)` = **15 cards** in `Part A + Step 1` alone. Even a non-smoker (`1 Step 1 + 8 Part A + 1 open sign = 10 cards`) leaves only `2` slots when `B1` (`~3–6` cards) or `B2` (`~2–5` cards) is due. Because `B1`/`B2` cannot be throttled into sub-pieces without violating `"Max 1 Checkpoint/day"` and grouped `"Past 7 days"` integrity, **either `≤ 12` is routinely broken (`15–20` cards, worse on Day 2 high-risk `B2-lite` = `15–16` cards), OR `Part B` / `Part C` defer indefinitely.** (And truncating `Part A` onto a "light day" breaks `"Pure Today + Last Night"` since `Part A` runs every day.)
- **Bug 2.2 (Deterministic starvation of `B3` AND `Part C` for `≤ 2×/week` users):** Under §4.6 (`B2 > B1 > Part C (if ≥21d) > B3`), a realistic user checking in twice a week (e.g., Mon & Thu) gets `B2` every Monday and `B1` every Thursday. Both `B2` and `B1` hit their `7d` threshold again by the following Mon/Thu. Because `Part C` (`≥21d`) only preempts `B3` — never `B2` or `B1` — **`B3` AND all of `Part C` (`MOOD-*`, `TREND-WEIGHT`, `TREND-WAIST`, `HbA1c`, `ACT-SLEEP-03`, `ACT-TOB-02`) starve 100% forever.**
- **Bug 2.3 (`ACT-SLEEP-02` → `ACT-CAF-01` sticky loop & calendar vs active-day drift):** `ACT-SLEEP-02` rotates once per `5` active check-ins (`10–15+` calendar days for irregular users), yet poor sleep turns on **daily** `ACT-CAF-01` (§4.2) with no expiry until `ACT-SLEEP-02` comes around again. Meanwhile, `SIGN-SCREEN-01` says `"Once per ≥7 active days (anchored Sunday, or Step 1 auto-roll via B2)"`, which collides for any user who signs up Tue–Sat (Day 7 `B2` vs Sunday anchor fires twice in 3 days), and `ACT-HEAT-02` (`"max 1×/week"`) lacks ISO-week vs rolling-7d definition.

### 3) Offline Outbox vs Volatile Sensitive-State Consistency — **1 / 5**
*Strength:* Recognizes shared-phone risk (`no localStorage` for sensitive items) and `user_id`-scoped outbox.
*Exact Trace Bugs Found:*
- **Bug 3.1 (Volatile-only vs Offline-Outbox architectural contradiction):** §6 mandates sensitive answers (`ACT-ALC-01/02`, `MOOD-PHQ-01/GAD-01`, `ACT-TOB-02`, `GATE-PREG-01/ALC-01`, `SIGN` 30–35) stay in volatile RAM only and **never touch outbox disk**, while §7.3 relies on an offline outbox. Submitting `B1` (`ACT-MED`, `PAIN`, + `ACT-ALC-01/02`) offline puts non-sensitive answers in the outbox and leaves sensitive answers in RAM. If the OS/user closes the PWA tab offline (guaranteed on Myanmar Xiaomi/Oppo/Vivo aggressive memory savers), **sensitive answers vanish silently while the outbox later submits a partial `B1` payload** that the server cannot distinguish from intentional skips.
- **Bug 3.2 (Day `T-1` offline outbox + Day `T` online submit out-of-order corruption):** User submits Day `T-1` offline (queued in outbox with `B1` + rotating item #2). Next day (`T`), user opens app online before outbox flushes (or in parallel with `GET /api/check-in/today`): server serves **`B1` and rotating item #2 a second time** using Day `T-2`'s prefill. When Day `T-1` outbox flushes *after* Day `T` submits, `health_reports(T)` was computed without `T-1` in the 30-day rolling baseline/yesterday delta, `T-1` inserts behind `T` without triggering recompute of `T`, and `user_open_signs` from `T-1` overwrites `T`.
- **Bug 3.3 (Tab-kill / `401` / `tel:192` helpline RAM wipe):** Any `401` during Submit triggers `axios.js`'s hard redirect to `/login` (`CLAUDE.md`), wiping volatile React state before the user can even retry or see an error. Worse, tapping the `OQ02` helpline / Telegram link from the `MOOD-*` stealth card switches apps on Android and risks OS tab eviction, erasing the entire in-progress check-in.
- **Bug 3.4 (Shared-browser cross-account writes):** Switching accounts via Google OAuth (`/auth/google/done`, `CLAUDE.md`) or bookmarking `/login` overwrites `localStorage["token"]` **without hitting the Logout handler**: either User A's queued offline outbox is wiped on login (data loss) or replayed under User B's token. Even worse, **2 open tabs on a shared browser**: User B logs in on Tab 2 (`localStorage["token"] = B`), then someone hits Submit on stale Tab 1 (holding User A's React memory state, *including sensitive answers*): Axios attaches **User B's token** to **User A's answers** and writes them directly to User B's DB rows. Additionally, post-submit `Update today's answers` / `GET /api/check-in/today` pre-fills re-expose earlier sensitive answers on the shared phone.

### 4) `user_open_signs` State-Transition Soundness — **2 / 5**
*Strength:* Clinical safety guards on `[ Still there ]` duration re-check before backoff and transient urgent alarm warnings on `[ It went away ✓ ]`.
*Exact Trace Bugs Found:*
- **Bug 4.1 (`SIGN-FEVER-01` defervescence impossible state):** §4.1 requires `SIGN-FEVER-01` daily while febrile **+ 3 consecutive days after fever resolves**. Yet Step 1 gives `[ It went away ✓ ]` (`resolved`), and `user_open_signs.status` (§7.1) only has `active | resolved | doctor_reviewed | backed_off`. When the patient's fever breaks and they naturally tap `[ It went away ✓ ]`, either `status` becomes `resolved` (**killing the 3-day dengue plasma-leakage watch on Day 1 afebrile**) or it stays `active` (confusingly re-asking if fever is still there).
- **Bug 4.2 (Same-day edit destroys/hides `user_open_signs` transitions):** `user_open_signs` stores mutable `status`, `follow_up_count`, `next_due_date` in-place with no daily transition snapshot. Tapping `[ It went away ✓ ]` at 8 AM sets `status = resolved` -> at 8 PM `"Update today's answers"` queries active/due signs, so **the sign has vanished and cannot be corrected if fever/symptoms returned or it was a mis-tap**. Conversely, tapping `[ Still there ]` at 8 AM increments `follow_up_count` and shifts `next_due_date` forward — switching to `[ Already saw a doctor ]` at 8 PM leaves corrupted counters unless prior state was snapshotted.
- **Bug 4.3 (`[ Already saw a doctor ]` kills `SIGN-FEVER-01` & collides with `SIGN-SCREEN-01` re-entry):** Tapping `[ Already saw a doctor ]` pauses follow-up unconditionally (even for `SIGN-FEVER-01` dengue defervescence). Furthermore, §7.1 lacks `episode_id` / `opened_at` and specifies no uniqueness on `(user_id, question_code)`. When a future `SIGN-SCREEN-01` sweep re-triggers `SIGN-COUGH-01` after `doctor_reviewed` or `backed_off`, it either resurrects the stale `follow_up_count = 3` (skipping early follow-ups on a brand-new episode) or inserts duplicate `active` rows.
- **Bug 4.4 (Transient urgent `[ It went away ✓ ]` limbo & `[ Still there ]` abandonment):** For transient TIA/chest pain/postmenopausal bleed, spec mandates showing `"Still see a doctor promptly"` when tapping `[ It went away ✓ ]`, but never defines whether `status` transitions to `resolved` (no check that they saw a doctor) or stays `active` (infinite nag loop). Also, if `[ Still there ]` triggers an urgent parent escalation at `follow_up_count = 3`, `never suppresses urgent red flags` contradicts `backed_off`, leaving `next_due_date` undefined.

---

## 2. Top 3 State-Machine / Edge-Case Bugs Missed in the Spec

1. **The Volatile-Memory vs Offline-Outbox Deadlock (Silent Sensitive Data Loss + Cross-Account Tab Poisoning):** You cannot simultaneously keep sensitive answers strictly out of disk/outbox AND support offline check-in queuing in a PWA whose tabs are routinely killed by Myanmar Android OEMs. Combined with single-key `localStorage["token"]` in `axios.js` and no `payload.user_id === Auth::id()` server check, offline/shared-browser usage deterministically drops sensitive answers or writes User A's answers into User B's account.
2. **Unachievable `≤ 12` Card Invariant & `B3`/`Part C` Starvation Loop for `≤ 2×/Week` Users:** `Part A + Step 1` reaches `10–15` cards before `Part B` (`3–6` cards) is added, forcing an unresolvable choice between breaking `≤ 12`, splitting `B1/B2` across days (violating the spec's core anti-`F++` thesis), or starving `Part B`. Meanwhile `B2 > B1 > Part C (≥21d) > B3` mathematically starves `B3` and `Part C` forever for anyone checking in ≤2 days/week.
3. **`user_open_signs` Missing `defervescence_watch` State & In-Place Mutation Breaking Same-Day Edits:** `SIGN-FEVER-01`'s 3-day afebrile watch cannot be represented in `{active, resolved, doctor_reviewed, backed_off}` when users tap `[ It went away ✓ ]`, and mutating `user_open_signs` in place (plus non-unique `DATETIME`-indexed `user_answers`) makes 8 AM → 8 PM reversibility impossible.

---

## 3. Worst Deterministic Reproduction / Corruption Bug

**Repro: Shared Phone Two-Tab / Google OAuth Token Swap + Offline Partial-Payload Replay + Async Job Race**
*(Or even simpler, single-user deterministic DB corruption on `user_answers` + `health_reports`)*:

1. **Deterministic Single-User Corruption (`11:55 PM` + Same-Day Edit + Offline Volatile Drop):**
   - User opens daily check-in offline at `23:55` (`UTC+6:30`) on a `B1` day (`ACT-ALC-01/02` included), completes all cards, taps **Submit** at `00:03`.
   - Non-sensitive answers queue in outbox (`sensitive ACT-ALC-01/02` stay only in RAM). User locks phone; Xiaomi MIUI kills the PWA tab overnight.
   - At `08:00 AM`, user opens app online: `GET /api/check-in/today` sees no report for `Dec 4`, starts `Dec 4` check-in (`B1` again!). Outbox flushes `Dec 3` in parallel **missing `ACT-ALC-01/02`** (permanently recorded as omitted/unanswered for `B1`), while `Dec 4` is scored against `Dec 2` instead of `Dec 3` (if `Dec 4` lands before `Dec 3`'s queued `GenerateDailyHealthReportJob` finishes, or vice versa).
2. **Worst Cross-User Data Corruption (2-Tab Shared Browser):**
   - Husband (User A) opens `/questions` in Tab 1 (volatile state + `Part A`/`GATE-*` loaded).
   - Wife (User B) logs in via Google OAuth in Tab 2 (`localStorage["token"]` overwritten with User B's Sanctum token).
   - Tab 1 taps Submit → `axios.js` attaches **User B's token** to **User A's answers** (`ACT-TOB-01`, `ACT-ALC-01`, etc.) → backend trusts `Auth::id()` and permanently writes User A's daily report and `user_open_signs` into User B's profile.

---

## 4. Two Concrete State-Machine Fixes / Alternative Patterns to Harden the Design

### Fix 1: **Immutable Client-Assigned `check_in_date` + `check_in_sessions` Ledger + Event-Sourced `user_open_signs`**
1. **Explicit Local-Date & Session Envelope:** Every `GET /api/check-in/today?client_date=YYYY-MM-DD&tz_offset=+06:30` issues `session_token`, `target_user_id`, `locked_question_ids[]`, and `revision`. Key daily `user_answers` by `UNIQUE (health_report_id, question_id)`. Same-day edits bump `health_reports.revision` in a DB transaction, atomically replace `user_answers` for that `health_report_id`, and `GenerateDailyHealthReportJob` aborts if `$jobRevision !== $report->revision`. Grace midnight window: `00:00–02:00` counts toward `yesterday` only if opened before midnight and `yesterday` has no report. Reject `expected_user_id !== Auth::id()` with `409 Conflict`.
2. **Event-Sourced / Explicit-Substate `user_open_signs`:** Use `{active, defervescence_watch, doctor_paused, resolved, backed_off}` + `episode_id`, `defervescence_days_done` (`0..3`), `last_action_date`, and `previous_snapshot JSON`. `SIGN-FEVER-01` transitions `active → defervescence_watch` (`days_done 0..3`) before resolving.

### Fix 2: **Unified Deficit-Score Scheduler + Hard Card-Budget Allocator + Encrypted Ephemeral Outbox**
1. **Hard `Part A` cap (`≤ 8` cards) + Deficit-Age Preemption:** Combine `ACT-TOB-01` & `ACT-BETEL-01` chips when both apply, expire `ACT-CAF-01` cleanly back to `B3`, replace the rotating `Part A` slot with `ACT-HEAT-02` on hot days instead of `+1`, and schedule checkpoints by `staleness_ratio = days_since_last_answered / target_cadence_days + clinical_boost (+1.0)` so `B3` & `Part C` naturally outrank fresh `B1/B2` by Week 3 on `2×/wk` users. If `Step 1` drills consume `> 4` cards, defer `Part B/C` intact (`never split B1/B2`).
2. **Consistent Offline Contract:** Either explicitly mark offline stealth cards `answer_status = 'deferred_offline'` (deferring until online rather than silently dropping them) OR encrypt sensitive outbox entries in IndexedDB with an in-memory WebCrypto key cleared on logout/account switch, draining outbox FIFO *before* `GET /api/check-in/today` renders Day `T`.
````

---

#### R5 Judge 7 — Multimorbid 30-Day Simulator

````markdown
### Multimorbid 30-Day Trace Review (`Option CF+` Spec Simulation)

**Simulated Patient ("U Ba"):** 58-year-old male in Myanmar (15 active organs; Uterus N/A — note for 58F, `GATE-PREG-01` is skipped at 55+ and Prostate is N/A).
- **Profile:** Type 2 Diabetes (on tablets, has home meter) + Hypertension (on BP meds, has home cuff via `GATE-BPDEV-01=1`) + Heart Failure + daily meds + occasional NSAIDs (Weeks 2 & 4) + `"now"` smoking (cheroots/cigarettes) + `"now"` betel quid + `"now"` alcohol + poor sleep (insomnia signs on `ACT-SLEEP-02`) + hot outdoor work (every work day `ACT-HEAT-01` opt 3 = `1–3h`).
- **Adherence Pattern:** Daily Days 1–9, then realistic Myanmar `5/7` Grace Streak (`missed Days 10–11`, `missed Days 18–20`, `missed Day 26`), plus 2 mild symptom episodes (`SIGN-SWELL-01` mild ankle swelling on Day 14; `SIGN-SUGAR-02` 1 mild hypo on Day 21).
- **Counting convention:** `Parent` = base question cards; `+F/U` = conditional follow-up cards/sub-questions triggered by the bank's exact rules (`check-in-questions.md`). Transition banners/stealth gates are noted separately in brackets.

---

### 1. Concrete Day 1–14 + Week 3–4 Trace (Actual Card Counts)

| Day | Step 1 (Safety) | `GATE` / `Part B` / `Part C` | `Part A` (Core + Spot + Cond.) | **Raw Cards (`Parent` / `With F/U`)** | **What happens under `≤ 12` cap?** |
|---|---|---|---|---|---|
| **Day 1** *(Mon)* | 1-tap gate (`1`) | `GATE-MED-01` (`1`+med-list `1`) + `GATE-DIAB-01` (`1`+`2` f/u) | 7 core (`+1` `MOVE-01` f/u) + `FOOD-02` (`1+1`) + `HEAT-01` (`1+2`) + `HEAT-02` (`1`) = `10` (`+4`) | **14** (**20** w/ f/u) | **OVERFLOW (+2 to +8):** Trio Gates + `Part A` already breach `≤ 12`. |
| **Day 2** *(Tue)* | 1-tap gate (`1`) | `GATE-TOB-01` (`1`) + `GATE-BETEL-01` (`1`) + **`B2-lite`** (`TREND-BP-01` `2` + `Part D` `1` + `TREND-SUGAR-01` `2` + `TREND-WEIGHT-01` `1`) | 7 core (`+1` `MOVE-01`) + `SIT-01` (`1`) + `TOB-01` (`1`) + `BETEL-01` (`1+1`) + `HEAT-01` (`1+2`) = `12` (`+4`) | **21** (**26** w/ f/u) | **SEVERE OVERFLOW (+9 to +14):** `B2-lite` collides with `GATE-TOB/BETEL` + `Part A`. |
| **Day 3** *(Wed)* | 1-tap gate (`1`) | `GATE-ALC-01` (`1` [+stealth]) + `GATE-BPDEV-01` (`1`) | 7 core (`+1`) + `HYG-01` (`1`) + `TOB-01` (`1`) + `BETEL-01` (`1+1`) + `HEAT-01` (`1+2`) = `12` (`+4`) | **15** (**19** w/ f/u) | **OVERFLOW (+3 to +7):** Even with only 2 Gates, `Part A` alone is 12+4. |
| **Day 4** *(Thu — **`B1`**)* | 1-tap gate (`1`) | **`B1`:** `MED-01` (`1`, missed 1d→`+1`), `PAIN-01` (`1`), `PAIN-02` (`1`), `MOVE-02` (`1`), `TOB-03` (`1`), `ALC-01` (`1`) + `ALC-02` (`1`, 6-row matrix) [+banner +stealth] = `7` (`+1`) | 7 core (`+1`) + `HYG-02` (`1+1` fluoride) + `TOB-01` (`1`) + `BETEL-01` (`1+1`) + `HEAT-01` (`1+2`) = `12` (`+5`) | **20** (**26** w/ f/u) | **BROKEN CAP:** `Step 1 + Part A` alone = **13 (18 w/ f/u)**! Strict `≤12` truncates ALL non-protected `B1` (`MOVE-02`, `TOB-03`, `ALC-01/02`) indefinitely. |
| **Day 5** *(Fri — **`B3`**)* | 1-tap gate (`1`) | **`B3`:** `FOOD-06` (`1`), `FOOD-07` (`1`), `FOOD-04` (`1`), `CAF-01` (`1`) [+banner] = `4` | 7 core (`+1`) + `SLEEP-02` (`1`, poor sleep → turns on **daily `CAF-01`**!) + `TOB-01` (`1`) + `BETEL-01` (`1+1`) + `HEAT-01` (`1+2`) = `12` (`+4`) | **17** (**21** w/ f/u) | **PERMANENT BASELINE BREACH:** Starting tomorrow, daily `CAF-01` makes `Step 1 + Part A` **≥14 parent cards (17–19 w/ f/u)** EVERY day! |
| **Day 6** *(Sat — Light)* | 1-tap gate (`1`) | `0` *(or Day 8–10 `Part C`)* | 7 core (`+1`) + `FOOD-02` (`1+1`) + `TOB-01` (`1`) + `BETEL-01` (`1+1`) + `HEAT-01` (`1+2`) + `CAF-01` (`1`) = `13` (`+5`) | **14** (**19** w/ f/u) | **LIGHT DAY ALREADY >12:** Zero `Part B/C` due, yet 14–19 cards. |
| **Day 7** *(Sun — **`B2`**)* | `SIGN-SCREEN-01` (`1` [+private panel]) | **`B2`:** `TREND-BP-01` (`2`, high ≥135/85→`+1` symptom check), `TREND-SUGAR-01` (`2`, high→`+1` Part C), `SIGN-SUGAR-02` (`1`), `TREND-WEIGHT-01` (`1`, weight up→`+1` HF sudden check) [+banner] = `6` (`+3`) | 7 core (`+1`) + `SIT-01` (`1`) + `TOB-01` (`1`) + `BETEL-01` (`1+1`) + `HEAT-01` (`1+2`) + `CAF-01` (`1`) = `13` (`+4`) | **20** (**27** w/ f/u) | **WORST WEEK 1 COLLISION:** Even ignoring `Part A` f/u, `B2` + `Part A` = 20–27 cards. |
| **Day 8** *(Mon — **`Part C`**)* | 1-tap gate (`1`) | **`Part C` (initial):** `TREND-WAIST-01` (`1`) + `ACT-SLEEP-03` (`1`) [+banner] = `2` | 7 core (`+1`) + `HYG-01` (`1`) + `TOB-01` (`1`) + `BETEL-01` (`1+1`) + `HEAT-01` (`1+2`) + **`HEAT-02`** (`1`) + `CAF-01` (`1`) = `14` (`+4`) | **17** (**21** w/ f/u) | **STARVED:** Strict `≤12` leaves 0 slots for `Part C`; `TREND-SUGAR-02` (HbA1c) has no Day 8–10 baseline rule at all. |
| **Day 9** *(Tue — **`Part C`**)* | 1-tap gate (`1`) | **`Part C`:** `ACT-TOB-02` (`1` [+stealth]) = `1` | 7 core (`+1`) + `HYG-02` (`1`+0) + `TOB-01` (`1`) + `BETEL-01` (`1+1`) + `HEAT-01` (`1+2`) + `CAF-01` (`1`) = `13` (`+4`) | **15** (**19** w/ f/u) | `Part C` `ACT-TOB-02` fires, but `MOOD-*` hasn't run once yet (waits until Day 14!). |
| **Days 10–11** | *Missed* | — | — | **0** | Grace Streak: `5/7` active days. |
| **Day 12** *(Sat — **`B1`**)* | 1-tap gate (`1`) | **`B1` (`7d` after D4, +NSAIDs=3d, +Paracetamol=1d→`+1` cold/flu):** `8` (`+1`) | `Part A` (`13` + `4` f/u = `17`, `SLEEP-02`) | **22** (**27** w/ f/u) | `B1` (`B1 > B3`) pushes **`B3` (`due D12`)** to Day 13. |
| **Day 13** *(Sun — **`B3`**)* | 1-tap gate (`1`) | **`B3`:** `FOOD-06`, `FOOD-07`, `FOOD-04` (`CAF-01` already daily!) = `3` | `Part A` (`13` + `5` f/u = `18`, `FOOD-02`) | **17** (**22** w/ f/u) | `B3` runs 1 day late; `ACT-FOOD-04` asks `"Today"` inside `"Past 7 Days"` banner. |
| **Day 14** *(Mon — **`B2`**)* | `SIGN-SCREEN-01` (`1`) + ticks opt 21 swelling → **`SIGN-SWELL-01`** (`1` + leg clot `(a)` `1` + rapid weight `(b)` `1`) = `4` | **`B2`:** `TREND-BP-01` (`2`), `TREND-SUGAR-01` (`2`), `SIGN-SUGAR-02` (`1`), `TREND-WEIGHT-01` (`1`) = `6` | `Part A` (`13` + `4` f/u = `17`, `SIT-01`) | **23** (**28** w/ f/u) | **MAX OVERLOAD:** Ankle swelling in Step 1 + `B2` + `Part A` = **28 cards**! Creates `user_open_signs` (`SIGN-SWELL-01`, weekly). |
| **Weeks 3–4 (Days 15–30)** | | | | | |
| **Day 15** *(Light — **`Part C`**)* | 1-tap gate (`1`) | **`Part C` (`MOOD` ≥14d):** `MOOD-PHQ-01` (2 items) + `MOOD-GAD-01` (2 items) [+stealth + `OQ02` card] = `2` (`4` items) | `Part A` (`14` + `4` f/u = `18`, `HYG-01` + `HEAT-02`) | **17** (**23** w/ f/u) | `MOOD-*` finally asks on Day 15 (1st time in 15 days!). |
| **Days 16–17** *(Light)* | `1` | `0` | `Part A` (`13` + `4` f/u) | **14** (**18** w/ f/u) | Still >12 cards even on empty days. |
| **Days 18–20** | *Missed (3d)* | `B1` (`D19`) & `B3` (`D20`) become overdue | — | **0** | Reminder auto-pauses after 3 missed days (§4.6). |
| **Day 21** *(Return — **`B2`**)* | `1` + open sign `SIGN-SWELL-01` due (`1` + `1` Still there) = `3` | **`B2` (`B2 > B1 > B3`):** `BP` (`2` + `Part D`?), `SUGAR-01` (`2`), `SUGAR-02` (`1`, reports 1 mild hypo), `WEIGHT-01` (`1`) = `6` | `Part A` (`13` + `4` f/u) | **20** (**27** w/ f/u) | Priority `B2` pushes `B1` to D22 and `B3` to D23. |
| **Day 22** *(**`B1`**)* | `1` | **`B1`:** `MED-01` (`1`), `PAIN-01` (`1`), `PAIN-02` (`1`), `MOVE-02` (`1`), `TOB-03` (`1`), `ALC-01/02` (`2`) = `7` | `Part A` (`14` + `4` f/u, incl. `HEAT-02`) | **22** (**26** w/ f/u) | `B1` slipped to 10-day interval (D12→D22). |
| **Day 23** *(**`B3`**)* | `1` | **`B3`:** `FOOD-06`, `FOOD-07`, `FOOD-04` = `3` | `Part A` (`13` + `5` f/u, `FOOD-02`) | **17** (**22** w/ f/u) | `B3` slipped to 10-day interval (D13→D23). |
| **Days 24–25, 27** *(Light)* | `1` | `0` (`Part C` items not yet 30d/14d due) | `Part A` (`13` + `4` f/u) | **14** (**18** w/ f/u) | Daily `CAF-01` + `HEAT` + `TOB` + `BETEL` keep baseline ≥14–18. |
| **Day 28** *(**`B2`**)* | `SIGN-SCREEN-01` (`1`) + open sign (`1`) = `2` | **`B2`:** `6`–`7` | `Part A` (`13` + `4` f/u) | **21** (**26** w/ f/u) | **4th weekly `B2` wall.** |
| **Day 29** *(**`B1`**)* | `1` | **`B1` (with NSAIDs + ALC):** `7`–`8` | `Part A` (`14` + `4` f/u, incl. `HEAT-02`) | **22** (**27** w/ f/u) | `B1` fires cleanly, **blocking Day 29 `MOOD-*` (`14d` from D15)**! |
| **Day 30** *(**`B3`**)* | `1` | **`B3` (`due D30` > `Part C` unless `Part C ≥21d`):** `3` | `Part A` (`13` + `4` f/u) | **17** (**21** w/ f/u) | **`Part C` (`MOOD-*` `14d`, `TOB-02` `30d`, `SLEEP-03` `22d` since D8) ALL miss Day 30** because `B2` (D28), `B1` (D29), `B3` (D30) occupy Days 28–30 (`Part C` only preempts `B3` at `≥21d`, not `14d`!). |

---

### 2. Scores (`/20` Total)

1. **Card-count truth: `1 / 5`**
   - The `≤ 12` hard ceiling **fails on 25/25 active days** in this 30-day trace (`14–23` parent cards; `18–28` including conditional follow-ups). Even on **zero-Part-B / zero-Part-C light days**, `Step 1 + Part A` hits **13–14 parent cards (18–19 w/ f/u)** once `ACT-SLEEP-02` activates daily `ACT-CAF-01`. And if the `≤ 12` cap is strictly enforced by truncating deferrable items, `Part A` leaves **0 slots**, starving every non-protected `Part B` and `Part C` item forever.
2. **Cadence balance: `2 / 5`**
   - Splitting weekly load into `B1/B2/B3` and adding `Part C ≥21d` preemption helps on paper, **but**: (a) `5/7` adherence + missed-day recovery (`D10–11`, `D18–20`) pushes `B1` & `B3` out to 10-day gaps and lets `B2/B1/B3` lock out `MOOD-*` (`14d`) on Days 28–30 (`≥21d` preemption doesn't protect a 14-day biweekly cadence); (b) `TREND-SUGAR-02` (HbA1c) has no Day 8–10 baseline rule (unlike `WAIST`/`WEIGHT`) so a diabetic's HbA1c sits unasked for 180d unless added manually; (c) `TREND-BP-01 Part D` (`"past month"` dizziness for T2DM) is attached to a weekly `B2` question without a 30d gate; (d) `ACT-FOOD-04` (`"Today"` in bank) is placed inside `"Past 7 Days"` `B3`.
3. **Combined burden of inline sub-questions: `2 / 5`**
   - Card count masks heavy multi-row/multi-part interactions: `ACT-HEAT-01` adds **2 inline follow-ups every hot outdoor day** (water bottle + pee color); `ACT-BETEL-01` adds **+1 follow-up every day** (`tobacco in quid`); `ACT-MOVE-01` adds **+1 daily** (`≥10 min`); `ACT-DRINK-02` (8-row drink chips), `ACT-TOB-01` (4-row stepper), and `ACT-ALC-02` (6-row beverage matrix behind a stealth gate) multiply taps per card; and on `B2` + symptom days (`Day 14`), `SIGN-SWELL-01` + `BP` + `SUGAR` + `WEIGHT` sub-drills stack into a **6–8+ minute** session for a 58yo.
4. **30-day sustainability & organ completeness (`16 organs`): `2 / 5`**
   - **Completeness:** `13/15` applicable male organs get solid habit/trend data *only if* `B1/B2/B3` aren't starved (`Muscles` depends solely on truncatable `ACT-MOVE-02`; `Skin` drops to 0 habits in non-hot seasons; `Liver` depends on `B1`). **Prostate** (58M) and **Uterus** (58F non-smoker) are **100% symptom-only** (`zero` daily/weekly habit inputs), and **Mouth/Gums** — critical for a `"now"` tobacco + betel chewer — is absent from the 16-organ model.
   - **Sustainability:** Facing 18–28 cards on Days 1–7 (`26` on Day 2, `27` on Day 7) and 17–28 cards in Weeks 2–4 makes Week-2 abandonment likely for an older chronic-care adult.

**Total Score: `7 / 20`** (`1 + 2 + 2 + 2`)

---

### 3. Top 3 Simulation Breaks (Rule Collisions & `≤ 12` Overflows)

1. **`Part A` Conditional Cascade Exhausts the `≤ 12` Budget Before `Part B/C` Even Begin (`13–19` Cards on Light Days)**
   - Spec §4.2 quotes `Part A` as `"7–10 Cards/Day"`, which assumes no tobacco, no betel, indoor air-con, and good sleep. For this profile (`7 core + 1 spot + TOB-01 + BETEL-01 + HEAT-01 + CAF-01 + Step 1` = `13` parent cards, plus `MOVE-01` f/u `+1`, `BETEL-01` f/u `+1`, `HEAT-01 a/b` `+2`, `FOOD-02` f/u `+1`, `HEAT-02` `+1` = **17–19 cards**), `Part A` cannot be deferred onto `"a separate light day"` because its time window is strictly `"Today"`. Thus the `≤ 12` ceiling either **fails every day** or **permanently starves `B1`, `B2`, `B3`, and `Part C`**.
2. **`B2` Chronic-Care Stacking + `Day 2` `B2-lite` Collision (`21–28` Cards)**
   - Multimorbid DM + HTN + HF activates **every** `B2` module simultaneously (`SIGN-SCREEN-01` + `TREND-BP-01` [incl. `Part D` + high-BP check] + `TREND-SUGAR-01` [incl. `Part C`] + `SIGN-SUGAR-02` + `TREND-WEIGHT-01` [HF weekly + sudden-gain check]) = `7–11` cards on top of `Part A` (`13–18`). Worse, `Day 2` stacks `B2-lite` onto `GATE-TOB-01` + `GATE-BETEL-01` + `Part A` (`21–26` cards), and `B1` (`MED-01` + `PAIN-01` + `PAIN-02` + `MOVE-02` + `TOB-03` + `ALC-01/02`) hits `7–9` cards instead of the spec's `~3–6`, creating `20–27` card days.
3. **Biweekly `MOOD-*` Lockout & Unmapped Spec-vs-Bank Conflicts**
   - `Part C` only preempts `B3` at **`≥21` days** (`§4.4`), so when `5/7` adherence shifts `B2/B1/B3` onto Days 28–30, `MOOD-PHQ-01 + MOOD-GAD-01` (which is `14d` biweekly and cannot share a day with `ACT-TOB-02`) gets locked out past Day 30. Meanwhile, `ACT-FOOD-04` (`"Today"` wording in bank) sits inside `"Past 7 Days"` `B3`, `TREND-BP-01 Part D` (`"past month"`) has no 30d gate inside weekly `B2`, and `TREND-SUGAR-02` (HbA1c) has no Day 8–10 initial baseline trigger.

---

### 4. Two Fresh Structural Ideas (Keep Multimorbid Users `≤ 12` Cards Without Dropping Vital Checks)

1. **Idea 1 — `"Steady-State Batch Confirm + 2-Slot Conditional Part A Cap"` (Shrinks `Part A` from `13–18` to `6–8` Cards):**
   - **Steady Habit Bundle (`1` card instead of `3–4`):** Combine `ACT-SLEEP-01` + `"now"` `ACT-TOB-01` + `"now"` `ACT-BETEL-01` (remembering tobacco-in-quid unless changed!) + `ACT-CAF-01` into **one pre-filled `"Yesterday's Routine"` card** (`[ ✓ Same as usual yesterday ]` / `[ ✏️ Adjust one ]`). Only changed items expand!
   - **Gate `ACT-HEAT-01` Follow-ups & 1× Profile Facts:** Trigger `ACT-HEAT-01a/b` (water bottle + pee color) **only on `≥1h` heavy heat (`opt 3–4`) AND at most 2×/week** (instead of every `<1h` opt 2 day), and store `ACT-FOOD-02` rice type (white/brown) & `ACT-HYG-02` fluoride as **90-day preference facts** instead of recurring follow-up cards.
   - **Result:** `Step 1` (`1`) + `Part A` (`6–7`) = **`7–8` cards max**, guaranteeing **`4–5` clean daily slots** inside the `≤ 12` ceiling for `Part B`/`Part C`.

2. **Idea 2 — `"Split B2 into B2-BP/Weight & B2-Sugar + 14-Day Part C Preemption"` (Eliminates the `B2` Multimorbid Spike & `MOOD-*` Lockout):**
   - **Condition-Aware `B2` Split:** When a user has **≥2 chronic conditions** (e.g., DM + HTN/HF), split `B2` into two 2–3 card micro-checkpoints on separate days: **`B2a` (`TREND-BP-01` + HF `TREND-WEIGHT-01`, `2–3` cards)** and **`B2b` (`TREND-SUGAR-01` + `SIGN-SUGAR-02`, `2–3` cards)**, while `SIGN-SCREEN-01` stays on Day 7/14/21/28 in Step 1 (with `TREND-BP-01 Part D` explicitly gated to `30d`). Also **skip `B2-lite` on Day 2** if `B2a`/`B2b` start on Days 2 and 3 *after* `GATE-*` finishes on Day 1–2.
   - **Separate `Part C` Preemption Thresholds:** Preempt `B3` at **`≥16` days** for `MOOD-*` (protecting its 14-day cadence) and **`≥21` days** for `30d/90d/180d` `Part C` (explicitly adding `TREND-SUGAR-02` HbA1c if missing in profile on Day 8–10).
   - **Result:** Even a Diabetes + HTN + HF + Smoker + Betel + Alcohol + Poor Sleep + Hot Outdoors user stays at **`9–12` cards EVERY day for all 30 days**, with **zero starved organs or checkpoints** and **full `≤ 12`-card truth**.
````
