# Workspace Workflow Rule

1. **Plan carefully before acting:** Before making code changes or running modifying commands on any task, read the relevant documentation and code, resolve ambiguities, and lay out a clear plan.
2. **Review and judge after working and testing:** After implementing changes and running the relevant tests, lint, and build checks, critically review and judge your own work—inspecting the diff, verifying edge cases, and checking all requirements and docs—and fix any issues before concluding.
3. **Always record what was done and changed:** Whenever behavior, schema, APIs, or test/lint figures change, update the relevant documentation in `docs/`, and always provide a clear record of what was done, every file changed, and the verification results (and update/create a walkthrough artifact when applicable).
4. **Commit message format:** Whenever you make a `git commit`, always include `"Gemini committed ..."` in the commit message (e.g., `Gemini committed <short summary of changes>`).
5. **Ask on rule conflicts:** Whenever a user prompt contradicts an existing rule in `GEMINI.md` or `CLAUDE.md`, pause and ask the user to confirm before proceeding.

## UI & UX Rules

- **All-ages & older-user friendly:** Design interfaces that look polished and work effortlessly for every age group, including older users (48px+ tap targets, readable typography, high contrast, clear labels, and proper Burmese script line height).
- **Responsive across all screen sizes:** Support every viewport from small phones (360px+) through tablets to laptops and larger desktops without horizontal overflow, clipped text, or unreachable controls; verify layout changes across mobile and desktop viewports.
- **Match existing styles:** New UI for an existing feature must match its established design tokens, layout, colors, and shared components (`index.css`, `styles.js`, `FormControls.jsx`).
- **Smooth, clear UX:** Keep interactions smooth (respecting `prefers-reduced-motion`), layouts uncluttered, and feedback immediate and helpful (in-page alerts, clear loading/saving states, and preserving typed input on errors).

## Project Rules

Follow the OrganTRACK architecture, database, security, and documentation rules in @[CLAUDE.md](CLAUDE.md).
