# Progress — Question Delivery Design (`design/question-delivery`)

Status: ROUND 1 COMPLETE — awaiting owner B1 interview answers before Round 2 independent judging.
Last updated: 2026-12-02

## Done
- [x] Created clean branch `design/question-delivery` from `develop` (`1fddf46`; prior duplicate IDE edits from A1–A6 preserved in stash on `develop`).
- [x] Read all required docs: `CLAUDE.md`, `GEMINI.md`, `docs/PROJECT_OVERVIEW.md` (§2), `docs/PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md`, `docs/PROJECT_ANALYSIS_AND_ROADMAP.md`, `docs/research/HANDOVER-gemini.md`, `docs/DATABASE_SCHEMA.md`, and the complete `68`-entry draft question bank (`docs/research/check-in-questions.md`).
- [x] **Round 1 (`Propose`):** Drafted 6 genuinely distinct delivery architectures (`Option A` Core + Rotating + Sunday; `Option B` Adaptive Priority Queue; `Option C` Validated Modules Backbone; `Option D` "Same as My Usual Day" 1-Tap Confirm; `Option E` Sparse Carry-Forward Sampler; `Option F` Two-Lane Home Hub Micro-Cards + 24/7 Safety Shield) in `docs/superpowers/specs/2026-12-02-question-delivery-options.md`, covering UI sketches, counts/minutes, all 68-entry bank coverage, open-sign follow-ups, streaks/trends, Day 1–7 onboarding, missed/skipped handling, build needs, and main risk.

## Next
1. **Owner Interview (`Grill the owner` — 1 question at a time):** Collect owner preferences on key delivery trade-offs (daily vs weekly `SIGN-SCREEN-01` already asked; then daily time budget, morning/evening vs single session, shared phones, reminders, `"same as usual"` / all-fine handling, missed-day & open-sign follow-up tolerance) and update `2026-12-02-question-delivery-options.md` before Round 2 judging.
2. **Round 2 (`Independent Judging`):** Spawn 7 fresh independent judge subagents (Older user 65+, Busy adult retention, Medical safety reviewer, Burmese language/culture/shared-phone reviewer, Data/scoring reviewer, Engineer, Skeptic/devil's advocate), each scoring Options A–F 1–5 per criterion + worst risk + 1 hybrid/improvement; save verbatim in `docs/superpowers/specs/2026-12-02-question-delivery-judging.md`.
3. **Round 3 (`Synthesise & Re-judge`):** Rank options, merge strongest parts into 2–3 improved candidates, re-run 7 fresh judges until two consecutive rounds agree on winner with zero unresolved serious objections (max 4 rounds), bringing strongest objections to the owner after each round.
4. **Final Spec:** Write winning design in `docs/superpowers/specs/2026-12-02-question-delivery-design.md` and ask owner for approval before B2/B3 or any code/plan work.
