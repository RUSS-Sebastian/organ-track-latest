# Handover: check-in questions research (for Gemini in Antigravity)

Written by Claude on 2026-12-02 when the owner's Claude limit ran low. Read this file first, then follow it. All tasks, including any "subagent" or "independent checker" roles, are now done by Gemini (Gemini 4 Hydrogen in Antigravity).

## 1. What this work is
OrganTRACK is a Burmese/English health app for adults (18+) in Myanmar. We are replacing its 62 old "daily" questions with a researched, sourced **check-in question bank**. The output is documents only; **no app code, database or seed files change**.

Owner's goal: small daily habits and ignored small signs add up to serious disease. After answering, a person sees (1) what their actions do to which organs, (2) where it leads if they continue, (3) what ignored signs can mean, (4) risks that aren't their doing. **No doctor reviews this**, so every medical claim must be backed by a cited source; when unsure, leave it out or mark it "needs a doctor's check". Never guess.

## 2. Files (all on branch `research/check-in-questions`)
| File | What it is |
|---|---|
| `docs/superpowers/specs/2026-12-01-check-in-questions-design.md` | The design (the authority). Read fully. |
| `docs/superpowers/plans/2026-12-01-check-in-questions.md` | The plan: Tasks 0–6, file formats, checks. Read fully. |
| `docs/research/check-in-questions.md` | The bank: 66 question entries + old-question mapping + profile additions + open questions (OQ01–OQ49) + doctor checklist |
| `docs/research/check-in-questions-sources.md` | 174 sources, S001–S174, each with exact quote and URL |
| `docs/research/check-in-questions-check-report.md` | Independent-check findings so far (F-A, F-B, F-C…) |
| `docs/research/check-in-questions-progress.md` | Progress file: Done / Next / Notes (Source index by topic, gaps, open questions). **Source of truth for where to resume.** |

## 3. Where it stands
- Done: Task 1, Task 2 (sources), Task 3 (66 questions), Task 4 (mapping, profile additions, open questions, doctor checklist).
- Task 5 (independent check) is split into parts:
  - A (sleep, drinks, food, activity): done, F-A01–F-A12 (3 serious)
  - B (tobacco, betel, alcohol, medicines, painkillers, hygiene, heat, mood): done, F-B01–F-B14 (3 serious)
  - C1 (SIGN-SCREEN-01 … SIGN-SWELL-01): done, F-C01–F-C17 (5 serious)
  - **C2: next.** SIGN-WEIGHT-01, SIGN-SUGAR-01/02, SIGN-FEVER-01, SIGN-HEAT-01, SIGN-PREG-01, SIGN-WOMEN-01/02, SIGN-BREAST-01, SIGN-MEN-01, SIGN-GENITAL-01. Number findings F-C18 onwards (C1 used F-C01–F-C17).
  - **D: not started.** TREND-* and GATE-* entries, and the four Task 4 sections (check the mapping has 62 rows and reasons are sound; the checklist covers every "needs a doctor's check" item and warning rule). Findings F-D01…
- **Task 6 (fix and finish): not started.** See §5.

