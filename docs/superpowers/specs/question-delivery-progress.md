# Progress — Question Delivery Design (`design/question-delivery`)

Status: ROUND 3 IN PROGRESS — owner interview #7–#9 locked in; synthesized 3 candidates (F+, BF, CF); launching 7 NEW fresh judges.
Last updated: 2026-12-02

## Done
- **Read first:** `CLAUDE.md`, `GEMINI.md`, `docs/PROJECT_OVERVIEW.md`, `docs/PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md`, `docs/PROJECT_ANALYSIS_AND_ROADMAP.md`, `docs/DATABASE_SCHEMA.md`, `docs/research/HANDOVER-gemini.md`, and all `68` entries of `docs/research/check-in-questions.md`.
- **Owner Interview #1–#6 (Pre-Round 2):** Locked in once-a-day sit-down (~2 min sweet spot), daily 1-tap safety prompt + weekly `SIGN-SCREEN-01` sweep, closed optional private-health card + neutral Home summaries, opt-in phone reminders stopping after 3 missed days, yesterday's stepper start (no copy-all, never pre-fill symptoms/mood), and open-sign follow-ups `[ Still there ] / [ It went away ✓ ] / [ Already saw a doctor ]` with 3-cycle back-off.
- **Round 1 (`Propose`):** Drafted `Options A–F` in `docs/superpowers/specs/2026-12-02-question-delivery-options.md`.
- **Round 2 (`Independent Judging`):** Ran 7 fresh `research` judges (`docs/superpowers/specs/2026-12-02-question-delivery-judging.md`).
  - Ranking (`/140`): **F (`108`)** > A (`89`) > B (`83`) > D (`74`) > C (`73`) > E (`70`).
- **Owner Interview #7–#9 (Post-Round 2 Objections):**
  - `#7` Home UX: Single main `"Start today's check-in"` CTA (`Safety Step 1 -> Habits`) + persistent red `"I feel unwell"` strip.
  - `#8` Week 1 (`Days 1–6`): Day-1 safety basics (`GATE-PREG-01`, `GATE-MED-01`, `GATE-DIAB-01`) + instant **Day-1 Starting Snapshot** alongside `"Building (N of 7)"` trend badge.
  - `#9` Pre-fill & Drinks: Pre-fill only steady habits (`sleep`, `cigarettes`, `betel`); food & drinks stay quick 1-tap cards (`ACT-DRINK-02` shows yesterday's drinks + `"+ Add another drink"`).
- **Round 3 Synthesis (`docs/superpowers/specs/2026-12-02-question-delivery-candidates-r3.md`):** Created 3 improved candidates merging strongest elements of `F`, `A`, `B`, `C`: Candidate 1 (`Option F+` Balanced Daily Flow), Candidate 2 (`Option BF` Adaptive 9-Card Flow), Candidate 3 (`Option CF` Strict-Window Guided Flow).

## Next
1. **Round 3 (`Independent Judging`):** Run 7 NEW fresh judges on `2026-12-02-question-delivery-candidates-r3.md`; append verbatim outputs to `docs/superpowers/specs/2026-12-02-question-delivery-judging.md`.
2. **Check Convergence & Grill Owner:** If two consecutive rounds agree on the winner (`Option F` / `Option F+`) with zero serious unaddressed issues, bring any final minor owner trade-off and draft `docs/superpowers/specs/2026-12-02-question-delivery-design.md`; otherwise refine and run Round 4 (max 4 rounds).
3. **Approval:** Present winning spec to owner for final approval.
