# Workspace Workflow Rule

1. **Plan carefully before acting:** Before making code changes or running modifying commands on any task, read the relevant documentation and code, resolve ambiguities, and lay out a clear plan.
2. **Review and judge after working and testing:** After implementing changes and running the relevant tests, lint, and build checks, critically review and judge your own work—inspecting the diff, verifying edge cases, and checking all requirements and docs—and fix any issues before concluding.
3. **Browser verification after every feature:** Once any user-facing feature (or UI/end-to-end change) is completed, the agent must test it directly in a real browser (using the `browser` subagent against the local app, starting the backend/frontend dev servers if not already running) to verify the full flow, API integration, console/network health, and mobile (360px+) + desktop responsiveness before concluding.
4. **Always record what was done and changed:** Whenever behavior, schema, APIs, or test/lint figures change, update the relevant documentation in `docs/`, and always provide a clear record of what was done, every file changed, and the verification results (and update/create a walkthrough artifact when applicable).
5. **Commit message format:** Whenever you make a `git commit`, always include `"Gemini committed ..."` in the commit message (e.g., `Gemini committed <short summary of changes>`).
6. **Ask on rule conflicts:** Whenever a user prompt contradicts an existing rule in `GEMINI.md` or `CLAUDE.md`, pause and ask the user to confirm before proceeding.
7. **Explain in simple, user-focused language:** Whenever explaining features, flows, reviews, or ideas to the user, always use plain, everyday words from the user's point of view—never technical or code implementation details—unless the user explicitly asks for code details.

## Orchestration & Model Routing

The user starts every new task on **Gemini 4 Neon** as the default intake model. Before editing files on any non-trivial task (skip this pause for pure Q&A or tiny 1-file edits under ~20 lines), present a compact **Orchestration & Model Proposal** and **wait for user approval** so the user can switch models/effort or adjust the plan first:

1. **Recommend the Coordinator Model & Effort** (with a 1-line reason):
   - **Gemini 4 Neon (Medium):** Default coordinator for standard features, UI/API work, refactors, and routine reviews.
   - **Gemini 4 Neon (High):** Moderately tricky debugging or multi-file logic.
   - **Carbon (Medium / High)** or **Opus 5.5:** Complex architecture, DB schema/migrations, stubborn bugs, critical auth/health-rule work, or deep combined reviews.
2. **Recommend Execution Mode & Workers:**
   - **Small / single-track tasks:** Phase-switch in the current chat (plan on Coordinator → switch to **Sonnet 5.5** to implement → review on Coordinator; fall back to **Hydrogen** if Sonnet 5.5 hits limits).
   - **Big / parallel tasks (2+ independent tracks):** Use `/swarm` with locked API/DB contracts and strict non-overlapping file ownership:
     - **Priority 1 Worker:** **Sonnet 5.5** (core backend/frontend implementation, tests, bug fixes).
     - **Fallback / Lite Worker:** **Hydrogen** (switch to Hydrogen if Sonnet 5.5 hits usage limits, or assign it light/mechanical slices like `docs/` updates and `Eng`/`Bur` translations).
3. **Big-Task Flow:**
   - **Brainstorm & Plan:** Align on requirements, lock contracts and file boundaries, then save a concise plan (or `/compact` / start fresh) so brainstorm history doesn't bloat execution.
   - **Approve & Switch:** Pause for the user to switch the coordinator/effort if recommended and approve or adjust the plan.
   - **Execute:** Workers implement their slices and run their checks (`php artisan test`, `npm run lint`, `npm run build`).
   - **Combined Review & Verify:** Coordinator reviews the combined diff and test results, runs live browser verification for any user-facing feature, and fixes clear bugs or contract mismatches immediately (reusing the same worker, or directly if < 20 lines).
   - **Suggestions Gate:** Present only meaningful optional improvements (polish, refactors, extra hardening) for the user to approve or decline before doing any second round.

## UI & UX Rules

- **All-ages & older-user friendly:** Design interfaces that look polished and work effortlessly for every age group, including older users (48px+ tap targets, readable typography, high contrast, clear labels, and proper Burmese script line height).
- **Responsive across all screen sizes:** Support every viewport from small phones (360px+) through tablets to laptops and larger desktops without horizontal overflow, clipped text, or unreachable controls; verify layout changes across mobile and desktop viewports.
- **Match existing styles:** New UI for an existing feature must match its established design tokens, layout, colors, and shared components (`index.css`, `styles.js`, `FormControls.jsx`).
- **Smooth, clear UX:** Keep interactions smooth (respecting `prefers-reduced-motion`), layouts uncluttered, and feedback immediate and helpful (in-page alerts, clear loading/saving states, and preserving typed input on errors).

## Project Rules

Follow the OrganTRACK architecture, database, security, and documentation rules in @[CLAUDE.md](CLAUDE.md).

