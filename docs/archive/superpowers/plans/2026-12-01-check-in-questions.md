# Check-in Questions Research Implementation Plan

> **For agentic workers:** This plan is run by an **unattended, resumable** Claude Code task on the web. There is no human to ask. Follow Task 0 at the start of **every** run. Steps use checkbox (`- [ ]`) syntax; the progress file (Task 0) is the source of truth for what is done.

**Goal:** Produce a researched, sourced, independently checked bank of check-in questions for OrganTRACK (Myanmar, adults 18+), as three Markdown documents.

**Architecture:** Collect sources first into a sources file, write the question bank only from those sources, have a fresh independent agent check every claim, then fix. Work is committed and pushed after every batch so a stopped run loses nothing.

**Tech Stack:** Markdown, git, web search and fetch, Bash for verification checks. No app code.

**Spec:** `docs/superpowers/specs/2026-12-01-check-in-questions-design.md`. **Read it fully before Task 1.** It is the authority; this plan says how to carry it out.

## Global Constraints

- Branch: `research/check-in-questions`. Never commit to `develop` or `main`. Never touch app code, the database, seed files or anything outside `docs/research/`.
- Output files, exactly: `docs/research/check-in-questions.md`, `docs/research/check-in-questions-sources.md`, `docs/research/check-in-questions-check-report.md`, `docs/research/check-in-questions-progress.md`.
- Adults 18+ only; every adult age 18 to 90+. Age-aware and pregnancy-aware where the safe answer differs (spec §4.2).
- No clinician will review: every question, option, threshold, organ link and warning sign cites a source ID from the sources file; unsourced items are left out or listed as open questions; validated questionnaire wording and time windows are quoted exactly (spec §4.1).
- Confidence on every item: `strong source`, `reasonable`, or `needs a doctor's check`.
- Sensitive topics: PHQ-2 and GAD-2 in; no self-harm or suicide questions (helpline note instead); women's warning signs optional with "prefer not to answer"; no questions about sexual activity itself; bleeding after sex, erection problems, genital sores or discharge included as optional body signs (spec §4.3).
- Never re-ask a fact the health profile records; gating questions only when the profile doesn't know (spec §4.4, §4.6).
- Burmese in Unicode only, plain wording, every Burmese line followed by `(needs a native speaker's check)` once per question entry.
- Calm wording: "raises the risk of", never "you will get" or "you have".
- Organ names only from `organ-track-be/database/seeders/data/organs.json`.
- Subagents: always set the model explicitly to Opus; **never use the Fable model**.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **A run stops mid-batch.** The next run must not duplicate entries or sources. Pinned by the duplicate-ID checks in Tasks 2 and 3.
2. **Citation points nowhere.** A bank entry cites a source ID that isn't in the sources file. Pinned by the cross-reference check in Task 3.
3. **Validated questionnaire altered.** PHQ-2, GAD-2 and AUDIT-C wording or time window changed. Pinned by the quote check in Task 5.
4. **Missing pregnancy or age version.** Alcohol, caffeine, activity or sleep items without one. Pinned by the check in Task 3, Step 5.
5. **Burmese missing.** An entry without Burmese wording. Pinned by the count check in Task 3.

---

## File formats (used by every task)

**Sources file entry** (`check-in-questions-sources.md`), IDs `S001`, `S002`, … in order, never reused:

```markdown
### S001 — WHO guidelines on physical activity and sedentary behaviour (2020)
- Organisation: World Health Organization · Year: 2020
- URL: https://…
- Claim: Adults should do at least 150–300 minutes of moderate-intensity aerobic activity per week.
- Quote: "…exact words…"
- Used for: ACT-MOVE-01
```

Validated questionnaires add: `- Items (exact):`, `- Scoring:`, `- Time window:`, `- Licence/terms:`, `- Burmese version:` (found with source, or "none found").

**Question entry** (`check-in-questions.md`), one `###` heading per question, ID pattern `^(ACT|SIGN|TREND|MOOD|GATE)-[A-Z]+-[0-9]{2}$`:

```markdown
### ACT-SLEEP-01 — Hours slept
| Field | Value |
|---|---|
| Area | Sleep |
| Purpose | actions, trend |
| English | How many hours did you sleep last night? |
| Burmese | မနေ့ညက ဘယ်နှနာရီ အိပ်ခဲ့ပါသလဲ။ (needs a native speaker's check) |
| Time window | last night |
| Suggested cadence | daily |
| Answer type | number with unit |
| Range and unit | 0–14 hours, step 0.5 |
| Options | — |
| Applies to | everyone |
| Follow-up | — |
| Organ links | Heart: harms if <7 h (moderate) [S0xx]; Brain: … |
| What it can lead to | Short sleep raises the risk of … [S0xx] |
| Warning rule | — |
| Replaces | 180, 181 |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S0xx, S0yy |
```

For choice types, `Options` is a numbered list inside the cell or a sub-table below the entry: each option in English and Burmese, its meaning, and the picture it needs. Best answer first.

**Progress file** (`check-in-questions-progress.md`):

