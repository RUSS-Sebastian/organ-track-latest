# Progress — Question Delivery Design (`design/question-delivery`)

Status: ROUND 3 COMPLETE — saved verbatim judge evaluations; bringing top Round 3 objections to the owner before Round 4 synthesis.
Last updated: 2026-12-02

## Done
- **Read first:** `CLAUDE.md`, `GEMINI.md`, `docs/PROJECT_OVERVIEW.md`, `docs/PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md`, `docs/PROJECT_ANALYSIS_AND_ROADMAP.md`, `docs/DATABASE_SCHEMA.md`, `docs/research/HANDOVER-gemini.md`, and all `68` entries of `docs/research/check-in-questions.md`.
- **Owner Interview #1–#6 (Pre-Round 2):** Locked in once-a-day sit-down (~2 min sweet spot), daily 1-tap safety prompt + weekly `SIGN-SCREEN-01` sweep, closed optional private-health card + neutral Home summaries, opt-in phone reminders stopping after 3 missed days, yesterday's stepper start (no copy-all, never pre-fill symptoms/mood), and open-sign follow-ups `[ Still there ] / [ It went away ✓ ] / [ Already saw a doctor ]` with 3-cycle back-off.
- **Round 1 (`Propose`):** Drafted `Options A–F` in `docs/superpowers/specs/2026-12-02-question-delivery-options.md`.
- **Round 2 (`Independent Judging`):** Ran 7 fresh judges; Ranking (`/140`): **F (`108`)** > A (`89`) > B (`83`) > D (`74`) > C (`73`) > E (`70`).
- **Owner Interview #7–#9 (Post-Round 2):** Single main `"Start today's check-in"` CTA (`Safety Step 1 -> Habits`) + persistent red Unwell strip; Day-1 safety basics + Day-1 Starting Snapshot alongside `"Building (N/7)"`; smart pre-fill (`steady habits only`, quick-tap food & collapsed drinks `+ Add another drink`).
- **Round 3 (`Synthesise & Re-judge`):** Created 3 candidates in `docs/superpowers/specs/2026-12-02-question-delivery-candidates-r3.md` and ran 7 NEW fresh judges (`docs/superpowers/specs/2026-12-02-question-delivery-judging.md`).
  - **Ranking (`/140`):** **Candidate 3 `Option CF` (`100`)** > **Candidate 1 `Option F+` (`95`)** > **Candidate 2 `Option BF` (`90`)**.
  - **7/7 judges flagged serious fixable issues** (`CF` Checkpoint 2 + Part C overflow, misplaced `24h` items inside `7d/14d`, `"Today"` vs morning check-in lockout, `user_answers` schema gap, shared-phone `localStorage` draft leak, un-gated `ACT-PAIN-02` in `F+`, `60d` elder pregnancy re-ask, `90d` known-HTN/DM machine pause).

## Next
1. **Grill Owner on Top Round 3 Objections:** Clarify (a) `"Yesterday"` vs `"Today (Evening)"` habit time-window framing (morning lockout fix) + Day-3 early pulse & `90d` vs `30d` clinic BP/sugar prompt for diagnosed HTN/DM, and confirm `user_answers` / `questions.code` schema extension for the design spec.
2. **Round 4 (`Final Convergence Check`, max round):** Synthesise 2 ultra-clean finalists (`CF+` Window-Pure Guided Flow vs `F++` Flat-Cap Yesterday Spot-Check Flow) fixing EVERY Round 3 judge objection and run 7 NEW fresh judges to confirm unanimous/clean winner with zero unresolved serious issues.
3. **Final Spec (`2026-12-02-question-delivery-design.md`):** Write full winning specification, day-in-the-life sketch, exact 68-question rules, owner open decisions, risk mitigations, and build requirements, then request owner approval.
