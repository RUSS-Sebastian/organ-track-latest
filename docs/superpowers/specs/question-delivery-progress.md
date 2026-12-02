# Progress — Question Delivery Design (`design/question-delivery`)

Status: ROUND 2 COMPLETE — saved verbatim judge evaluations; interviewing owner on top objections before Round 3 synthesis.
Last updated: 2026-12-02

## Done
- **Read first:** `CLAUDE.md`, `GEMINI.md`, `docs/PROJECT_OVERVIEW.md`, `docs/PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md`, `docs/PROJECT_ANALYSIS_AND_ROADMAP.md`, `docs/DATABASE_SCHEMA.md`, `docs/research/HANDOVER-gemini.md`, and all `68` entries of `docs/research/check-in-questions.md`.
- **Owner Interview #1–#6 (Pre-Round 2):** Locked in once-a-day sit-down (~2 min sweet spot), daily 1-tap safety prompt + weekly `SIGN-SCREEN-01` picture sweep, closed optional private-health card + neutral Home summaries, opt-in phone reminders stopping after 3 missed days, yesterday's stepper start (no copy-all, no pre-filled symptoms/mood), and open-sign follow-ups `[ Still there ] / [ It went away ✓ ] / [ Already saw a doctor ]` with back-off after 3 non-fever checks.
- **Round 1 (`Propose`):** Drafted and refined 6 genuinely different delivery designs (`Options A–F`) in `docs/superpowers/specs/2026-12-02-question-delivery-options.md` (`68/68` bank entries mapped).
- **Round 2 (`Independent Judging`):** Ran 7 fresh independent `research` judges against `Options A–F` and saved verbatim scores in `docs/superpowers/specs/2026-12-02-question-delivery-judging.md`.
  - **Ranking (`/140`):** **1. Option F (`108`)** > 2. Option A (`89`) > 3. Option B (`83`) > 4. Option D (`74`) > 5. Option C (`73`) > 6. Option E (`70`).
  - Option F won #1 on 6 of 7 judges (and #2 on Data/Scoring behind Option C by 1 point).

## Next
1. **Grill Owner on Round 2 Objections:** Bring judges' top objections against Option F (`Home two-box confusion / Lane 2 bypassing Lane 1`, `Day-1 Building wait`, `pre-fill autopilot vs active confirm`, `🔒 bullet visibility`, `hardware-less weights/BP`) to the owner one question at a time.
2. **Round 3 (`Synthesise & Re-judge`):** Merge the best parts of Options F, A, B, and C (using owner decisions) into 2–3 improved Round 3 candidates, then run **7 NEW fresh judges** until two consecutive rounds agree on the same winner with zero serious unaddressed issues (max 4 rounds).
3. **Final Spec:** Write winning design in `docs/superpowers/specs/2026-12-02-question-delivery-design.md` and ask owner for approval.