```markdown
# Progress — check-in questions research
Status: IN PROGRESS        <!-- becomes COMPLETE at the very end -->
Last run: <UTC date-time>
## Done
- [x] Task 1
- [x] Task 2 batch: sleep
## Next
- Task 2 batch: water and drinks
## Notes for the next run
- …
```

---

### Task 0: Start of every run (resume protocol)

- [ ] **Step 1: Get onto the branch**

Run: `git fetch origin && (git switch research/check-in-questions || git switch -c research/check-in-questions origin/develop) && git pull --ff-only origin research/check-in-questions 2>/dev/null; git branch --show-current`
Expected: `research/check-in-questions`

- [ ] **Step 2: Read the progress file**

If `docs/research/check-in-questions-progress.md` exists and says `Status: COMPLETE`: stop the run immediately, change nothing.
If it exists: continue from its `## Next` item. Never redo items under `## Done`.
If it doesn't exist: start at Task 1.

- [ ] **Step 3: After every batch in any task**

Update the progress file (`Done`, `Next`, `Last run`, notes), then:

```bash
git add docs/research/
git commit -m "research: <task and batch>" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git push -u origin research/check-in-questions
```

A batch is never left half-written at commit time: finish the entry or source you're on first.

---

### Task 1: Read inputs and set up the files

**Files:**
- Create: the four files under `docs/research/` (bank, sources and check report with a title and short intro; progress file in the format above)

**Interfaces:**
- Produces: the file skeletons and progress file every later task appends to.

- [ ] **Step 1: Read the inputs.** In order:
  1. the spec;
  2. `docs/PROJECT_OVERVIEW.md` §2;
  3. `docs/PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md` (all; its proposals are inputs to check, not decisions);
  4. `docs/PROJECT_ANALYSIS_AND_ROADMAP.md`;
  5. `organ-track-fe/src/components/healthProfile/profileSchema.js`;
  6. `organ-track-be/database/seeders/data/organs.json`;
  7. the 62 entries with `"category_type": "Daily"` in `organ-track-be/database/seeders/data/questions.json`, and their options in `question_options.json`.
- [ ] **Step 2: Create the four files.** Write into the progress file's `Notes` a one-paragraph summary of what the profile already records, the 16 organ names, and the old question ID range. Later runs then don't need to re-read everything.
- [ ] **Step 3: Verify**

Run: `ls docs/research/ && grep -c '^Status: IN PROGRESS' docs/research/check-in-questions-progress.md`
Expected: four files listed, `1`.

- [ ] **Step 4: Commit and push** (Task 0, Step 3).

---

### Task 2: Collect sources (spec §6.1)

**Files:**
- Modify: `docs/research/check-in-questions-sources.md`, progress file

**Interfaces:**
- Produces: source IDs `S001…` that Task 3 cites. A claim not in this file can't be used later.

Work in these **batches**, one commit each:
1. sleep;
2. water and drinks (incl. tea-shop tea, coffee mix, sweet drinks, caffeine);
3. food (fruit and vegetables, rice and staples, fried and oily food, sugar, salt incl. fish paste, MSG, instant noodles);
4. physical activity and sitting;
5. tobacco (cigarettes, cheroot, vape) and betel quid (Myanmar sources);
6. alcohol (incl. AUDIT-C);
7. medicines, painkillers, hygiene and oral care, sun and heat;
8. mood (PHQ-2, GAD-2) and a Myanmar mental-health helpline;
9. alarm-symptom sources (FAST, NICE NG12, WHO TB screening, liver, kidney, bladder, women's and men's signs incl. bleeding after sex, erection problems, genital sores or discharge);
10. trend measures (weight, blood pressure, blood sugar: healthy ranges, age and pregnancy differences);
11. household air pollution, drinking water, other environment factors for profile additions;
12. Myanmar data (WHO STEPS Myanmar 2014 and any later national survey).

- [ ] **Step 1: For each batch, search and fetch.** Prefer WHO, the Myanmar Ministry of Health, CDC, NICE/NHS, peer-reviewed papers and official questionnaire publishers. Record each usable fact in the sources format, with the exact quote taken from the page you actually opened. If a page can't be opened, don't cite it.
- [ ] **Step 2: Verify after each batch**

Run: `grep -oE '^### S[0-9]{3}' docs/research/check-in-questions-sources.md | sort | uniq -d`
Expected: no output (no duplicate IDs).
Run: `grep -c '^- URL: http' docs/research/check-in-questions-sources.md` and `grep -c '^### S[0-9]{3}' docs/research/check-in-questions-sources.md`
Expected: the two numbers are equal.

- [ ] **Step 3: Commit and push after each batch** (Task 0, Step 3).

---

### Task 3: Write the question bank (spec §6.2)

**Files:**
- Modify: `docs/research/check-in-questions.md`, `docs/research/check-in-questions-sources.md` (only its `Used for:` lines), progress file

**Interfaces:**
- Consumes: source IDs from Task 2.
- Produces: question IDs that Task 4's mapping and Task 5's checker use.

