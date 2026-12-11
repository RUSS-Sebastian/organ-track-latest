# Check-in Questions Redesign: Design

Date: 2026-12-01. Owner-approved decisions are marked **(owner)**. Calls made by Claude during the discussion are marked **(Claude's call)**; the owner reviewed the full list and changed nothing.

This document describes a **research and writing task**, not a code change. Its output is a document: a redesigned question bank. It is meant to be carried out by an unattended Claude Code task on the web, which can see only the GitHub repository and the web, not the owner or this conversation. Everything it needs is here or in the files this document names.

---

## 1. Intent and why

OrganTRACK (Myanmar, Burmese-first) asks users a fixed list of 62 multiple-choice questions every day. A single AI call then turns the answers into scores and advice for 15 organs. The owner is not satisfied:

- The questions are poor in quality and don't collect enough real information to support a meaningful result.
- The system feels like it "does nonsense" with no real impact on people.
- The AI decides everything in one call.

The owner's goal **(owner)**, also recorded in `docs/PROJECT_OVERVIEW.md` §2: **small daily habits and ignored small signs add up to serious disease.** After answering, a person should see:

1. **What their actions do:** which habits affect which organs, and in which direction.
2. **Where it leads if they continue:** which diseases become more likely if they keep going.
3. **What ignored signs can mean:** what can happen if they keep ignoring a warning sign.
4. **Risks that aren't their doing:** factors that raise their future risk even though they didn't choose them (age, family history, existing conditions, environment).

They should also get suggestions, so they notice and pay attention. The app knows "everything about their health", but nothing personal beyond health **(owner)**.

The first step is to replace the questions themselves **(owner)**. Good results are impossible without good questions. How and when the questions are asked (daily, weekly, rotation, adaptive selection, screen design) is decided **later**, in a separate discussion **(owner)**.

## 2. What to produce

A redesigned bank of **check-in questions**: the questions a person answers regularly, replacing today's 62 "daily" questions. The owner does not want them called "daily questions" any more, because the frequency will be decided later **(owner)**. "Check-in questions" is the working name **(Claude's call)**.

For each question: the exact wording, how it is answered, and the options when it is multiple choice. The questions must not all be multiple choice **(owner)**. Each question uses the answer type that fits it.

## 3. Goals, non-goals, anti-goals

**Goals**
- Questions that collect the information needed for the four outputs in §1, each tied to that purpose.
- Medically correct and traceable: every claim backed by a recognised source.
- Answerable by every adult in Myanmar, including older people and people with little schooling, without feeling long, boring or disappointing **(owner)**.
- Together with the existing health profile, cover "everything about their health" without asking the same thing twice.

**Non-goals (out of scope for this task)**
- The per-organ symptom tracker questions (about 170, `category_type = Symptom`) **(owner)**.
- How or when questions are asked: frequency, rotation, adaptive selection, screen layout, the "same as yesterday" shortcut **(owner)**. The document may only say what time window a question asks about, because that is part of the question's wording.
- Redesigning the health profile. Gaps go in a "suggested profile additions" list (§6.6).
- Scoring formulas and result screens. The document records what each answer *means* for which organ; turning that into scores is a later design.
- Any change to app code, the database or seed files.
- Countries other than Myanmar **(owner)**.

**Anti-goals (a failure even if the document looks complete)**
- Any medical claim, threshold, habit-to-organ link or warning sign that is not backed by a cited source.
- Wording that frightens ("you will get cancer"), diagnoses ("you have X") or falsely reassures.
- Questions that re-ask what the health profile already records.
- A bank so large or demanding that real people would quit. Every question must justify its place in the goal (§1).
- Burmese that is a literal, unnatural translation, or Zawgyi-encoded text.

## 4. Constraints

