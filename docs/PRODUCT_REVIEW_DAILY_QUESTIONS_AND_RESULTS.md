# Product review: daily questions and organ results

Date: 2026-11-24. Scope: the 62 daily habit questions (`organ-track-be/database/seeders/data/questions.json`, `category_type = Daily`, ids 174–235), their 231 options, the daily AI prompt (`app/Prompts/DailyHealthReportPrompt.php`), the scoring job (`app/Jobs/GenerateDailyHealthReportJob.php`), and real stored results in the dev DB (4 reports, 2026-11-21 → 24).

This review only covers usefulness and impact on people's health. It is not a security review. Everything marked **verified** was checked in the code, seed data or dev DB. Everything else is a judgement.

Status of the earlier audit items is at the end.

---

## 0. The goal this review measures against

Owner's goal (2026-11-24, also in `PROJECT_OVERVIEW.md`): **small daily habits and ignored small signs add up over years into serious disease.** Help everyone, mainly in Myanmar, notice their health every day and act early.

What this means for the design:

1. **Show accumulation, not only today.** One drink looks harmless. "Drank on 14 of the last 30 days, about 40 drinks" does not. Every risky habit needs a running count (week / month / year), shown next to the organs it affects.
2. **Two time scales.** *Today's effect* (what today's answers did, ↑/↓ per organ) gives instant feedback. The *organ habit score* comes from the **last 30 days, recent days weighted more**, so it reflects the build-up. Show "Building" for the first 7 days. This replaces the 7-day window in 4.2.
3. **Small signs that keep coming back.** A mild symptom once is nothing. The same mild symptom for weeks can matter (for example indigestion or heartburn most days for 2+ weeks, a cough for 3+ weeks, unexplained weight loss). Fixed rules should watch for repeats and say "please see a doctor about this", in addition to the one-day red flags.
4. **Only true links.** The idea only works if users believe it, so every habit→organ link in the app must be evidence-based and clinician-checked. (The owner's examples of alcohol, spicy food and sitting were only there to explain the idea.)
5. **Honest, calm wording.** "Raises the risk of…", never "you will get…". Fear makes people quit. Progress keeps them coming back.
6. **Early-warning signs are a core feature, equal to habits** (owner, 2026-11-25). Many serious diseases give small, often painless signs long before they become serious, and people don't know these signs matter. The app should detect them. See section 7.
7. **Later idea: family.** The owner's motivation is loved ones suffering. An optional "share my weekly summary with a family member" could help older users. Park this until the core works.

---

## 1. Verdict

Keep the idea. Daily habit check-ins that show "how my habits affect my organs" can change behaviour, and the organ picture is a strong hook.

The current questions and results don't deliver it yet:

- **The questions** read like a brainstormed list, not an instrument. Many are vague ("a lot"), several are broken, nine overlap on sleep and nine on mood, five are about housekeeping, and the biggest risk habits for people in Myanmar (betel quid, smoking amount, sweet tea, rice portions, salt from fish paste) are missing or hidden.
- **The results** are 15 AI rewrites of the same answers. Each gets a number that drifts ±1 around 75. The Good/Moderate label flips on that drift, and dozens of generic recommendations come out that nobody will act on.

**The core problem:** we ask about *habits*, then present the result as *organ health*. We can't measure organ health from habits. We can only measure how healthy the habits are for that organ. The product should say that honestly and do it well.

---

## 2. Daily questions: findings

### 2.1 Structural problems (affect every question) — verified

| # | Problem | Evidence | Why it matters |
|---|---|---|---|
| Q1 | No answer carries meaning in the data | All 231 options `score = 0`; 0 of 62 questions has an `organ_id` | Only the AI decides what an answer means. Same answers can give different results. Nothing can be explained. |
| Q2 | Everything is single-choice | `question_type` is `single` for all 62 | #226 "Which physical symptoms…": a user with headache **and** chest tightness can report only one. #186: someone who drank **and** smoked can report only one. #200 needs "All of the above" because it can't take more than one answer. |
| Q3 | No conditional questions | No show-if logic for the daily list (only the health profile has `showIf`) | #187 "How much did you use that substance?" is asked of everyone, even after "No" on #186. Women not on their period still see #216. |
| Q4 | Too many questions | Men 59, women 61, every day | About 8–12 minutes a day. People tire, tap randomly, then quit, and random taps poison every score. |
| Q5 | Answer order changes direction | #175–179 go bad→good ("A lot … No"), #217 goes bad→good, #227/#230 go good→bad | Older users tap the same position out of habit and give the opposite answer to the one they meant. |
| Q6 | Vague amounts | "A lot / moderate / a little" in #175–179, #207, #209, #212 | One person's "a little" is another's "a lot". Answers can't be compared between users or between days. |
| Q7 | Daily questions about things that don't change daily | #182 "Have you **ever** noticed…", #185 chemicals at work, #204 drinking water safety, #184 "Only on workdays" | Asking the same fixed fact every day adds time and no information. These belong in the health profile or a weekly check. |

### 2.2 Question-by-question — verified text, judgement on value

**Broken or wrong (fix or remove):**

- **#194** "Did you get *less than* 30 minutes of physical activity today?" is a double negative. "Yes" means little activity. "I didn't do any physical activity" overlaps with "Yes". Older users will get it wrong. → Ask "How many minutes did you walk briskly or exercise today?" with bands.
- **#200** "How did you wash your hands today?" The option "Less than 1 hour" is meaningless (a data error), and the question needs several answers. → Ask a multi-select "When did you wash hands with soap today?" (before eating / after toilet / after coming home).
- **#186** "Have you taken any recreational drugs today?" Alcohol and tobacco are listed as "drugs", so people who drink or smoke may answer "No" to avoid the label. Smoking, the biggest single risk for heart, lungs and blood vessels, is hidden in this one question with no amount. → Separate tobacco/betel and alcohol questions with counts.
- **#187** is asked even after "No". Its "No" option sits last, after "To the point of intoxication".
- **#226** is a single choice, so a red flag ("Chest tightness") can be hidden by choosing "Headache".
- **#234** Blood pressure bands mix the top and bottom numbers. 125/85 fits no band. Most people don't measure daily, so the default answer is "I don't know". A crisis band (≥180/120) is missing. → Optional number entry, weekly or whenever measured, with red-flag thresholds.
- **#192** Unbearable abdominal pain is a red-flag question buried in a habit list with no response. Options are out of order (No / Yes, currently / mild).
- **#182** "It is currently this color" (pale stool) is a warning sign for bile-duct blockage. It goes to the AI with no fixed response. It also has a typo ("yoou").
- **#205** Sunscreen has no "I did not go out in the sun" option and no **thanaka**, the everyday sun protection in Myanmar.
- **Typos:** #182 "yoou", #184 "daysitting", #218 "How stress did you feel".
- **#211** "Did you sit with the right position?" Nobody knows what "right" means.

**Low value as a daily question (move to weekly or remove):**

- Housekeeping: #195 shower, #196 clean clothes, #201 bed, #202 room, #203 toilet cleanliness. They feel judgemental and are weak evidence for any organ.
- Fixed facts: #185, #204, #182, #183, #235 (sauna/hot tub is rare in Myanmar).
- #193 breakfast, #199 screen time, #206 face cleansing, #209 dairy (neither clearly good nor bad), #213 lifting technique.

**Overlap (combine):**

- **Sleep, 9 questions:** #174 bedtime, #191 wake time, #227 quality, #228 woke at night, #229 refreshed, #230 energy, #231 nap, #232 well-rested, #233 environment. Two questions carry almost all of it: "How many hours did you sleep?" and "How well did you sleep?".
- **Mood/stress, 9 questions:** #217–225. This is not a validated scale, and the answers can't be compared with medical norms. Use a validated short screen instead: **PHQ-2 + GAD-2** weekly (4 questions, internationally used, Burmese versions exist and need checking), plus one daily mood item.
- **Food:** #177 "processed" and #178 "packaged" mean almost the same thing to most people.

### 2.3 Important habits that are missing — judgement, adjusted for Myanmar

| Missing | Why it matters | Organs |
|---|---|---|
| **Betel quid (kun-ya) chewing**, and how many | One of the highest rates in the world in Myanmar. Major cause of mouth cancer. | Mouth, Stomach, Heart |
| **Cigarettes / cheroot count** | The biggest single habit risk | Lungs, Heart, Blood Vessels, Bladder, Bone |
| **Alcohol in standard drinks** | Only "Alcohol" exists, with no amount | Liver, Pancreas, Heart, Brain |
| **Sweet drinks:** tea-shop sweet tea, 3-in-1 coffee mix, soft drinks, juice | A big hidden sugar source | Pancreas, Liver, Heart, Teeth |
| **Rice portion size** | Rice-heavy diet; diabetes risk | Pancreas, Blood Vessels |
| **Salt from fish paste / fish sauce (ngapi), instant noodles, snacks** | The main salt sources in the local diet; high blood pressure is common | Heart, Kidney, Blood Vessels |
| **Fruit** (only vegetables are asked) | WHO target is 5 portions of fruit and vegetables a day | Intestine, Heart |
| **Hours slept** (number) | Bed and wake bands can't give hours | Brain, Heart |
| **Brisk walking / exercise minutes** | WHO: 150 min a week | Heart, Muscles, Bone, Blood Vessels |
| **Medicines taken as prescribed** (only if the profile lists medicines) | For a person with high blood pressure or diabetes, the habit that most changes their health | Depends on the condition |
| **Warning signs checklist** | Black or bloody stool, blood in urine, yellow eyes, chest pain on effort, sudden weakness or face droop, swollen legs, fainting, high fever | Safety |
| **Weight** (weekly) | A real measurement, not a guess | All |

### 2.4 Organ coverage — judgement from question content

Some organs have almost no questions behind them, yet they get a confident score every day:

- **Prostate** (men): one question (#235, sauna or laptop on lap). The score is effectively invented.
- **Uterus** (women): three hygiene questions (#208, #214, #216).
- **Pancreas, Gall Bladder:** mostly the fat and sugar questions plus one stool question.
- **Bone:** sun, dairy, lifting.
- **Bladder:** water and holding urine.

Meanwhile **Skin** gets six or more hygiene and cosmetic questions. Coverage follows what was easy to ask, not what matters.

---

## 3. Organ results: findings

Real stored data from the dev DB (4 days, one user) — **verified:**

```
Heart  11-21 74 · 11-22 75 · 11-23 74 · 11-24 75
Liver  11-21 76 · 11-22 77 · 11-23 76 · 11-24 75
Lungs  11-21 76 · 11-22 76 · 11-23 76 · 11-24 75
```

| # | Problem | Evidence | Effect on the user |
|---|---|---|---|
| R1 | **Status flips on noise** | Default score 75 = the "Good" threshold (`statusForScore`: ≥75 Good). Heart went 74→75→74→75, so the label went Moderate → Good → Moderate → Good. | A new user sees their heart "worsen" and "recover" every other day for no reason. That damages trust from day 1. |
| R2 | **Score doesn't follow the explanation** | Liver 11-24: summary "supported by avoiding alcohol and toxins", but the score dropped 76→75. | The number and the words disagree. Nothing explains a change. |
| R3 | **Profile facts counted as today's wins** | Liver positives include "Hepatitis B vaccinated". Skin positives include "No existing skin conditions". | These are permanent facts, not today's behaviour, and they pad the positive list every day. |
| R4 | **Generic, repeated, sometimes irrelevant advice** | "Stay hydrated" for Skin and Kidney on the same day. "Limit dietary salt" for a user whose answers said no high-salt food. | Up to 15 × 5 = 75 recommendations a day, mostly repeated, and nobody acts on 75 things. |
| R5 | **"identified_conditions"** | Prompt field in `DailyHealthReportPrompt` | Habit answers cannot identify a condition. The field invites the AI to diagnose, which goes against the app's "not a diagnosis" promise. |
| R6 | **Same certainty for every organ** | Prostate (1 question) is presented exactly like Heart | Users can't tell a guess from a well-founded score. |
| R7 | **No day-to-day comparison** | Prompt sends today's answers and the previous scores only, not yesterday's answers | The result can't say "you slept 2 hours more than yesterday". Comparisons like that motivate people. |
| R8 | **Symptoms mixed into a habit score** | #192, #226, #182 go into the same AI call as diet questions | A warning sign becomes −1 on a score instead of "see a doctor". |
| R9 | **The ±2 cap and default 75** | Job `MAX_DAILY_CHANGE = 2`, `DEFAULT_SCORE = 75` | The score tracks days in the app more than habits. Big changes, good or bad, barely show for weeks. |

---

## 4. What I would change — including core logic

### 4.1 New core model: three outputs, each honest about what it is

1. **Warning signs** (symptoms): fixed rules, no AI. Any red-flag answer → an immediate bilingual screen ("See a doctor today" or "Call emergency services now") before the thank-you page. Never averaged into a score.
2. **Habit score per organ** (behaviour): calculated by rules, repeatable, explainable. Rename to "*Habit score* for your liver" (Burmese wording to be agreed) so we don't claim to measure the organ.
3. **One thing for today** (action): one specific, small step chosen from the habit that hurt the scores most. Next day: "Did you do it?", plus a streak.

The AI only writes the friendly explanation around these. If the AI fails, a fixed template is used and the user still gets the result. This also uses far fewer free-model requests.

### 4.2 How the habit score should work

- Each answer option gets **effects on specific organs**, with a reason in both languages. Example: "10+ cigarettes" → Lungs −8, Heart −5, Blood Vessels −5, Bladder −2. Reason: "Smoking damages the lungs and narrows blood vessels."
  *This needs a new table (for example `question_option_organ_effects`). Per the DB-first rule this needs owner approval and a migration that matches the live DB.*
- Weights are based on published guidance (WHO activity 150 min/week, 5 fruit and vegetable portions, salt < 5 g, 7–9 h sleep, alcohol limits, no tobacco or betel). A clinician should sign them off.
- **Organ score = weighted average of the last 30 check-in days** (recent days count more; see section 0), so it reflects the build-up of habits, moves when habits really change and stays steady when they don't. No ±2 cap and no starting value of 75. **Today's effect** is shown separately for instant feedback.
- **"Building your score: 3 of 7 days"** for the first week, with no Good/Moderate label until there are enough days. This fixes R1.
- **Coverage:** an organ with too little evidence shows "Not enough information yet", not a made-up number. This fixes R6.
- **Hysteresis:** the status label changes only when the score crosses the threshold by a margin (for example ±3), so the label can't flicker.
- **Every score shows its top reasons:** "↓ Lungs: smoked 10+ today. ↑ Heart: walked 30 min." This fixes R2, R3 and R7.

### 4.3 New check-in: about 15 questions, under 3 minutes

Every answer uses concrete units with pictures, and every scale points the same way (best answer first).

**Daily core (about 13):**

1. Hours slept last night (< 5 / 5–6 / 6–7 / 7–9 / > 9)
2. How well did you sleep? (Well / OK / Badly)
3. Glasses of water, 250 ml (0–3 / 4–6 / 7–8 / 9+)
4. Fruit and vegetable portions, hand-size picture (0 / 1–2 / 3–4 / 5+)
5. Fried or oily food, number of times (0 / 1 / 2 / 3+)
6. Sweet drinks and sweets, incl. sweet tea, coffee mix, soft drinks (0 / 1 / 2 / 3+)
7. Salty food, incl. fish paste, instant noodles, chips (0 / 1 / 2 / 3+)
8. Minutes of brisk walking or exercise (0 / < 15 / 15–30 / 30–60 / 60+)
9. Hours sitting (< 4 / 4–6 / 6–8 / 8+)
10. Tobacco and betel, multi-select with counts: cigarettes, cheroot, betel quid, vape, none
11. Alcohol in standard drinks, with pictures (0 / 1 / 2 / 3–4 / 5+)
12. Stress today (0–4 picture scale)
13. **Warning signs today?** Multi-select: chest pain or pressure, sudden weakness or face droop, black or bloody stool, blood in urine, yellow eyes or skin, very bad belly pain, fainting, none. Any tick → red-flag screen.

**Conditional:** medicines taken as prescribed (only if the profile lists medicines); period today and pad changes (women); "How much?" only after "Yes".

**Rotating (2–3 a day, a different organ focus each day):** oral care, hand washing, holding urine, toilet hygiene, sun or thanaka, lifting, stool colour or grease, chemical exposure.

**Weekly (Sunday, about 6):** weight, blood pressure (optional numbers), PHQ-2 + GAD-2 (with a support screen and helpline if positive), sleep environment, home and water hygiene.

### 4.4 New organ result page

For each organ:

- The habit score, the label (or "Building, N of 7 days" / "Not enough information"), and a 7-day sparkline
- 2–3 **reasons**, from the rules, with ↑/↓
- **One** recommendation, the most useful for this organ, in plain words, with a concrete amount ("walk 15 minutes after dinner")
- An optional one-sentence AI note. No "identified conditions".

On the home page: **"One thing for today"** at the top, then warning-sign alerts (if any), then the organ grid.

### 4.5 Also needed

- **A clinician review** (doctor or nurse, Burmese-speaking) of every question, the red-flag list, the weights and the Burmese wording before release.
- **Outcome measures:** check-in completion, "one thing" done rate, 30-day habit trends, red-flag counts. Without these we can't show the app helps anyone.
- **A doctor summary:** a one-page, 30-day summary the user can show their doctor.

---

## 5. Suggested order

1. **Red-flag layer** (fixed rules + warning-signs question + emergency screen). The biggest risk to life, small to build.
2. **New question bank** (section 4.3) with clinician review: fix typos and broken options, add the missing habits, use multi-select and show-if.
3. **Rule-based 7-day habit score** with reasons, coverage, the "building" state and hysteresis. Owner approval for the effects table.
4. **New result page + "One thing for today"** with the next-day follow-up and a streak.
5. **Weekly check** (weight, BP, PHQ-2/GAD-2), then outcome metrics, then the doctor summary.

Plan each step first and wait for the go-ahead before coding.

---

## 7. Early-warning signs detection (core feature, draft)

Goal: catch the small signs that come before big problems, while they are still small. All rules are fixed (no AI) and must be clinician-reviewed. Base them on recognised alarm-symptom sources (for example FAST stroke signs, NICE NG12 "suspected cancer" referral criteria, WHO TB screening), adapted for Myanmar.

### 7.1 Examples of small signs (draft list for the clinician)

| Area | Small signs people often ignore |
|---|---|
| Heart / blood vessels | Breathless or chest discomfort on stairs that goes away at rest; ankle swelling; needing more pillows to breathe at night; calf pain when walking |
| Brain | **One-sided weakness, numbness, speech or vision trouble that went away** (a "mini-stroke", often days before a real stroke); new frequent morning headaches |
| Blood sugar / pancreas | Very thirsty; urinating often, especially at night; wounds healing slowly; tingling feet; blurred vision; weight loss without trying |
| Kidney | Foamy urine; puffy eyes in the morning; swollen ankles; regular painkiller use |
| Liver | Yellow eyes or skin; dark urine; itching; swollen belly; bruising easily |
| Stomach / intestine | Indigestion most days for 3+ weeks; trouble swallowing; feeling full very early; black stool; blood in stool; bowel habit changed for 3+ weeks |
| Lungs | Cough for 3+ weeks (**TB is common in Myanmar**); coughing blood; night sweats |
| Bladder / prostate | **Blood in urine even once, even without pain**; weak stream; waking at night to urinate |
| Women | Bleeding after menopause, between periods or after sex; breast lump; very heavy periods |
| Mouth / skin | **Mouth ulcer, white or red patch for 3+ weeks (betel chewers)**; a mole that changes; a sore that doesn't heal |
| Whole body | Weight loss without trying; tiredness that doesn't go away; fever with night sweats; a new lump anywhere |

### 7.2 Rule types

1. **Emergency now (single answer):** stroke signs now, crushing chest pain, vomiting blood, fainting → "Call emergency services now".
2. **See a doctor even if it happened once:** blood in urine, black stool, bleeding after menopause, yellow eyes, coughing blood, a mini-stroke sign that went away → "See a doctor in the next few days".
3. **Persistence:** the same sign on many days in a window (cough 3+ weeks, indigestion 3+ weeks, bowel change 3+ weeks, mouth ulcer 3+ weeks).
4. **Trend:** weight down ≥ 5% in 6 months without trying; blood pressure readings rising; night urination increasing.
5. **Combinations:** thirst + frequent urination + weight loss → "ask for a blood sugar test"; cough + night sweats + weight loss → "ask for a TB test".
6. **Profile-aware:** risk changes with age and habits (new indigestion at 55+; mouth ulcer in a betel chewer; cough in a smoker; a foot sore in someone with diabetes).

### 7.3 How to ask without making the check-in long

- **Daily, one screen:** "Did you notice anything unusual today?" A picture checklist grouped by body area, with "No, all fine" as a single tap.
- **Follow-up only when something is ticked:** the sign becomes "open", and the next days ask "Is it still there?" until it goes away or a doctor has seen it.
- **Weekly sign check:** a few questions by body area, rotating, so rarer signs are covered over the month.
- Measurements (weight, blood pressure) feed the trend rules.

### 7.4 What the user sees

- Four levels: **Emergency now / See a doctor today / See a doctor soon / We'll keep watching**, shown at the top of Home, in both languages.
- Why it matters, in calm words ("this sign can have simple causes, but a doctor should check it"), what kind of doctor or test to ask for, and what to tell them.
- Open signs and their history go into the doctor summary.
- Avoid false alarms: too many alerts teach people to ignore them. Rules should be specific, and the clinician sets the thresholds.

### 7.5 Data

Needs new tables (for example a sign catalogue and per-user sign reports or open signs). Per the DB-first rule, this needs owner approval and migrations that match the live DB.

---

## 6. Status of earlier audit items (from 2026-11-23)

| Item | Status |
|---|---|
| Score guessed by AI | Open, see 4.2 |
| ±2 cap from 75 | Open, see 4.2 |
| No red-flag safety net | Open, see 4.1 and step 1 |
| Too many daily questions | Open, see 4.3 |
| App knows nothing about the person | **Solved** (health profile, merged 2026-11-24) |
| Information without action | Open, see 4.1 "One thing for today" |
| Fragile: one free AI model | Open; 4.1 makes the AI optional for results |
