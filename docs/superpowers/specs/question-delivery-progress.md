# Progress — Question Delivery Design (`design/question-delivery`)

Status: ROUND 5 STRESS-TEST COMPLETE — 7 brand-new perspectives reviewed `2026-12-03-question-delivery-design.md` and brainstormed major upgrades; discussing choices with owner.
Last updated: 2026-12-03

## Done
- **Read first:** `CLAUDE.md`, `GEMINI.md`, `docs/PROJECT_OVERVIEW.md`, `docs/PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md`, `docs/PROJECT_ANALYSIS_AND_ROADMAP.md`, `docs/DATABASE_SCHEMA.md`, `docs/research/HANDOVER-gemini.md`, and `68` entries of `docs/research/check-in-questions.md`.
- **Owner Interview (`11` decisions)** + **Rounds 1–4** (`Options A–F` → `F+, BF, CF` → `CF+ vs F++` → `2026-12-03-question-delivery-design.md` `Option CF+`).
- **Round 5 New-Perspective Stress-Test & Brainstorming (`2026-12-03-question-delivery-perspectives-r5.md`):**
  - Ran **7 never-used perspectives** against `2026-12-03-question-delivery-design.md`: Behavioral Psychologist (`12/20`), Pregnant & Woman User (`10/20`), Township GP / Nurse (`9/20`), Young Shift Worker (`8/20`), Family Caregiver Proxy (`8/20`), Adversarial QA Tester (`7/20`), Multimorbid 30-Day Simulator (`7/20`).
  - Uncovered critical Group A math/state/safety bugs (`14–28` card overflow for multimorbid smokers, missing `SIGN-FEVER-01` `defervescence_watch` state, MariaDB `DATETIME`/`NULL` upsert gap, `≤2×/wk` starvation, volatile vs outbox contradiction, trapped ectopic bleeding behind `[Skip]`, pharmacy vs GP `[Already saw a doctor]`) and Group B product upgrades (`Caregiver Mode`, `Shift-worker day boundary + local-only vape`, `Postpartum journey + antenatal sync`, `10s Show-at-Clinic SBAR card`, `Warm Step-1 opener + One Gentle Focus`).

## Next
1. **Brainstorm with Owner (`One question at a time`):** Align on Group B product choices (starting with Caregiver Assisted Mode + Shared-Phone Mask vs stealth privacy, then Shift-worker day rollover / Step-1 warm opener / Clinic Handoff & Postpartum journey) and confirm incorporating all Group A mathematical/safety/QA fixes into `v2` of the design spec.
2. **Update Design Spec (`2026-12-03-question-delivery-design.md`):** Incorporate approved upgrades and re-verify `68/68` coverage + strict `≤ 12`-card simulation invariants.