Write by **area batches**, in the same order as Task 2, plus `GATE-` questions (spec §4.6) as the last batch. One commit per batch. Follow the question entry format exactly. Every question must serve at least one of the four purposes (spec §1). Write only from the sources file.

- [ ] **Step 1: Write the batch entries.**
- [ ] **Step 2: No duplicate IDs**

Run: `grep -oE '^### (ACT|SIGN|TREND|MOOD|GATE)-[A-Z]+-[0-9]{2}' docs/research/check-in-questions.md | sort | uniq -d`
Expected: no output.

- [ ] **Step 3: Every cited source exists**

Run: `comm -23 <(grep -oE 'S[0-9]{3}' docs/research/check-in-questions.md | sort -u) <(grep -oE '^### S[0-9]{3}' docs/research/check-in-questions-sources.md | sed 's/### //' | sort -u)`
Expected: no output.

- [ ] **Step 4: Every entry has Burmese and a confidence**

Run: `q=$(grep -cE '^### (ACT|SIGN|TREND|MOOD|GATE)-' docs/research/check-in-questions.md); b=$(grep -c "needs a native speaker's check" docs/research/check-in-questions.md); c=$(grep -cE '^\| Confidence \| (strong source|reasonable|needs a doctor.s check) \|' docs/research/check-in-questions.md); echo "$q $b $c"`
Expected: all three numbers equal.

- [ ] **Step 5: Age and pregnancy versions**

For alcohol, caffeine, activity and sleep entries, the `Applies to` or `Options` field states the age-band and pregnancy differences, or says "no difference per [Sxxx]".
Run: `grep -nE '^### ACT-(ALC|CAF|MOVE|SLEEP)' docs/research/check-in-questions.md` and read each listed entry.
Expected: each mentions pregnancy and age.

- [ ] **Step 6: Commit and push after each batch.**

---

### Task 4: Mapping, profile additions, open questions, sign-off checklist (spec §6.5, §6.6, §4.1)

**Files:**
- Modify: `docs/research/check-in-questions.md`, progress file

**Interfaces:**
- Consumes: question IDs from Task 3; old IDs 174–235.

- [ ] **Step 1: Add the remaining sections.**
  - `## Old questions mapping`: a table with columns `Old ID | Old question (English) | Decision (keep / change / drop) | New ID | Reason`, one row per old question.
  - `## Suggested profile additions`.
  - `## Open questions`: unsourced but important items, and organs the evidence points to that the app lacks.
  - `## Doctor sign-off checklist`: every `needs a doctor's check` item, plus all warning rules.
- [ ] **Step 2: Verify the mapping is complete**

Run: `grep -cE '^\| (17[4-9]|18[0-9]|19[0-9]|2[0-2][0-9]|23[0-5]) \|' docs/research/check-in-questions.md`
Expected: `62`.

- [ ] **Step 3: Commit and push.**

---

### Task 5: Independent check (spec §6.3)

**Files:**
- Modify: `docs/research/check-in-questions-check-report.md`, progress file

**Interfaces:**
- Consumes: the bank and the sources file.
- Produces: a numbered findings list `F01…` that Task 6 resolves.

- [ ] **Step 1: Dispatch a fresh subagent on Opus** (never Fable) that has not seen the writing. Give it the spec path, the bank path, the sources path, and this instruction:

  > Check the bank independently:
  > - Open every cited URL and confirm the quote and the claim, including numbers and thresholds.
  > - Confirm every warning sign and its level match the source.
  > - Confirm the PHQ-2, GAD-2 and AUDIT-C items, scoring and time windows are quoted exactly.
  > - Confirm each Burmese line matches its English meaning and is Unicode.
  > - Check the spec's anti-goals (§3) and sensitive-topic rules (§4.3).
  >
  > Report each problem as `F01, F02…` with the question or source ID and what is wrong. Do not edit the bank.

  If the environment can't start a subagent, do a separate review pass in a fresh context, and say so in the report.
- [ ] **Step 2: Write the findings** into the check report under `## Findings`, numbered `F01…`.
- [ ] **Step 3: Commit and push.**

---

### Task 6: Fix, finish and mark complete (spec §6.4, §7)

**Files:**
- Modify: all three documents and the progress file

- [ ] **Step 1: Resolve every finding.** Fix it, or downgrade the item to `needs a doctor's check`, or remove it. Record the outcome next to each `F` number in the check report. Commit and push every 10 findings.
- [ ] **Step 2: Re-run the checks** from Task 2 Step 2, Task 3 Steps 2–4 and Task 4 Step 2.
Expected: same results as there.
- [ ] **Step 3: Write the summary** at the top of the check report: number of questions, sources, findings (fixed / downgraded / removed), and items per confidence level. Add a short "how to read this" note to the top of the bank.
- [ ] **Step 4: Mark the progress file `Status: COMPLETE`**, then commit and push.

Run: `git log --oneline origin/research/check-in-questions -1 && grep -c '^Status: COMPLETE' docs/research/check-in-questions-progress.md`
Expected: the latest commit, `1`.