### 4.1 No clinician review **(owner)**
The owner will rely on Claude's output; no doctor will review it. So the document must be **conservative by design** **(owner, agreed)**:
- Every question, answer option, threshold and organ link cites a recognised source: WHO, the Myanmar Ministry of Health and Sports, the Myanmar WHO STEPS survey (2014), US CDC, UK NICE / NHS, peer-reviewed publications, or a published validated questionnaire.
- Use validated questionnaire wording when it exists, instead of writing new wording.
- Anything that can't be sourced is **left out**, not guessed. If it seems important, it goes in an "open questions" list.
- Every item carries a confidence mark: **strong source**, **reasonable**, or **needs a doctor's check**.
- Warning signs only lead to "see a doctor" (or "get emergency help"), using recognised lists (for example FAST stroke signs, NICE NG12 suspected-cancer referral symptoms, WHO TB screening).
- The document ends with a doctor sign-off checklist, for whenever the owner finds a reviewer. Claude still recommends a doctor read it before the app goes public; the owner has heard this.

### 4.2 Who answers **(owner)**
- **Adults only: 18 and over.** Questions must work for every adult age, from 18 to 90+.
- **Age-aware (Claude's call):** where the healthy answer differs by age (for example sleep, alcohol limits for older adults, activity), the document says how. The app knows age from the profile's birth year.
- **Pregnancy-aware (Claude's call):** the profile records pregnancy, so where it matters (alcohol, caffeine, activity, warning signs in pregnancy) the document gives the pregnancy version.
- **Older users and low literacy (Claude's call):** short sentences, one idea per question, picture options. The document says which picture each option needs.

### 4.3 Sensitive topics **(owner)**
- **Mood:** include the validated PHQ-2 (low mood) and GAD-2 (anxiety) items, with their published wording and scoring.
- **Self-harm and suicide:** no questions about them. Instead, note that a helpline link should appear in the app (the document should find the correct Myanmar helpline and cite where it comes from, or say none could be verified).
- **Women's health:** include warning signs of real disease (for example bleeding after menopause, bleeding between periods), always optional, with a "prefer not to answer" choice.
- **Sexual activity:** no questions about sexual activity itself.
- **Body signs linked to sex (owner):** include as optional warning signs, calmly worded, with "prefer not to answer": bleeding after sex (NICE NG12 cervical cancer referral sign), erection problems in men (early sign of heart and blood-vessel disease), and genital sores or unusual discharge (signs of infection). They ask about a body sign, never about sexual activity.

### 4.4 Builds on the health profile
The health profile (`organ-track-fe/src/components/healthProfile/profileSchema.js`) already records:
- body: birth year, height, weight, waist
- existing conditions, medicines, operations
- sexual health and pregnancy, allergies
- lifestyle: smoking, betel quid, alcohol, night-shift work, kind of work
- family health
- readings such as blood pressure and blood sugar

Read that file. Check-in questions may **use** those facts (for example only ask a medicine question if the profile lists medicines), but must not ask them again.

### 4.5 The bank is a pool, not one sitting (Claude's call)
- The bank is a **pool** a later design will draw from (daily, weekly, rotating or once). Nobody answers all of it at once, so it can be broad, as long as every question earns its place (§3).
- Each question gets the **time window that suits it best**: "last night" for sleep, "today" for food, "past 2 weeks" for PHQ-2/GAD-2 (validated windows are never changed). Each question also records its **suggested cadence** (daily, weekly, monthly, once) as a hint for the later design, and flags any question that only works at one cadence.

### 4.6 When the profile doesn't know (Claude's call)
The health profile is optional and every step can be skipped. When a question depends on a profile fact the person hasn't given (for example pregnancy or regular medicines):
- the bank includes a short **gating question**, asked **only when the profile doesn't already know** the fact. That is not re-asking: known facts are never asked again;
- safety-relevant facts, pregnancy above all, must never be silently assumed. Where the fact is unknown and no gating answer exists, the question uses wording that is safe for everyone.

### 4.7 Overlap with the symptom tracker (Claude's call)
The ~170 symptom-tracker questions stay out of scope. The check-in "signs" set is a **short alarm-symptom screen** built from recognised sources (§4.1), not a per-organ symptom inventory. Where a sign overlaps an existing tracker question, note the tracker question ID; don't remove or rewrite tracker questions.

### 4.8 Myanmar first (Claude's call)
- Cover local habits and exposures, citing Myanmar sources where possible: betel quid (with or without tobacco), cheroot, tea-shop tea and 3-in-1 coffee mix, fish paste (ngapi) and salt, rice portions, oily fried snacks, MSG, cooking smoke (wood or charcoal), drinking-water source, heat, mosquito-borne illness where relevant.
- Use household measures with pictures (glasses, cups, plates, spoons, hand-size portions), not grams.
- Readings such as blood pressure, weight or blood sugar always include "I don't have a device" or "I don't know".
- Burmese in **Unicode**, never Zawgyi. Natural, plain Burmese at a level an older person with basic schooling understands. Every Burmese line is marked "needs a native speaker's check".

## 5. Approaches considered

| | Approach | Trade-off |
|---|---|---|
| A | **One pass:** research and write in one go | Simplest and fastest, but nobody checks the work. A wrong claim or a citation that doesn't support it would go straight into the document. Not safe enough without a doctor. |
| **B** | **One night, separate checker:** collect sources, write only from them, an independent agent checks, then fix | Independent verification without waiting for the owner. Takes longer, which doesn't matter overnight. |
| C | **Two nights, owner checkpoint:** night 1 research file, owner skims, night 2 writes and checks | Most control, but a day slower, and the owner would have to review a long research file, which they don't want. |

**Chosen: B (owner).** With no clinician, an independent check matters most. The owner prefers to rely on the work rather than review research notes.

## 6. The work (Approach B)

### 6.1 Step 1: Collect sources
- Read first: `docs/PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md` (especially §0, §2, §4.3, §7), `docs/PROJECT_OVERVIEW.md` §2, `docs/PROJECT_ANALYSIS_AND_ROADMAP.md`, the health profile schema (§4.4), and the current 62 questions (`organ-track-be/database/seeders/data/questions.json`, entries with `"category_type": "Daily"`, ids 174–235) with their options (`question_options.json`).
- The product review's proposals (for example its 13-question core in §4.3 and early-warning list in §7) are **inputs to check, not decisions**. Keep what the evidence supports; change what it doesn't.
- Search the web for authoritative sources. Starting points (Claude's call): WHO STEPS instrument and the Myanmar STEPS 2014 report, WHO guidelines (physical activity, sodium, sugar, alcohol, tobacco), FINDRISC, AUDIT-C, PHQ-2, GAD-2, Fagerström / heaviness-of-smoking index, betel quid research in Myanmar, NICE NG12, FAST, WHO TB symptom screening, sleep duration guidance, household air pollution (WHO).
- Save every usable fact in a **sources file**: the claim, the exact quote, the source title, organisation, year, and URL. Validated questionnaires: record the exact item wording, scoring, and the licence or terms of use (note if a validated Burmese version exists).

### 6.2 Step 2: Write the question bank
Write **only** from the sources file. If a fact isn't in it, it can't be used.

**Coverage.** The bank should cover, at least (Claude's call, adjust to the evidence):
- **Actions:** sleep (amount and quality), water, fruit and vegetables, rice/staple portions, fried and oily food, sugar (sweets, sweet drinks, tea-shop tea, coffee mix), salt (fish paste, instant noodles, snacks), physical activity, sitting time, tobacco (cigarettes, cheroot, vape), betel quid, alcohol, caffeine, taking prescribed medicines, painkiller use, hygiene and oral care, sun and heat.
- **Signs:** a "noticed anything unusual?" set built from recognised alarm-symptom sources, plus warning signs per body area (§4.1).
- **Background factors not already in the profile:** for example cooking smoke and water source. These go to §6.6, not the check-in bank, if they never change.
- **Trend-building measures:** weight, blood pressure, blood sugar (optional, with "no device").
- **Mood:** PHQ-2 and GAD-2 (§4.3).

Every question must serve at least one of the four outputs in §1. Drop anything that doesn't.

**For each question, record (Claude's call):**

| Field | Content |
|---|---|
| ID | Stable short ID, for example `ACT-SLEEP-01`, `SIGN-GI-03` |
| Area | Body area or topic |
| Purpose | Which of the four outputs it serves: actions, signs, background, trend |
| Wording (English) | Plain, one idea, includes the time window |
| Wording (Burmese) | Unicode, plain, marked "needs a native speaker's check" |
| Time window | "Last night", "today", "past 7 days", etc. (wording only, not schedule) |
| Answer type | One of: number with unit (+/− stepper), time, yes/no, single choice, multiple choice (tick several), picture scale, body map, optional free text |
| Options | For choice types: each option in English and Burmese, its meaning, and the picture it needs. Best answer first, same direction across all questions. Concrete amounts, never "a lot / a little". Always an "I don't know" or "prefer not to answer" where honest answers need one |
| Range and unit | For numbers: unit, allowed range, step |
| Applies to | Sex, age band, pregnancy, profile conditions or medicines. Empty means everyone |
| Follow-up | Only if it is part of the question's meaning, for example "How many?" after "Yes" |
| Organ links | Each affected organ, direction (helps or harms), strength (strong / moderate / weak evidence), with source IDs |
| What it can lead to | Diseases or risks the evidence links to the answer, calm wording ("raises the risk of"), with source IDs |
| Warning rule | If an answer is a warning sign: the level (emergency now / see a doctor soon / keep watching) and source |
| Replaces | Which of the old 62 question IDs it replaces, if any |
| Confidence | Strong source / reasonable / needs a doctor's check |
| Sources | Source IDs from the sources file |

Organ names must match the app's 16 organs (`database/seeders/data/organs.json`). If the evidence points to an organ the app doesn't have, say so in the open questions.

### 6.3 Step 3: Independent check
A **fresh agent that did not write the draft** checks it (if the environment can't start a separate agent, do a fully separate review pass and say so in the report). It:
- opens each cited source and confirms it says what the document claims, including numbers and thresholds;
- checks that every warning sign and its level match the cited source;
- checks validated questionnaire items are quoted exactly;
- checks each Burmese line means the same as its English line, and is Unicode;
- checks the anti-goals (§3): no unsourced claims, no frightening or diagnosing wording, no profile duplicates;
- lists every problem with its location.

### 6.4 Step 4: Fix
The writer fixes every problem found. Anything still uncertain is downgraded to "needs a doctor's check" or removed, never left as if certain.

### 6.5 Mapping of the old questions
A table of all 62 current questions (id, English text): **keep**, **change** (to which new ID) or **drop**, with a one-line reason.

### 6.6 Suggested profile additions
Facts that rarely change and that the profile doesn't record (for example cooking fuel, drinking-water source), each with its reason and source. Not part of the check-in bank.

## 7. Deliverables (Claude's call)

All on a new branch `research/check-in-questions`, created from `develop`. Nothing on `develop` and no app code, database or seed file changes.

| File | Content |
|---|---|
| `docs/research/check-in-questions.md` | The question bank: introduction (goal, rules, how to read it), the questions grouped by area, the old-question mapping (§6.5), suggested profile additions (§6.6), open questions, doctor sign-off checklist |
| `docs/research/check-in-questions-sources.md` | The sources file (§6.1), each source with an ID used by the bank |
| `docs/research/check-in-questions-check-report.md` | The checker's findings, what was fixed, what remains uncertain, and counts (questions, sources, items per confidence level) |

Markdown, so it lives in the repo and can be turned into a PDF later **(Claude's call)**.

## 7a. Running unattended and resuming (owner)
The task runs overnight with nobody watching and may stop part-way, for example when a usage limit is reached. It must be able to **resume where it left off** when started again (owner):
- Keep a progress file, `docs/research/check-in-questions-progress.md`, on the branch: which step (§6.1–6.4) is done, which areas or sources are finished, and what to do next.
- **Commit and push** to `research/check-in-questions` after each meaningful piece of work (each step, and within long steps after each area or batch of sources), so nothing is lost if the run stops.
- On every start: check out the branch (create it from `develop` only if it doesn't exist), read the progress file, and continue from the next unfinished item. Never redo finished work, and never restart from scratch.
- When everything is done, mark the progress file **COMPLETE**. A run that finds it complete stops at once without changing anything.
- Model: **Opus 5.5** for both the writer and the checker (Claude's call; see the handover notes).

## 8. Left to the builder
- The exact grouping and order of questions in the document, and the ID scheme beyond the examples.
- Which picture style to describe (simple drawings are expected).
- How many questions the bank has. There is no fixed number; every question must earn its place (§3).
- Whether a topic is better as one question or a few.
- Which extra sources to use beyond the starting points.

## 9. Success
The owner can read the bank and see, for every question, why it is asked, how it is answered, what each answer means for which organ, and where that comes from. A later design can turn it into screens and scores without going back to research.