## 4. How to work (the procedure that worked)
**Small units, save often.** Earlier runs froze or hit usage limits mid-task. After every 2–4 entries (or sources), update the progress file (Done / Next with exact IDs / Notes), then commit and push:
```
git add docs/research/
git commit -m "Gemini committed: research <task> <part>"
git push
```
(The owner's `GEMINI.md` requires "Gemini committed" in every commit message.) Never leave more than ~15 minutes of work unpushed.

**Independent check, without separate agents.** The check must not be done by the same "mind" that wrote the text. Since only Gemini is available: do each check part in a **fresh conversation/session** that has not seen the writing. Start it by reading this handover, the design and the plan, not the conversation history. For each entry:
1. Open every cited URL yourself and confirm the recorded Quote is on the page and the Claim follows from it, including numbers, urgency wording, time limits and exact age thresholds. Quotes marked "(joined)" need each piece confirmed.
2. Confirm every organ link, "What it can lead to", `Warning rule` level and threshold is supported by the cited source. A level higher or lower than the source is a finding. Missing "call emergency services" for an emergency sign is a serious finding.
3. Check the Burmese means the same as the English, is Unicode (never Zawgyi) and is plain language.
4. Check anti-goals: no unsourced claims, no "you have X" diagnosis, no frightening/shaming wording, no false reassurance, no re-asking health-profile facts, options best-first with concrete amounts, pregnancy/age versions where the safe answer differs.
5. If a page won't open after 2 tries, record "could not verify Sxxx". Never assume.

Write findings to the check report under `## Findings — part <X> (…)`, same format as parts A–C1: ID, what's wrong, evidence (what the page actually says), suggested fix (fix / downgrade to "needs a doctor's check" / remove), plus a "verified:" list. Rate each serious (wrong fact/level/threshold, missing emergency advice, unsupported claim) or minor (wording/format). **During checking, don't edit the bank or the sources file.**

**Web fetching tips:** prefer HTML pages, fact sheets and abstracts; skip big PDFs. Every curl needs `--max-time 30`. CDC blocks curl, so use the browser/fetch tool. NICE may need curl. PubMed may show a browser check; the Europe PMC REST API works for abstracts. No helper scripts or long-running commands.

**Verification commands** (Git Bash; always use `grep -E` / `-cE`, because the plan's plain `grep -c '…{3}'` prints 0):
```
grep -oE '^### S[0-9]{3}' docs/research/check-in-questions-sources.md | sort | uniq -d          # no output
grep -cE '^### S[0-9]{3}' docs/research/check-in-questions-sources.md; grep -c '^- URL: http' docs/research/check-in-questions-sources.md   # equal
grep -oE '^### (ACT|SIGN|TREND|MOOD|GATE)-[A-Z]+-[0-9]{2}' docs/research/check-in-questions.md | sort | uniq -d   # no output
comm -23 <(grep -oE 'S[0-9]{3}' docs/research/check-in-questions.md | sort -u) <(grep -oE '^### S[0-9]{3}' docs/research/check-in-questions-sources.md | sed 's/### //' | sort -u)   # no output
# entries = Burmese marks = confidence marks:
grep -cE '^### (ACT|SIGN|TREND|MOOD|GATE)-' docs/research/check-in-questions.md; grep -c "needs a native speaker's check" docs/research/check-in-questions.md; grep -cE '^\| Confidence \| (strong source|reasonable|needs a doctor.s check) \|' docs/research/check-in-questions.md
grep -cE '^\| (17[4-9]|18[0-9]|19[0-9]|2[0-2][0-9]|23[0-5]) \|' docs/research/check-in-questions.md   # 62
```

## 5. Task 6: fix and finish
After parts C2 and D, resolve **every** finding (F-A, F-B, F-C, F-D) in the bank and sources file. Serious ones come first, especially the warning signs:
- **Serious findings so far:** F-A04, F-A07, F-A11, F-B06, F-B07, F-B09, F-C04, F-C07, F-C08, F-C09, F-C13. Read each in the check report.
- **Resolving a finding:** fix it (with a source), or downgrade it to "needs a doctor's check", or remove it. Record the outcome next to each F-ID in the check report. New sources (for example the NHS symptom pages the C1 checker opened) get S175 onwards, using the same entry format, with the quote copied from the page you actually opened.
- **Commits:** commit and push every ~10 findings.
- **Checks:** re-run all checks in §4.
- **Summary:** write it at the top of the check report: number of questions, sources and findings (fixed / downgraded / removed), and items per confidence level. Add a short "how to read this" note at the top of the bank.
- **Finish:** set the progress file to `Status: COMPLETE`, then commit and push.
- **The resolution pass needs its own check:** after fixing, a fresh session re-checks only the changed entries (a scoped re-check). Record its result in the check report.

## 6. Rules and rulings already made (don't reopen)
- Adults 18+ only; Myanmar only; Unicode Burmese with "(needs a native speaker's check)" once per entry.
- Sensitive topics: PHQ-2/GAD-2 are included, quoted exactly (public domain). No self-harm or suicide questions, and never PHQ-9 item 9. Women's signs are optional with "prefer not to answer". No questions about sexual activity itself. Bleeding after sex, erection problems and genital sores/discharge are included as optional body signs.
- **Spec correction:** the design wrongly cites NICE NG12 for bleeding after sex. Use NHS S130/S131. Not a finding.
- **AUDIT-C** wording is not used (WHO licence forbids commercial use); the bank has its own alcohol questions. **PSQI** wording is not used (non-commercial licence).
- Vapes are illegal in Myanmar (S051): the vape question is optional and non-shaming, with "prefer not to answer".
- Emergency number 192 (S114, a Canadian government page) is marked "verify locally".
- Never re-ask health-profile facts. GATE questions are asked only when the profile doesn't know, and pregnancy is never assumed.
- Work only in `docs/research/`; never touch `develop`, `main`, app code, the database or seed files.

## 7. Owner decisions still open (ask the owner; don't decide)
1. Is OrganTRACK commercial, or will it be? This decides whether AUDIT-C can be used (WHO licence).
2. Which mental-health helpline should the app show (OQ list; no government helpline verified; the NUG-run line may carry risk)?
3. The other owner items at the top of the bank's Open questions (OQ01–OQ07).

## 8. Owner's working preferences
- **Plain, short updates:** what's done, what's next, any decision needed.
- **Plan before acting; review your own work after testing; record every change in docs.** These follow `GEMINI.md`, which also requires "Gemini committed" in commit messages.
- **Approval before pushing:** ask before pushing to `develop` or `main`, or merging. Pushing to `research/check-in-questions` is fine.
- **When unsure about medicine:** leave it out or mark it "needs a doctor's check". Never guess.
