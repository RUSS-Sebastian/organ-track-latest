# Progress — Question Delivery Design (`design/question-delivery`)

Status: ROUND 2 IN PROGRESS — owner interview answers locked in; running 7 independent Round 2 judges.
Last updated: 2026-12-02

## Owner Decisions (Interview, 2026-12-02)
1. **Cadence & length:** **Once a day** in one sit-down; middle-ground length (**"not too long, not too short"**).
2. **Warning-sign prompt:** Daily `1-tap` sign question (*"Anything unusual today? [No, I feel fine] / [Yes, check a sign]"*) **plus** weekly full `SIGN-SCREEN-01` picture sweep (and anytime Home entry).
3. **Shared phones & privacy:** Closed optional private box (`[ Open ] / [ Skip this ]`) for sensitive items + neutral non-embarrassing cards on Home (no PIN lock).
4. **Reminders:** Opt-in phone notification (with email fallback), stopping after `3` consecutive missed days.
5. **Pre-fill vs shortcut:** Start habit numeric steppers at yesterday's value (`Next` if unchanged), **no `"copy-all"` shortcut**, never pre-fill symptoms or mood.
6. **Open-sign follow-ups:** Bank timing (`SIGN-FEVER-01` daily; non-fever weekly/monthly) with `[ Still there ]`, `[ It went away ✓ ]`, `[ Already saw a doctor ]`, backing off after `3` unresolved non-fever cycles.

## Done
- [x] Created clean branch `design/question-delivery` from `develop` (`1fddf46`; prior duplicate IDE edits from A1–A6 preserved in stash on `develop`).
- [x] Read all required docs: `CLAUDE.md`, `GEMINI.md`, `docs/PROJECT_OVERVIEW.md` (§2), `docs/PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md`, `docs/PROJECT_ANALYSIS_AND_ROADMAP.md`, `docs/research/HANDOVER-gemini.md`, `docs/DATABASE_SCHEMA.md`, and the complete `68`-entry draft question bank (`docs/research/check-in-questions.md`).
- [x] **Round 1 (`Propose`):** Drafted 6 genuinely distinct delivery architectures (`Options A–F`) in `docs/superpowers/specs/2026-12-02-question-delivery-options.md` covering all 68 entries.
- [x] **Owner Interview (pre-judging):** Collected 6 owner answers and updated `Options A–F` (`§1B`, adjusted `D`, `E`, `F`, and comparison matrix) before Round 2 judging.

## Next
1. **Round 2 (`Independent Judging`):** Spawn 7 fresh independent judge subagents (`Older user 65+`, `Busy working adult`, `Medical safety reviewer`, `Burmese language & culture reviewer`, `Data/scoring reviewer`, `Engineer`, `Skeptic/devil's advocate`) to score Options A–F (`1–5` per criterion), list worst failure mode, and propose an improvement/hybrid; save verbatim in `docs/superpowers/specs/2026-12-02-question-delivery-judging.md`.
2. **Round 3 (`Synthesise & Re-judge`):** Rank options, merge strongest parts into 2–3 improved candidates, re-run 7 fresh judges until two consecutive rounds agree on winner with zero unresolved serious objections (max 4 rounds), bringing strongest objections to the owner after each round.
3. **Final Spec:** Write winning design in `docs/superpowers/specs/2026-12-02-question-delivery-design.md` and ask owner for approval.
