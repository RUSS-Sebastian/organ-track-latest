# Check report: check-in questions

Status: not started. The independent check (spec §6.3) runs after the question bank is written.

This report will list every problem an independent checker finds in `docs/research/check-in-questions.md` and `docs/research/check-in-questions-sources.md`, numbered `F01`, `F02`, …, with the outcome of each (fixed, downgraded to "needs a doctor's check", or removed), and a summary with counts of questions, sources, findings and items per confidence level.

## Findings

## Findings — part A (sleep, drinks, food, activity)

Checker: independent Opus agent (did not write the bank), 2026-12-01. Method: each cited page was downloaded with curl (or WebFetch where curl was blocked) and the recorded quote was searched for word for word; PubMed/PMC papers were checked through the Europe PMC REST API (full-text phrase search when the abstract does not hold the quote). Severity: **serious** = wrong medical fact, threshold or level, or an unsupported claim; **minor** = wording or format.

Unicode check (part A, bank lines 18–508): 90 lines with Burmese; no Zawgyi-only code points (U+1060–U+1097) and no word-initial "ေ" (U+1031), so the text is stored as Unicode.

### Sleep (ACT-SLEEP-01 to -04; sources S001–S008)

- **F-A01 (minor) — ACT-SLEEP-01, S003.** The entry says the NSF allows "an hour either side". S003 says "an additional hour or two on either side of a given range may be appropriate, depending on the person" (confirmed on the page). Fix: "an hour or two either side". No effect on the warning rule (the entry has none).
- **F-A02 (minor) — S008 (PSQI) could not be fully verified.** The PDF opens, but only page 1 (the Shahid et al. introduction) has a text layer; the form itself (pages 2–5) is scanned images, and no OCR or PDF renderer is available here. Confirmed on page 1: "Scores for each question range from 0 to 3, with higher scores indicating more acute sleep disturbances" and the cut-off of 5. Not confirmed: the "past month" instruction, item 6, the bed-partner items and the licence sentence. S008 is only used to explain why PSQI wording is *not* copied, so no user-facing risk. Fix: a human opens the PDF once and ticks the licence quote; until then mark S008's quote "not re-checked (scanned)".
- **F-A03 (minor) — ACT-SLEEP-03 option 4, Burmese.** "နှာမှုတ်သလို" reads as "like blowing the nose", which is not "snorting" (a loud noise through the nose while asleep). "အသက်ရှူမဝသလို" (like not getting enough breath) is close to "gasping". Fix: native speaker rewrites the "snorting" part (e.g. a word for a loud snort through the nose); keep "choking" (လည်ချောင်းဆို့သလို).

Verified (quotes found on the page and the entry follows from them): S001 (CDC age bands 18–60 "7 or more", 61–64 "7–9", 65+ "7–8"; benefits list; "talk to your healthcare provider"; page fetched via WebFetch, curl got "Access Denied"), S002 (all three quoted sentences confirmed by Europe PMC full-text phrase search of PMC4434546), S003 (except F-A01), S004 (all seven quotes; the page indeed never mentions the kidney), S005 (symptoms, non-urgent "See a GP if" list of exactly breathing stops/starts, gasping/choking, always very tired; consequences; risk factors), S006 (signs, 3-month split, non-urgent GP list, sleep habits incl. "at least 6 hours before going to bed"), S007 (28 weeks, "Research suggests", side either left or right, "Don't worry if you wake up on your back").
Entries: **ACT-SLEEP-01** correct apart from F-A01 (age bands, organ links and "what it can lead to" all follow from S001/S002/S004; pregnancy use of the adult range is on the doctor checklist via OQ08). **ACT-SLEEP-02** correct (options match S006 signs; "see a doctor soon" matches NHS "Non-urgent advice: See a GP"; PSQI not copied). **ACT-SLEEP-03** correct apart from F-A03 (warning split option 3/4/5 → see a doctor soon, loud snoring alone → keep watching matches S005's GP list exactly). **ACT-SLEEP-04** correct (28-week threshold, side either way, calm wording, pregnancy-only gating).
